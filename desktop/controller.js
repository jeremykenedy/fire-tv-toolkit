import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import * as adb from 'fire-tv-toolkit/src/adb.js';
import * as config from 'fire-tv-toolkit/src/device-config.js';
import * as alexa from 'fire-tv-toolkit/src/apply/alexa-fix.js';
import * as timers from 'fire-tv-toolkit/src/apply/timeouts.js';
import * as timerConfig from 'fire-tv-toolkit/src/timeout-config.js';
import * as dreams from 'fire-tv-toolkit/src/apply/set-screensaver.js';
import * as downloads from 'fire-tv-toolkit/src/apply/screensavers.js';
import * as home from 'fire-tv-toolkit/src/apply/launcher.js';
import * as independentUi from 'fire-tv-toolkit/src/independent-ui-setup.js';
import * as protection from 'fire-tv-toolkit/src/apply/guard.js';
import * as guardConfig from 'fire-tv-toolkit/src/guard-config.js';
import * as publishedUpdates from 'fire-tv-toolkit/src/update-releases.js';
import * as optimizer from 'fire-tv-toolkit/src/apply/optimize.js';
import {
  SCREENSAVERS,
  BUILT_IN_SCREENSAVERS,
  AMAZON_DEFAULT,
  sameComponent,
} from 'fire-tv-toolkit/src/screensaver-registry.js';
import {
  HOME_LAUNCHERS,
  HOME_REDIRECT,
  FIRE_TV_UI,
  launcherApps,
} from 'fire-tv-toolkit/src/launcher-registry.js';
import { OWNTV, FIRE_IPTV, IPTV_PLAYLIST } from 'fire-tv-toolkit/src/iptv-registry.js';
import { createTvProfiles } from './tv-profiles.js';

const toolkit = {
  ...adb,
  ...config,
  ...alexa,
  ...timers,
  ...timerConfig,
  ...dreams,
  ...downloads,
  ...home,
  ...independentUi,
  ...protection,
  ...guardConfig,
  ...optimizer,
  ...publishedUpdates,
};
const savers = [
  ...SCREENSAVERS.filter((entry) => !entry.private),
  ...BUILT_IN_SCREENSAVERS,
  AMAZON_DEFAULT,
];
const MAX_TIMEOUT_MS = 35_791 * 60_000;

function writeJson(file, value) {
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(value), { mode: 0o600 });
  fs.renameSync(temporary, file);
}

export function createController({
  dataDir,
  api = toolkit,
  onProgress = () => {},
  capture,
  files,
  apps,
  installApk,
  saverControls,
  executeShell,
  onShellOutput = () => {},
}) {
  fs.mkdirSync(dataDir, { recursive: true });
  let device = null;
  let busy = false;
  let transfer;
  let shellAbort = null;
  let checkedUpdates = null;
  const profiles = createTvProfiles(dataDir, api.isValidIp);
  const preferencesFile = path.join(dataDir, 'desktop-settings.json');
  let advanced = false;
  try {
    advanced =
      JSON.parse(fs.readFileSync(preferencesFile, 'utf8')).advanced === true;
  } catch {
    // Advanced tools stay off when preferences are absent or unreadable.
  }

  async function exclusive(work) {
    if (busy) throw new Error('Wait for the current task to finish.');
    busy = true;
    try {
      return await work();
    } finally {
      busy = false;
    }
  }

  async function requireConnection() {
    if (!device) throw new Error('Connect to your Fire TV first.');
    if (!(await api.isReachable(device.ip))) {
      device = null;
      throw new Error(
        'The TV disconnected. Check its power and network, then connect again.',
      );
    }
    return device.ip;
  }

  async function verifiedTv() {
    const ip = await requireConnection();
    const info = await api.deviceInfo(ip);
    if (device.serial ? info.serial !== device.serial : info.model !== device.model) {
      device = null;
      throw new Error('The TV changed. Reconnect and check the selected TV.');
    }
    return ip;
  }

  async function readState() {
    const ip = await requireConnection();
    const [installed, active, alexaEnabled, sleepMs, screensaverMs, launcher] =
      await Promise.all([
        api.listPackages(ip),
        api.getActiveScreensaver(ip),
        api.isAlexaFixEnabled(ip),
        ...api.TIMEOUTS.map((definition) => api.getTimeoutMs(ip, definition)),
        api.launcherState(ip),
      ]);
    for (const [id, value] of [
      ['sleep', sleepMs],
      ['screensaver', screensaverMs],
    ]) {
      if (value !== null && !api.hasFactoryBaseline(id))
        api.saveFactoryBaseline(id, value);
    }
    return {
      device: { ...device },
      alexaEnabled,
      sleepMs,
      screensaverMs,
      home: launcher.home,
      homeChangesSupported: launcher.uiHomeSupported !== false,
      guardConfigured: api.guardState().on,
      ownTvInstalled: installed.includes(OWNTV.pkg),
      fireIptvInstalled: installed.includes(FIRE_IPTV.pkg),
      homeRedirectInstalled: installed.includes(HOME_REDIRECT.pkg),
      screensavers: savers.map((entry) => ({
        id: entry.id,
        name: entry.name,
        configurable: entry.configurable === true,
        description: entry.blurb || '',
        installed: installed.includes(entry.pkg),
        active: sameComponent(entry.dreamComponent, active),
        downloadable: SCREENSAVERS.includes(entry) && !entry.installWarning,
        installWarning: entry.installWarning,
      })),
      launchers: HOME_LAUNCHERS.map((entry) => ({
        id: entry.id,
        name: entry.name,
        recommended: entry.recommended === true,
        installed: installed.includes(entry.pkg),
        ready: launcherApps(entry.id).every(app => installed.includes(app.pkg)) &&
          launcher.uiHomeSupported !== false,
        requiresUpdate: entry.id === 'fire-tv-ui' && launcher.uiHomeSupported === false,
      })),
      playlist: IPTV_PLAYLIST,
    };
  }

  function validate(request) {
    if (!request || typeof request !== 'object' || Array.isArray(request))
      throw new Error('Choose a supported task.');
    const { type, id, value } = request;
    switch (type) {
      case 'alexa':
      case 'guard':
        if (typeof value !== 'boolean') throw new Error('Choose on or off.');
        return { type, value };
      case 'install-screensaver':
      case 'activate-screensaver':
      case 'remove-screensaver': {
        const entry = savers.find((candidate) => candidate.id === id);
        if (
          !entry ||
          (type !== 'activate-screensaver' && !SCREENSAVERS.includes(entry))
        )
          throw new Error('Choose a supported screensaver.');
        if (type === 'install-screensaver' && entry.installWarning)
          throw new Error(entry.installWarning);
        return { type, entry };
      }
      case 'home':
      case 'install-launcher':
        if (
          !HOME_LAUNCHERS.some((entry) => entry.id === id) &&
          !(id === 'amazon' && type === 'home')
        )
          throw new Error('Choose a supported home screen.');
        return { type, id };
      case 'timeout': {
        const definition = api.findTimeoutById(id);
        if (
          !definition ||
          !Number.isInteger(value) ||
          value < (id === 'sleep' ? 0 : 1) ||
          value > MAX_TIMEOUT_MS
        )
          throw new Error('Enter a valid timeout in minutes.');
        return { type, id, value, definition };
      }
      case 'reset-timeouts':
      case 'optimize':
      case 'undo-optimize':
      case 'check-guard':
      case 'install-owntv':
      case 'open-owntv':
      case 'install-fire-iptv':
      case 'open-fire-iptv':
        return { type };
      default:
        throw new Error('Choose a supported task.');
    }
  }

  async function plan(action, ip) {
    switch (action.type) {
      case 'alexa':
        return {
          title: `${action.value ? 'Enable' : 'Disable'} Alexa wake`,
          detail:
            'Change the setting that lets Alexa reach your TV during deep sleep.',
        };
      case 'guard':
        return {
          title: `Turn protection ${action.value ? 'on' : 'off'}`,
          detail: action.value
            ? 'Install Home Redirect if needed, protect your current settings, and limit Amazon updaters where Fire OS allows it.'
            : 'Stop protecting settings and restore updater permissions recorded by this desktop app.',
        };
      case 'install-screensaver':
        return {
          title: `Install ${action.entry.name}`,
          detail:
            'Download its GitHub release, verify its SHA-256, and install it on this TV. It becomes active only when you choose Use.',
        };
      case 'remove-screensaver':
        return {
          title: `Remove ${action.entry.name}`,
          detail:
            'Uninstall this app and its saved app data from the TV. Switch to another screensaver first if it is active.',
        };
      case 'activate-screensaver':
        return {
          title: `Use ${action.entry.name}`,
          detail: 'Set this installed screensaver as the active screensaver.',
        };
      case 'install-launcher':
        return {
          title: `Install ${HOME_LAUNCHERS.find((entry) => entry.id === action.id).name}`,
          detail:
            `Download and verify ${launcherApps(action.id).map(app => app.name).join(' and ')}${action.id === FIRE_TV_UI.id ? ' and its shared HD icons' : ''}, then apply the required setup. Your Home button changes only when you choose Use.`,
        };
      case 'home':
        return {
          title: `Use ${action.id === 'amazon' ? 'Amazon Home' : HOME_LAUNCHERS.find((entry) => entry.id === action.id).name}`,
          detail:
            'Change the Home button destination and press Home on the TV to show it.',
        };
      case 'timeout':
        return {
          title: `Change ${action.id === 'sleep' ? 'sleep' : 'screensaver'} timer`,
          detail:
            action.value === 0
              ? 'Set sleep to never. The TV will remain awake.'
              : `Set the timer to ${Number((action.value / 60000).toFixed(2))} minutes.`,
        };
      case 'reset-timeouts':
        return {
          title: 'Restore captured timers',
          detail:
            'Restore the sleep and screensaver values first read from this TV by this desktop app.',
        };
      case 'optimize': {
        action.changes = api.planOptimizations(await api.readOptimizeState(ip));
        return {
          title: 'Optimize for screensavers',
          detail: action.changes.length
            ? action.changes.map((change) => change.label).join('\n')
            : 'This TV already has the recommended settings.',
        };
      }
      case 'undo-optimize':
        return {
          title: 'Undo screensaver optimizations',
          detail:
            'Restore the original values saved before this desktop app optimized the TV.',
        };
      case 'check-guard':
        return {
          title: 'Check and repair protection',
          detail:
            'Restore guarded settings and apply the updater restrictions recorded by this desktop app.',
        };
      case 'install-fire-iptv':
        return {
          title: 'Install fire-iptv',
          detail:
            'Download, verify and install fire-iptv. Live TV and guide feeds are prepared automatically. Add your provider in the app for movies and series.',
        };
      case 'open-fire-iptv':
        return {
          title: 'Open fire-iptv',
          detail: 'Open Discover on your television.',
        };
      case 'install-owntv':
        return {
          title: 'Install OwnTV',
          detail:
            'Download, verify and install OwnTV. Add the playlist and guide feeds using OwnTV setup on your TV or phone.',
        };
      case 'open-owntv':
        return {
          title: 'Open OwnTV',
          detail: 'Open the live TV app on your television.',
        };
    }
  }

  function requireVerified(result, message) {
    if (!result) throw new Error(message);
  }

  function requireResults(results) {
    for (const result of results)
      onProgress(
        `${result.label || result.change?.label}: ${result.ok ? 'saved' : 'failed'}`,
      );
    const failed = results.filter((result) => !result.ok);
    if (failed.length)
      throw new Error(
        failed
          .map(
            (result) =>
              `${result.label || result.change?.label}${result.detail ? `: ${result.detail}` : ''}`,
          )
          .join('\n'),
      );
  }

  async function install(ip, entry) {
    onProgress(`Downloading and verifying ${entry.name}...`);
    const file = await api.downloadApk(entry);
    try {
      await api.installApk(ip, file);
    } finally {
      api.removeDownload(file);
    }
    requireVerified(
      (await api.listPackages(ip)).includes(entry.pkg),
      `${entry.name} was not found on the TV after installation.`,
    );
  }

  async function apply(action, ip) {
    switch (action.type) {
      case 'alexa':
        requireVerified(
          (await api.setAlexaFix(ip, action.value)) === action.value,
          'The TV did not save the Alexa setting.',
        );
        break;
      case 'timeout':
        requireVerified(
          (await api.setTimeoutMs(ip, action.definition, action.value)).applied,
          'The TV did not accept that timer. Choose another value.',
        );
        break;
      case 'reset-timeouts':
        for (const definition of api.TIMEOUTS) {
          const baseline = api.getFactoryBaseline(definition.id);
          if (baseline !== null)
            requireVerified(
              (await api.setTimeoutMs(ip, definition, baseline)).applied,
              `The TV did not restore the ${definition.id} timer.`,
            );
        }
        break;
      case 'install-screensaver':
        await install(ip, action.entry);
        break;
      case 'activate-screensaver':
        requireVerified(
          (await api.listPackages(ip)).includes(action.entry.pkg),
          'Install this screensaver first.',
        );
        await api.setActiveScreensaver(ip, action.entry.dreamComponent);
        requireVerified(
          sameComponent(
            await api.getActiveScreensaver(ip),
            action.entry.dreamComponent,
          ),
          'The TV did not save the screensaver selection.',
        );
        break;
      case 'remove-screensaver':
        if (
          sameComponent(
            await api.getActiveScreensaver(ip),
            action.entry.dreamComponent,
          )
        )
          throw new Error(
            'Choose another screensaver before removing the active one.',
          );
        requireVerified(
          await api.uninstallPackage(ip, action.entry.pkg),
          'The TV did not remove the screensaver.',
        );
        break;
      case 'install-launcher':
        for (const entry of launcherApps(action.id)) {
          onProgress(`Installing ${entry.name}...`);
          const result = await api.installLauncherApp(ip, entry);
          requireVerified(
            result.ok,
            result.error || `Could not install ${entry.name}.`,
          );
          requireVerified(
            (await api.listPackages(ip)).includes(entry.pkg),
            `${entry.name} was not found on the TV after installation.`,
          );
        }
        break;
      case 'home':
        if (action.id !== 'amazon') {
          const installed = await api.listPackages(ip);
          requireVerified(
            launcherApps(action.id).every((entry) =>
              installed.includes(entry.pkg),
            ),
            `Install ${launcherApps(action.id).map(app => app.name).join(' and ')} first.`,
          );
        }
        requireVerified(
          await api.useHome(ip, action.id),
          'The TV did not save the Home button destination.',
        );
        break;
      case 'guard':
        requireResults(
          await (action.value ? api.turnGuardOn(ip) : api.turnGuardOff(ip)),
        );
        break;
      case 'check-guard': {
        const result = await api.checkGuard(ip);
        requireResults(result.results);
        requireVerified(
          result.restored !== null,
          'Protection did not answer. Turn it on from this app first.',
        );
        break;
      }
      case 'optimize':
        requireResults(await api.applyOptimizations(ip, action.changes));
        break;
      case 'undo-optimize':
        requireResults(await api.revertOptimizations(ip));
        break;
      case 'install-fire-iptv':
        await install(ip, FIRE_IPTV);
        requireVerified(
          await api.openApp(ip, FIRE_IPTV.pkg),
          'fire-iptv installed but did not open. Open it from your TV apps.',
        );
        break;
      case 'open-fire-iptv':
        requireVerified(
          await api.openApp(ip, FIRE_IPTV.pkg),
          'fire-iptv did not open. Install it first.',
        );
        break;
      case 'install-owntv':
        await install(ip, OWNTV);
        break;
      case 'open-owntv':
        requireVerified(
          await api.openApp(ip, OWNTV.pkg),
          'OwnTV did not open. Install it first.',
        );
        break;
    }
  }

  function verifyState(action, state) {
    let confirmed = true;
    switch (action.type) {
      case 'timeout':
        confirmed =
          state[action.id === 'sleep' ? 'sleepMs' : 'screensaverMs'] ===
          action.value;
        break;
      case 'reset-timeouts':
        confirmed = api.TIMEOUTS.every(({ id }) => {
          const baseline = api.getFactoryBaseline(id);
          return (
            baseline === null ||
            state[id === 'sleep' ? 'sleepMs' : 'screensaverMs'] === baseline
          );
        });
        break;
      case 'alexa':
        confirmed = state.alexaEnabled === action.value;
        break;
      case 'home':
        confirmed = state.home === action.id;
        break;
      case 'activate-screensaver':
        confirmed = state.screensavers.some(
          (entry) => entry.id === action.entry.id && entry.active,
        );
        break;
    }
    if (!confirmed) {
      const error = new Error(
        'The TV changed the setting before verification. Another app may be restoring its own settings. Check its protection settings, then try again.',
      );
      error.state = state;
      throw error;
    }
  }

  function playerActions(request, state, updating) {
    const actions = [];
    for (const [key, entry, installed] of [
      ['ownTv', OWNTV, state.ownTvInstalled],
      ['fireIptv', FIRE_IPTV, state.fireIptvInstalled],
    ]) {
      if (key === 'fireIptv' && request[key] === undefined) continue;
      if (typeof request[key] !== 'boolean')
        throw new Error(`Choose whether to ${updating ? 'update' : 'install'} ${entry.name}.`);
      if (!request[key]) continue;
      if (updating && !installed)
        throw new Error(`Install ${entry.name} before updating it.`);
      if (updating || !installed)
        actions.push(validate({ type: `install-${entry.id}` }));
    }
    return actions;
  }

  function updateActions(request, state) {
    const actions = [];
    const add = (type, values = {}) =>
      actions.push(validate({ type, ...values }));
    for (const [key, entries, type] of [
      [
        'screensavers',
        state.screensavers.filter((entry) => entry.downloadable),
        'install-screensaver',
      ],
      ['launchers', state.launchers, 'install-launcher'],
    ]) {
      if (!Array.isArray(request[key]) || request[key].length > entries.length)
        throw new Error('Choose installed apps to update.');
      for (const id of new Set(request[key])) {
        if (!entries.some((entry) => entry.id === id && entry.installed))
          throw new Error('Choose installed apps to update.');
        add(type, { id });
      }
    }
    actions.push(...playerActions(request, state, true));
    return actions;
  }

  function setupAppActions(request, state) {
    const actions = [];
    const add = (type, values = {}) =>
      actions.push(validate({ type, ...values }));
    if (request.screensaver !== 'keep') {
      const entry = state.screensavers.find(
        (item) => item.id === request.screensaver,
      );
      if (!entry || (!entry.downloadable && !entry.installed))
        throw new Error('Choose a supported screensaver.');
      if (!entry.installed) add('install-screensaver', { id: entry.id });
      if (!entry.active) add('activate-screensaver', { id: entry.id });
    }
    if (request.home !== 'keep' && request.home !== state.home) {
      if (request.home !== 'amazon') {
        const entry = state.launchers.find((item) => item.id === request.home);
        if (!entry) throw new Error('Choose a supported home screen.');
        if (!entry.ready)
          add('install-launcher', { id: entry.id });
      }
      add('home', { id: request.home });
    }
    actions.push(...playerActions(request, state, false));
    return actions;
  }

  function assistantActions(request, state) {
    if (request?.mode === 'install-screensavers')
      return state.screensavers
        .filter((entry) => entry.downloadable && !entry.installed)
        .map(({ id }) => validate({ type: 'install-screensaver', id }));
    if (!request || !['setup', 'update'].includes(request.mode))
      throw new Error('Choose setup or update.');
    const actions =
      request.mode === 'update'
        ? updateActions(request, state)
        : setupAppActions(request, state);
    const add = (type, values = {}) =>
      actions.push(validate({ type, ...values }));
    if (request.optimize !== undefined && typeof request.optimize !== 'boolean')
      throw new Error('Choose whether to optimize this TV.');
    if (request.optimize) add('optimize');
    for (const id of ['sleep', 'screensaver']) {
      const value = request[`${id}Ms`];
      if (value !== undefined) add('timeout', { id, value });
    }
    if (request.alexa !== undefined) add('alexa', { value: request.alexa });
    if (request.guard !== undefined) add('guard', { value: request.guard });
    return actions;
  }

  return {
    initial() {
      return { advanced, ...profiles.snapshot() };
    },
    profiles(request) {
      return exclusive(async () => {
        if (!request || typeof request !== 'object' || Array.isArray(request))
          throw new Error('Choose a supported TV profile action.');
        let result;
        if (request.operation === 'disconnect') {
          if (request.ip !== undefined && request.ip !== device?.ip)
            throw new Error('The selected TV changed. Check the current TV before disconnecting.');
          device = null;
          checkedUpdates = null;
          return { ...profiles.snapshot(), disconnected: true };
        }
        if (request.operation === 'select') result = profiles.select(request.id);
        else if (request.operation === 'save') result = profiles.save(request.profile);
        else if (request.operation === 'remove') result = profiles.remove(request.id);
        else throw new Error('Choose a supported TV profile action.');
        const disconnected = !!device && result.savedIp !== device.ip;
        if (disconnected) {
          device = null;
          checkedUpdates = null;
        }
        return { ...result, disconnected };
      });
    },
    setAdvanced(value, confirm) {
      return exclusive(async () => {
        if (typeof value !== 'boolean') throw new Error('Choose on or off.');
        if (value && !advanced && !(await confirm()))
          return { advanced, cancelled: true };
        writeJson(preferencesFile, { advanced: value });
        advanced = value;
        return { advanced };
      });
    },
    shell(command) {
      return exclusive(async () => {
        if (!advanced)
          throw new Error(
            'Enable Advanced settings before using the TV terminal.',
          );
        if (
          typeof command !== 'string' ||
          !command.trim() ||
          command.length > 8192 ||
          command.includes('\0')
        )
          throw new Error('Enter a command of up to 8,192 characters.');
        if (!executeShell)
          throw new Error('The TV terminal is unavailable in this build.');
        shellAbort = new AbortController();
        try {
          const ip = await requireConnection();
          if (shellAbort.signal.aborted)
            return { code: null, stopped: 'stopped', ip };
          onProgress(`TV terminal: running a command on ${ip}.`);
          const result = await executeShell(ip, command, {
            signal: shellAbort.signal,
            onOutput: onShellOutput,
          });
          onProgress(
            `TV terminal: ${result.stopped || `exit ${result.code ?? result.signal}`}.`,
          );
          return { ...result, ip };
        } finally {
          shellAbort = null;
        }
      });
    },
    stopShell() {
      if (!shellAbort) return false;
      shellAbort.abort();
      return true;
    },
    assistant(request, confirm) {
      return exclusive(async () => {
        const state = await readState();
        const ip = state.device.ip;
        const actions = assistantActions(request, state);
        const installAll = request.mode === 'install-screensavers';
        if (!actions.length)
          return {
            message: installAll
              ? 'All available screensavers are installed.'
              : 'No changes are needed for these selections.',
            state,
          };
        const proposals = [];
        for (const action of actions) proposals.push(await plan(action, ip));
        const review = installAll
          ? {
              title: `Install ${actions.length} missing screensaver${actions.length === 1 ? '' : 's'}?`,
              detail: 'Install every missing screensaver in the catalog, including those hidden by search. Each download is verified. Installed apps and the active screensaver stay unchanged.',
            }
          : {
              title: request.mode === 'update' ? 'Apply selected app updates' : 'Apply guided setup',
              detail: proposals
                .map((proposal, index) => `${index + 1}. ${proposal.title}\n${proposal.detail}`)
                .join('\n\n'),
            };
        if (!(await confirm({ ...review, ip }))) return { cancelled: true };
        for (const [index, action] of actions.entries()) {
          const title = proposals[index].title;
          onProgress(`${index + 1} of ${actions.length}: ${title}...`);
          try {
            await requireConnection();
            if (installAll && (await api.listPackages(ip)).includes(action.entry.pkg)) {
              onProgress(`${action.entry.name} is already installed. Skipping.`);
              continue;
            }
            await apply(action, ip);
            const updated = await readState();
            verifyState(action, updated);
          } catch (error) {
            error.message = `${index} of ${actions.length} changes completed. ${title}: ${error.message} Remaining changes were not run.`;
            try {
              error.state = await readState();
            } catch {
              /* Keep the original failure. */
            }
            throw error;
          }
          onProgress(`${title}: complete.`);
        }
        return {
          message: installAll
            ? 'All available screensavers are installed.'
            : `${request.mode === 'update' ? 'Guided update' : 'Guided setup'} complete. ${actions.length} ${actions.length === 1 ? 'change' : 'changes'} verified.`,
          state: await readState(),
        };
      });
    },
    connect(value) {
      return exclusive(async () => {
        if (typeof value !== 'string' || !api.isValidIp(value))
          throw new Error('Enter a valid IPv4 address, such as 192.168.1.50.');
        device = null;
        checkedUpdates = null;
        const ip = value.trim();
        if (!(await api.isAdbInstalled()))
          throw new Error(
            'ADB is missing. Run the desktop ADB setup command or reinstall the desktop app.',
          );
        onProgress(`Connecting to ${ip}:5555...`);
        await api.connect(ip);
        if (!(await api.isReachable(ip)))
          throw new Error(
            'Could not reach this TV. Enable ADB debugging, accept the prompt on the TV, then connect again.',
          );
        const info = await api.deviceInfo(ip);
        const identity = createHash('sha256')
          .update(info.serial || `${info.model}:${ip}`)
          .digest('hex');
        const directory = path.join(dataDir, 'devices', identity);
        fs.mkdirSync(directory, { recursive: true });
        api.setConfigDirectory(directory);
        api.saveIp(ip);
        device = { ip, model: info.model, android: info.android, serial: info.serial || '' };
        let state;
        try {
          state = await readState();
          writeJson(path.join(dataDir, 'last-device.json'), { ip });
          profiles.remember(ip);
        } catch (error) {
          device = null;
          throw error;
        }
        return state;
      });
    },
    refresh() {
      return exclusive(readState);
    },
    saverOptions(request, confirm) {
      return exclusive(async () => {
        const entry = SCREENSAVERS.find(item => item.id === request?.id && item.configurable);
        if (!entry) throw new Error('Choose a supported screensaver.');
        const ip = await verifiedTv();
        const read = () => saverControls.read(ip, entry.pkg);
        const options = await read();
        if (request.operation === 'read') return { options };
        const { key, value, previous } = request;
        const option = options.find(item => item.key === key);
        if (request.operation !== 'set' || !option || !option.choices.includes(value))
          throw new Error('Choose a listed setting and value.');
        if (option.value !== previous) throw new Error('This setting changed on the TV. Reopen Configure.');
        if (value === previous) return { options };
        const accepted = await confirm({
          ip, title: 'Change ' + entry.name + ' settings?',
          detail: option.title + ': ' + previous + ' to ' + value + '. This applies the next time the screensaver starts.',
        });
        if (!accepted) return { cancelled: true };
        await verifiedTv();
        const latest = (await read()).find(item => item.key === key);
        if (latest?.value !== previous) throw new Error('This setting changed on the TV. Reopen Configure.');
        await saverControls.write(ip, entry.pkg, latest, value);
        const updated = await read();
        if (updated.find(item => item.key === key)?.value !== value)
          throw new Error('The TV did not save this setting. Reopen Configure to check it.');
        return { options: updated };
      });
    },
    apps(request) {
      return exclusive(async () => {
        if (!device || device.ip !== request?.ip) throw new Error('Reopen apps on the selected TV.');
        const ip = await verifiedTv();
        const result = await apps(ip, request);
        if (request.operation !== 'list') return result;
        const known = [...SCREENSAVERS, ...HOME_LAUNCHERS, FIRE_TV_UI, HOME_REDIRECT, OWNTV, FIRE_IPTV];
        return { items: result.packages.map(pkg => ({ pkg, name: known.find(entry => entry.pkg === pkg)?.name || pkg })) };
      });
    },
    installApk(request) {
      return exclusive(async () => {
        if (!device || device.ip !== request?.ip) throw new Error('Reopen apps on the selected TV.');
        const ip = await verifiedTv();
        const result = await installApk(ip, verifiedTv, onProgress);
        if (result.installed) checkedUpdates = null;
        return result;
      });
    },
    files(request) {
      return exclusive(async () => {
        if (!device || device.ip !== request?.ip) throw new Error('Reopen files on the selected TV.');
        transfer = new AbortController();
        try {
          const ip = await verifiedTv();
          return await files(ip, request, verifiedTv, transfer.signal);
        } finally {
          transfer = null;
        }
      });
    },
    cancelFile() {
      transfer?.abort();
    },
    capture(seconds) {
      return exclusive(async () => {
        const ip = await verifiedTv();
        onProgress(seconds ? 'Recording ' + seconds + ' seconds on ' + ip : 'Taking a screenshot on ' + ip);
        return capture(ip, seconds);
      });
    },
    sourceUiPreflight() {
      return exclusive(async () => {
        const ip = await requireConnection();
        const serial = device.serial;
        const plan = await api.preflightIndependentUi(ip);
        if (plan.target.ip !== ip || (serial && plan.target.serial !== serial)) {
          device = null;
          throw new Error('The connected TV identity changed. Reconnect and check the selected TV before continuing.');
        }
        return { ...plan, profileName: profiles.snapshot().profiles.find(profile => profile.ip === ip)?.name || device.model };
      });
    },
    checkUpdates() {
      return exclusive(async () => {
        const ip = await requireConnection();
        checkedUpdates = null;
        const rows = await api.checkAppUpdates(ip);
        checkedUpdates = { ip, rows };
        return checkedUpdates;
      });
    },
    installCheckedUpdate(id, confirm) {
      return exclusive(async () => {
        const ip = await requireConnection();
        if (typeof id !== 'string' || checkedUpdates?.ip !== ip)
          throw new Error('Check published updates for this TV first.');
        const row = checkedUpdates.rows.find((item) => item.id === id);
        if (!row) throw new Error('Choose an app from the checked update list.');
        if (!await confirm({ ip, title: `Update ${row.name}`,
          detail: 'Verify its published checksum, package and newer version code. Retain app data. UI updates require confirmation on the TV.' }))
          return { cancelled: true };
        await requireConnection();
        return api.installAppUpdate(ip, row);
      });
    },
    action(request, confirm) {
      return exclusive(async () => {
        const action = validate(request);
        const ip = await requireConnection();
        const proposal = await plan(action, ip);
        if (!(await confirm({ ...proposal, ip }))) return { cancelled: true };
        await requireConnection();
        onProgress(`${proposal.title}...`);
        try {
          await apply(action, ip);
        } catch (error) {
          try {
            error.state = await readState();
          } catch {
            // Preserve the action failure if the TV also stops answering.
          }
          throw error;
        }
        const state = await readState();
        verifyState(action, state);
        onProgress(`${proposal.title}: complete.`);
        return { message: `${proposal.title}: complete.`, state };
      });
    },
    isBusy() {
      return busy;
    },
    isConnected() {
      return device !== null;
    },
  };
}
