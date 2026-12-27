<p align="center">
  <a href="https://github.com/jeremykenedy/fire-tv-toolkit#gh-light-mode-only"><picture><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="art/banner-mobile-still-light.be835efd4e0b.svg"><source media="(prefers-reduced-motion: reduce)" srcset="art/banner-still-light.ac99d0318bde.svg"><source media="(max-width: 600px)" srcset="art/banner-mobile-light.6e48e8453961.svg"><img src="art/banner-light.b1ee5b0d1bd2.svg#gh-light-mode-only" alt="Fire TV Toolkit" width="800"></picture></a>
  <a href="https://github.com/jeremykenedy/fire-tv-toolkit#gh-dark-mode-only"><picture><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="art/banner-mobile-still-dark.7d4d6d35a31d.svg"><source media="(prefers-reduced-motion: reduce)" srcset="art/banner-still-dark.02953d749d03.svg"><source media="(max-width: 600px)" srcset="art/banner-mobile-dark.6b997743de7a.svg"><img src="art/banner-dark.adc74a3d5b20.svg#gh-dark-mode-only" alt="Fire TV Toolkit" width="800"></picture></a>
</p>

<p align="center">Watch live TV and manage your Fire TV with a desktop app or CLI.</p>

<p align="center"><strong><a href="docs/SCREENSAVER-GALLERY.md">Screensaver gallery</a></strong> with screenshots and repository links</p>

<p align="center">
    <a href="https://github.com/jeremykenedy/fire-tv-toolkit/releases"><img src="https://img.shields.io/github/downloads/jeremykenedy/fire-tv-toolkit/total" alt="Total downloads"></a>
    <a href="https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest"><img src="https://img.shields.io/github/v/release/jeremykenedy/fire-tv-toolkit" alt="Latest release"></a>
    <a href="https://github.com/jeremykenedy/fire-tv-toolkit/actions/workflows/tests.yml"><img src="https://github.com/jeremykenedy/fire-tv-toolkit/actions/workflows/tests.yml/badge.svg" alt="Tests"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache%202.0-blue.svg" alt="License: Apache 2.0"></a>
</p>

<p align="center">
    <a href="https://github.com/jeremykenedy"><img src="https://img.shields.io/github/followers/jeremykenedy?label=Follow&amp;style=social" alt="Follow"></a>
    <a href="https://github.com/jeremykenedy/fire-tv-toolkit/stargazers"><img src="https://img.shields.io/github/stars/jeremykenedy/fire-tv-toolkit?label=Star&amp;style=social" alt="Star"></a>
    <a href="https://github.com/sponsors/jeremykenedy"><img src="https://img.shields.io/badge/Sponsor-EA4AAA?logo=githubsponsors&amp;logoColor=white" alt="Sponsor"></a>
</p>

| Desktop App | CLI App |
|-------------|---------|
| Watch live TV and manage your Fire TV through a graphical interface. | Manage your Fire TV through guided terminal menus or command flags. |
| [Download for your computer](#desktop-app) | [Install the CLI](#cli-app) |

## Table of Contents

- [Desktop App](#desktop-app)
- [CLI App](#cli-app)
- [Features](#features)
- [Screensavers](#screensavers)
- [Platform support](#platform-support)
- [Requirements](#requirements)
- [Documentation](#documentation)
- [License](#license)

## Desktop App

[Install a local APK](docs/DESKTOP.md#install-a-local-apk) after reviewing its app version and target TV. [Disconnect a TV](docs/DESKTOP.md#disconnect-tv) while keeping your saved profiles. [Find and open installed apps](docs/DESKTOP.md#installed-apps) or view their Android settings on your selected TV. Try [feeding the koi](docs/SCREENSAVERS.md#feed-the-koi) with your remote. [Transfer files](docs/DESKTOP.md#tv-files) between your computer and TV. Browse live channels, save favorites and named TVs, and manage screensavers, Home screens and TV settings. [Capture a screenshot or record a short clip](docs/DESKTOP.md#capture-tv-screen) from the connected TV. [Configure 51 screensavers](docs/DESKTOP.md#configure-a-screensaver) without leaving your computer.

<p align="center">
  <a href="https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest/download/Fire-TV-Toolkit-mac-arm64.dmg"><img src="art/screenshots/desktop-4.34.0-macos-about.png" alt="Toolkit 4.34.0 native macOS desktop app. Click to download for macOS Apple silicon." width="900"></a>
</p>

| macOS | Windows | Linux |
|-------|---------|-------|
| [Apple silicon DMG](https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest/download/Fire-TV-Toolkit-mac-arm64.dmg) | [Windows x64 installer](https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest/download/Fire-TV-Toolkit-win-x64.exe) | [AppImage](https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest/download/Fire-TV-Toolkit-linux-x86_64.AppImage) |
| [Intel DMG](https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest/download/Fire-TV-Toolkit-mac-x64.dmg) | | [Debian package](https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest/download/Fire-TV-Toolkit-linux-amd64.deb) |

The graphic downloads the Apple silicon Mac app. Choose your platform above for another installer. Desktop installers include ADB and the app runtime; they are currently unsigned. See the [desktop guide](docs/DESKTOP.md) for installation and use.

## CLI App

Use guided menus or individual commands from your terminal. Requires Node.js 18 or later on macOS or Linux.

```bash
git clone https://github.com/jeremykenedy/fire-tv-toolkit.git
cd fire-tv-toolkit
node setup.js
```

Setup installs dependencies and links the commands after you confirm. Run `start` to open the guided menu.

```bash
start
firetv-screensavers
fire-iptv --install
```

See [TV setup](docs/SETUP.md) for ADB debugging and upgrades, or the [command reference](docs/COMMANDS.md) for every command and flag.

## Features

| Feature | What it does |
|---------|--------------|
| [Local APK installer](docs/DESKTOP.md#install-a-local-apk) | Choose a standalone Android APK, review its identity and install it on the selected TV. |
| [Desktop live TV](docs/DESKTOP.md#watch-iptv) | Browse worldwide IPTV channels, filter sources and save favorites. |
| [TV guide and sports](docs/IPTV.md) | Install fire-iptv or OwnTV on your TV. |
| [Preview gallery](docs/DESKTOP.md#preview-gallery) | Browse 61 screensavers offline, including 24 with motion previews. |
| [Screensavers](docs/SCREENSAVERS.md) | Install all missing screensavers together. Review the [updated scenes and controls](docs/SCREENSAVERS.md#scene-updates), then choose your active screensaver separately. |
| [Saved TVs](docs/DESKTOP.md#saved-tvs) | See every TV name and IP address together on Overview. Select a TV, then connect. |
| [Home screens](docs/LAUNCHER.md) | Choose Fire TV UI, AT4K, LTvLauncher or Amazon Home. |
| [Shared HD icons](docs/LAUNCHER.md#how-it-works) | Send matching input icons with UI installs and updates. |
| [Alexa wake](docs/HOW-IT-WORKS.md#the-alexa-deep-sleep-fix) | Keep Alexa able to reach the TV during sleep. |
| [Idle timers](docs/TIMEOUTS.md) | Change sleep and screensaver delays. |
| [Setup protection](docs/GUARD.md) | Restore selected settings when Fire OS changes them. |
| [Published app updates](docs/UPDATES.md) | Check and install Toolkit and installed TV app updates. |
| [Guided setup](docs/DESKTOP.md#guided-setup-and-updates) | Review app and setting changes before applying them. |
| [Diagnostics](docs/FEATURES.md#diagnostics-and-advanced-tools) | Inspect device and screensaver state or use the optional TV terminal. |
| [Restore settings](docs/UNINSTALLING.md) | Restore captured settings and remove selected apps. |

See the [feature guide](docs/FEATURES.md) for behavior and limits, or browse the [screenshot gallery](docs/SCREENSHOTS.md).

<p align="center"><a href="docs/DESKTOP.md"><img src="art/screenshots/desktop-4.34.0-macos-preflight.png" alt="Fire TV Toolkit 4.34.0 native macOS source UI setup and recovery checks" width="900"></a></p>

## Screensavers

[View all screenshots and repositories on a separate page](docs/SCREENSAVER-GALLERY.md).

[Try the six live Koi Pond looks](docs/SCREENSAVERS.md#koi-pond-live-looks) on your TV or [adjust individual settings](docs/DESKTOP.md#configure-a-screensaver) from your computer.

Open a screenshot or name to visit the screensaver’s repository. **Install all** adds eligible missing screensavers and keeps your active choice.

<!-- screensavers:start -->
<table>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/theothernt/AerialViews"><img src="docs/screenshots/screensaver-aerial-views.jpg" alt="Aerial Views preview"><br>Aerial Views</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/alloy-tide"><img src="docs/screenshots/screensaver-alloy-tide.jpg" alt="Alloy Tide preview"><br>Alloy Tide</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/androsaver"><img src="docs/screenshots/screensaver-androsaver.jpg" alt="AndroSaver preview"><br>AndroSaver</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/aqua-surface-drift"><img src="docs/screenshots/screensaver-aqua-surface-drift.jpg" alt="Aqua Surface Drift preview"><br>Aqua Surface Drift</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/fire-tv-aquarium"><img src="docs/screenshots/screensaver-aquarium-4k.jpg" alt="Aquarium 4K preview"><br>Aquarium 4K</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/aquarium-live"><img src="docs/screenshots/screensaver-aquarium-live.jpg" alt="Aquarium Live preview"><br>Aquarium Live</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/black-screen-dream"><img src="docs/screenshots/screensaver-black-screen-dream.jpg" alt="Black Screen Dream preview"><br>Black Screen Dream</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/blue-meridian"><img src="docs/screenshots/screensaver-blue-meridian.jpg" alt="Blue Meridian preview"><br>Blue Meridian</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/canopy-drift"><img src="docs/screenshots/screensaver-canopy-drift.jpg" alt="Canopy Drift preview"><br>Canopy Drift</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/chromatic-plumes"><img src="docs/screenshots/screensaver-chromatic-plumes.jpg" alt="Chromatic Plumes preview"><br>Chromatic Plumes</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/cloud-drift-clock"><img src="docs/screenshots/screensaver-cloud-drift-clock.jpg" alt="Cloud Drift Clock preview"><br>Cloud Drift Clock</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/cloud-passage"><img src="docs/screenshots/screensaver-cloud-passage.jpg" alt="Cloud Passage preview"><br>Cloud Passage</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/cobalt-dust"><img src="docs/screenshots/screensaver-cobalt-dust.jpg" alt="Cobalt Dust preview"><br>Cobalt Dust</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/contour-flow"><img src="docs/screenshots/screensaver-contour-flow.jpg" alt="Contour Flow preview"><br>Contour Flow</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/crown-orbit"><img src="docs/screenshots/screensaver-crown-orbit.jpg" alt="Crown Orbit preview"><br>Crown Orbit</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/earthbound-orbit"><img src="docs/screenshots/screensaver-earthbound-orbit.jpg" alt="Earthbound Orbit preview"><br>Earthbound Orbit</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/ember-bed"><img src="docs/screenshots/screensaver-ember-bed.jpg" alt="Ember Bed preview"><br>Ember Bed</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/enamel-bloom"><img src="docs/screenshots/screensaver-enamel-bloom.jpg" alt="Enamel Bloom preview"><br>Enamel Bloom</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/firefly-grove"><img src="docs/screenshots/screensaver-firefly-grove.jpg" alt="Firefly Grove preview"><br>Firefly Grove</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/fireworks-bay"><img src="docs/screenshots/screensaver-fireworks-bay.jpg" alt="Fireworks Bay preview"><br>Fireworks Bay</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/glass-cadence"><img src="docs/screenshots/screensaver-glass-cadence.jpg" alt="Glass Cadence preview"><br>Glass Cadence</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/grand-hearth"><img src="docs/screenshots/screensaver-grand-hearth.jpg" alt="Grand Hearth preview"><br>Grand Hearth</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/harbor-lights"><img src="docs/screenshots/screensaver-harbor-lights.jpg" alt="Harbor Lights preview"><br>Harbor Lights</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/heart-voyage"><img src="docs/screenshots/screensaver-heart-voyage.jpg" alt="Heart Voyage preview"><br>Heart Voyage</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/hearth-presence"><img src="docs/screenshots/screensaver-hearth-presence.jpg" alt="Hearth Presence preview"><br>Hearth Presence</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/helios-lightfield"><img src="docs/screenshots/screensaver-helios-lightfield.jpg" alt="Helios Lightfield preview"><br>Helios Lightfield</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/ion-vault"><img src="docs/screenshots/screensaver-ion-vault.jpg" alt="Ion Vault preview"><br>Ion Vault</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/jellyfish-drift"><img src="docs/screenshots/screensaver-jellyfish-drift.jpg" alt="Jellyfish Drift preview"><br>Jellyfish Drift</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/jellyfish-drift-v2"><img src="docs/screenshots/screensaver-jellyfish-drift-v2.jpg" alt="Jellyfish Drift V2 preview"><br>Jellyfish Drift V2</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/jellyfish-tides"><img src="docs/screenshots/screensaver-jellyfish-tides.jpg" alt="Jellyfish Tides preview"><br>Jellyfish Tides</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/koi-pond"><img src="docs/screenshots/screensaver-koi-pond.jpg" alt="Koi Pond preview"><br>Koi Pond</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/lagoon-glass"><img src="docs/screenshots/screensaver-lagoon-glass.jpg" alt="Lagoon Glass preview"><br>Lagoon Glass</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/lumen-breaker"><img src="docs/screenshots/screensaver-lumen-breaker.jpg" alt="Lumen Breaker preview"><br>Lumen Breaker</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/molten-marble"><img src="docs/screenshots/screensaver-molten-marble.jpg" alt="Molten Marble preview"><br>Molten Marble</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/nebula-drift"><img src="docs/screenshots/screensaver-nebula-drift.jpg" alt="Nebula Drift preview"><br>Nebula Drift</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/neon-corridor"><img src="docs/screenshots/screensaver-neon-corridor.jpg" alt="Neon Corridor preview"><br>Neon Corridor</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/nibbles-hd"><img src="docs/screenshots/screensaver-nibbles-hd.jpg" alt="Nibbles HD preview"><br>Nibbles HD</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/night-gallery"><img src="docs/screenshots/screensaver-night-gallery.jpg" alt="Night Gallery preview"><br>Night Gallery</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/orbital-console"><img src="docs/screenshots/screensaver-orbital-console.jpg" alt="Orbital Console preview"><br>Orbital Console</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/perseid-passage"><img src="docs/screenshots/screensaver-perseid-passage.jpg" alt="Perseid Passage preview"><br>Perseid Passage</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/pipe-foundry"><img src="docs/screenshots/screensaver-pipe-foundry.jpg" alt="Pipe Foundry preview"><br>Pipe Foundry</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/pipeworks-dream"><img src="docs/screenshots/screensaver-pipeworks-dream.jpg" alt="Pipeworks Dream preview"><br>Pipeworks Dream</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/prism-clock"><img src="docs/screenshots/screensaver-prism-clock.jpg" alt="Prism Clock preview"><br>Prism Clock</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/prism-dial"><img src="docs/screenshots/screensaver-prism-dial.jpg" alt="Prism Dial preview"><br>Prism Dial</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/pulse-circuit"><img src="docs/screenshots/screensaver-pulse-circuit.jpg" alt="Pulse Circuit preview"><br>Pulse Circuit</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/rain-on-glass"><img src="docs/screenshots/screensaver-rain-on-glass.jpg" alt="Rain on Glass preview"><br>Rain on Glass</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/rainforest-cascade"><img src="docs/screenshots/screensaver-rainforest-cascade.jpg" alt="Rainforest Cascade preview"><br>Rainforest Cascade</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/retro-flight"><img src="docs/screenshots/screensaver-retro-flight.jpg" alt="Retro Flight preview"><br>Retro Flight</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/shark-passage"><img src="docs/screenshots/screensaver-shark-passage.jpg" alt="Shark Passage preview"><br>Shark Passage</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/signal-rain"><img src="docs/screenshots/screensaver-signal-rain.jpg" alt="Signal Rain preview"><br>Signal Rain</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/skyburst-nocturne"><img src="docs/screenshots/screensaver-skyburst-nocturne.jpg" alt="Skyburst Nocturne preview"><br>Skyburst Nocturne</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/skycast-weather"><img src="docs/screenshots/screensaver-skycast-weather.jpg" alt="Skycast Weather preview"><br>Skycast Weather</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/slot-vision"><img src="docs/screenshots/screensaver-slot-vision.jpg" alt="Slot Vision preview"><br>Slot Vision</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/Snoozy"><img src="docs/screenshots/screensaver-snoozy.jpg" alt="Snoozy preview"><br>Snoozy</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/solar-atlas"><img src="docs/screenshots/screensaver-solar-atlas.jpg" alt="Solar Atlas preview"><br>Solar Atlas</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/spectral-silk"><img src="docs/screenshots/screensaver-spectral-silk.jpg" alt="Spectral Silk preview"><br>Spectral Silk</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/split-flap-drift"><img src="docs/screenshots/screensaver-split-flap-drift.jpg" alt="Split-Flap Drift preview"><br>Split-Flap Drift</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/starfield-drift"><img src="docs/screenshots/screensaver-starfield-drift.jpg" alt="Starfield Drift preview"><br>Starfield Drift</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/thin-film-drift"><img src="docs/screenshots/screensaver-thin-film.jpg" alt="Thin Film preview"><br>Thin Film</a></td>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/twilight-hearth"><img src="docs/screenshots/screensaver-twilight-hearth.jpg" alt="Twilight Hearth preview"><br>Twilight Hearth</a></td>
  </tr>
  <tr>
    <td align="center" width="33%"><a href="https://github.com/jeremykenedy/vortex-spiral"><img src="docs/screenshots/screensaver-vortex-spiral.jpg" alt="Vortex Spiral preview"><br>Vortex Spiral</a></td>
  </tr>
</table>

Fireworks Bay previews adapt [film by yamayamaworld](https://github.com/jeremykenedy/fireworks-bay/blob/v1.0.0/NOTICE) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
Jellyfish Tides previews use [footage by FASTILY](https://github.com/jeremykenedy/jellyfish-tides/blob/v1.0.0/NOTICE), adapted under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
<!-- screensavers:end -->

## Platform support

| Platform | Status |
|----------|--------|
| macOS desktop | Intel and Apple silicon packages; native app checks in CI. |
| Windows and Linux desktop | Native installation, playback and removal checked in CI. |
| Terminal CLI | macOS tested; Linux tests pass in CI. Windows CLI is unsupported. |
| Fire TV Edition | Tested on Insignia AFTDEC012E, Fire OS 8.1.8.5. |
| Fire TV Stick and Cube | Not yet tested. |

## Requirements

- Desktop IPTV playback works without a TV connection.
- Fire TV tools need a TV on the same network with [ADB debugging enabled](docs/SETUP.md).
- The CLI needs Node.js 18 or later and ADB; setup can install ADB for you.

## Documentation

| Guide | Contents |
|-------|----------|
| [All documentation](docs/index.md) | Complete guide and release index. |
| [Desktop app](docs/DESKTOP.md) | Downloads, playback, setup and removal. |
| [TV setup](docs/SETUP.md) | Developer mode, ADB debugging and CLI upgrades. |
| [Features](docs/FEATURES.md) | Feature details, defaults and limitations. |
| [Screensavers](docs/SCREENSAVERS.md) | Available apps, install IDs and verified downloads. |
| [Commands](docs/COMMANDS.md) | CLI commands and flags. |
| [Published updates](docs/UPDATES.md) | Check versions, replace TV apps and update Toolkit. |
| [Integrations](docs/INTEGRATIONS.md) | Connected apps, services and upstream sources. |
| [Screenshots](docs/SCREENSHOTS.md) | Desktop, TV, screensaver and terminal galleries. |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Connection and settings problems. |
| [Development](docs/DEVELOPMENT.md) | Source builds, tests and release preparation. |
| [Changelog](CHANGELOG.md) | Changes and upgrade notes. |

## License

This project is licensed under the [Apache License 2.0](LICENSE).
