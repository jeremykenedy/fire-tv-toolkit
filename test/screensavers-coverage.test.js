import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { installFakeAdb, captured, AERIAL } from './helpers/fake-adb.js';
import { installFakeGit } from './helpers/ss-fake-git.js';
import { drive, DOWN, ENTER, SPACE } from './helpers/drive.js';
import * as sv from '../src/apply/screensavers.js';
import { manageScreensavers } from '../src/steps/screensavers.js';
import { setScreensaver } from '../src/steps/set-screensaver.js';
import { SCREENSAVERS, BUILT_IN_SCREENSAVERS, AMAZON_DEFAULT } from '../src/screensaver-registry.js';

const IP = '10.0.0.5';
const ANDRO = SCREENSAVERS.find((s) => s.id === 'androsaver');
const SNOOZY = SCREENSAVERS.find((s) => s.id === 'snoozy');
const ANDROSAVER = SCREENSAVERS.find((s) => s.id === 'androsaver');
const COLORS = BUILT_IN_SCREENSAVERS.find((s) => s.id === 'colors');
const AERIAL_ENTRY = SCREENSAVERS.find((s) => s.id === 'aerial');
const JELLYFISH_DRIFT = SCREENSAVERS.find((s) => s.id === 'jellyfish-drift');
const FIREFLY_GROVE = SCREENSAVERS.find((s) => s.id === 'firefly-grove');
const NEON_CORRIDOR = SCREENSAVERS.find((s) => s.id === 'neon-corridor');
const STARFIELD_DRIFT = SCREENSAVERS.find((s) => s.id === 'starfield-drift');
const RAIN_ON_GLASS = SCREENSAVERS.find((s) => s.id === 'rain-on-glass');
const RAINFOREST_CASCADE = SCREENSAVERS.find((s) => s.id === 'rainforest-cascade');
const BLUE_MERIDIAN = SCREENSAVERS.find((s) => s.id === 'blue-meridian');
const TWILIGHT_HEARTH = SCREENSAVERS.find((s) => s.id === 'twilight-hearth');
const NEBULA_DRIFT = SCREENSAVERS.find((s) => s.id === 'nebula-drift');
const VORTEX_SPIRAL = SCREENSAVERS.find((s) => s.id === 'vortex-spiral');
const SIGNAL_RAIN = SCREENSAVERS.find((s) => s.id === 'signal-rain');
const RETRO_FLIGHT = SCREENSAVERS.find((s) => s.id === 'retro-flight');
const PIPEWORKS_DREAM = SCREENSAVERS.find((s) => s.id === 'pipeworks-dream');
const AQUA_SURFACE = SCREENSAVERS.find((s) => s.id === 'aqua-surface');
const CLOUD_DRIFT_CLOCK = SCREENSAVERS.find((s) => s.id === 'cloud-drift-clock');
const SKYCAST_WEATHER = SCREENSAVERS.find((s) => s.id === 'skycast-weather');
const EARTHBOUND_ORBIT = SCREENSAVERS.find((s) => s.id === 'earthbound-orbit');
const HELIOS_LIGHTFIELD = SCREENSAVERS.find((s) => s.id === 'helios-lightfield');
const apkBytes = (pkg) => Buffer.from(`pkg:${pkg}`);
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

let fake;
let git;

before(() => {
  fake = installFakeAdb();
  git = installFakeGit();
});

beforeEach(() => {
  fake.reset();
  git.failing(false);
  process.exitCode = undefined;
});

after(() => {
  git.restore();
  fake.restore();
  process.exitCode = undefined;
});

/**
 * A GitHub stand-in for one repo: the releases API plus the download URLs it
 * hands out. Anything else it is asked for is a test bug.
 */
function releaseFetch(options) {
  const { repo, bytes, notes, apiStatus = 200, apkStatus = 200, sumStatus = 200, assets, asset = 'app.apk', redirectNoLocation = false, seen = [] } = options;
  const apkUrl = `https://github.com/${repo}/releases/download/v1/${asset}`;
  const list = assets === undefined ? [{ name: asset, browser_download_url: apkUrl }] : assets;
  return async (url) => {
    const u = String(url);
    seen.push(u);
    if (u.startsWith(`https://api.github.com/repos/${repo}/releases/`)) {
      if (apiStatus !== 200) return new Response('nope', { status: apiStatus });
      return Response.json({ tag_name: 'v1', body: notes ?? `SHA-256: ${sha(bytes)}`, ...(list === null ? {} : { assets: list }) });
    }
    if (u.endsWith('.sha256')) return new Response(sha(bytes), { status: sumStatus });
    if (u === apkUrl) {
      if (redirectNoLocation) return new Response(null, { status: 302 });
      return new Response(bytes, { status: apkStatus });
    }
    throw new Error(`unexpected fetch ${u}`);
  };
}

async function withFetch(fn, body) {
  const real = globalThis.fetch;
  globalThis.fetch = fn;
  try {
    return await body();
  } finally {
    globalThis.fetch = real;
  }
}

const pkgFetch = (entry, extra = {}) => releaseFetch({ repo: entry.repo, bytes: apkBytes(entry.pkg), asset: entry.asset, ...extra });

test('parseSha256FromNotes with an asset name reads only that file\'s line', () => {
  const a = 'a'.repeat(64);
  const b = 'B'.repeat(64);
  const notes = `SHA-256 (one.apk): ${a}\nSHA-256 (two.apk): ${b}`;
  assert.equal(sv.parseSha256FromNotes(notes, 'two.apk'), b.toLowerCase());
  assert.equal(sv.parseSha256FromNotes(notes, 'three.apk'), null);
  assert.equal(sv.parseSha256FromNotes(notes), null);
});

test('Jellyfish Drift registry entry points to its released app and installer repository', () => {
  assert.deepEqual(JELLYFISH_DRIFT, {
    id: 'jellyfish-drift',
    name: 'Jellyfish Drift',
    pkg: 'com.jeremykenedy.jellyfishdrift',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.jellyfishdrift/.JellyfishDreamService',
    repo: 'jeremykenedy/jellyfish-drift',
    asset: 'jellyfish-drift.apk',
    tag: 'v3.1.0',
    sha256: 'dfc2718572f2c148cc368d95fbae0a6d0a4695a5d29d6ccc786544e41e544558',
    bytes: 1291538,
    blurb: 'Animated jellyfish with adjustable water, density, motion, species, light rays and an optional clock. No ads, analytics or tracking.',
  });
});

test('Firefly Grove registry entry points to its released app and installer repository', () => {
  assert.deepEqual(FIREFLY_GROVE, {
    id: 'firefly-grove',
    name: 'Firefly Grove',
    pkg: 'com.jeremykenedy.fireflygrove',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.fireflygrove/.FireflyDreamService',
    repo: 'jeremykenedy/firefly-grove',
    asset: 'firefly-grove.apk',
    tag: 'v1.1.0',
    sha256: 'ae587e44d9d4df6c5b9e74b6a96438bcd6a888ce0e9a3c7e9a4409a681f3fd8a',
    bytes: 2147242,
    blurb: 'Animated fireflies in a quiet grove with adjustable density, motion and color. No ads, analytics or tracking.',
  });
});

test('Neon Corridor registry entry points to its released app and installer repository', () => {
  assert.deepEqual(NEON_CORRIDOR, {
    id: 'neon-corridor',
    name: 'Neon Corridor',
    pkg: 'com.jeremykenedy.neoncorridor',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.neoncorridor/.NeonDreamService',
    repo: 'jeremykenedy/neon-corridor',
    blurb: 'A procedural neon tunnel with adjustable density, speed, color, brightness and geometry. No ads, analytics or tracking.',
  });
});

test('Starfield Drift registry entry points to its released app and installer repository', () => {
  assert.deepEqual(STARFIELD_DRIFT, {
    id: 'starfield-drift',
    name: 'Starfield Drift',
    pkg: 'com.jeremykenedy.starfielddrift',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.starfielddrift/.StarfieldDreamService',
    repo: 'jeremykenedy/starfield-drift',
    asset: 'starfield-drift.apk',
    tag: 'v1.2.0',
    sha256: '7ec763f63effd2fcab5ab0ec02cc3e889ae7829bc5177bfd4b65a8ec10951caf',
    bytes: 37581,
    blurb: 'A procedural animated starfield with adjustable density, speed, color, luminance, meteors and an optional clock. No ads, analytics or tracking.',
  });
});

test('Rain on Glass registry entry points to its released app and installer repository', () => {
  assert.deepEqual(RAIN_ON_GLASS, {
    id: 'rain-on-glass',
    name: 'Rain on Glass',
    pkg: 'com.jeremykenedy.rainonglass',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.rainonglass/.RainDreamService',
    repo: 'jeremykenedy/rain-on-glass',
    asset: 'rain-on-glass.apk',
    tag: 'v1.2.0',
    sha256: '80e33ce6031206477d381283e1a7ae4aa84d26ffbd8feb96021ca6b3d258ea1f',
    bytes: 2225575,
    blurb: 'Animated rainfall on soft or crisp glass with adjustable lighting, density, speed and distant lights. No ads, analytics or tracking.',
  });
});

test('Rainforest Cascade registry entry points to its released app and installer repository', () => {
  assert.deepEqual(RAINFOREST_CASCADE, {
    id: 'rainforest-cascade',
    name: 'Rainforest Cascade',
    pkg: 'com.jeremykenedy.rainforestcascade',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.rainforestcascade/.WaterfallDreamService',
    repo: 'jeremykenedy/rainforest-cascade',
    asset: 'rainforest-cascade.apk',
    tag: 'v1.2.0',
    sha256: '748860698a156376042615d0580d5e1ffecc0348a44f22f837c1e544962eeabe',
    bytes: 6419725,
    blurb: 'An animated waterfall with adjustable surroundings, day or night, width, flow, mist and sunlight shimmer. No ads, analytics or tracking.',
  });
});

test('Blue Meridian registry entry points to its released app and installer repository', () => {
  assert.deepEqual(
    [BLUE_MERIDIAN.id, BLUE_MERIDIAN.pkg, BLUE_MERIDIAN.dreamComponent, BLUE_MERIDIAN.repo],
    ['blue-meridian', 'com.jeremykenedy.bluemeridian',
      'com.jeremykenedy.bluemeridian/.BlueMeridianDreamService', 'jeremykenedy/blue-meridian'],
  );
});

test('Twilight Hearth registry entry points to its released app and installer repository', () => {
  assert.deepEqual(TWILIGHT_HEARTH, {
    id: 'twilight-hearth',
    name: 'Twilight Hearth',
    pkg: 'com.jeremykenedy.twilighthearth',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.twilighthearth/.HearthDreamService',
    repo: 'jeremykenedy/twilight-hearth',
    blurb: 'Recorded wood fire with brick, stone and slate surrounds, flame exposure, embers, playback speed and room lighting. No ads, analytics or tracking.',
  });
});

test('Nebula Drift registry entry points to its released app and installer repository', () => {
  assert.deepEqual(NEBULA_DRIFT, {
    id: 'nebula-drift',
    name: 'Nebula Drift',
    pkg: 'com.jeremykenedy.nebuladrift',
    dreamComponent: 'com.jeremykenedy.nebuladrift/.NebulaDreamService',
    repo: 'jeremykenedy/nebula-drift',
    blurb: 'Animated nebula clouds with adjustable structure, color, density, stars, meteors and an optional clock.',
  });
});

test('Vortex Spiral registry entry points to its released app and installer repository', () => {
  assert.deepEqual(VORTEX_SPIRAL, {
    id: 'vortex-spiral',
    name: 'Vortex Spiral',
    pkg: 'com.jeremykenedy.vortexspiral',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.vortexspiral/.VortexDreamService',
    repo: 'jeremykenedy/vortex-spiral',
    asset: 'vortex-spiral.apk',
    tag: 'v1.1.0',
    sha256: '8b1b9220c3459abf88eca84394d726eeb4783b518d527d47addc5b363d42844f',
    bytes: 45773,
    blurb: 'Animated spiral ribbons with adjustable arms, winding, color, brightness and motion.',
  });
});

test('Signal Rain registry entry points to its released app and installer repository', () => {
  assert.deepEqual(SIGNAL_RAIN, {
    id: 'signal-rain',
    name: 'Signal Rain',
    pkg: 'com.jeremykenedy.signalrain',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.signalrain/.SignalRainDreamService',
    repo: 'jeremykenedy/signal-rain',
    asset: 'signal-rain.apk',
    tag: 'v1.1.0',
    sha256: '738703da1ca229ab7e0b15d7108f0a20287a4054e502306961a1bd29527f95aa',
    bytes: 738124,
    blurb: 'Luminous abstract digital rain with adjustable streams, colors and motion.',
  });
});

test('Retro Flight registry entry points to its released app and installer repository', () => {
  assert.deepEqual(RETRO_FLIGHT, {
    id: 'retro-flight',
    name: 'Retro Flight',
    pkg: 'com.jeremykenedy.retroflight',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.retroflight/.RetroFlightDreamService',
    repo: 'jeremykenedy/retro-flight',
    blurb: 'Continuous perspective flight through an original procedural star field.',
  });
});

test('Pipeworks Dream registry entry points to its released app and installer repository', () => {
  assert.deepEqual(PIPEWORKS_DREAM, {
    id: 'pipeworks-dream',
    name: 'Pipeworks Dream',
    pkg: 'com.jeremykenedy.pipeworksdream',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.pipeworksdream/.PipeworksDreamService',
    repo: 'jeremykenedy/pipeworks-dream',
    asset: 'pipeworks-dream.apk',
    tag: 'v1.1.1',
    sha256: '62a038159d8db3b04346e23b0ae68707781fa48299ae37a6f77626f9ae646082',
    bytes: 62276,
    blurb: 'Growing 3D pipes with rounded bends, configurable colors, tube shapes, thickness and delayed following tails.',
  });
});

test('Aqua Surface Drift registry entry points to its released app and installer repository', () => {
  assert.deepEqual(AQUA_SURFACE, {
    id: 'aqua-surface',
    name: 'Aqua Surface Drift',
    pkg: 'com.jeremykenedy.aquasurfacedrift',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.aquasurfacedrift/.AquaSurfaceDreamService',
    repo: 'jeremykenedy/aqua-surface-drift',
    asset: 'aqua-surface-drift.apk',
    tag: 'v1.2.0',
    sha256: '1f67718f08f8c3e5f7a9e13c6635c71540816101a50a2bf51185639d36dbf24e',
    bytes: 78605,
    blurb: 'Animated water with adjustable environment, lighting, ripples, motion, view and an optional clock.',
  });
});

test('Cloud Drift Clock registry entry points to its released app and installer repository', () => {
  assert.deepEqual(
    [CLOUD_DRIFT_CLOCK.id, CLOUD_DRIFT_CLOCK.pkg, CLOUD_DRIFT_CLOCK.dreamComponent, CLOUD_DRIFT_CLOCK.repo],
    ['cloud-drift-clock', 'com.jeremykenedy.clouddriftclock',
      'com.jeremykenedy.clouddriftclock/.CloudDreamService', 'jeremykenedy/cloud-drift-clock'],
  );
});

test('Earthbound Orbit registry entry points to its released app and installer repository', () => {
  assert.deepEqual(EARTHBOUND_ORBIT, {
    id: 'earthbound-orbit',
    name: 'Earthbound Orbit',
    pkg: 'com.jeremykenedy.earthboundorbit',
    configurable: true,
    dreamComponent: 'com.jeremykenedy.earthboundorbit/.EarthboundOrbitDreamService',
    repo: 'jeremykenedy/earthbound-orbit',
    asset: 'earthbound-orbit.apk',
    tag: 'v1.1.0',
    sha256: 'f80b6e9df5e329dab624b6d788323a0a996747d0203ed909e13804864eb8d5d1',
    bytes: 1401619,
    blurb: 'A continuously rotating Earth with adjustable atmosphere, star density and camera movement.',
  });
});

test('Nibbles HD released artifact and native gallery stay aligned', () => {
  const entry = SCREENSAVERS.find((item) => item.id === 'nibbles-hd');
  assert.equal(entry.pkg, 'com.jeremykenedy.nibbleshd');
  assert.equal(entry.dreamComponent, `${entry.pkg}/.NibblesDreamService`);
  assert.equal(entry.repo, 'jeremykenedy/nibbles-hd');
  assert.equal(entry.tag, 'v1.1.0');
  assert.equal(entry.asset, 'nibbles-hd.apk');
  assert.equal(entry.bytes, 45823);
  assert.equal(entry.sha256, '706f36d98cec01114de6cd46489a8a32cf286fd7b42e11a6eff8d9d33ade5d1c');
  const sources = JSON.parse(fs.readFileSync(new URL('../docs/screenshots/candidate-sources.json', import.meta.url)));
  const source = sources['nibbles-hd'];
  assert.equal(source.apk_sha256, entry.sha256);
  assert.equal(source.apk_bytes, entry.bytes);
  assert.equal(source.settingsCount, 16);
  assert.equal(source.signer_sha256, 'cdf8f4f4fd70dbb133fe8b05b6ab165eb3e98b033ddcb7d305cf0d84d874bc75');
  const thumbnail = fs.readFileSync(new URL('../docs/screenshots/screensaver-nibbles-hd.jpg', import.meta.url));
  assert.equal(sha(thumbnail), source.thumbnail_sha256);
});

test('latestRelease asks for a pinned tag by name when one is given', async () => {
  const seen = [];
  const r = await withFetch(pkgFetch(ANDRO, { seen }), () => sv.latestRelease(ANDRO.repo, undefined, 'v 1/x'));
  assert.equal(seen[0], `https://api.github.com/repos/${ANDRO.repo}/releases/tags/v%201%2Fx`);
  assert.equal(r.tag, 'v1');
  assert.equal(r.sha256Url, null);
});

test('latestRelease explains a repo with no release, and any other API failure', async () => {
  await assert.rejects(withFetch(pkgFetch(ANDRO, { apiStatus: 404 }), () => sv.latestRelease(ANDRO.repo)), /no published release/);
  await assert.rejects(withFetch(pkgFetch(ANDRO, { apiStatus: 503 }), () => sv.latestRelease(ANDRO.repo)), /GitHub API returned 503/);
});

test('latestRelease refuses a release with no matching APK asset', async () => {
  await assert.rejects(withFetch(pkgFetch(ANDRO, { assets: null }), () => sv.latestRelease(ANDRO.repo)), /No \.apk asset found/);
  await assert.rejects(withFetch(pkgFetch(ANDRO), () => sv.latestRelease(ANDRO.repo, 'other.apk')), /No other\.apk asset found/);
  const named = await withFetch(pkgFetch(ANDRO), () => sv.latestRelease(ANDRO.repo, 'app.apk'));
  assert.match(named.apkUrl, /app\.apk$/);
});

test('latestReleaseApkUrl returns just the APK download URL', async () => {
  const url = await withFetch(pkgFetch(ANDRO), () => sv.latestReleaseApkUrl(ANDRO.repo));
  assert.equal(url, `https://github.com/${ANDRO.repo}/releases/download/v1/app.apk`);
});

test('downloadApk refuses a redirect that names no destination', async () => {
  await assert.rejects(withFetch(pkgFetch(ANDRO, { redirectNoLocation: true }), () => sv.downloadApk(ANDRO)), /redirected without a destination/);
});

test('downloadApk stops when the APK or its checksum file fails to download', async () => {
  await assert.rejects(withFetch(pkgFetch(ANDRO, { apkStatus: 500 }), () => sv.downloadApk(ANDRO)), /Download failed with status 500/);
  const withSumFile = [
    { name: 'app.apk', browser_download_url: `https://github.com/${ANDRO.repo}/releases/download/v1/app.apk` },
    { name: 'app.apk.sha256', browser_download_url: `https://github.com/${ANDRO.repo}/releases/download/v1/app.apk.sha256` },
  ];
  await assert.rejects(
    withFetch(pkgFetch(ANDRO, { notes: 'none', assets: withSumFile, sumStatus: 404 }), () => sv.downloadApk(ANDRO)),
    /checksum file failed with status 404/
  );
});

test('downloadApk trusts a checksum pinned in the registry over the release', async () => {
  const bytes = apkBytes(ANDRO.pkg);
  const p = await withFetch(pkgFetch(ANDRO, { notes: 'none' }), () => sv.downloadApk({ ...ANDRO, sha256: sha(bytes) }));
  assert.deepEqual(fs.readFileSync(p), bytes);
  sv.removeDownload(p);
});

test('cloneIfMissing clones once into the test folder, then leaves it alone', async () => {
  assert.equal(await sv.cloneIfMissing(ANDRO), true);
  assert.ok(fs.existsSync(path.join(sv.getScreensaversDir(), ANDRO.id)));
  assert.match(git.calls().at(-1), new RegExp(`clone --depth 1 https://github.com/${ANDRO.repo}.git `));
  const before = git.calls().length;
  assert.equal(await sv.cloneIfMissing(ANDRO), false);
  assert.equal(git.calls().length, before);
});

test('installScreensaver clones, downloads, installs, and cleans up the download', async () => {
  const steps = [];
  await withFetch(pkgFetch(ANDRO), () => sv.installScreensaver(IP, ANDRO, { onProgress: (m) => steps.push(m) }));
  assert.deepEqual(steps, ['cloning source', 'fetching latest release', 'installing on the TV']);
  const s = fake.readState();
  assert.ok(s.installed.includes(ANDRO.pkg));
  assert.equal(fs.existsSync(path.dirname(s.lastInstallPath)), false);
});

test('installScreensaver still installs when the source clone fails, and works without a progress callback', async () => {
  git.failing(true);
  const steps = [];
  await withFetch(pkgFetch(ANDRO), () => sv.installScreensaver(IP, ANDRO, { onProgress: (m) => steps.push(m) }));
  assert.match(steps[1], /^source clone skipped \(fatal: repository .* not found\)$/);
  assert.ok(fake.readState().installed.includes(ANDRO.pkg));
  fake.reset();
  await withFetch(pkgFetch(ANDRO), () => sv.installScreensaver(IP, ANDRO));
  assert.ok(fake.readState().installed.includes(ANDRO.pkg));
});

test('installScreensaver removes the download even when the TV rejects the install', async () => {
  fake.setState({ installFail: 'Failure [INSTALL_FAILED_INSUFFICIENT_STORAGE]' });
  await assert.rejects(withFetch(pkgFetch(ANDRO), () => sv.installScreensaver(IP, ANDRO)), /INSTALL_FAILED_INSUFFICIENT_STORAGE/);
  const s = fake.readState();
  assert.ok(!s.installed.includes(ANDRO.pkg));
  assert.equal(fs.existsSync(path.dirname(s.lastInstallPath)), false);
});

test('firetv-screensavers --install installs a screensaver and reports it', async () => {
  const { out } = await captured(() => withFetch(pkgFetch(ANDRO), () => manageScreensavers(IP, { install: 'androsaver' })));
  assert.match(out, /AndroSaver installed/);
  assert.ok(fake.readState().installed.includes(ANDRO.pkg));
  assert.notEqual(process.exitCode, 1);
});

test('Twilight Hearth can be installed and selected through the CLI', async () => {
  const installed = await captured(() => withFetch(
    pkgFetch(TWILIGHT_HEARTH),
    () => manageScreensavers(IP, { install: 'twilight-hearth' })
  ));
  assert.match(installed.out, /Twilight Hearth installed/);
  assert.ok(fake.readState().installed.includes(TWILIGHT_HEARTH.pkg));

  const selected = await captured(() => setScreensaver(IP, { set: 'twilight-hearth' }));
  assert.match(selected.out, /Active screensaver is now Twilight Hearth/);
  assert.equal(fake.readState().secure.screensaver_components, TWILIGHT_HEARTH.dreamComponent);
});

for (const saver of [SCREENSAVERS.find((entry) => entry.id === 'black-screen-dream'), NEBULA_DRIFT, VORTEX_SPIRAL, SIGNAL_RAIN, RETRO_FLIGHT, PIPEWORKS_DREAM, CLOUD_DRIFT_CLOCK, SKYCAST_WEATHER, EARTHBOUND_ORBIT, HELIOS_LIGHTFIELD]) {
  test(`${saver.name} can be installed and selected through the CLI`, async () => {
    const reviewedSha256 = saver.sha256;
    // The installer fixture uses its own APK bytes and matching checksum.
    if (reviewedSha256) saver.sha256 = sha(apkBytes(saver.pkg));
    try {
      const installed = await captured(() => withFetch(
        pkgFetch(saver),
        () => manageScreensavers(IP, { install: saver.id })
      ));
      assert.match(installed.out, new RegExp(`${saver.name} installed`));
      assert.ok(fake.readState().installed.includes(saver.pkg));

      const selected = await captured(() => setScreensaver(IP, { set: saver.id }));
      assert.match(selected.out, new RegExp(`Active screensaver is now ${saver.name}`));
      assert.equal(fake.readState().secure.screensaver_components, saver.dreamComponent);
    } finally {
      if (reviewedSha256) saver.sha256 = reviewedSha256;
    }
  });
}

test('firetv-screensavers --install reports a failed install and marks the run failed', async () => {
  const { out } = await captured(() => withFetch(pkgFetch(SNOOZY, { apiStatus: 404 }), () => manageScreensavers(IP, { install: 'snoozy' })));
  assert.match(out, /Snoozy: .*no published release/);
  assert.equal(process.exitCode, 1);
  assert.ok(!fake.readState().installed.includes(SNOOZY.pkg));
});

test('firetv-screensavers --yes with no ids has nothing to do', async () => {
  const { out } = await captured(() => manageScreensavers(IP, { yes: true }));
  assert.match(out, /Nothing to do/);
  assert.notEqual(process.exitCode, 1);
});

test('firetv-screensavers --uninstall without --force refuses and removes nothing', async () => {
  const { out } = await captured(() => manageScreensavers(IP, { uninstall: 'aerial' }));
  assert.match(out, /Refusing to continue without --force/);
  assert.equal(process.exitCode, 1);
  assert.deepEqual(fake.readState().installed, [AERIAL]);
});

test('set-screensaver --set on the screensaver already active changes nothing', async () => {
  fake.setState({ secure: { ...fake.readState().secure, screensaver_components: AMAZON_DEFAULT.dreamComponent } });
  const { out } = await captured(() => setScreensaver(IP, { set: 'amazon' }));
  assert.match(out, /already the active screensaver/);
  assert.notEqual(process.exitCode, 1);
});

test('set-screensaver --yes refuses to guess with no forks, or several forks and no Aerial Views', async () => {
  fake.setState({ installed: [] });
  const none = await captured(() => setScreensaver(IP, { yes: true }));
  assert.match(none.out, /No screensaver forks are installed/);
  assert.equal(process.exitCode, 1);
  process.exitCode = undefined;
  fake.setState({ installed: [ANDROSAVER.pkg, SNOOZY.pkg] });
  const many = await captured(() => setScreensaver(IP, { yes: true }));
  assert.match(many.out, /More than one screensaver is installed/);
  assert.equal(process.exitCode, 1);
});

test('set-screensaver --yes picks the one installed fork, or says it is already active', async () => {
  const set = await captured(() => setScreensaver(IP, { yes: true }));
  assert.match(set.out, /Active screensaver is now Aerial Views/);
  assert.equal(fake.readState().secure.screensaver_components, AERIAL_ENTRY.dreamComponent);
  const again = await captured(() => setScreensaver(IP, { yes: true }));
  assert.match(again.out, /Aerial Views is already the active screensaver/);
  assert.notEqual(process.exitCode, 1);
});

function installedEnv() {
  fs.writeFileSync(fake.envFile, `FIRE_TV_IP=${IP}\nINSTALLED=true\n`);
}

test('screensaver --set=amazon switches the active screensaver end to end', async () => {
  installedEnv();
  const r = await drive('bin/screensaver.js', ['--set=amazon'], []);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /Active screensaver is now Amazon/);
  assert.equal(fake.readState().secure.screensaver_components, AMAZON_DEFAULT.dreamComponent);
});

test('the built-in Colors screensaver is offered when the TV has it, and --set=colors makes it active', async () => {
  installedEnv();
  fake.setState({ installed: [AERIAL, COLORS.pkg] });
  const r = await drive('bin/firetv-set-screensaver.js', [], [{ expect: 'Set the active screensaver to:', send: `${DOWN}${ENTER}` }, { expect: 'Nothing has been changed yet. Continue?', send: ENTER }]);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /Colors[\s\S]*Amazon with Ads/);
  assert.equal(fake.readState().secure.screensaver_components, COLORS.dreamComponent);

  fake.setState({ installed: [AERIAL] });
  const missing = await captured(() => setScreensaver(IP, { set: 'colors' }));
  assert.match(missing.out, /Colors is not installed/);
  assert.equal(process.exitCode, 1);
});

test('on a TV with no screensavers yet, Aerial Views starts checked as the default', async () => {
  installedEnv();
  fake.setState({ installed: [] });
  const r = await drive('bin/firetv-screensavers.js', [], [
    { expect: 'Which screensavers do you want installed?', send: ENTER },
    { expect: 'Nothing has been changed yet. Continue?', send: `${DOWN}${DOWN}${ENTER}` },
  ]);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /Install Aerial Views/, r.out);
  assert.deepEqual(fake.readState().installed, []);
  assert.doesNotMatch(r.out, /Install Snoozy/);
});

test('choosing the current screensaver in the picker skips the summary and changes nothing', async () => {
  installedEnv();
  fake.setState({ secure: { ...fake.readState().secure, screensaver_components: AMAZON_DEFAULT.dreamComponent } });
  const r = await drive('bin/firetv-set-screensaver.js', [], [{ expect: 'Set the active screensaver to:', send: `${DOWN}${ENTER}` }]);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /Amazon with Ads \(current\)/);
  assert.match(r.out, /already the active screensaver/);
  assert.doesNotMatch(r.out, /This is exactly what will happen/);
});

test('unchecking a screensaver and not typing yes cancels the removal', async () => {
  installedEnv();
  const r = await drive('bin/firetv-screensavers.js', [], [
    { expect: 'Which screensavers do you want installed?', send: `${SPACE}${ENTER}` },
    { expect: 'Nothing has been changed yet. Continue?', send: ENTER },
    { expect: 'Type "yes"', send: `no${ENTER}` },
  ]);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /Cancelled\. Nothing was changed/);
  assert.deepEqual(fake.readState().installed, [AERIAL]);
});


test('Lumen Breaker public artifact and native preview retain the verified contract', () => {
  const entry = SCREENSAVERS.find((item) => item.id === 'lumen-breaker');
  assert.equal(entry.pkg, 'com.jeremykenedy.lumenbreaker');
  assert.equal(entry.dreamComponent, `${entry.pkg}/.LumenDreamService`);
  assert.equal(entry.tag, 'v1.1.0');
  assert.equal(entry.asset, 'lumen-breaker.apk');
  assert.equal(entry.bytes, 222007);
  assert.equal(entry.sha256, 'b67d0ae49f43b75321dc407aab66c22693d94b9295d3c62da2802de6c4e620b6');
  const sources = JSON.parse(fs.readFileSync(new URL('../docs/screenshots/candidate-sources.json', import.meta.url)));
  const source = sources['lumen-breaker'];
  assert.equal(source.apk_sha256, entry.sha256);
  assert.equal(source.apk_bytes, entry.bytes);
  assert.equal(source.settingsCount, 17);
  assert.equal(source.signer_sha256, 'd3404786108a0b54fab7bedb1119d3851bd688cdea9c4712155a9582852182e4');
  assert.equal(source.minSdk, 23);
  assert.equal(source.targetSdk, 36);
  const image = fs.readFileSync(new URL('../docs/screenshots/screensaver-lumen-breaker.jpg', import.meta.url));
  assert.equal(sha(image), source.thumbnail_sha256);
});
