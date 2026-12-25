<p align="center">
  <a href="https://github.com/jeremykenedy/fire-tv-toolkit#gh-light-mode-only"><picture><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="art/banner-mobile-still-light.be835efd4e0b.svg"><source media="(prefers-reduced-motion: reduce)" srcset="art/banner-still-light.ac99d0318bde.svg"><source media="(max-width: 600px)" srcset="art/banner-mobile-light.6e48e8453961.svg"><img src="art/banner-light.b1ee5b0d1bd2.svg#gh-light-mode-only" alt="Fire TV Toolkit" width="800"></picture></a>
  <a href="https://github.com/jeremykenedy/fire-tv-toolkit#gh-dark-mode-only"><picture><source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="art/banner-mobile-still-dark.7d4d6d35a31d.svg"><source media="(prefers-reduced-motion: reduce)" srcset="art/banner-still-dark.02953d749d03.svg"><source media="(max-width: 600px)" srcset="art/banner-mobile-dark.6b997743de7a.svg"><img src="art/banner-dark.adc74a3d5b20.svg#gh-dark-mode-only" alt="Fire TV Toolkit" width="800"></picture></a>
</p>

<p align="center">Watch live TV and manage your Fire TV with a desktop app or CLI.</p>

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
- [Platform support](#platform-support)
- [Requirements](#requirements)
- [Documentation](#documentation)
- [License](#license)

## Desktop App

Browse live channels, save favorites and named TVs, and manage screensavers, Home screens and TV settings.

<p align="center">
  <a href="https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest/download/Fire-TV-Toolkit-mac-arm64.dmg"><img src="art/screenshots/desktop-4.16.0-macos-about.png" alt="Toolkit 4.16.0 native macOS desktop app. Click to download for macOS Apple silicon." width="900"></a>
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
| [Desktop live TV](docs/DESKTOP.md#watch-iptv) | Browse worldwide IPTV channels, filter sources and save favorites. |
| [TV guide and sports](docs/IPTV.md) | Install fire-iptv or OwnTV on your TV. |
| [Screensavers](docs/SCREENSAVERS.md) | Use **Install all** to add every missing screensaver on the connected TV. Choose your active screensaver separately. |
| [Saved TVs](docs/DESKTOP.md#saved-tvs) | Name, edit and switch TV addresses before connecting. |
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

<p align="center"><a href="docs/DESKTOP.md"><img src="art/screenshots/desktop-4.16.0-macos-preflight.png" alt="Fire TV Toolkit 4.16.0 native macOS source UI setup and recovery checks" width="900"></a></p>

<table>
  <tr><td><a href="docs/screenshots/screensaver-molten-marble.jpg"><img src="docs/screenshots/screensaver-molten-marble.jpg" alt="Molten Marble on Fire TV"></a><br>Molten Marble</td><td><a href="docs/screenshots/screensaver-thin-film.jpg"><img src="docs/screenshots/screensaver-thin-film.jpg" alt="Thin Film on Fire TV"></a><br>Thin Film</td></tr>
  <tr><td><a href="docs/screenshots/screensaver-spectral-silk.jpg"><img src="docs/screenshots/screensaver-spectral-silk.jpg" alt="Spectral Silk on Fire TV"></a><br>Spectral Silk</td><td><a href="docs/screenshots/screensaver-chromatic-plumes.jpg"><img src="docs/screenshots/screensaver-chromatic-plumes.jpg" alt="Chromatic Plumes on Fire TV"></a><br>Chromatic Plumes</td></tr>
</table>

<table>
  <tr><td><a href="docs/screenshots/screensaver-lagoon-glass.jpg"><img src="docs/screenshots/screensaver-lagoon-glass.jpg" alt="Lagoon Glass on Fire TV"></a><br>Lagoon Glass</td><td><a href="docs/screenshots/screensaver-ion-vault.jpg"><img src="docs/screenshots/screensaver-ion-vault.jpg" alt="Ion Vault on Fire TV"></a><br>Ion Vault</td></tr>
  <tr><td><a href="docs/screenshots/screensaver-harbor-lights.jpg"><img src="docs/screenshots/screensaver-harbor-lights.jpg" alt="Harbor Lights on Fire TV"></a><br>Harbor Lights</td><td><a href="docs/screenshots/screensaver-ember-bed.jpg"><img src="docs/screenshots/screensaver-ember-bed.jpg" alt="Ember Bed on Fire TV"></a><br>Ember Bed</td></tr>
</table>

<table>
  <tr><td><a href="docs/screenshots/screensaver-orbital-console.jpg"><img src="docs/screenshots/screensaver-orbital-console.jpg" alt="Orbital Console on Fire TV"></a><br>Orbital Console</td><td><a href="docs/screenshots/screensaver-night-gallery.jpg"><img src="docs/screenshots/screensaver-night-gallery.jpg" alt="Night Gallery on Fire TV"></a><br>Night Gallery</td></tr>
</table>

<table>
  <tr><td><a href="docs/screenshots/screensaver-solar-atlas.jpg"><img src="docs/screenshots/screensaver-solar-atlas.jpg" alt="Solar Atlas on Fire TV"></a><br>Solar Atlas</td><td><a href="docs/screenshots/screensaver-cloud-passage.jpg"><img src="docs/screenshots/screensaver-cloud-passage.jpg" alt="Cloud Passage on Fire TV"></a><br>Cloud Passage</td></tr>
</table>

<table>
  <tr><td><a href="docs/screenshots/screensaver-crown-orbit.jpg"><img src="docs/screenshots/screensaver-crown-orbit.jpg" alt="Crown Orbit on Fire TV"></a><br>Crown Orbit</td><td><a href="docs/screenshots/screensaver-prism-dial.jpg"><img src="docs/screenshots/screensaver-prism-dial.jpg" alt="Prism Dial on Fire TV"></a><br>Prism Dial</td></tr>
</table>

<table>
  <tr><td><a href="docs/screenshots/screensaver-heart-voyage.jpg"><img src="docs/screenshots/screensaver-heart-voyage.jpg" alt="Heart Voyage on Fire TV"></a><br>Heart Voyage</td></tr>
</table>

<p align="center"><a href="docs/SCREENSAVERS.md#alloy-tide"><img src="docs/screenshots/screensaver-alloy-tide.jpg" alt="Alloy Tide in Metal mode on Fire TV" width="640"></a></p>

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
