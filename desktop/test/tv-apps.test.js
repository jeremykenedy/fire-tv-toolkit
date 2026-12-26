import test from 'node:test';
import assert from 'node:assert/strict';
import { tvApps } from '../tv-apps.js';

const ip = '192.0.2.50';
const pkg = 'com.example.player';

test('lists enabled user apps in package order and removes duplicate or unsafe names', async () => {
  const apps = tvApps('fixture', async (file, args, options) => {
    assert.equal(file, 'fixture');
    assert.deepEqual(args, ['-s', ip + ':5555', 'shell', 'pm', 'list', 'packages', '-3', '-e']);
    assert.equal(options.timeout, 30000);
    return { stdout: 'package:com.example.z\npackage:' + pkg + '\npackage:' + pkg + '\npackage:bad;name\n' };
  });
  assert.deepEqual(await apps(ip, { operation: 'list' }), { packages: [pkg, 'com.example.z'] });
});

test('opens a resolved TV launcher activity and quotes inner activity classes', async () => {
  const commands = [];
  const apps = tvApps('fixture', async (_, args) => {
    commands.push(args.slice(3));
    if (args[3] === 'pm') return { stdout: 'package:' + pkg };
    if (args[3] === 'cmd') return { stdout: 'priority=0\n' + pkg + '/.Main$Activity\n' };
    return { stdout: 'Status: ok\nActivity: ' + pkg + '/.Main$Activity\n' };
  });
  assert.deepEqual(await apps(ip, { operation: 'open', pkg }), { opened: pkg });
  assert.equal(commands.length, 3);
  assert.deepEqual(commands[2], ['am', 'start', '-W', '-n', "'com.example.player/.Main$Activity'"]);
  assert.ok(commands[1].includes('android.intent.category.LEANBACK_LAUNCHER'));
});

test('falls back to the standard Android launcher and rejects a service-only app', async () => {
  let android = true;
  const apps = tvApps('fixture', async (_, args) => {
    if (args[3] === 'pm') return { stdout: 'package:' + pkg };
    if (args[3] === 'am') return { stdout: 'Status: ok' };
    return { stdout: android && args.includes('android.intent.category.LAUNCHER')
      ? pkg + '/com.example.Main' : 'No activity found' };
  });
  assert.deepEqual(await apps(ip, { operation: 'open', pkg }), { opened: pkg });
  android = false;
  await assert.rejects(apps(ip, { operation: 'open', pkg }), /no TV or Android launcher/);
});

test('refuses removed packages, command fragments and activities belonging to another app', async () => {
  const calls = [];
  const apps = tvApps('fixture', async (_, args) => {
    calls.push(args);
    return { stdout: args[3] === 'pm' ? 'package:' + pkg : 'com.other/.Main\n' + pkg + '/.Main;other' };
  });
  for (const value of ['com.other', pkg + ';other', null])
    await assert.rejects(apps(ip, { operation: 'open', pkg: value }), /no longer enabled/);
  assert.equal(calls.length, 3);
  await assert.rejects(apps(ip, { operation: 'open', pkg }), /no TV or Android launcher/);
  assert.equal(calls.some(args => args[3] === 'am'), false);
});

test('reports listing, connection and launch errors without claiming success', async () => {
  await assert.rejects(tvApps('fixture', async () => ({ stdout: 'Error: package manager unavailable' }))(ip, { operation: 'list' }), /could not list/);
  await assert.rejects(tvApps('fixture', async () => { throw new Error('offline'); })(ip, { operation: 'list' }), /Cannot reach/);
  const apps = tvApps('fixture', async (_, args) => ({ stdout: args[3] === 'pm' ? 'package:' + pkg
    : args[3] === 'cmd' ? pkg + '/.Main' : 'Error type 3\nError: Activity not found' }));
  await assert.rejects(apps(ip, { operation: 'open', pkg }), /could not open/);
  await assert.rejects(apps(ip, { operation: 'remove', pkg }), /supported app action/);
});
