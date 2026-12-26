import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { inspectApk } from 'fire-tv-toolkit/src/apk-manifest.js';

const execute = promisify(execFile);
const packageName = /^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+$/;

function installationFailure(output) {
  if (/INSTALL_FAILED_UPDATE_INCOMPATIBLE|INSTALL_PARSE_FAILED_INCONSISTENT_CERTIFICATES/.test(output))
    return 'The APK has a different signing certificate. Keep the installed app and get an update from its publisher.';
  if (/INSTALL_FAILED_VERSION_DOWNGRADE/.test(output)) return 'A newer version is already installed on this TV.';
  if (/INSTALL_FAILED_INSUFFICIENT_STORAGE/.test(output)) return 'The TV needs more free storage. Free up space and try again.';
  if (/INSTALL_FAILED_MISSING_SPLIT|INSTALL_FAILED_INVALID_APK/.test(output))
    return 'Choose a complete standalone APK. Split APK sets and app bundles are not supported here.';
  if (/INSTALL_FAILED_NO_MATCHING_ABIS/.test(output)) return 'This APK does not support the TV processor. Choose its Android TV or compatible ARM version.';
  if (/INSTALL_FAILED_OLDER_SDK/.test(output)) return 'This APK requires a newer Android version than this TV provides.';
  return 'The TV did not install this APK. Check the TV connection and choose a compatible APK from its publisher.';
}

export function apkInstaller(adb, pick, confirm, run = execute, inspect = inspectApk) {
  return async function install(ip, verify, progress = () => {}) {
    const file = await pick();
    if (!file) return { cancelled: true };
    const stat = await fs.lstat(file);
    if (!stat.isFile() || path.extname(file).toLowerCase() !== '.apk' || stat.size < 22 || stat.size > 250 * 1048576)
      throw new Error('Choose one standalone APK file up to 250 MB. Split archives and app bundles are not supported.');
    const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'toolkit-apk-'));
    const copy = path.join(folder, 'install.apk');
    async function command(args) {
      const output = await run(adb, ['-s', ip + ':5555', ...args], {
        windowsHide: true, timeout: args[0] === 'install' ? 300000 : 30000, maxBuffer: 1048576,
      });
      return [output.stdout, output.stderr].filter(Boolean).join('\n');
    }
    try {
      progress('Reading selected APK...');
      await fs.copyFile(file, copy);
      await fs.chmod(copy, 0o600);
      let archive;
      try { archive = inspect(copy, { includeSdk: true }); }
      catch { throw new Error('This file has no readable Android manifest. Choose a complete standalone APK from its publisher.'); }
      if (!packageName.test(archive.package) || typeof archive.versionCode !== 'bigint' || archive.versionCode < 0n)
        throw new Error('The APK package or version is unavailable. Choose a complete standalone APK.');
      if (archive.split) throw new Error('This is a split APK. Choose the standalone APK from its publisher.');
      await verify();
      const sdk = Number((await command(['shell', 'getprop', 'ro.build.version.sdk'])).trim());
      if (!Number.isInteger(sdk) || sdk < 1) throw new Error('The TV could not report its Android version. Reconnect and try again.');
      if (archive.minSdk > sdk) throw new Error('This APK requires Android API ' + archive.minSdk + '. This TV provides API ' + sdk + '.');
      async function installedVersion() {
        const listing = await command(['shell', 'pm', 'list', 'packages', archive.package]);
        if (!listing.split(/\r?\n/).some(line => line.trim() === 'package:' + archive.package)) {
          if (/\S/.test(listing)) throw new Error('The TV could not check the installed app. Reconnect and try again.');
          return null;
        }
        const data = await command(['shell', 'dumpsys', 'package', archive.package]);
        const match = data.match(/^\s*versionCode=(\d+)\b/m);
        if (!match) throw new Error('The installed app version is unavailable. Reconnect and try again.');
        return BigInt(match[1]);
      }
      const before = await installedVersion();
      if (before !== null && before >= archive.versionCode)
        throw new Error(before === archive.versionCode ? 'This APK version is already installed on the TV.' : 'A newer version is already installed on this TV.');
      const bytes = (await fs.stat(copy)).size;
      if (!await confirm({ ip, title: before === null ? 'Install this APK?' : 'Update this app?', detail:
        path.basename(file) + '\n' + archive.package + '\nVersion ' + (archive.versionName || archive.versionCode.toString())
        + ' (code ' + archive.versionCode + ')\n' + (bytes / 1048576).toFixed(1) + ' MB\n\n'
        + (before === null ? 'Install on this TV.' : 'Update the installed app and retain its data.')
        + ' Android checks the package signature. The app will stay closed.' })) return { cancelled: true };
      await verify();
      if (await installedVersion() !== before) throw new Error('The installed app changed during review. Choose the APK again.');
      progress('Installing ' + archive.package + ' on ' + ip + '...');
      let output;
      try { output = await command(['install', '-r', copy]); }
      catch (error) { throw new Error(installationFailure(String(error?.stdout || '') + '\n' + String(error?.stderr || ''))); }
      if (!/^Success\s*$/m.test(output) || /Failure\s*\[|INSTALL_FAILED_/.test(output)) throw new Error(installationFailure(output));
      progress('Verifying installed version...');
      await verify();
      if (await installedVersion() !== archive.versionCode)
        throw new Error('The installer finished, but the TV did not report the expected version. Refresh App info to check it.');
      return { installed: archive.package, version: archive.versionName || archive.versionCode.toString() };
    } finally {
      await fs.rm(folder, { recursive: true, force: true });
    }
  };
}
