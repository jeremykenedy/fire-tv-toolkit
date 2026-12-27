import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { apkInstaller } from '../apk-install.js';

function harness(t) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'toolkit-apk-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'Sample app.apk');
  fs.writeFileSync(file, Buffer.alloc(32));
  const state = { file, installed: null, accepted: true, archive: { package: 'com.example.app', versionCode: 42n, versionName: '4.2', minSdk: 27 }, copies: [], calls: [], proposals: [], progress: [], verified: 0 };
  const install = apkInstaller('fake-adb', async () => state.file, async proposal => {
    state.proposals.push(proposal);
    if (state.confirm) await state.confirm();
    return state.accepted;
  }, async (exe, args, options) => {
    assert.equal(exe, 'fake-adb');
    assert.equal(args[1], '192.0.2.50:5555');
    assert.equal(options.windowsHide, true);
    state.calls.push(args);
    const command = args.slice(2);
    if (command[0] === 'install') {
      assert.deepEqual(command.slice(0, 2), ['install', '-r']);
      assert.deepEqual(fs.readFileSync(command[2]), Buffer.alloc(32));
      assert.equal(options.timeout, 300000);
      if (state.failure) throw Object.assign(new Error('install failed'), { stderr: state.failure });
      if (!state.unverified) state.installed = 42n;
      return { stdout: state.output || 'Performing Streamed Install\nSuccess\n' };
    }
    if (command[1] === 'getprop') return { stdout: '30\n' };
    if (command[1] === 'pm') return { stdout: state.installed === null ? '' : 'package:com.example.app\n' };
    if (command[1] === 'dumpsys') return { stdout: '    versionCode=' + state.installed + ' minSdk=27\n' };
    assert.fail('Unexpected command');
  }, copy => {
    state.copyMode = fs.statSync(copy).mode & 0o777;
    state.copies.push(copy);
    return state.archive;
  });
  return { state, install: () => install('192.0.2.50', async () => {
    state.verified++;
    if (state.offline && state.verified > 1) throw new Error('The TV changed');
  }, text => state.progress.push(text)) };
}

test('reviews private APK identity and target, installs without launch and verifies the version', async t => {
  const h = harness(t);
  const result = await h.install();
  assert.deepEqual(result, { installed: 'com.example.app', version: '4.2' });
  assert.equal(h.state.proposals[0].ip, '192.0.2.50');
  assert.match(h.state.proposals[0].detail, /Sample app.apk\ncom.example.app\nVersion 4.2 \(code 42\)/);
  assert.notEqual(h.state.copies[0], h.state.file);
  if (process.platform !== 'win32') assert.equal(h.state.copyMode, 0o600);
  assert.equal(h.state.verified, 3);
  assert.deepEqual(h.state.progress, ['Reading selected APK...', 'Installing com.example.app on 192.0.2.50...', 'Verifying installed version...']);
  assert.equal(h.state.calls.some(args => args.includes('am') || args.includes('-d') || args.includes('uninstall')), false);
  assert.equal(fs.existsSync(h.state.copies[0]), false);
});

test('canceling either picker or review performs no installation and removes its private copy', async t => {
  for (const picker of [true, false]) {
    const h = harness(t);
    if (picker) h.state.file = null;
    else h.state.accepted = false;
    assert.deepEqual(await h.install(), { cancelled: true });
    assert.equal(h.state.calls.some(args => args.includes('install')), false);
    for (const copy of h.state.copies) assert.equal(fs.existsSync(copy), false);
  }
});

test('keeps same or newer installed versions, rejects splits, incompatible Android and unsafe identities', async t => {
  for (const [change, message] of [
    [s => { s.installed = 43n; }, /newer version/],
    [s => { s.installed = 42n; }, /already installed/],
    [s => { s.archive.split = true; }, /split APK/],
    [s => { s.archive.minSdk = 35; }, /requires Android API 35/],
    [s => { s.archive.package = 'com.example;evil'; }, /package or version/],
  ]) {
    const h = harness(t); change(h.state);
    await assert.rejects(h.install(), message);
    assert.equal(h.state.proposals.length, 0);
    assert.equal(h.state.calls.some(args => args.includes('install')), false);
    for (const copy of h.state.copies) assert.equal(fs.existsSync(copy), false);
  }
});

test('rejects a changed TV or an app replaced during review', async t => {
  for (const changed of ['tv', 'app']) {
    const h = harness(t);
    if (changed === 'tv') h.state.offline = true;
    else h.state.confirm = () => { h.state.installed = 10n; };
    await assert.rejects(h.install(), changed === 'tv' ? /TV changed/ : /changed during review/);
    assert.equal(h.state.calls.some(args => args.includes('install')), false);
    assert.equal(fs.existsSync(h.state.copies[0]), false);
  }
});

test('reports signature, storage, split and install verification failures without uninstalling', async t => {
  for (const [failure, expected] of [
    ['INSTALL_FAILED_UPDATE_INCOMPATIBLE', /signing certificate/],
    ['INSTALL_FAILED_VERSION_DOWNGRADE', /newer version/],
    ['INSTALL_FAILED_INSUFFICIENT_STORAGE', /free storage/],
    ['INSTALL_FAILED_MISSING_SPLIT', /standalone APK/],
    ['INSTALL_FAILED_NO_MATCHING_ABIS', /TV processor/],
    ['INSTALL_FAILED_OLDER_SDK', /newer Android/],
  ]) {
    const h = harness(t); h.state.installed = 40n; h.state.failure = failure;
    await assert.rejects(h.install(), expected);
    assert.equal(h.state.installed, 40n);
    assert.equal(h.state.calls.some(args => args.includes('uninstall')), false);
    assert.equal(fs.existsSync(h.state.copies[0]), false);
  }
  const h = harness(t); h.state.unverified = true;
  await assert.rejects(h.install(), /expected version/);
});

test('rejects archives and symbolic links before parsing or contacting a TV', async t => {
  const h = harness(t);
  for (const name of ['archive.apks', 'shortcut.apk']) {
    const target = path.join(path.dirname(h.state.file), name);
    if (name.endsWith('.apks')) fs.writeFileSync(target, Buffer.alloc(32));
    else fs.symlinkSync(h.state.file, target);
    h.state.file = target;
    await assert.rejects(h.install(), /standalone APK/);
  }
  assert.equal(h.state.calls.length, 0);
  assert.equal(h.state.copies.length, 0);
});


test('installs the reviewed snapshot when the original file changes during confirmation', async t => {
  const h = harness(t);
  h.state.confirm = () => fs.writeFileSync(h.state.file, Buffer.alloc(32, 1));
  assert.deepEqual(await h.install(), { installed: 'com.example.app', version: '4.2' });
  assert.equal(fs.existsSync(h.state.copies[0]), false);
});

test('rejects installer failure output even when the process exits successfully', async t => {
  const h = harness(t); h.state.output = 'Failure [INSTALL_FAILED_INSUFFICIENT_STORAGE]';
  await assert.rejects(h.install(), /free storage/);
  assert.equal(fs.existsSync(h.state.copies[0]), false);
});
