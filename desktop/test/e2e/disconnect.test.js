import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron as electron } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));

test('native disconnect clears the selected TV tools and keeps saved TVs without reconnecting', { timeout: 60000 }, async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'toolkit-disconnect-native-'));
  fs.writeFileSync(path.join(data, 'tv-profiles.json'), JSON.stringify({ version: 1, activeId: 'first', profiles: [
    { id: 'first', name: 'First fixture', ip: '192.0.2.10' },
    { id: 'second', name: 'Second fixture', ip: '192.0.2.11' },
  ] }));
  let application;
  try {
    application = await electron.launch({ args: [path.join(here, 'fixtures/apps.cjs'), '--user-data-dir=' + data] });
    const page = await application.firstWindow();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    assert.equal(await page.locator('#disconnect-tv').isVisible(), false);
    await page.locator('[data-view="overview"]').click();
    await page.locator('#connect').click();
    await page.waitForFunction(() => !document.body.classList.contains('busy'));
    assert.equal(await page.locator('#disconnect-tv').isVisible(), true);
    assert.match(await page.locator('#connection-label').innerText(), /First fixture \/ 192\.0\.2\.10/);
    if (process.env.TOOLKIT_DISCONNECT_SCREENSHOT) await page.screenshot({
      path: process.env.TOOLKIT_DISCONNECT_SCREENSHOT.replace(/\.png$/, '-connected.png'),
    });
    await page.locator('#browse-apps').click();
    await page.getByText('3 of 3 apps', { exact: true }).waitFor();
    await page.locator('#apps-close').click();
    await page.locator('[data-view="published"]').click();
    await page.locator('#check-app-updates').click();
    await page.locator('#published-app-updates').getByRole('button', { name: 'Install update', exact: true }).waitFor();
    const profiles = fs.readFileSync(path.join(data, 'tv-profiles.json'), 'utf8');
    const commands = await application.evaluate(() => globalThis.appFixture.commands.length);
    await page.evaluate(() => {
      document.querySelector('#terminal-output').textContent = 'Old TV output';
      document.querySelector('#terminal-command').value = 'old-command';
    });
    await page.locator('#disconnect-tv').click();
    await page.getByText('No TV connected', { exact: true }).waitFor();
    assert.equal(await page.locator('#disconnect-tv').isVisible(), false);
    assert.equal(await page.locator('#published-app-updates').locator('button').count(), 0);
    assert.match(await page.locator('#app-updates-result').innerText(), /Connect a TV/);
    assert.equal(await page.locator('#apps-list .file-item').count(), 0);
    assert.equal(await page.locator('#terminal-command').inputValue(), '');
    assert.equal(await page.locator('#terminal-output').innerText(), 'Command output appears here.');
    assert.equal(await page.locator('#capture-result').isVisible(), false);
    assert.equal(fs.readFileSync(path.join(data, 'tv-profiles.json'), 'utf8'), profiles);
    assert.equal(await application.evaluate(() => globalThis.appFixture.commands.length), commands);
    assert.deepEqual(await application.evaluate(() => globalThis.appFixture.connects), ['192.0.2.10']);
    const stale = await page.evaluate(() => window.toolkit.apps({ ip: '192.0.2.10', operation: 'details', pkg: 'com.example.player' }));
    assert.equal(stale.ok, false);
    assert.match(stale.error, /selected TV/);
    await page.locator('[data-view="overview"]').click();
    assert.equal(await page.locator('#tv-list .saved-tv').count(), 2);
    assert.match(await page.locator('#tv-list [aria-pressed="true"]').innerText(), /First fixture/);
    await page.locator('[data-view="home"]').click();
    await page.locator('#connect').click();
    await page.waitForFunction(() => !document.body.classList.contains('busy'));
    assert.match(await page.locator('#connection-label').innerText(), /First fixture \/ 192\.0\.2\.10/);
    const staleUpdate = await page.evaluate(() => window.toolkit.updates({ operation: 'install-app', id: 'fixture-player' }));
    assert.equal(staleUpdate.ok, false);
    assert.match(staleUpdate.error, /Check published updates/);
    assert.deepEqual(await application.evaluate(() => globalThis.appFixture.connects), ['192.0.2.10', '192.0.2.10']);
    await page.locator('#disconnect-tv').click();
    await page.getByText('No TV connected', { exact: true }).waitFor();
    await page.locator('[data-view="overview"]').click();
    assert.deepEqual(errors, []);
    const target = process.env.TOOLKIT_DISCONNECT_SCREENSHOT;
    if (target) await page.screenshot({ path: target });
  } finally {
    if (application) await application.close();
    fs.rmSync(data, { recursive: true, force: true });
  }
});
