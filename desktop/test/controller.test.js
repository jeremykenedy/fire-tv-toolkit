import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createController } from '../controller.js';
import { FIRE_IPTV, OWNTV } from 'fire-tv-toolkit/src/iptv-registry.js';
import { SCREENSAVERS } from 'fire-tv-toolkit/src/screensaver-registry.js';
import { FIRE_TV_UI } from 'fire-tv-toolkit/src/launcher-registry.js';

const aerial = SCREENSAVERS.find((entry) => entry.id === 'aerial');

function harness(t) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'firetv-controller-'));
  t.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));
  const writes = [];
  const progress = [];
  const baselines = new Map();
  const state = {
    online: true,
    alexa: false,
    sleep: 1200000,
    screensaver: 300000,
    directory: '',
    active: aerial.dreamComponent,
  };
  const api = {
    TIMEOUTS: [{ id: 'sleep' }, { id: 'screensaver' }],
    isValidIp: (value) =>
      /^(\d{1,3}\.){3}\d{1,3}$/.test(value.trim()) &&
      value
        .trim()
        .split('.')
        .every((part) => Number(part) <= 255),
    isAdbInstalled: async () => true,
    connect: async () => {},
    isReachable: async () => state.online,
    deviceInfo: async (ip) => ({
      model: 'Test Fire TV',
      serial: `serial:${ip}`,
      android: '11',
    }),
    setConfigDirectory: (directory) => {
      state.directory = directory;
    },
    saveIp: (ip) =>
      fs.writeFileSync(path.join(state.directory, '.env'), `FIRE_TV_IP=${ip}`),
    listPackages: async () => [aerial.pkg],
    getActiveScreensaver: async () => state.active,
    isAlexaFixEnabled: async () => state.alexa,
    getTimeoutMs: async (_ip, definition) => state[definition.id],
    hasFactoryBaseline: (id) => baselines.has(`${state.directory}:${id}`),
    saveFactoryBaseline: (id, value) =>
      baselines.set(`${state.directory}:${id}`, value),
    getFactoryBaseline: (id) =>
      baselines.get(`${state.directory}:${id}`) ?? null,
    launcherState: async () => ({ home: 'amazon' }),
    guardState: () => ({ on: false }),
    setAlexaFix: async (ip, value) => {
      writes.push({ type: 'alexa', ip, value });
      state.alexa = value;
      return value;
    },
    findTimeoutById: (id) =>
      api.TIMEOUTS.find((definition) => definition.id === id),
    setTimeoutMs: async (ip, definition, value) => {
      writes.push({ type: 'timeout', ip, id: definition.id, value });
      state[definition.id] = value;
      return { applied: true };
    },
    uninstallPackage: async (ip, pkg) => {
      writes.push({ type: 'uninstall', ip, pkg });
      return true;
    },
    readOptimizeState: async () => ({}),
    planOptimizations: () => [
      { id: 'alexa-fix', label: 'Enable Alexa', to: '1' },
    ],
    applyOptimizations: async (ip, changes) => {
      writes.push({ type: 'optimize', ip, changes });
      return changes.map((change) => ({ change, ok: true }));
    },
  };
  const controller = createController({
    dataDir,
    api,
    onProgress: (text) => progress.push(text),
    files: (...args) => api.files(...args),
    apps: (...args) => api.apps(...args),
    installApk: (...args) => api.installApk(...args),
    capture: (...args) => api.capture(...args),
    executeShell: (...args) => api.executeShell(...args),
  });
  return { controller, api, state, writes, progress, dataDir, baselines };
}

test('connecting reads state and preserves the first captured timer values', async (t) => {
  const h = harness(t);
  const result = await h.controller.connect('192.168.1.10');
  assert.equal(result.device.model, 'Test Fire TV');
  assert.equal(
    result.screensavers.find((entry) => entry.id === 'aerial').active,
    true,
  );
  assert.match(
    result.screensavers.find((entry) => entry.id === 'twilight-hearth').description,
    /Recorded wood fire/,
  );
  assert.equal(
    result.screensavers.find((entry) => entry.id === 'amazon').description,
    '',
  );
  assert.deepEqual(h.writes, []);
  const originalDirectory = h.state.directory;
  h.state.sleep = 60000;
  await h.controller.refresh();
  assert.equal(h.baselines.get(`${originalDirectory}:sleep`), 1200000);
  const initial = h.controller.initial();
  assert.equal(initial.savedIp, '192.168.1.10');
  assert.equal(initial.advanced, false);
  assert.equal(initial.profiles.length, 1);
  assert.equal(initial.profiles[0].ip, '192.168.1.10');
  await h.controller.connect('192.168.1.11');
  assert.notEqual(h.state.directory, originalDirectory);
  assert.equal(h.baselines.get(`${h.state.directory}:sleep`), 60000);
});

test('a declined native confirmation performs no writes', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  let proposal;
  const result = await h.controller.action(
    { type: 'alexa', value: true, ip: '192.168.1.99' },
    async (value) => {
      proposal = value;
      return false;
    },
  );
  assert.deepEqual(result, { cancelled: true });
  assert.equal(proposal.ip, '192.168.1.10');
  assert.deepEqual(h.writes, []);
});

test('switching a saved TV clears the previous action target without contacting either TV', async t => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  const oldDirectory = h.state.directory;
  const currentId = h.controller.initial().activeProfileId;
  const connect = t.mock.method(h.api, 'connect');
  const reach = t.mock.method(h.api, 'isReachable');
  const saved = await h.controller.profiles({ operation: 'save', profile: {
    name: 'Bedroom', ip: '192.168.1.11',
  } });
  assert.equal(saved.disconnected, true);
  assert.equal(h.controller.isConnected(), false);
  assert.equal(connect.mock.callCount(), 0);
  assert.equal(reach.mock.callCount(), 0);
  await assert.rejects(h.controller.action({ type: 'alexa', value: true }, async () => true), /Connect/);
  assert.deepEqual(h.writes, []);
  await h.controller.profiles({ operation: 'select', id: currentId });
  assert.equal(h.controller.isConnected(), false);
  await h.controller.connect('192.168.1.10');
  assert.equal(h.state.directory, oldDirectory);
  assert.equal(h.baselines.get(`${oldDirectory}:sleep`), 1200000);
});

test('renaming the connected TV preserves its connection; removing it clears the target', async t => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  const id = h.controller.initial().activeProfileId;
  const result = await h.controller.profiles({ operation: 'save', profile: {
    id, name: 'Main TV', ip: '192.168.1.10',
  } });
  assert.equal(result.disconnected, false);
  assert.equal(h.controller.isConnected(), true);
  const removed = await h.controller.profiles({ operation: 'remove', id });
  assert.equal(removed.disconnected, true);
  assert.equal(h.controller.isConnected(), false);
  assert.equal(h.controller.initial().savedIp, '');
  assert.deepEqual(h.writes, []);
});

test('a TV at a new address retains the same hardware-specific restoration history', async t => {
  const h = harness(t);
  h.api.deviceInfo = async () => ({ model: 'Test Fire TV', serial: 'same-hardware', android: '11' });
  await h.controller.connect('192.168.1.10');
  const directory = h.state.directory;
  const id = h.controller.initial().activeProfileId;
  await h.controller.profiles({ operation: 'save', profile: {
    id, name: 'Main TV', ip: '192.168.1.11',
  } });
  h.state.sleep = 60000;
  await h.controller.connect('192.168.1.11');
  assert.equal(h.state.directory, directory);
  assert.equal(h.baselines.get(`${directory}:sleep`), 1200000);
  assert.equal(h.controller.initial().profiles.length, 1);
});

test('manual address edits disconnect locally and unsupported profile requests do nothing', async t => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  const before = h.controller.initial();
  for (const request of [null, [], { operation: 'run' }])
    await assert.rejects(h.controller.profiles(request), /supported/);
  assert.deepEqual(h.controller.initial(), before);
  await h.controller.profiles({ operation: 'disconnect' });
  assert.equal(h.controller.isConnected(), false);
  assert.deepEqual(h.controller.initial(), before);
  assert.deepEqual(h.writes, []);
});

test('a failed local connection save cannot leave an undisplayed TV as the action target', async t => {
  const h = harness(t);
  t.mock.method(fs, 'renameSync', () => { throw new Error('Disk unavailable'); });
  await assert.rejects(h.controller.connect('192.168.1.10'), /Disk unavailable/);
  assert.equal(h.controller.isConnected(), false);
  await assert.rejects(h.controller.refresh(), /Connect/);
});

test('Fire TV UI is recommended and needs its own package without legacy Home Redirect', async t => {
  const h = harness(t);
  let home = 'amazon';
  h.api.listPackages = async () => [FIRE_TV_UI.pkg];
  h.api.launcherState = async () => ({ home, uiHomeSupported: true });
  h.api.useHome = async (_ip, id) => { home = id; return true; };
  h.api.installLauncherApp = async () => { throw new Error('Unexpected installation'); };
  const connected = await h.controller.connect('192.168.1.10');
  assert.equal(connected.launchers[0].id, FIRE_TV_UI.id);
  assert.equal(connected.launchers[0].recommended, true);
  assert.equal(connected.launchers[0].ready, true);
  assert.equal(connected.homeRedirectInstalled, false);
  const result = await h.controller.assistant({ mode: 'setup', home: FIRE_TV_UI.id,
    screensaver: 'keep', ownTv: false, fireIptv: false }, async () => true);
  assert.equal(result.state.home, FIRE_TV_UI.id);
});

test('an older Fire TV UI remains detected but cannot be selected before its update', async t => {
  const h = harness(t);
  h.api.listPackages = async () => [FIRE_TV_UI.pkg];
  h.api.launcherState = async () => ({ home: FIRE_TV_UI.id, uiHomeSupported: false });
  const result = await h.controller.connect('192.168.1.10');
  assert.equal(result.home, FIRE_TV_UI.id);
  assert.equal(result.launchers[0].installed, true);
  assert.equal(result.launchers[0].ready, false);
  assert.equal(result.launchers[0].requiresUpdate, true);
  assert.equal(result.homeChangesSupported, false);
  assert.equal(result.launchers.every(launcher => !launcher.ready), true);
});

test('actions target the connected TV and verify the resulting state', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  const result = await h.controller.action(
    { type: 'alexa', value: true, ip: '192.168.1.99' },
    async () => true,
  );
  assert.equal(result.state.alexaEnabled, true);
  assert.deepEqual(h.writes, [
    { type: 'alexa', ip: '192.168.1.10', value: true },
  ]);
});

test('unsupported tasks, IDs and timer values are rejected before confirmation', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  let confirmations = 0;
  for (const request of [
    null,
    { type: 'shell', value: 'rm' },
    { type: 'install-screensaver', id: '../../other' },
    { type: 'home', id: 'other' },
    { type: 'timeout', id: 'sleep', value: -1 },
    { type: 'timeout', id: 'screensaver', value: 0 },
    { type: 'timeout', id: 'sleep', value: '60000' },
    { type: 'timeout', id: 'sleep', value: Infinity },
    { type: 'alexa', value: 'true' },
  ]) {
    await assert.rejects(
      h.controller.action(request, async () => {
        confirmations++;
        return true;
      }),
    );
  }
  assert.equal(confirmations, 0);
  assert.deepEqual(h.writes, []);
});

test('a pending action prevents a second action or a device switch', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  let approve;
  let opened;
  const ready = new Promise((resolve) => {
    opened = resolve;
  });
  const pending = h.controller.action({ type: 'alexa', value: true }, () => {
    opened();
    return new Promise((resolve) => {
      approve = resolve;
    });
  });
  await ready;
  await assert.rejects(h.controller.connect('192.168.1.11'), /current task/);
  await assert.rejects(h.controller.profiles({ operation: 'save', profile: {
    name: 'Another TV', ip: '192.168.1.11',
  } }), /current task/);
  await assert.rejects(
    h.controller.action({ type: 'alexa', value: false }, async () => true),
    /current task/,
  );
  approve(false);
  await pending;
  assert.equal((await h.controller.refresh()).device.ip, '192.168.1.10');
});

test('a dropped connection after confirmation prevents the write', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  await assert.rejects(
    h.controller.action({ type: 'alexa', value: true }, async () => {
      h.state.online = false;
      return true;
    }),
    /disconnected/,
  );
  assert.equal(h.controller.isConnected(), false);
  assert.deepEqual(h.writes, []);
});

test('a rejected device setting is never reported as complete', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  h.api.setAlexaFix = async () => false;
  await assert.rejects(
    h.controller.action({ type: 'alexa', value: true }, async () => true),
    (error) => {
      assert.match(error.message, /did not save/);
      assert.equal(error.state.alexaEnabled, false);
      return true;
    },
  );
  assert.equal(
    h.progress.some((text) => text.includes('complete.')),
    false,
  );
});

test('the active screensaver cannot be removed', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  await assert.rejects(
    h.controller.action(
      { type: 'remove-screensaver', id: aerial.id },
      async () => true,
    ),
    /another screensaver/,
  );
  assert.deepEqual(h.writes, []);
});

test('a setting reverted before the final readback never reports completion', async (t) => {
  for (const type of ['timeout', 'alexa']) {
    await t.test(type, async (t) => {
      const h = harness(t);
      await h.controller.connect('192.168.1.10');
      h.api.setTimeoutMs = async () => ({ applied: true });
      h.api.setAlexaFix = async () => true;
      const request =
        type === 'timeout'
          ? { type, id: 'screensaver', value: 360000 }
          : { type, value: true };
      await assert.rejects(
        h.controller.action(request, async () => true),
        (error) => {
          assert.match(error.message, /before verification/);
          assert.equal(error.state.screensaverMs, 300000);
          assert.equal(error.state.alexaEnabled, false);
          return true;
        },
      );
      assert.equal(
        h.progress.some((text) => text.includes('complete.')),
        false,
      );
    });
  }
});

test('resetting timers restores captured values', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  await h.controller.action(
    { type: 'timeout', id: 'sleep', value: 0 },
    async () => true,
  );
  await h.controller.action({ type: 'reset-timeouts' }, async () => true);
  assert.equal(h.state.sleep, 1200000);
  assert.equal(h.writes.filter((write) => write.type === 'timeout').length, 3);
});

test('timer changes accept the supported ceiling and reject values above it', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  const ceiling = 35_791 * 60_000;
  const result = await h.controller.action(
    { type: 'timeout', id: 'screensaver', value: ceiling },
    async () => true,
  );
  assert.equal(result.state.screensaverMs, ceiling);
  await assert.rejects(
    h.controller.action(
      { type: 'timeout', id: 'screensaver', value: ceiling + 1 },
      async () => true,
    ),
    /valid timeout/,
  );
  assert.equal(h.writes.length, 1);
});

test('optimization changes are computed from the TV and ignore supplied commands', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  await h.controller.action(
    { type: 'optimize', changes: [{ id: 'arbitrary', to: 'bad' }] },
    async () => true,
  );
  assert.deepEqual(h.writes[0].changes, [
    { id: 'alexa-fix', label: 'Enable Alexa', to: '1' },
  ]);
});

test('an incomplete connection leaves every action unavailable', async (t) => {
  const h = harness(t);
  h.api.listPackages = async () => {
    throw new Error('Read failed');
  };
  await assert.rejects(h.controller.connect('192.168.1.10'), /Read failed/);
  assert.equal(h.controller.isConnected(), false);
  await assert.rejects(
    h.controller.action({ type: 'alexa', value: true }, async () => true),
    /Connect/,
  );
  assert.deepEqual(h.writes, []);
});

test('advanced tools default off, require approval and persist only after approval', async (t) => {
  const h = harness(t);
  assert.equal(h.controller.initial().advanced, false);
  await assert.rejects(h.controller.shell('id'), /Enable Advanced/);
  assert.deepEqual(await h.controller.setAdvanced(true, async () => false), {
    advanced: false,
    cancelled: true,
  });
  assert.equal(
    fs.existsSync(path.join(h.dataDir, 'desktop-settings.json')),
    false,
  );
  await h.controller.setAdvanced(true, async () => true);
  assert.equal(
    createController({ dataDir: h.dataDir, api: h.api }).initial().advanced,
    true,
  );
  await h.controller.setAdvanced(false, () => {
    throw new Error('Disabling must not ask');
  });
  await assert.rejects(h.controller.shell('id'), /Enable Advanced/);
  assert.equal(
    createController({ dataDir: h.dataDir, api: h.api }).initial().advanced,
    false,
  );
});

test('TV commands use the connected target and lock other tasks until stopped', async (t) => {
  const h = harness(t);
  await h.controller.setAdvanced(true, async () => true);
  await assert.rejects(h.controller.shell('id'), /Connect/);
  await h.controller.connect('192.168.1.10');
  for (const command of ['', 'x'.repeat(8193), null, 'id\0'])
    await assert.rejects(h.controller.shell(command), /Enter a command/);
  let ready;
  const started = new Promise((resolve) => {
    ready = resolve;
  });
  h.api.executeShell = async (ip, command, { signal }) => {
    assert.equal(ip, '192.168.1.10');
    assert.equal(command, 'id; getprop ro.product.model');
    ready();
    await new Promise((resolve) =>
      signal.addEventListener('abort', resolve, { once: true }),
    );
    return { code: null, stopped: 'stopped' };
  };
  const pending = h.controller.shell('id; getprop ro.product.model');
  await started;
  await assert.rejects(
    h.controller.setAdvanced(false, async () => true),
    /current task/,
  );
  await assert.rejects(h.controller.connect('192.168.1.11'), /current task/);
  assert.equal(h.controller.stopShell(), true);
  assert.equal((await pending).stopped, 'stopped');
  assert.equal(h.controller.stopShell(), false);
  assert.equal(h.controller.isBusy(), false);
  h.state.online = false;
  await assert.rejects(h.controller.shell('id'), /disconnected/);
});

const setup = {
  mode: 'setup',
  screensaver: 'keep',
  home: 'keep',
  ownTv: false,
  optimize: false,
};

test('stopping during the reachability check prevents the command from starting', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  await h.controller.setAdvanced(true, async () => true);
  let reachable;
  h.api.isReachable = () =>
    new Promise((resolve) => {
      reachable = resolve;
    });
  h.api.executeShell = () => {
    throw new Error('The command must not start');
  };
  const pending = h.controller.shell('id');
  assert.equal(h.controller.stopShell(), true);
  reachable(true);
  assert.equal((await pending).stopped, 'stopped');
  assert.equal(h.controller.isBusy(), false);
});

test('guided setup reviews changes once, respects cancellation and applies selections in order', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  const request = { ...setup, optimize: true, alexa: false, sleepMs: 1800000 };
  let proposal;
  assert.deepEqual(
    await h.controller.assistant(request, async (value) => {
      proposal = value;
      return false;
    }),
    { cancelled: true },
  );
  assert.match(proposal.detail, /Optimize for screensavers/);
  assert.match(proposal.detail, /30 minutes/);
  assert.match(proposal.detail, /Disable Alexa/);
  assert.equal(proposal.ip, '192.168.1.10');
  assert.deepEqual(h.writes, []);
  let confirmations = 0;
  const result = await h.controller.assistant(request, async () => {
    confirmations++;
    return true;
  });
  assert.equal(confirmations, 1);
  assert.deepEqual(
    h.writes.map((write) => write.type),
    ['optimize', 'timeout', 'alexa'],
  );
  assert.equal(result.state.sleepMs, 1800000);
  assert.equal(result.state.alexaEnabled, false);
  assert.match(result.message, /3 changes verified/);
});

test('guided setup installs before activation and reports a failed step without running later changes', async (t) => {
  const h = harness(t);
  const entry = SCREENSAVERS.find((entry) => entry.id === 'aquarium-4k');
  let installed = false;
  h.api.downloadApk = async (selected) => {
    assert.equal(selected.id, entry.id);
    return '/download/verified.apk';
  };
  h.api.installApk = async () => {
    installed = true;
    h.writes.push({ type: 'install' });
  };
  h.api.removeDownload = () => {};
  h.api.listPackages = async () =>
    installed ? [aerial.pkg, entry.pkg] : [aerial.pkg];
  h.api.setActiveScreensaver = async (_ip, component) => {
    h.state.active = component;
    h.writes.push({ type: 'activate' });
  };
  await h.controller.connect('192.168.1.10');
  const result = await h.controller.assistant(
    { ...setup, screensaver: entry.id },
    async () => true,
  );
  assert.deepEqual(
    h.writes.map((write) => write.type),
    ['install', 'activate'],
  );
  assert.equal(
    result.state.screensavers.find((item) => item.id === entry.id).active,
    true,
  );
  h.writes.length = 0;
  h.api.setTimeoutMs = async () => ({ applied: false });
  await assert.rejects(
    h.controller.assistant(
      { ...setup, sleepMs: 1800000, alexa: true },
      async () => true,
    ),
    (error) => {
      assert.match(error.message, /0 of 2 changes completed/);
      assert.match(error.message, /Remaining changes were not run/);
      assert.equal(error.state.alexaEnabled, false);
      return true;
    },
  );
  assert.deepEqual(h.writes, []);
});

test('the updater only accepts installed supported apps and preserves app selection', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  for (const request of [
    {
      mode: 'update',
      screensavers: ['aquarium-4k'],
      launchers: [],
      ownTv: false,
    },
    { mode: 'update', screensavers: [], launchers: ['bad'], ownTv: false },
    { mode: 'update', screensavers: [], launchers: [], ownTv: true },
    { ...setup, home: 'bad' },
    { ...setup, sleepMs: -1 },
  ])
    await assert.rejects(
      h.controller.assistant(request, () => {
        throw new Error('Must validate first');
      }),
      /Choose|Install|valid/,
    );
  h.api.downloadApk = async (entry) => {
    assert.equal(entry.id, aerial.id);
    return '/download/verified.apk';
  };
  h.api.installApk = async (ip) => h.writes.push({ type: 'install', ip });
  h.api.removeDownload = () => {};
  const result = await h.controller.assistant(
    {
      mode: 'update',
      screensavers: [aerial.id, aerial.id],
      launchers: [],
      ownTv: false,
    },
    async () => true,
  );
  assert.deepEqual(h.writes, [{ type: 'install', ip: '192.168.1.10' }]);
  assert.equal(
    result.state.screensavers.find((entry) => entry.id === aerial.id).active,
    true,
  );
  assert.equal(result.state.sleepMs, 1200000);
});

test('the guided updater reviews and applies optional settings with the selected app updates', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  let proposal;
  const result = await h.controller.assistant(
    {
      mode: 'update',
      screensavers: [],
      launchers: [],
      ownTv: false,
      sleepMs: 1800000,
      alexa: true,
    },
    async (value) => {
      proposal = value;
      return true;
    },
  );
  assert.match(proposal.detail, /30 minutes/);
  assert.match(proposal.detail, /Enable Alexa/);
  assert.deepEqual(
    h.writes.map((write) => write.type),
    ['timeout', 'alexa'],
  );
  assert.equal(result.state.sleepMs, 1800000);
  assert.equal(result.state.alexaEnabled, true);
});


test('fire-iptv setup installs the pinned player, opens it and preserves OwnTV', async (t) => {
  const h = harness(t);
  const installed = [OWNTV.pkg];
  h.api.listPackages = async () => [...installed];
  h.api.downloadApk = async (entry) => {
    assert.equal(entry.id, FIRE_IPTV.id);
    return '/private/test-fire-iptv.apk';
  };
  h.api.installApk = async (ip, file) => {
    h.writes.push({ ip, file });
    installed.push(FIRE_IPTV.pkg);
  };
  const removed = [];
  h.api.removeDownload = (file) => removed.push(file);
  h.api.openApp = async (_ip, pkg) => pkg === FIRE_IPTV.pkg;
  await h.controller.connect('192.168.1.10');
  const result = await h.controller.assistant(
    { ...setup, fireIptv: true }, async () => true,
  );
  assert.equal(result.state.fireIptvInstalled, true);
  assert.equal(result.state.ownTvInstalled, true);
  assert.deepEqual(removed, ['/private/test-fire-iptv.apk']);
  assert.equal(h.writes.length, 1);
  await h.controller.assistant({ ...setup, fireIptv: true }, async () => true);
  assert.equal(h.writes.length, 1);
});

test('fire-iptv download rejection prevents desktop installation and launch', async (t) => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  h.api.downloadApk = async () => { throw new Error('Checksum mismatch'); };
  h.api.installApk = async () => { throw new Error('Must not install'); };
  h.api.openApp = async () => { throw new Error('Must not launch'); };
  await assert.rejects(
    h.controller.action({ type: 'install-fire-iptv' }, async () => true),
    /Checksum mismatch/,
  );
  assert.deepEqual(h.writes, []);
});

test('published updates stay scoped to the checked TV and require confirmation', async (t) => {
  const h = harness(t);
  h.api.checkAppUpdates = async (ip) => [{id:'aquarium-live',name:'Aquarium Live',status:'checked',ip}];
  h.api.installAppUpdate = async (ip,row) => {h.writes.push({ip,id:row.id});return {message:'verified'};};
  await h.controller.connect('192.168.1.10');
  await assert.rejects(h.controller.installCheckedUpdate('aquarium-live',async()=>true),/Check published/);
  const checked = await h.controller.checkUpdates();
  assert.equal(checked.ip,'192.168.1.10');
  assert.equal((await h.controller.installCheckedUpdate('aquarium-live',async()=>false)).cancelled,true);
  assert.equal(h.writes.length,0);
  await assert.rejects(h.controller.installCheckedUpdate('unknown',async()=>true),/checked update/);
  await h.controller.installCheckedUpdate('aquarium-live',async()=>true);
  assert.deepEqual(h.writes,[{ip:'192.168.1.10',id:'aquarium-live'}]);
  await h.controller.connect('192.168.1.11');
  await assert.rejects(h.controller.installCheckedUpdate('aquarium-live',async()=>true),/Check published/);
});


test('a failed update recheck discards the previous install choices', async (t) => {
  const h = harness(t);
  h.api.checkAppUpdates = async () => [{ id: 'aquarium-live', name: 'Aquarium Live' }];
  h.api.installAppUpdate = async () => { throw new Error('Must not install an outdated choice'); };
  await h.controller.connect('192.168.1.10');
  await h.controller.checkUpdates();
  h.api.checkAppUpdates = async () => { throw new Error('GitHub unavailable'); };
  await assert.rejects(h.controller.checkUpdates(), /GitHub unavailable/);
  await assert.rejects(
    h.controller.installCheckedUpdate('aquarium-live', async () => {
      throw new Error('Must not confirm an outdated choice');
    }),
    /Check published updates for this TV first/,
  );
});

test('source UI preflight follows the connected named TV and preserves its profile and Home choices', async t => {
  const h = harness(t);
  await assert.rejects(h.controller.sourceUiPreflight(), /Connect/);
  const ip = '192.168.1.10';
  await h.controller.connect(ip);
  const profile = h.controller.initial().profiles[0];
  await h.controller.profiles({ operation: 'save', profile: { ...profile, name: 'Living room' } });
  h.api.preflightIndependentUi = async target => ({ target: { ip: target, serial: `serial:${target}` },
    currentHome: 'ltv', installationAllowed: false, blockers: ['Production acceptance pending'] });
  const file = path.join(h.dataDir, 'tv-profiles.json');
  const before = fs.readFileSync(file, 'utf8');
  const result = await h.controller.sourceUiPreflight();
  assert.equal(result.profileName, 'Living room');
  assert.equal(result.target.ip, ip);
  assert.equal(result.currentHome, 'ltv');
  assert.equal(result.installationAllowed, false);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  assert.deepEqual(h.writes, []);
  await h.controller.profiles({ operation: 'save', profile: { name: 'Bedroom', ip: '192.168.1.11' } });
  await assert.rejects(h.controller.sourceUiPreflight(), /Connect/);
  await h.controller.connect('192.168.1.11');
  assert.equal((await h.controller.sourceUiPreflight()).profileName, 'Bedroom');
});

test('source UI preflight rejects changed identity and disconnects stale targets', async t => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  h.api.preflightIndependentUi = async ip => ({ target: { ip, serial: 'another-TV' } });
  await assert.rejects(h.controller.sourceUiPreflight(), /identity changed/);
  assert.equal(h.controller.isConnected(), false);
  assert.deepEqual(h.writes, []);
});

test('source UI preflight holds the existing task lock and rejects disconnected TVs', async t => {
  const h = harness(t);
  await h.controller.connect('192.168.1.10');
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  h.api.preflightIndependentUi = async ip => {
    await pending;
    return { target: { ip, serial: `serial:${ip}` } };
  };
  const checking = h.controller.sourceUiPreflight();
  await assert.rejects(h.controller.profiles({ operation: 'disconnect' }), /current task/);
  release();
  await checking;
  h.state.online = false;
  await assert.rejects(h.controller.sourceUiPreflight(), /disconnected/);
  assert.deepEqual(h.writes, []);
});

test('Install all skips installed screensavers and retries only unfinished installs', async (t) => {
  const h = harness(t);
  const [first, second] = SCREENSAVERS.filter((entry) => entry !== aerial && !entry.installWarning);
  const installed = new Set(SCREENSAVERS.map((entry) => entry.pkg));
  installed.delete('com.androsaver');
  installed.delete(first.pkg);
  installed.delete(second.pkg);
  h.api.listPackages = async () => [...installed];
  h.api.downloadApk = async (entry) => entry.pkg;
  h.api.removeDownload = () => {};
  h.api.installApk = async (ip, pkg) => {
    h.writes.push(pkg);
    if (h.writes.length !== 2) installed.add(pkg);
  };
  await h.controller.connect('192.168.1.10');
  const install = (confirm) => h.controller.assistant({ mode: 'install-screensavers' }, confirm);
  assert.ok((await install(({ title, ip }) => {
    assert.match(title, /2 missing/);
    assert.equal(ip, '192.168.1.10');
    return false;
  })).cancelled);
  assert.deepEqual(h.writes, []);
  await assert.rejects(install(() => true), /1 of 2 changes completed/);
  const result = await install(() => true);
  assert.ok(result.state.screensavers.every((entry) => !entry.downloadable || entry.installed));
  assert.ok(result.state.screensavers.find((entry) => entry.id === aerial.id).active);
  await install(() => assert.fail('No installs left to confirm'));
  assert.deepEqual(h.writes, [first.pkg, second.pkg, second.pkg]);
});

test('only capture from the connected TV while its identity matches', async t => {
  const { controller, api } = harness(t);
  api.capture = async (ip, seconds) => ({ ip, seconds });
  await assert.rejects(controller.capture(0), /Connect/);
  await controller.connect('192.168.1.9');
  assert.deepEqual(await controller.capture(5), { ip: '192.168.1.9', seconds: 5 });
  api.deviceInfo = async () => ({ serial: 'another TV' });
  await assert.rejects(controller.capture(0), /changed/);
  assert.equal(controller.isConnected(), false);
});

test('confirm a saver change, reject stale values and verify the saved option', async t => {
  const { api, dataDir } = harness(t);
  let value = 'night';
  const writes = [];
  const controls = {
    read: async () => [{ key:'sky', title:'Sky', value, choices:['local time','sun','night'] }],
    write: async (ip, pkg, option, next) => {
      writes.push([ip, pkg, option.key, next]);
      value = next;
    },
  };
  const controller = createController({ api, dataDir, saverControls: controls });
  await controller.connect('192.0.2.10');
  const request = { id:'koi-pond', operation:'set', key:'sky', previous:'night', value:'local time' };
  await assert.rejects(controller.saverOptions({ ...request, id:'unknown' }, assert.fail), /supported/);
  await assert.rejects(controller.saverOptions({ ...request, value:'custom' }, assert.fail), /listed/);
  assert((await controller.saverOptions(request, () => false)).cancelled);
  await assert.rejects(controller.saverOptions(request, () => { value = 'sun'; return true; }), /changed/);
  assert.deepEqual(writes, []);
  request.previous = 'sun';
  const result = await controller.saverOptions(request, () => true);
  assert.equal(result.options[0].value, 'local time');
  assert.deepEqual(writes, [['192.0.2.10','com.jeremykenedy.koipond','sky','local time']]);
  controls.write = async () => {};
  await assert.rejects(controller.saverOptions({ ...request, previous:value, value:'sun' }, () => true), /did not save/);
});

test('transfers stay with the connected TV and reject a changed serial', async t => {
  const { controller, api } = harness(t);
  const ip = '192.168.1.10';
  await controller.connect(ip);
  api.files = () => assert.fail('unexpected file access');
  await assert.rejects(controller.files({ ip: '192.168.1.11' }), /selected TV/);
  api.deviceInfo = async () => ({ serial: 'replacement' });
  await assert.rejects(controller.files({ ip }), /TV changed/);
  assert.equal(controller.isConnected(), false);
});


test('installed apps bind reads and launches to the selected verified TV', async t => {
  const h = harness(t);
  const calls = [];
  h.api.apps = async (ip, request) => {
    calls.push({ ip, request });
    return request.operation === 'list' ? { packages: [aerial.pkg, 'com.example.unknown'] }
      : request.operation === 'details' ? { details: request.pkg } : { opened: request.pkg };
  };
  await assert.rejects(h.controller.apps({ ip: '192.0.2.10', operation: 'list' }), /selected TV/);
  await h.controller.connect('192.0.2.10');
  const result = await h.controller.apps({ ip: '192.0.2.10', operation: 'list' });
  assert.equal(result.items[0].name, aerial.name);
  assert.equal(result.items[1].name, 'com.example.unknown');
  await h.controller.apps({ ip: '192.0.2.10', operation: 'open', pkg: aerial.pkg });
  assert.deepEqual(await h.controller.apps({ ip: '192.0.2.10', operation: 'details', pkg: aerial.pkg }), { details: aerial.pkg });
  assert.deepEqual(calls.map(call => call.ip), ['192.0.2.10', '192.0.2.10', '192.0.2.10']);
  await h.controller.connect('192.0.2.11');
  await assert.rejects(h.controller.apps({ ip: '192.0.2.10', operation: 'open', pkg: aerial.pkg }), /selected TV/);
  await assert.rejects(h.controller.apps({ ip: '192.0.2.10', operation: 'details', pkg: aerial.pkg }), /selected TV/);
  h.api.deviceInfo = async () => ({ serial: 'other-tv' });
  await assert.rejects(h.controller.apps({ ip: '192.0.2.11', operation: 'details', pkg: aerial.pkg }), /TV changed/);
  assert.equal(calls.length, 3);
});

test('explicit disconnect rejects a stale TV and preserves profiles and per-TV data', async t => {
  const h = harness(t);
  h.api.checkAppUpdates = async () => [{ id: 'player', name: 'Player' }];
  h.api.installAppUpdate = async () => assert.fail('No update may run after disconnect');
  await h.controller.connect('192.0.2.10');
  await h.controller.checkUpdates();
  const before = h.controller.initial();
  const directory = h.state.directory;
  const dataFile = path.join(directory, 'test-backup.txt');
  fs.writeFileSync(dataFile, 'saved backup');
  await assert.rejects(h.controller.profiles({ operation: 'disconnect', ip: '192.0.2.11' }), /selected TV changed/);
  assert.equal(h.controller.isConnected(), true);
  const result = await h.controller.profiles({ operation: 'disconnect', ip: '192.0.2.10' });
  assert.equal(result.disconnected, true);
  assert.equal(h.controller.isConnected(), false);
  assert.deepEqual(h.controller.initial(), before);
  assert.equal(fs.readFileSync(dataFile, 'utf8'), 'saved backup');
  assert.deepEqual(h.writes, []);
  await assert.rejects(h.controller.refresh(), /Connect/);
  await assert.rejects(h.controller.apps({ ip: '192.0.2.10', operation: 'list' }), /selected TV/);
  await assert.rejects(h.controller.installCheckedUpdate('player', async () => true), /Connect/);
  await h.controller.connect('192.0.2.10');
  await assert.rejects(h.controller.installCheckedUpdate('player', async () => true), /Check published updates/);
});


test('local APK install follows the selected verified TV and holds the task lock during confirmation', async t => {
  const h = harness(t);
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const calls = [];
  h.api.installApk = async (ip, verify, progress) => {
    calls.push(ip);
    await gate;
    await verify();
    progress('Installing sample');
    return { installed: 'com.example.player', version: '2.0' };
  };
  await assert.rejects(h.controller.installApk({ ip: '192.0.2.10' }), /selected TV/);
  await h.controller.connect('192.0.2.10');
  const pending = h.controller.installApk({ ip: '192.0.2.10' });
  await new Promise(resolve => setTimeout(resolve, 0));
  await assert.rejects(h.controller.profiles({ operation: 'disconnect' }), /current task/);
  release();
  assert.deepEqual(await pending, { installed: 'com.example.player', version: '2.0' });
  assert.deepEqual(calls, ['192.0.2.10']);
  assert.ok(h.progress.includes('Installing sample'));
  await h.controller.connect('192.0.2.11');
  await assert.rejects(h.controller.installApk({ ip: '192.0.2.10' }), /selected TV/);
  h.api.deviceInfo = async () => ({ serial: 'different' });
  await assert.rejects(h.controller.installApk({ ip: '192.0.2.11' }), /TV changed/);
  assert.equal(calls.length, 1);
});
