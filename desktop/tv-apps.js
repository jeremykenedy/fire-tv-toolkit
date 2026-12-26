import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const packageName = /^[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)+$/;
const componentName = /^[a-zA-Z][a-zA-Z0-9_]*(?:\.[a-zA-Z][a-zA-Z0-9_]*)*\/[a-zA-Z0-9_.$]+$/;

export function tvApps(adb, run = execute) {
  return async function apps(ip, request) {
    if (!['list', 'open'].includes(request?.operation)) throw new Error('Choose a supported app action.');
    async function command(args) {
      try {
        const { stdout, stderr } = await run(adb, ['-s', ip + ':5555', 'shell', ...args], {
          windowsHide: true, maxBuffer: 4194304, timeout: 30000,
        });
        return [stdout, stderr].filter(Boolean).join('\n');
      } catch {
        throw new Error('Cannot reach the TV app manager. Check the connection and refresh.');
      }
    }
    const listing = await command(['pm', 'list', 'packages', '-3', '-e']);
    if (listing.split(/\r?\n/).some(line => line.trim() && !/^package:/.test(line.trim())))
      throw new Error('The TV could not list installed apps. Check the connection and refresh.');
    const packages = [...new Set(listing
      .split(/\r?\n/).map(line => line.trim().replace(/^package:/, ''))
      .filter(pkg => packageName.test(pkg)))].sort();
    if (request.operation === 'list') return { packages };
    if (typeof request.pkg !== 'string' || !packages.includes(request.pkg))
      throw new Error('This app is no longer enabled on the TV. Refresh the app list.');
    for (const category of ['LEANBACK_LAUNCHER', 'LAUNCHER']) {
      const output = await command(['cmd', 'package', 'resolve-activity', '--brief', '-a',
        'android.intent.action.MAIN', '-c', 'android.intent.category.' + category, '-p', request.pkg]);
      const component = output.split(/\r?\n/).map(line => line.trim())
        .find(line => componentName.test(line) && line.split('/')[0] === request.pkg);
      if (!component) continue;
      const result = await command(['am', 'start', '-W', '-n', "'" + component + "'"]);
      if (!/^Status:\s*ok\s*$/mi.test(result) || /(?:^|\n)(?:Error|Exception|SecurityException)/i.test(result))
        throw new Error('The TV could not open this app. Check the TV screen and try again.');
      return { opened: request.pkg };
    }
    throw new Error('This app has no TV or Android launcher screen. It may be a background service.');
  };
}
