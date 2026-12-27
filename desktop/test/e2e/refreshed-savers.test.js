import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { _electron as electron } from 'playwright';
import { installFakeAdb } from '../../../test/helpers/fake-adb.js';

const desktop = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const scenes = JSON.parse(fs.readFileSync(path.join(desktop, 'test/fixtures/refreshed-savers.json')));

test('refreshed screensavers expose their full provider controls in the native desktop app', { timeout: 180000, skip: process.platform !== 'darwin' }, async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'toolkit-saver-controls-'));
  const fake = installFakeAdb();
  const bundle = process.env.TOOLKIT_SAVER_PACKAGED_APP;
  const adb = bundle ? path.join(bundle, 'Contents/Resources/platform-tools/adb')
    : path.join(desktop, 'resources/platform-tools/adb');
  const previous = fs.existsSync(adb) ? { bytes: fs.readFileSync(adb), mode: fs.statSync(adb).mode, link: fs.lstatSync(adb).isSymbolicLink() ? fs.readlinkSync(adb) : null } : null;
  let application;
  try {
    const file = path.join(fake.dir, 'adb');
    const marker = 'const [cmd, a, b, c, d] = args;';
    const source = fs.readFileSync(file, 'utf8');
    assert.ok(source.includes(marker));
    fs.writeFileSync(file, source.replace(marker, () => marker + `
if (host && host !== '192.0.2.10:5555' && host !== '192.0.2.10') fail('Only fixture TV addresses are permitted');
if (cmd === 'shell' && a === 'content') {
  const uri = args[args.indexOf('--uri') + 1];
  const match = /^content:\\/\\/([a-zA-Z0-9_.]+)\\.settings\\/(schema|settings)$/.exec(uri || '');
  if (!match || !state.saverSchemas[match[1]]) fail('Unknown fixture provider');
  const pkg = match[1];
  if (b === 'query') out(match[2] === 'schema' ? state.saverSchemas[pkg] : state.saverValues[pkg]);
  else if (b === 'update') {
    const bindings = args.filter((arg, i) => args[i - 1] === '--bind').map(arg => arg.replace(/^'|'$/g, ''));
    const key = bindings.find(arg => arg.startsWith('key:s:')).slice(6);
    const value = bindings.find(arg => arg.startsWith('value:s:')).slice(8);
    state.saverValues[pkg] = state.saverValues[pkg].split('\\n').map(line => line.replace(new RegExp('key=' + key + ', value=.*$'), 'key=' + key + ', value=' + value)).join('\\n');
    state.saverWrites = [...(state.saverWrites || []), { pkg, key, value }];save();out('Updated 1 rows');
  } else fail('Unsupported provider operation');
  process.exit(0);
}
`));
    fs.mkdirSync(path.dirname(adb), { recursive: true });
    fs.rmSync(adb, { force: true });
    fs.symlinkSync(file, adb);
    fake.setState({ installed: scenes.map(scene => scene.pkg),
      properties: { 'ro.serialno': 'fixture-saver-tv', 'ro.product.model': 'Fixture TV', 'ro.build.version.sdk': '30' },
      features: ['android.software.leanback'], saverSchemas: Object.fromEntries(scenes.map(scene => [scene.pkg, scene.schema])),
      saverValues: Object.fromEntries(scenes.map(scene => [scene.pkg, scene.values])), saverWrites: [] });
    assert.match(execFileSync(file, ['version'], { encoding: 'utf8' }), /Android Debug Bridge version/);
    fs.writeFileSync(path.join(data, 'tv-profiles.json'), JSON.stringify({ version: 1, activeId: 'studio', profiles: [{ id: 'studio', name: 'Studio fixture', ip: '192.0.2.10' }] }));
    fs.writeFileSync(path.join(data, 'iptv-catalog.json'), JSON.stringify({ version: 2, loadedAt: Date.now(), channels: [] }));
    application = await electron.launch(bundle
      ? { executablePath: path.join(bundle, 'Contents/MacOS/Fire TV Toolkit'), args: ['--user-data-dir=' + data] }
      : { args: [desktop, '--user-data-dir=' + data] });
    const runtime = await application.evaluate(({ app }) => ({ version: app.getVersion(), packaged: app.isPackaged, electron: process.versions.electron }));
    assert.equal(runtime.version, JSON.parse(fs.readFileSync(path.join(desktop, 'package.json'))).version);
    assert.equal(runtime.packaged, Boolean(bundle));
    const page = await application.firstWindow();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.locator('[data-view="overview"]').click();
    await page.locator('#connect').click();
    await page.waitForFunction(() => !document.body.classList.contains('busy'));
    assert.match(await page.locator('#connection-label').innerText(), /Studio fixture \/ 192\.0\.2\.10/, await page.locator('#notice').innerText());
    await page.locator('[data-view="screensavers"]').click();
    const before = fake.readState();
    const profiles = fs.readFileSync(path.join(data, 'tv-profiles.json'), 'utf8');
    for (const scene of scenes) {
      await page.locator('#saver-search').fill(scene.name);
      await page.locator('#saver-list').getByRole('button', { name: 'Preview', exact: true }).first().click();
      if (fs.existsSync(path.join(desktop, 'renderer/previews', scene.id + '.webm'))) {
        await page.waitForFunction(() => {
          const video = document.querySelector('#preview-video');
          return video.currentTime > 0 && video.videoWidth > 0;
        });
      } else await page.locator('#preview-image').evaluate(image => image.decode());
      await page.locator('#preview-close').click();
      await page.waitForFunction(() => !document.querySelector('#preview-video').hasAttribute('src'));
      await page.locator('#saver-list').getByRole('button', { name: 'Configure', exact: true }).first().click();
      await page.locator('#saver-options-title').filter({ hasText: scene.name }).waitFor();
      const schema = scene.schema.split(/\r?\n/).filter(line => !/retained, inactive/.test(line));
      assert.equal(await page.locator('#saver-fields select').count(), schema.length, scene.name);
      for (const row of schema) {
        const match = /^Row: \d+ key=([^,]+), title=(.+?), type=.+?, default=([^,]+), choices=([^,]+),/.exec(row);
        assert.ok(match, row);
        const [, key, title, , choices] = match;
        const field = page.getByLabel(title, { exact: true });
        assert.deepEqual(await field.locator('option').evaluateAll(options => options.map(option => option.value)), choices.split('|'), scene.name + ': ' + key);
        const current = new RegExp('key=' + key + ', value=([^\\n]+)').exec(scene.values)[1];
        assert.equal(await field.inputValue(), current);
      }
      await page.locator('#saver-image').evaluate(image => image.decode());
      assert.equal(fake.readState().saverWrites.length, 0);
      if (process.env.TOOLKIT_SAVER_CAPTURE_DIR) {
        fs.mkdirSync(process.env.TOOLKIT_SAVER_CAPTURE_DIR, { recursive: true });
        await page.screenshot({ path: path.join(process.env.TOOLKIT_SAVER_CAPTURE_DIR, scene.id + '.png') });
      }
      await page.locator('#saver-close').click();
    }
    assert.deepEqual(fake.readState(), before);
    assert.equal(fs.readFileSync(path.join(data, 'tv-profiles.json'), 'utf8'), profiles);
    assert.deepEqual(errors, []);
    if (process.env.TOOLKIT_SAVER_CAPTURE_DIR) fs.writeFileSync(path.join(process.env.TOOLKIT_SAVER_CAPTURE_DIR, 'runtime.json'), JSON.stringify({ ...runtime, scenes: scenes.length, fixtureSha256: createHash('sha256').update(fs.readFileSync(path.join(desktop, 'test/fixtures/refreshed-savers.json'))).digest('hex') }, null, 2));
  } finally {
    if (application) await application.close();
    fs.rmSync(adb, { force: true });
    if (previous?.link) fs.symlinkSync(previous.link, adb);
    else if (previous) { fs.writeFileSync(adb, previous.bytes); fs.chmodSync(adb, previous.mode); }
    fake.restore();
    fs.rmSync(data, { recursive: true, force: true });
  }
});
