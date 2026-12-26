const bridge = window.toolkit;
const $ = (selector) => document.querySelector(selector);
let state = null;
let selectedView = 'live';
let busy = false;
let hasActivity = false;
let advanced = false;
let shellRunning = false;
let wizardStep = 0;
let wizardIdentity = '';
let savedProfiles = [];
let activeProfileId = '';
let sourceUiPlan = null;
let renderedTv = null;
const titles = {
  live: 'Live TV',
  overview: 'Overview',
  gallery: 'Preview gallery',
  screensavers: 'Screensavers',
  home: 'Home & live TV',
  settings: 'Device settings',
  activity: 'Activity',
  advanced: 'Advanced settings',
  terminal: 'TV terminal',
  setup: 'Setup assistant',
  update: 'Guided updater',
  about: 'About',
  published: 'Check for updates',
};
let channelPage = null;
let channelOffset = 0;
let channelRequest = 0;
let playingChannel = null;
let player = null;
let playRequest = 0;
let searchTimer;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function log(text) {
  if (!advanced) return;
  if (!hasActivity) {
    $('#activity-list').replaceChildren();
    hasActivity = true;
  }
  const row = element('li');
  row.append(
    element(
      'time',
      '',
      new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    ),
    document.createTextNode(text),
  );
  $('#activity-list').append(row);
  if ($('#activity-list').children.length > 300)
    $('#activity-list').firstChild.remove();
}

function showNotice(text, error = false) {
  const notice = $('#notice');
  notice.textContent = text;
  notice.hidden = !text;
  notice.classList.toggle('error', error);
}

function navigate(view) {
  if ((view === 'activity' || view === 'terminal') && !advanced)
    view = 'advanced';
  const changed = view !== selectedView;
  if (changed) $('#capture-preview video')?.pause();
  selectedView = view;
  const standalone = [
    'live',
    'gallery',
    'activity',
    'advanced',
    'terminal',
    'about',
    'published',
  ].includes(view);
  const wizard = prepareWizard(view, changed);
  renderPageHeading(view, wizard);
  $('#connection-form').hidden = standalone && view !== 'terminal';
  const showTVs = view === 'overview' && savedProfiles.length > 0;
  $('#saved-tvs').hidden = !showTVs;
  $('#tv-picker').hidden = showTVs;
  $('#address-field').hidden = showTVs && !!activeProfileId;
  $('#manual-address').hidden = !activeProfileId;
  $('#refresh').hidden = standalone && view !== 'terminal';
  document.querySelectorAll('.nav-button').forEach((button) => {
    button.classList.toggle('selected', button.dataset.view === view);
    if (button.dataset.view === view)
      button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  $('#welcome').hidden = !!state || standalone;
  $('#connected-views').hidden = !state || standalone;
  document.querySelectorAll('.view').forEach((section) => {
    section.hidden =
      section.id !== `view-${wizard ? 'assistant' : view}` ||
      (wizard && !state);
  });
  if (view === 'gallery' && changed) renderGallery();
  if (changed) window.scrollTo(0, 0);
}

function prepareWizard(view, changed) {
  const wizard = view === 'setup' || view === 'update';
  if (
    wizard &&
    state &&
    (changed || wizardIdentity !== `${view}:${state.device.ip}`)
  )
    initializeWizard();
  return wizard;
}

function renderPageHeading(view, wizard) {
  $('#page-title').textContent = titles[view];
  $('#page-subtitle').textContent =
    view === 'gallery'
      ? 'Browse screensavers on this computer. No TV connection required.'
      : view === 'published'
      ? 'Published stable releases for Toolkit and your installed TV apps.'
      : view === 'live'
      ? 'Public IPTV channels from around the world.'
      : view === 'about'
        ? 'Independent tools for online TV and your Fire TV.'
        : wizard
          ? 'Choose, review and apply changes to your connected TV.'
          : 'Screensavers, home screens and device settings.';
  $('#footer-note').textContent =
    view === 'published'
      ? 'Published stable releases for Toolkit and your installed TV apps.'
      : view === 'live'
      ? 'Channel sources provided by iptv-org.'
      : view === 'terminal'
        ? 'Shell commands run directly on the connected TV.'
        : 'Changes are confirmed before they run.';
}

function updateControls() {
  document.body.classList.toggle('busy', busy);
  document
    .querySelectorAll('[data-task], .setting-row button')
    .forEach((button) => {
      button.disabled = busy || !state || button.dataset.unavailable === 'true';
    });
  $('#disconnect-tv').hidden = !state;
  $('#disconnect-tv').disabled = busy || updateBusy || !state;
  $('#connect').disabled = busy;
  $('#address').disabled = busy;
  $('#tv-profile').disabled = busy;
  $('#saved-tvs').querySelectorAll('button').forEach(button => {
    button.disabled = busy;
  });
  $('#manage-profiles').disabled = busy;
  $('#profile-form').querySelectorAll('button, input, select').forEach(control => {
    control.disabled = busy;
  });
  $('#refresh').disabled = busy || !state;
  $('#browse-apps').disabled = busy || !state;
  for (const id of ['screenshot', 'record', 'clip-length', 'reveal-capture'])
    $('#' + id).disabled = busy || !state;
  $('#install-all-savers').disabled = busy || !state || !missingSavers();
  $('#source-ui-check').disabled = busy || !state;
  $('#advanced-toggle').disabled = busy;
  $('#run-shell').disabled = busy || !advanced || !state;
  $('#terminal-command').disabled = busy || !advanced || !state;
  $('#stop-shell').disabled = !shellRunning;
  $('#clear-terminal').disabled = shellRunning;
  $('#assistant-apply').disabled = busy || !state;
  $('#assistant-next').disabled = busy || !state;
  $('#assistant-back').disabled = busy || wizardStep === 0;
  $('#assistant-form')
    .querySelectorAll('input, select')
    .forEach((input) => {
      input.disabled = busy;
    });
  $('#setup-sleep').disabled = busy || !$('#setup-timers').checked;
  $('#setup-delay').disabled = busy || !$('#setup-timers').checked;
  $('#setup-home').disabled = busy || state?.homeChangesSupported === false;
  $('#terminal-target').textContent = state
    ? `Commands run on ${state.device.model} at ${state.device.ip}:5555.`
    : 'Connect a Fire TV to run commands.';
  $('#connect').textContent = busy
    ? 'Working...'
    : state
      ? 'Connect again'
      : 'Connect';
}

async function run(work, success) {
  if (busy) return;
  busy = true;
  showNotice('');
  $('#task-status').textContent = 'Working...';
  updateControls();
  try {
    const result = await work();
    if (!result.ok) {
      if (!result.connected) {
        state = null;
        render();
      } else if (result.state) {
        state = result.state;
        render();
      }
      throw new Error(result.error);
    }
    await success(result.data);
  } catch (error) {
    showNotice(error.message, true);
    log(error.message);
  } finally {
    busy = false;
    $('#task-status').textContent = state ? 'Ready' : 'Ready to connect';
    updateControls();
  }
}

function taskButton(text, type, id, style = '') {
  const button = element('button', style, text);
  button.dataset.task = type;
  if (id) button.dataset.id = id;
  return button;
}

function appRow(name, description, badge, active) {
  const row = element('div', 'app-row');
  const info = element('div', 'app-info');
  const title = element('h3', '', name);
  title.append(element('span', `app-badge${active ? ' active' : ''}`, badge));
  info.append(title);
  if (description) info.append(element('p', '', description));
  const actions = element('div', 'actions');
  row.append(info, actions);
  return { row, actions };
}

let gallery = [];
let previewQueue = [];
let previewIndex = 0;
const preview = $('#preview');
const movie = $('#preview-video');

function renderGallery() {
  const query = $('#gallery-search').value.trim().toLowerCase();
  const motion = $('#motion-only').checked;
  const matches = gallery.filter(entry =>
    (!motion || entry.motion) && entry.name.toLowerCase().includes(query),
  );
  $('#gallery-count').textContent = `${matches.length} of ${gallery.length}`;
  $('#gallery-empty').hidden = matches.length > 0;
  $('#gallery-items').replaceChildren(...matches.map(entry => {
    const tile = element('button', 'preview-tile');
    const image = element('img');
    image.loading = 'lazy';
    image.alt = '';
    image.src = `previews/${entry.id}.jpg`;
    tile.append(image, element('span', '', entry.name),
      element('small', '', entry.motion ? 'Motion' : 'Still'));
    tile.addEventListener('click', () => showPreview(matches, entry));
    return tile;
  }));
}

function stopPreview() {
  movie.pause();
  movie.removeAttribute('src');
  movie.load();
  movie.hidden = true;
  $('#preview-image').hidden = false;
}

function showPreview(queue, entry) {
  stopPreview();
  previewQueue = queue;
  previewIndex = queue.indexOf(entry);
  $('#preview-name').textContent = entry.name;
  $('#preview-description').textContent = entry.description || '';
  $('#preview-image').src = `previews/${entry.id}.jpg`;
  $('#preview-image').alt = entry.name;
  $('#preview-kind').textContent = entry.motion ? 'Fire TV recording' : 'Still image';
  $('#preview-previous').disabled = $('#preview-next').disabled = queue.length < 2;
  if (!preview.open) preview.showModal();
  if (entry.motion) {
    movie.poster = $('#preview-image').src;
    movie.src = `previews/${entry.id}.webm`;
    movie.hidden = false;
    $('#preview-image').hidden = true;
    if (entry.id === 'fireworks-bay') {
      $('#preview-kind').textContent = 'Bright flashes. Press Play to preview.';
    } else {
      movie.play().catch(() => {
        if (movie.getAttribute('src') === `previews/${entry.id}.webm` && !movie.error)
          $('#preview-kind').textContent = 'Press Play to preview.';
      });
    }
  }
}

function stepPreview(direction) {
  const next = (previewIndex + direction + previewQueue.length) % previewQueue.length;
  showPreview(previewQueue, previewQueue[next]);
}

$('#gallery-search').addEventListener('input', renderGallery);
$('#motion-only').addEventListener('change', renderGallery);
$('#preview-close').addEventListener('click', () => preview.close());
$('#preview-previous').addEventListener('click', () => stepPreview(-1));
$('#preview-next').addEventListener('click', () => stepPreview(1));
preview.addEventListener('close', stopPreview);
movie.addEventListener('error', () => {
  if (movie.hidden) return;
  stopPreview();
  $('#preview-kind').textContent = 'Recording unavailable. Showing the still image.';
});

function missingSavers() {
  return state.screensavers.filter((entry) => entry.downloadable && !entry.installed).length;
}

const appsDialog = $('#apps');
let appsTv;
let installedApps = [];

function showApps() {
  const query = $('#apps-search').value.trim().toLocaleLowerCase();
  const matches = installedApps.filter(item => (item.name + ' ' + item.pkg).toLocaleLowerCase().includes(query));
  const list = $('#apps-list');
  list.replaceChildren();
  for (const item of matches) {
    const row = element('div', 'file-item');
    const info = element('div');
    info.append(element('strong', '', item.name));
    if (item.name !== item.pkg) info.append(element('span', '', item.pkg));
    const open = element('button', 'secondary', 'Open on TV');
    open.setAttribute('aria-label', 'Open ' + item.name + ' on TV');
    open.addEventListener('click', () => appAction('open', item.pkg));
    const details = element('button', 'secondary', 'App info');
    details.setAttribute('aria-label', 'App info for ' + item.name);
    details.addEventListener('click', () => appAction('details', item.pkg));
    const actions = element('div', 'app-actions');
    actions.append(open, details);
    row.append(info, actions);
    list.append(row);
  }
  if (!matches.length) list.append(element('p', 'muted', query
    ? 'No apps match this search.' : 'No enabled user-installed apps were reported.'));
  $('#apps-count').textContent = matches.length + ' of ' + installedApps.length + ' apps';
}

async function appAction(operation, pkg) {
  const status = $('#apps-status');
  status.classList.remove('error');
  status.textContent = operation === 'list' ? 'Reading installed apps...'
    : operation === 'details' ? 'Opening app info for ' + pkg + ' on ' + appsTv + '...'
    : 'Opening app on ' + appsTv + '...';
  appsDialog.querySelectorAll('button, input').forEach(el => { el.disabled = true; });
  await run(async () => {
    const result = await bridge.apps({ ip: appsTv, operation, pkg });
    if (!result.ok) {
      status.classList.add('error');
      status.textContent = result.error;
      if (!result.connected) appsDialog.close();
    }
    return result;
  }, result => {
    if (operation === 'list') {
      installedApps = result.items;
      showApps();
      status.textContent = 'Choose Open on TV to start an app or App info to view its settings on this television.';
    } else if (operation === 'details') status.textContent = 'Opened app info for ' + result.details + ' on ' + appsTv + '. Check the TV screen.';
    else status.textContent = 'Opened ' + result.opened + ' on ' + appsTv + '.';
  });
  appsDialog.querySelectorAll('button, input').forEach(el => { el.disabled = false; });
}

$('#browse-apps').addEventListener('click', () => {
  if (!state || busy) return;
  appsTv = state.device.ip;
  const name = savedProfiles.find(profile => profile.ip === appsTv)?.name || state.device.model;
  $('#apps-tv').textContent = name + ' / ' + appsTv;
  $('#apps-search').value = '';
  $('#apps-count').textContent = '';
  $('#apps-list').replaceChildren();
  installedApps = [];
  appsDialog.showModal();
  appAction('list');
});
$('#apps-close').addEventListener('click', () => appsDialog.close());
appsDialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
$('#apps-refresh').addEventListener('click', () => appAction('list'));
$('#apps-install').addEventListener('click', async () => {
  const status = $('#apps-status');
  status.classList.remove('error');
  status.textContent = 'Choose an APK to review for ' + appsTv + '...';
  appsDialog.querySelectorAll('button, input').forEach(el => { el.disabled = true; });
  await run(async () => {
    const result = await bridge.installApk({ ip: appsTv });
    if (!result.ok) {
      status.classList.add('error');
      status.textContent = result.error;
      if (!result.connected) appsDialog.close();
    }
    return result;
  }, result => {
    status.textContent = result.cancelled ? 'Installation canceled.'
      : 'Installed ' + result.installed + ' ' + result.version + ' on ' + appsTv + '. Refresh to update the list.';
  });
  appsDialog.querySelectorAll('button, input').forEach(el => { el.disabled = false; });
});
$('#apps-search').addEventListener('input', showApps);

const fileDialog = $('#files');
let fileFolder;
let fileTv;

function fileSize(bytes) {
  return new Intl.NumberFormat(undefined, {
    style: 'unit', unit: bytes >= 1e9 ? 'gigabyte' : bytes >= 1e6 ? 'megabyte' : 'kilobyte',
    maximumFractionDigits: 2,
  }).format(bytes / (bytes >= 1e9 ? 1e9 : bytes >= 1e6 ? 1e6 : 1000));
}

function showFiles({ items, free }) {
  $('#files-tv').textContent = fileTv + ' / ' + fileSize(free) + ' free';
  const list = $('#files-list');
  list.replaceChildren();
  if (!items.length) list.append(element('p', 'muted', 'No visible files in this folder.'));
  for (const item of items) {
    const row = element('div', 'file-item');
    const info = element('div');
    const date = new Date(item.modified * 1000).toLocaleDateString();
    info.append(element('strong', '', item.name),
      element('span', '', (item.directory ? 'Folder' : fileSize(item.bytes)) + ' / ' + date));
    const button = element('button', 'secondary', item.directory ? 'Open' : 'Save a copy');
    button.addEventListener('click', () => item.directory
      ? browse([...fileFolder, item.name]) : fileAction('get', item));
    row.append(info, button);
    list.append(row);
  }
  list.scrollTop = 0;
}

async function fileAction(operation, item = {}) {
  const status = $('#files-status');
  const cancel = $('#files-cancel');
  const listing = operation === 'list';
  status.classList.remove('error');
  status.textContent = listing ? 'Reading folder...' : 'Copying and verifying file...';
  fileDialog.querySelectorAll('button, select').forEach(el => { el.disabled = el !== cancel; });
  cancel.hidden = listing;
  const request = { ip: fileTv, folder: fileFolder, operation, ...item };
  await run(async () => {
    const result = await bridge.files(request);
    if (!result.ok) {
      status.classList.add('error');
      status.textContent = result.error;
      if (!result.connected) fileDialog.close();
    }
    return result;
  }, async result => {
    if (result.cancelled) status.textContent = 'Cancelled.';
    else if (listing) {
      showFiles(result);
      status.textContent = 'Choose a file to save a copy on this computer.';
    } else if (result.saved) status.textContent = 'Saved and verified ' + result.saved;
    else {
      const update = await bridge.files({ ...request, operation: 'list' });
      if (update.ok) showFiles(update.data);
      status.textContent = 'Sent and verified ' + result.sent + (update.ok ? '' : '. Refresh to reload the folder.');
    }
  });
  fileDialog.querySelectorAll('button, select').forEach(el => { el.disabled = false; });
  $('#files-up').disabled = fileFolder.length === 1;
  cancel.hidden = true;
}

function browse(folder) {
  fileFolder = folder;
  $('#files-path').textContent = folder.join(' / ');
  $('#files-list').replaceChildren();
  return fileAction('list');
}

$('#browse-files').addEventListener('click', () => {
  if (!state || busy) return;
  fileTv = state.device.ip;
  $('#files-tv').textContent = fileTv;
  $('#files-root').value = 'Download';
  fileDialog.showModal();
  browse(['Download']);
});
$('#files-close').addEventListener('click', () => fileDialog.close());
fileDialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
$('#files-root').addEventListener('change', event => browse([event.target.value]));
$('#files-refresh').addEventListener('click', () => browse(fileFolder));
$('#files-up').addEventListener('click', () => browse(fileFolder.slice(0, -1)));
$('#files-send').addEventListener('click', () => fileAction('send'));
$('#files-cancel').addEventListener('click', () => bridge.cancelFile());

const saverDialog = $('#saver-options');
const saverHint = 'Changes apply when the screensaver next starts.';

function optionName(value) {
  if (value === 'true') return 'On';
  if (value === 'false') return 'Off';
  return value.charAt(0).toUpperCase() + value.slice(1).replaceAll('_', ' ');
}

function renderOptions(entry, options) {
  const fields = $('#saver-fields');
  const info = $('#saver-result');
  const randomized = () => options.some(item => item.key === 'randomize_all' && item.value === 'true');
  info.textContent = randomized() ? 'Randomize all is on. Turn it off to use your individual choices.' : saverHint;
  fields.replaceChildren();
  for (const option of options) {
    const row = element('div', 'saver-field');
    const label = element('label', '', option.title);
    const select = element('select');
    select.id = 'saver-' + option.key;
    label.htmlFor = select.id;
    for (const value of option.choices) {
      const item = element('option', '', optionName(value));
      item.value = value;
      select.append(item);
    }
    select.value = option.value;
    const save = element('button', '', 'Apply');
    save.disabled = true;
    save.setAttribute('aria-label', 'Apply ' + option.title);
    select.addEventListener('change', () => {
      save.disabled = select.value === option.value;
    });
    save.addEventListener('click', async () => {
      fields.inert = true;
      $('#saver-close').disabled = true;
      info.textContent = 'Checking the current value on your TV...';
      await run(() => bridge.saverOptions({
        operation: 'set', id: entry.id, key: option.key,
        previous: option.value, value: select.value,
      }), result => {
        if (result.cancelled) {
          info.textContent = 'Cancelled. Nothing changed on the TV.';
          return;
        }
        option.value = select.value;
        save.disabled = true;
        info.textContent = option.title + ' saved. ' +
          (randomized()
            ? 'Turn off Randomize all to use your individual choices.' : saverHint);
      });
      fields.inert = false;
      $('#saver-close').disabled = false;
      if (!$('#notice').hidden) info.textContent = $('#notice').textContent;
      if (!state) saverDialog.close();
      else select.focus();
    });
    row.append(label, select, save);
    fields.append(row);
  }
}

function configureSaver(entry) {
  return run(() => bridge.saverOptions({ operation: 'read', id: entry.id }), result => {
    $('#saver-image').src = 'previews/' + entry.id + '.jpg';
    $('#saver-options-title').textContent = entry.name;
    $('#saver-device').textContent = $('#connection-label').textContent;
    renderOptions(entry, result.options);
    saverDialog.showModal();
    $('#saver-fields').scrollTop = 0;
  });
}

$('#saver-close').addEventListener('click', () => saverDialog.close());
saverDialog.addEventListener('cancel', event => {
  if (busy) event.preventDefault();
});

function renderSavers() {
  if (!state) return;
  const missing = missingSavers();
  $('#install-all-savers').textContent = missing ? `Install all (${missing})` : 'All available installed';
  const query = $('#saver-search').value.trim().toLowerCase();
  const entries = state.screensavers.filter((entry) =>
    entry.name.toLowerCase().includes(query),
  );
  const list = $('#saver-list');
  list.replaceChildren();
  for (const entry of entries) {
    const { row, actions } = appRow(
      entry.name,
      entry.installWarning || entry.description,
      entry.active ? 'Active' : entry.installed ? 'Installed' : entry.installWarning ? 'Unavailable' : 'Available',
      entry.active,
    );
    const item = gallery.find(saver => saver.id === entry.id);
    if (item) {
      const button = element('button', 'quiet', 'Preview');
      button.addEventListener('click', () => showPreview(gallery, item));
      actions.append(button);
    }
    if (entry.installed) {
      if (entry.configurable) {
        const configure = element('button', 'secondary', 'Configure');
        configure.addEventListener('click', () => configureSaver(entry));
        actions.append(configure);
      }
      if (!entry.active)
        actions.append(taskButton('Use', 'activate-screensaver', entry.id));
      if (entry.downloadable) {
        actions.append(
          taskButton('Update', 'install-screensaver', entry.id, 'secondary'),
        );
      }
      if (!entry.active && (entry.downloadable || entry.installWarning))
        actions.append(
          taskButton('Remove', 'remove-screensaver', entry.id, 'quiet'),
        );
    } else if (entry.downloadable)
      actions.append(taskButton('Install', 'install-screensaver', entry.id));
    list.append(row);
  }
  $('#no-savers').hidden = entries.length !== 0;
  updateControls();
}

function renderHome() {
  const list = $('#launcher-list');
  $('#home-update-note').hidden = state.homeChangesSupported !== false;
  list.replaceChildren();
  const launchers = [
    ...state.launchers,
    { id: 'amazon', name: 'Amazon Home', installed: true, ready: state.homeChangesSupported !== false },
  ];
  for (const launcher of launchers) {
    const active = state.home === launcher.id;
    const description =
      launcher.id === 'amazon'
        ? 'The original Fire TV home screen.'
        : launcher.recommended
          ? `Recommended custom interface, with featured feeds, menu backgrounds and screensaver controls.${launcher.requiresUpdate ? ' Update it before changing Home.' : ''}`
          : 'Installed with Home Redirect for the remote Home button.';
    const { row, actions } = appRow(
      launcher.name,
      description,
      active ? 'Active' : launcher.recommended ? 'Recommended' : launcher.installed ? 'Installed' : 'Available',
      active,
    );
    if (launcher.id !== 'amazon')
      actions.append(
        taskButton(
          launcher.installed ? 'Update' : 'Install',
          'install-launcher',
          launcher.id,
          launcher.installed ? 'secondary' : '',
        ),
      );
    if (
      !active &&
      launcher.ready
    )
      actions.append(taskButton('Use', 'home', launcher.id));
    list.append(row);
  }
  $('#open-owntv').dataset.unavailable = String(!state.ownTvInstalled);
  $('#open-fire-iptv').dataset.unavailable = String(!state.fireIptvInstalled);
  $('#playlist').value = state.playlist;
}

function renderSourceUi() {
  if (!state || sourceUiPlan?.target.ip !== state.device.ip || sourceUiPlan.currentHome !== state.home) sourceUiPlan = null;
  $('#source-ui-result').hidden = !sourceUiPlan;
  if (!sourceUiPlan) return;
  const name = savedProfiles.find(profile => profile.ip === state.device.ip)?.name || sourceUiPlan.profileName;
  $('#source-ui-target').textContent = `${name} at ${sourceUiPlan.target.ip}`;
  $('#source-ui-current').textContent = `Serial ${sourceUiPlan.target.serial}; Android API ${sourceUiPlan.target.sdk ?? 'unknown'}. Current Home: ${sourceUiPlan.currentHome}. Installation remains pending.`;
  for (const [selector, values] of [
    ['#source-ui-blockers', sourceUiPlan.blockers], ['#source-ui-steps', sourceUiPlan.steps], ['#source-ui-recovery', sourceUiPlan.recovery],
  ]) $(selector).replaceChildren(...values.map(text => element('li', '', text)));
}

$('#source-ui-check').addEventListener('click', () => {
  sourceUiPlan = null;
  renderSourceUi();
  return run(() => bridge.sourceUiPreflight(), plan => {
    sourceUiPlan = plan;
    renderSourceUi();
  });
});

function clearTvTools() {
  for (const dialog of [appsDialog, fileDialog, saverDialog]) dialog.close();
  installedApps = [];
  appsTv = fileTv = null;
  fileFolder = null;
  sourceUiPlan = null;
  wizardIdentity = '';
  wizardStep = 0;
  for (const id of ['apps-list', 'files-list', 'saver-fields', 'published-app-updates', 'assistant-summary'])
    $('#' + id).replaceChildren();
  for (const id of ['apps-tv', 'apps-count', 'apps-status', 'files-tv', 'files-path', 'files-status',
    'saver-device', 'saver-result', 'assistant-target', 'assistant-progress']) $('#' + id).textContent = '';
  $('#app-updates-result').textContent = 'Connect a TV and check its installed apps.';
  $('#terminal-command').value = '';
  $('#terminal-output').textContent = 'Command output appears here.';
  $('#terminal-status').textContent = 'Connect a TV to run commands.';
  clearCapture();
}

function render() {
  if (renderedTv && renderedTv !== state?.device.ip) clearTvTools();
  renderedTv = state?.device.ip || null;
  if (captureTv && captureTv !== state?.device.ip) clearCapture();
  document.body.classList.toggle('connected', !!state);
  $('#connection-label').textContent = state
    ? `${savedProfiles.find(profile => profile.ip === state.device.ip)?.name || state.device.model} / ${state.device.ip}`
    : 'No TV connected';
  $('#device-summary').textContent = state
    ? `${state.device.model} at ${state.device.ip}`
    : activeProfileId
      ? 'Choose Connect to read this TV’s settings.'
      : "Use the IP address shown in your TV's network settings.";
  renderSavedTVs();
  if (state) {
    $('#model').textContent = state.device.model;
    $('#device-details').textContent =
      `${state.device.ip}${state.device.android ? ` / Android ${state.device.android}` : ''}`;
    $('#active-saver').textContent =
      state.screensavers.find((entry) => entry.active)?.name ||
      'Custom screensaver';
    $('#active-home').textContent =
      state.launchers.find((entry) => entry.id === state.home)?.name ||
      'Amazon Home';
    $('#alexa-state').textContent = state.alexaEnabled ? 'Enabled' : 'Disabled';
    $('#alexa-toggle').textContent = state.alexaEnabled
      ? 'Disable Alexa wake'
      : 'Enable Alexa wake';
    $('#alexa-toggle').dataset.value = String(!state.alexaEnabled);
    $('#sleep-minutes').value =
      state.sleepMs === null ? '' : Number((state.sleepMs / 60000).toFixed(2));
    $('#screensaver-minutes').value =
      state.screensaverMs === null
        ? ''
        : Number((state.screensaverMs / 60000).toFixed(2));
    $('#guard-state').textContent = state.guardConfigured
      ? 'Protection was enabled from this desktop app.'
      : 'Protection has not been enabled from this desktop app. The TV may have protection configured by another client.';
    renderSavers();
    renderHome();
  }
  renderSourceUi();
  navigate(selectedView);
  updateControls();
}

function renderSavedTVs() {
  const list = $('#tv-list');
  list.replaceChildren();
  for (const profile of savedProfiles) {
    const selected = profile.id === activeProfileId;
    const connected = profile.ip === state?.device.ip;
    const button = element('button', 'saved-tv');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(selected));
    button.append(
      element('span', 'tv-name', profile.name),
      element('span', 'tv-ip', profile.ip),
    );
    if (selected) {
      button.append(element('span', 'tv-status', connected ? 'Connected' : 'Selected'));
    }
    button.addEventListener('click', () => selectProfile(profile.id));
    list.append(button);
  }
}

function renderProfiles(result) {
  savedProfiles = result.profiles;
  activeProfileId = result.activeProfileId;
  const selector = $('#tv-profile');
  selector.replaceChildren(element('option', '', 'Enter another address'));
  selector.firstChild.value = '';
  for (const profile of savedProfiles) {
    const option = element('option', '', `${profile.name} (${profile.ip})`);
    option.value = profile.id;
    selector.append(option);
  }
  selector.value = activeProfileId;
  $('#address').value = result.savedIp;
  $('#address').readOnly = !!activeProfileId;
  if (result.disconnected) state = null;
  render();
  if (result.profileError) showNotice(result.profileError, true);
}

function editProfile() {
  const profile = savedProfiles.find(item => item.id === $('#profile-edit').value);
  $('#profile-name').value = profile?.name || '';
  $('#profile-address').value = profile?.ip || '';
  $('#profile-remove').hidden = !profile;
  $('#profile-error').hidden = true;
}

async function changeProfiles(request, message, close = false) {
  await run(() => bridge.profiles(request), result => {
    renderProfiles(result);
    if (close) $('#profile-dialog').close();
    showNotice(message);
  });
  if ($('#profile-dialog').open && !$('#notice').hidden) {
    $('#profile-error').textContent = $('#notice').textContent;
    $('#profile-error').hidden = false;
  }
}

async function selectProfile(id) {
  if (busy || id === activeProfileId) return;
  await changeProfiles(
    { operation: 'select', id },
    id ? 'TV selected. Choose Connect to read its settings.' : 'Enter the TV address.',
  );
  if (selectedView === 'overview' && activeProfileId === id) {
    (id ? $('#tv-list [aria-pressed="true"]') : $('#address')).focus();
  }
}

$('#disconnect-tv').addEventListener('click', () => {
  if (busy || updateBusy || !state) return;
  const ip = state.device.ip;
  run(() => bridge.profiles({ operation: 'disconnect', ip }), result => {
    renderProfiles(result);
    showNotice('Disconnected from ' + ip + '. Saved TVs are retained. Choose Connect to use a TV again.');
  });
});

$('#tv-profile').addEventListener('change', () => selectProfile($('#tv-profile').value));
$('#manual-address').addEventListener('click', () => selectProfile(''));
$('#manage-profiles').addEventListener('click', () => {
  const selector = $('#profile-edit');
  selector.replaceChildren(element('option', '', 'Add a TV'));
  selector.firstChild.value = '';
  for (const profile of savedProfiles) {
    const option = element('option', '', profile.name);
    option.value = profile.id;
    selector.append(option);
  }
  selector.value = activeProfileId;
  editProfile();
  $('#profile-dialog').showModal();
});
$('#profile-edit').addEventListener('change', editProfile);
$('#profile-cancel').addEventListener('click', () => $('#profile-dialog').close());
$('#profile-form').addEventListener('submit', event => {
  event.preventDefault();
  changeProfiles({ operation: 'save', profile: {
    id: $('#profile-edit').value,
    name: $('#profile-name').value,
    ip: $('#profile-address').value,
  } }, 'TV saved. Choose Connect to read its settings.', true);
});
$('#profile-remove').addEventListener('click', () => changeProfiles(
  { operation: 'remove', id: $('#profile-edit').value },
  'Saved TV removed. Its apps and settings are unchanged.', true,
));
$('#address').addEventListener('input', () => {
  if (state && $('#address').value.trim() !== state.device.ip) {
    state = null;
    render();
    bridge.profiles({ operation: 'disconnect' }).catch(error => showNotice(error.message, true));
  }
});

$('#install-all-savers').addEventListener('click', () =>
  action({ mode: 'install-screensavers' }),
);

async function action(request) {
  await run(
    () => request.mode === 'install-screensavers' ? bridge.assistant(request) : bridge.action(request),
    (result) => {
      if (result.cancelled) {
        showNotice('Task cancelled.');
        return;
      }
      state = result.state;
      render();
      showNotice(result.message);
    },
  );
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.view || button.dataset.navigate)
    navigate(button.dataset.view || button.dataset.navigate);
  if (button.dataset.link)
    bridge
      .openLink(button.dataset.link)
      .then((result) => {
        if (!result.ok) showNotice(result.error, true);
      })
      .catch((error) => showNotice(error.message, true));
  if (button.dataset.task) {
    const request = { type: button.dataset.task };
    if (button.dataset.id) request.id = button.dataset.id;
    if (button.dataset.value !== undefined)
      request.value = button.dataset.value === 'true';
    action(request);
  }
});

$('#connection-form').addEventListener('submit', (event) => {
  event.preventDefault();
  run(
    () => bridge.connect($('#address').value.trim()),
    async (result) => {
      state = result;
      const initial = await bridge.initial();
      if (initial.ok) renderProfiles(initial.data);
      render();
      showNotice(`Connected to ${state.device.model}.`);
      log(`Connected to ${state.device.model} at ${state.device.ip}.`);
    },
  );
});
let captureUrl;
let captureName;
let captureTv;

function clearCapture() {
  $('#capture-result').hidden = true;
  $('#capture-preview').replaceChildren();
  if (captureUrl) URL.revokeObjectURL(captureUrl);
  captureUrl = captureName = captureTv = null;
  $('#capture-status').textContent = captureHint;
}

const captureHint = $('#capture-status').textContent;
function capture(seconds) {
  return run(async () => {
    clearCapture();
    captureTv = state.device.ip;
    $('#capture-status').textContent = seconds
      ? 'Recording ' + seconds + ' seconds on ' + captureTv + '. The preview will appear after transfer.'
      : 'Taking a screenshot on ' + captureTv + '...';
    const result = await bridge.capture(seconds);
    if (!result.ok) clearCapture();
    return result;
  }, ({ name, bytes }) => {
    const media = document.createElement(seconds ? 'video' : 'img');
    if (seconds) media.controls = true;
    else media.alt = 'Screenshot from ' + captureTv;
    captureUrl = URL.createObjectURL(new window.Blob([bytes], {
      type: seconds ? 'video/mp4' : 'image/png',
    }));
    media.src = captureUrl;
    captureName = name;
    $('#capture-preview').replaceChildren(media);
    $('#capture-result').hidden = false;
    $('#capture-status').textContent = 'Saved to Pictures / Fire TV Toolkit / ' + name;
    if (selectedView === 'overview') $('.capture').scrollIntoView({ block: 'nearest' });
  });
}

$('#screenshot').addEventListener('click', () => capture(0));
$('#record').addEventListener('click', () => capture(Number($('#clip-length').value)));
$('#reveal-capture').addEventListener('click', () =>
  run(() => bridge.revealCapture(captureName), () => {}),
);

$('#refresh').addEventListener('click', () =>
  run(
    () => bridge.refresh(),
    (result) => {
      state = result;
      render();
      showNotice('TV settings refreshed.');
    },
  ),
);
$('#saver-search').addEventListener('input', renderSavers);
for (const id of ['sleep', 'screensaver']) {
  $(`#${id}-form`).addEventListener('submit', (event) => {
    event.preventDefault();
    action({
      type: 'timeout',
      id,
      value: Math.round(Number($(`#${id}-minutes`).value) * 60000),
    });
  });
}
$('#clear-activity').addEventListener('click', () => {
  $('#activity-list').replaceChildren(
    element('li', 'muted', 'Activity cleared.'),
  );
  hasActivity = false;
});

function option(value, text) {
  const node = element('option', '', text);
  node.value = value;
  return node;
}

function initializeWizard() {
  wizardIdentity = `${selectedView}:${state.device.ip}`;
  wizardStep = 0;
  $('#setup-screensaver').replaceChildren(
    option('keep', 'Keep current screensaver'),
  );
  for (const entry of state.screensavers.filter(
    (entry) => entry.downloadable || entry.installed,
  ))
    $('#setup-screensaver').append(option(entry.id, entry.name));
  $('#setup-home').replaceChildren(
    option('keep', 'Keep current home screen'),
  );
  for (const entry of state.launchers)
    $('#setup-home').append(option(entry.id, `${entry.name}${entry.recommended ? ' (Recommended)' : ''}`));
  $('#setup-home').append(option('amazon', 'Amazon Home'));
  const preferred = state.launchers.find(entry => entry.recommended);
  $('#setup-home-help').hidden = state.homeChangesSupported !== false;
  if (preferred && state.home === 'amazon' && !state.launchers.some(entry => entry.installed))
    $('#setup-home').value = preferred.id;
  $('#setup-owntv').checked = false;
  $('#setup-fire-iptv').checked = !state.fireIptvInstalled;
  $('#setup-timers').checked = false;
  $('#setup-sleep').value = state.sleepMs === null ? 20 : state.sleepMs / 60000;
  $('#setup-delay').value =
    state.screensaverMs === null ? 5 : state.screensaverMs / 60000;
  $('#setup-alexa').value = 'keep';
  $('#setup-guard').value = 'keep';
  $('#setup-optimize').checked = false;
  const list = $('#update-app-list');
  list.replaceChildren();
  const updates = [
    ...state.screensavers
      .filter((entry) => entry.downloadable && entry.installed)
      .map((entry) => ({ ...entry, kind: 'screensavers' })),
    ...state.launchers
      .filter((entry) => entry.installed)
      .map((entry) => ({ ...entry, kind: 'launchers' })),
    ...(state.fireIptvInstalled
      ? [{ id: 'fire-iptv', name: 'fire-iptv', kind: 'fireIptv' }]
      : []),
    ...(state.ownTvInstalled
      ? [{ id: 'owntv', name: 'OwnTV', kind: 'ownTv' }]
      : []),
  ];
  for (const entry of updates) {
    const label = element('label', 'check-choice');
    const input = element('input');
    input.type = 'checkbox';
    input.checked = true;
    input.dataset.updateKind = entry.kind;
    input.value = entry.id;
    label.append(input, document.createTextNode(entry.name));
    list.append(label);
  }
  if (!updates.length)
    list.append(
      element(
        'p',
        'empty',
        'No supported apps are installed yet. Use Setup assistant to add them.',
      ),
    );
  $('#assistant-progress').textContent = '';
  renderWizardStep();
}

for (const [id, checked] of [
  ['select-updates', true],
  ['clear-updates', false],
])
  $(`#${id}`).addEventListener('click', () => {
    if (!busy)
      $('#update-app-list')
        .querySelectorAll('input')
        .forEach((input) => {
          input.checked = checked;
        });
  });

function wizardRequest() {
  let request;
  if (selectedView === 'update') {
    request = {
      mode: 'update',
      screensavers: [],
      launchers: [],
      ownTv: false,
      fireIptv: false,
    };
    $('#update-app-list')
      .querySelectorAll('input:checked')
      .forEach((input) => {
        if (input.dataset.updateKind === 'ownTv') request.ownTv = true;
        else if (input.dataset.updateKind === 'fireIptv') request.fireIptv = true;
        else request[input.dataset.updateKind].push(input.value);
      });
  } else
    request = {
      mode: 'setup',
      screensaver: $('#setup-screensaver').value,
      home: $('#setup-home').value,
      ownTv: $('#setup-owntv').checked,
      fireIptv: $('#setup-fire-iptv').checked,
    };
  request.optimize = $('#setup-optimize').checked;
  if ($('#setup-timers').checked) {
    request.sleepMs = Math.round(Number($('#setup-sleep').value) * 60000);
    request.screensaverMs = Math.round(Number($('#setup-delay').value) * 60000);
  }
  for (const key of ['alexa', 'guard']) {
    const value = $(`#setup-${key}`).value;
    if (value !== 'keep') request[key] = value === 'on';
  }
  return request;
}

function renderWizardStep() {
  const updating = selectedView === 'update';
  $('#setup-app-choices').hidden = updating;
  $('#update-app-choices').hidden = !updating;
  $('#setup-setting-choices').hidden = false;
  $('#update-setting-note').hidden = !updating;
  for (const [index, name] of ['apps', 'settings', 'review'].entries())
    $(`#assistant-${name}`).hidden = wizardStep !== index;
  document.querySelectorAll('[data-step]').forEach((node) => {
    if (Number(node.dataset.step) === wizardStep)
      node.setAttribute('aria-current', 'step');
    else node.removeAttribute('aria-current');
  });
  $('#assistant-next').hidden = wizardStep === 2;
  $('#assistant-apply').hidden = wizardStep !== 2;
  $('#assistant-target').textContent =
    `Apply to ${state.device.model} at ${state.device.ip}:5555.`;
  $('#assistant-apply').textContent = updating
    ? 'Review and update'
    : 'Review and install';
  if (wizardStep === 2) renderWizardSummary(updating);
  updateControls();
}

function renderWizardSummary(updating) {
  const summary = $('#assistant-summary');
  summary.replaceChildren();
  const add = (text) => summary.append(element('li', '', text));
  const request = wizardRequest();
  if (updating) {
    $('#update-app-list')
      .querySelectorAll('input:checked')
      .forEach((input) => add(`Refresh ${input.parentElement.textContent}`));
    if (!summary.children.length) add('No app updates selected.');
    add('Keep the current home screen and screensaver selection.');
  } else {
    add(
      `Screensaver: ${$('#setup-screensaver').selectedOptions[0].textContent}`,
    );
    add(`Home screen: ${$('#setup-home').selectedOptions[0].textContent}`);
    if (request.fireIptv)
      add('Install fire-iptv if needed. Live TV and guides are prepared automatically.');
    if (request.ownTv)
      add(
        'Install OwnTV if needed. Add the playlist and guide feeds in OwnTV after setup.',
      );
  }
  if (request.sleepMs !== undefined)
    add(
      `Sleep: ${request.sleepMs / 60000} minutes. Screensaver: ${request.screensaverMs / 60000} minutes.`,
    );
  for (const key of ['alexa', 'guard'])
    if (request[key] !== undefined)
      add(
        `${key === 'alexa' ? 'Alexa wake' : 'Protection'}: ${request[key] ? 'on' : 'off'}`,
      );
  if (request.optimize) add('Apply recommended screensaver optimizations.');
  if (
    request.sleepMs !== undefined &&
    request.sleepMs > 0 &&
    request.screensaverMs >= request.sleepMs
  )
    add(
      'Your screensaver timer is at least as long as the sleep timer. The TV may sleep before showing the screensaver.',
    );
}

$('#assistant-next').addEventListener('click', () => {
  if (
    wizardStep === 1 &&
    $('#setup-timers').checked &&
    (!$('#setup-sleep').reportValidity() || !$('#setup-delay').reportValidity())
  )
    return;
  wizardStep = Math.min(2, wizardStep + 1);
  renderWizardStep();
});
$('#assistant-back').addEventListener('click', () => {
  wizardStep = Math.max(0, wizardStep - 1);
  renderWizardStep();
});
$('#setup-timers').addEventListener('change', updateControls);
$('#assistant-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (wizardStep !== 2) return;
  run(
    () => bridge.assistant(wizardRequest()),
    (result) => {
      if (result.cancelled) {
        showNotice('Guided changes cancelled.');
        return;
      }
      state = result.state;
      render();
      showNotice(result.message);
      $('#assistant-progress').textContent = result.message;
      log(result.message);
    },
  );
});

function addIcons() {
  const ns = 'http://www.w3.org/2000/svg';
  for (const button of document.querySelectorAll('.nav-button, [data-link]')) {
    const icon = document.createElementNS(ns, 'svg');
    icon.setAttribute('class', 'icon');
    icon.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', `#icon-${button.dataset.view || 'link'}`);
    icon.append(use);
    button.prepend(icon);
  }
}
addIcons();

function renderAdvanced() {
  document.querySelectorAll('[data-advanced]').forEach((node) => {
    node.hidden = !advanced;
  });
  $('#advanced-toggle').setAttribute('aria-checked', String(advanced));
  $('#advanced-toggle').textContent = advanced
    ? 'Disable Advanced settings'
    : 'Enable Advanced settings';
  $('#advanced-status').textContent = advanced
    ? 'Advanced settings are on. Activity and TV terminal are available in the sidebar.'
    : 'Advanced settings are off.';
  if (!advanced) {
    $('#activity-list').replaceChildren();
    hasActivity = false;
    $('#terminal-output').textContent = 'Command output appears here.';
    $('#terminal-command').value = '';
  }
  renderSourceUi();
  navigate(selectedView);
  updateControls();
}

function terminalOutput(text) {
  const output = $('#terminal-output');
  output.textContent = (output.textContent + text).slice(-262144);
  output.scrollTop = output.scrollHeight;
}

$('#advanced-toggle').addEventListener('click', () =>
  run(
    () => bridge.advanced(!advanced),
    (result) => {
      advanced = result.advanced;
      renderAdvanced();
      if (result.cancelled) showNotice('Advanced settings remain off.');
    },
  ),
);
$('#terminal-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!advanced || !state || busy) return;
  const command = $('#terminal-command').value;
  $('#terminal-output').textContent = `${state.device.ip}:5555 $ ${command}\n`;
  $('#terminal-status').textContent = 'Running...';
  shellRunning = true;
  run(
    () => bridge.shell(command),
    (result) => {
      const status =
        result.stopped === 'timeout'
          ? 'Stopped after 60 seconds'
          : result.stopped === 'output-limit'
            ? 'Stopped at the output limit'
            : result.stopped
              ? 'Stopped'
              : `Exit ${result.code ?? result.signal}`;
      $('#terminal-status').textContent = status;
      terminalOutput(`\n[${status}]\n`);
    },
  ).finally(() => {
    shellRunning = false;
    if ($('#terminal-status').textContent === 'Running...')
      $('#terminal-status').textContent = 'Command failed';
    updateControls();
  });
});
$('#stop-shell').addEventListener('click', async () => {
  const result = await bridge.stopShell();
  if (!result.ok) showNotice(result.error, true);
});
$('#clear-terminal').addEventListener('click', () => {
  $('#terminal-output').textContent = '';
});

if (bridge) {
  bridge.onShellOutput((output) => {
    if (advanced && shellRunning) terminalOutput(output.text);
  });
  bridge.onProgress((text) => {
    log(text);
    $('#task-status').textContent = text;
    if (appsDialog.open && busy) $('#apps-status').textContent = text;
    if (selectedView === 'setup' || selectedView === 'update')
      $('#assistant-progress').textContent = text;
  });
  bridge
    .initial()
    .then((result) => {
      if (!result.ok) {
        showNotice(result.error, true);
        return;
      }
      gallery = result.data.gallery;
      renderProfiles(result.data);
      if (selectedView === 'gallery') renderGallery();
      $('#version').textContent = `Desktop ${result.data.version}`;
      $('#about-version').textContent =
        `Desktop version ${result.data.version}`;
      advanced = result.data.advanced;
      renderAdvanced();
    })
    .catch((error) => showNotice(error.message, true));
  loadChannels();
} else
  showNotice(
    'Open this interface through the Fire TV Toolkit desktop app.',
    true,
  );

function filters() {
  return {
    search: $('#channel-search').value,
    country: $('#channel-country').value,
    language: $('#channel-language').value,
    category: $('#channel-category').value,
    favorites: $('#channel-favorites').checked,
    offset: channelOffset,
  };
}

function fillOptions(selector, entries, empty) {
  const select = $(selector);
  const previous = select.value;
  select.replaceChildren();
  const all = element('option', '', empty);
  all.value = '';
  select.append(all);
  for (const entry of entries) {
    const option = element('option', '', entry.name);
    option.value = entry.id;
    select.append(option);
  }
  select.value = previous;
}

async function loadChannels(refresh = false) {
  const request = ++channelRequest;
  $('#reload-channels').disabled = true;
  try {
    const result = await bridge.channels(filters(), refresh);
    if (request !== channelRequest) return;
    if (!result.ok) throw new Error(result.error);
    channelPage = result.data;
    fillOptions('#channel-country', channelPage.countries, 'All countries');
    fillOptions('#channel-language', channelPage.languages, 'All languages');
    fillOptions('#channel-category', channelPage.categories, 'All categories');
    $('#catalog-count').textContent =
      `${channelPage.catalogTotal.toLocaleString()} channels / ${channelPage.streamTotal.toLocaleString()} sources${channelPage.cached ? ' / saved catalog' : ''}`;
    const list = $('#channel-list');
    list.replaceChildren();
    for (const channel of channelPage.channels) {
      const row = element('div', 'channel-row');
      row.classList.toggle('playing', playingChannel?.id === channel.id);
      const play = element('button', 'channel-play');
      play.dataset.channelId = channel.id;
      const details = element('span', 'channel-description');
      details.append(
        element('strong', '', channel.name),
        element(
          'small',
          '',
          [
            channel.country,
            ...channel.categories,
            `${channel.sources.length} ${channel.sources.length === 1 ? 'source' : 'sources'}`,
          ]
            .filter(Boolean)
            .join(' / '),
        ),
      );
      play.append(
        element('span', 'channel-initials', channel.name.slice(0, 2)),
        details,
      );
      const favorite = element(
        'button',
        'channel-favorite',
        channel.favorite ? 'Saved' : 'Save',
      );
      favorite.dataset.favoriteId = channel.id;
      favorite.dataset.saved = String(channel.favorite);
      favorite.setAttribute(
        'aria-label',
        `${channel.favorite ? 'Remove' : 'Save'} ${channel.name} ${channel.favorite ? 'from' : 'to'} favorites`,
      );
      row.append(play, favorite);
      list.append(row);
    }
    if (!channelPage.channels.length)
      list.append(
        element(
          'p',
          'empty',
          'No channels match these filters. Try a different search or country.',
        ),
      );
    $('#channel-page').textContent = channelPage.total
      ? `${channelOffset + 1} to ${Math.min(channelOffset + 100, channelPage.total)} of ${channelPage.total.toLocaleString()}`
      : 'No matches';
    $('#previous-channels').disabled = channelOffset === 0;
    $('#next-channels').disabled = channelOffset + 100 >= channelPage.total;
  } catch (error) {
    if (request === channelRequest) {
      $('#catalog-count').textContent = 'Channel catalog unavailable';
      showNotice(error.message, true);
    }
  } finally {
    if (request === channelRequest) $('#reload-channels').disabled = false;
  }
}

function stopPlayer() {
  if (player) {
    player.destroy();
    player = null;
  }
  const video = $('#iptv-video');
  video.pause();
  video.removeAttribute('src');
  video.load();
}

async function playSource(index) {
  if (!playingChannel) return;
  const request = ++playRequest;
  const channel = playingChannel;
  const source = channel.sources[index];
  if (!source) return;
  stopPlayer();
  $('#player-placeholder').hidden = true;
  $('#player-status').textContent = `Connecting to ${channel.name}...`;
  $('#playing-title').textContent = channel.name;
  $('#stream-source').value = String(index);
  $('.source-controls').hidden = false;
  $('#next-source').disabled = channel.sources.length < 2;
  try {
    const result = await bridge.source(channel.id, source.id);
    if (request !== playRequest) return;
    if (!result.ok) throw new Error(result.error);
    const video = $('#iptv-video');
    const url = result.data.url;
    if (/\.m3u8(?:[?#]|$)/i.test(url) && window.Hls?.isSupported()) {
      player = new window.Hls({ enableWorker: false, maxBufferLength: 30 });
      player.loadSource(url);
      player.attachMedia(video);
      player.on(window.Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {
          $('#player-status').textContent =
            'Press Play in the video controls to watch.';
        });
      });
      player.on(window.Hls.Events.ERROR, (_event, data) => {
        if (request === playRequest && data.fatal) {
          $('#player-status').textContent =
            'This source could not play. Try another source or channel.';
          stopPlayer();
        }
      });
    } else {
      video.src = url;
      video.play().catch(() => {
        if (request === playRequest)
          $('#player-status').textContent =
            'This source could not play. Try another source or channel.';
      });
    }
    log(`Selected IPTV channel: ${channel.name}.`);
  } catch (error) {
    if (request === playRequest)
      $('#player-status').textContent = error.message;
  }
}

function chooseChannel(channel) {
  playingChannel = channel;
  const select = $('#stream-source');
  select.replaceChildren();
  channel.sources.forEach((source, index) => {
    const option = element(
      'option',
      '',
      [`Source ${index + 1}`, source.title, source.quality, ...source.labels]
        .filter(Boolean)
        .join(' / '),
    );
    option.value = String(index);
    select.append(option);
  });
  document
    .querySelectorAll('.channel-row')
    .forEach((row) =>
      row.classList.toggle(
        'playing',
        row.querySelector('[data-channel-id]').dataset.channelId === channel.id,
      ),
    );
  playSource(0);
}

$('#channel-list').addEventListener('click', async (event) => {
  const channelButton = event.target.closest('[data-channel-id]');
  if (channelButton) {
    const channel = channelPage?.channels.find(
      (entry) => entry.id === channelButton.dataset.channelId,
    );
    if (channel) chooseChannel(channel);
  }
  const favoriteButton = event.target.closest('[data-favorite-id]');
  if (favoriteButton) {
    favoriteButton.disabled = true;
    try {
      const result = await bridge.favorite(
        favoriteButton.dataset.favoriteId,
        favoriteButton.dataset.saved !== 'true',
      );
      if (!result.ok) throw new Error(result.error);
      await loadChannels();
    } catch (error) {
      showNotice(error.message, true);
      favoriteButton.disabled = false;
    }
  }
});
$('#channel-search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    channelOffset = 0;
    loadChannels();
  }, 200);
});
for (const selector of [
  '#channel-country',
  '#channel-language',
  '#channel-category',
  '#channel-favorites',
])
  $(selector).addEventListener('change', () => {
    channelOffset = 0;
    loadChannels();
  });
$('#reload-channels').addEventListener('click', () => {
  channelOffset = 0;
  loadChannels(true);
});
$('#previous-channels').addEventListener('click', () => {
  channelOffset = Math.max(0, channelOffset - 100);
  loadChannels();
  $('#channel-list').scrollTop = 0;
});
$('#next-channels').addEventListener('click', () => {
  channelOffset += 100;
  loadChannels();
  $('#channel-list').scrollTop = 0;
});
$('#stream-source').addEventListener('change', () =>
  playSource(Number($('#stream-source').value)),
);
$('#next-source').addEventListener('click', () => {
  if (playingChannel)
    playSource(
      (Number($('#stream-source').value) + 1) % playingChannel.sources.length,
    );
});
$('#stop-stream').addEventListener('click', () => {
  playRequest++;
  stopPlayer();
  bridge.stop();
  $('#player-placeholder').hidden = false;
  $('#player-status').textContent =
    'Playback stopped. Choose another channel to watch.';
});
$('#iptv-video').addEventListener('playing', () => {
  $('#player-status').textContent =
    `Watching ${playingChannel?.name || 'live TV'}.`;
});
$('#iptv-video').addEventListener('waiting', () => {
  if (playingChannel) $('#player-status').textContent = 'Buffering...';
});
$('#iptv-video').addEventListener('error', () => {
  if (playingChannel)
    $('#player-status').textContent =
      'This source could not play. Try another source or channel.';
});


let updateBusy = false;
async function publishedRequest(request) {
  if (updateBusy) throw new Error('Wait for the update task to finish.');
  updateBusy = true;
  updateControls();
  try {
    const result = await bridge.updates(request);
    if (!result.ok) throw new Error(result.error);
    return result.data;
  } finally { updateBusy = false; updateControls(); }
}

$('#check-toolkit-update').addEventListener('click', async () => {
  $('#install-toolkit-update').hidden = true;
  $('#toolkit-update-result').textContent = 'Checking published release...';
  try {
    const result = await publishedRequest({operation: 'check-self'});
    const status = result.comparison === 0 ? 'Matches checked release.' : result.comparison === -1 ? 'Installed version is newer.'
      : result.comparison === 1 ? 'Update available.' : 'Version names cannot be ordered.';
    $('#toolkit-update-result').textContent = `Installed ${result.installed}; published ${result.tag}. ${status} Checked ${new Date(result.checkedAt).toLocaleString()}.`;
    $('#install-toolkit-update').hidden = result.comparison !== 1;
  } catch (error) { $('#toolkit-update-result').textContent = `Check unavailable: ${error.message}`; }
});
$('#install-toolkit-update').addEventListener('click', async () => {
  try {
    const result = await publishedRequest({operation: 'install-self'});
    if (!result.cancelled) $('#toolkit-update-result').textContent = result.message;
  } catch (error) { $('#toolkit-update-result').textContent = `Update not completed: ${error.message}`; }
});
$('#check-app-updates').addEventListener('click', async () => {
  $('#published-app-updates').replaceChildren();
  $('#app-updates-result').textContent = 'Checking installed apps...';
  try {
    const result = await publishedRequest({operation: 'check-apps'});
    $('#app-updates-result').textContent = `Checked TV ${result.ip}. Unavailable checks are listed individually.`;
    for (const row of result.rows) {
      const section = element('section', 'utility-panel');
      section.append(element('h3', '', row.name));
      if (row.status !== 'checked') section.append(element('p', '', `Installed ${row.installed}. Check unavailable: ${row.error}`));
      else {
        const status = row.comparison === 0 ? 'Matches checked release.' : row.comparison === -1 ? 'Installed version is newer.'
          : row.comparison === 1 ? 'Update available.' : 'Version names cannot be ordered.';
        const published = row.published.packageVersionName
          ? `${row.published.packageVersionName} (repository ${row.published.tag})` : row.published.tag;
        section.append(element('p', '', `Installed ${row.installed}; published ${published}. ${status}`));
        section.append(element('p', 'muted', `Checked ${new Date(row.published.checkedAt).toLocaleString()}. SHA-256 ${row.published.sha256}`));
        if (row.comparison === null || row.comparison > 0) {
          const install = element('button', '', row.id === 'fire-tv-ui' ? 'Send UI update to TV' : 'Install update');
          install.addEventListener('click', async () => {
            try {
              const installed = await publishedRequest({operation: 'install-app', id: row.id});
              if (!installed.cancelled) { section.append(element('p', '', installed.message)); install.disabled = true; }
            } catch (error) { section.append(element('p', '', `Update not completed: ${error.message}`)); }
          });
          section.append(install);
        }
      }
      $('#published-app-updates').append(section);
    }
  } catch (error) { $('#app-updates-result').textContent = `Check unavailable: ${error.message}`; }
});
