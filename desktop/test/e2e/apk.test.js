import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { _electron as electron } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));

test('native Install APK follows the selected TV and reports progress, cancel and signature failures', { timeout: 60000 }, async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'toolkit-apk-native-'));
  let app;
  try {
    app = await electron.launch({ args: [path.join(here, 'fixtures/apps.cjs'), '--user-data-dir=' + data] });
    const page = await app.firstWindow();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.locator('[data-view="overview"]').click();
    await page.locator('#address').fill('192.0.2.10');
    await page.locator('#connect').click();
    await page.waitForFunction(() => !document.body.classList.contains('busy'));
    await page.locator('#browse-apps').click();
    await page.getByText('3 of 3 apps', { exact: true }).waitFor();
    await page.locator('#apps-install').click();
    await page.getByText('Installing com.example.sample on 192.0.2.10...', { exact: true }).first().waitFor();
    assert.equal(await page.locator('#apps-close').isDisabled(), true);
    await page.getByText('Installed com.example.sample 2.0 on 192.0.2.10. Refresh to update the list.', { exact: true }).waitFor();
    assert.equal(await page.locator('#apps-refresh').isEnabled(), true);
    if (process.env.TOOLKIT_APK_SCREENSHOT) await page.screenshot({ path: process.env.TOOLKIT_APK_SCREENSHOT.replace('.png', '-installed.png') });
    await app.evaluate(() => { globalThis.appFixture.mode = 'apk-cancel'; });
    await page.locator('#apps-install').click();
    await page.getByText('Installation canceled.', { exact: true }).waitFor();
    await app.evaluate(() => { globalThis.appFixture.mode = 'apk-conflict'; });
    await page.locator('#apps-install').click();
    await page.locator('#apps-status.error').waitFor();
    assert.match(await page.locator('#apps-status').innerText(), /different signing certificate/);
    if (process.env.TOOLKIT_APK_SCREENSHOT) await page.screenshot({ path: process.env.TOOLKIT_APK_SCREENSHOT.replace('.png', '-conflict.png') });
    assert.equal(await page.locator('#apps-install').isEnabled(), true);
    await page.locator('#apps-close').click();
    await page.getByRole('button', { name: 'Enter another address', exact: true }).click();
    await page.locator('#address').fill('192.0.2.11');
    await page.locator('#connect').click();
    await page.waitForFunction(() => !document.body.classList.contains('busy'));
    await app.evaluate(() => { globalThis.appFixture.mode = 'normal'; });
    await page.locator('#browse-apps').click();
    await page.getByText('3 of 3 apps', { exact: true }).waitFor();
    await page.locator('#apps-install').click();
    await page.getByText('Installed com.example.sample 2.0 on 192.0.2.11. Refresh to update the list.', { exact: true }).waitFor();
    assert.deepEqual(await app.evaluate(() => globalThis.appFixture.installs), ['192.0.2.10', '192.0.2.10', '192.0.2.10', '192.0.2.11']);
    assert.deepEqual(errors, []);
    await page.setViewportSize({ width: 760, height: 700 });
    assert.equal(await page.locator('#apps').evaluate(el => el.scrollWidth <= el.clientWidth), true);
    if (process.env.TOOLKIT_APK_SCREENSHOT) await page.screenshot({ path: process.env.TOOLKIT_APK_SCREENSHOT });
  } finally {
    if (app) await app.close();
    fs.rmSync(data, { recursive: true, force: true });
  }
});
