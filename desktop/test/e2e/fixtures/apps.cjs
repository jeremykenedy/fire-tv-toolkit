const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

app.whenReady().then(async () => {
  const root = path.resolve(path.dirname(process.argv[1]), '../../..');
  const { createController } = await import(path.join(root, 'controller.js'));
  const { tvApps } = await import(path.join(root, 'tv-apps.js'));
  globalThis.appFixture = { mode: 'normal', commands: [] };
  const api = {
    isValidIp: value => /^192\.0\.2\.(10|11)$/.test(value),
    isAdbInstalled: async () => true,
    connect: async () => {}, isReachable: async () => true,
    deviceInfo: async ip => ({ model: 'Fixture TV', serial: ip, android: '11' }),
    setConfigDirectory: () => {}, saveIp: () => {}, listPackages: async () => [],
    getActiveScreensaver: async () => '', isAlexaFixEnabled: async () => false,
    TIMEOUTS: [{ id: 'sleep' }, { id: 'screensaver' }], getTimeoutMs: async () => 300000,
    hasFactoryBaseline: () => true, launcherState: async () => ({ home: 'amazon' }),
    guardState: () => ({ on: false }),
  };
  const controller = createController({
    dataDir: app.getPath('userData'), api,
    apps: tvApps('mock-only', async (file, args) => {
      if (file !== 'mock-only') throw new Error('Unexpected executable');
      globalThis.appFixture.commands.push(args);
      const { mode } = globalThis.appFixture;
      if (mode === 'offline') throw new Error('offline');
      if (args[3] === 'pm') return { stdout: mode === 'empty' ? ''
        : 'package:com.example.player\npackage:com.jeremykenedy.koipond\npackage:com.example.service' };
      if (args[3] === 'cmd' && args.includes('android.settings.APPLICATION_DETAILS_SETTINGS'))
        return { stdout: mode === 'details-unsupported' ? 'No activity found' : 'com.android.tv.settings/.Main' };
      if (args[3] === 'cmd') return { stdout: args.includes('com.example.service') ? 'No activity found' : 'com.example.player/.Main' };
      return { stdout: 'Status: ok' };
    }),
  });
  const window = new BrowserWindow({ width: 1200, height: 900,
    webPreferences: { preload: path.join(root, 'preload.cjs'), contextIsolation: true, sandbox: true } });
  const handle = (channel, work) => ipcMain.handle('toolkit:' + channel, async (_, ...args) => {
    try { return { ok: true, data: await work(...args) }; }
    catch (error) { return { ok: false, error: error.message, connected: true }; }
  });
  handle('initial', () => ({ ...controller.initial(), gallery: [], version: 'fixture' }));
  handle('channels', () => ({ countries: [], languages: [], categories: [], catalogTotal: 0,
    streamTotal: 0, channels: [], total: 0 }));
  handle('connect', ip => controller.connect(ip));
  handle('profiles', request => controller.profiles(request));
  handle('apps', request => controller.apps(request));
  await window.loadFile(path.join(root, 'renderer/index.html'));
});
app.on('window-all-closed', () => app.quit());
