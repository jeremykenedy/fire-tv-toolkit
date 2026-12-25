# Fire TV Toolkit 4.15.0

Install Crown Orbit and Prism Dial from the desktop app or CLI.

## Upgrade guide

From 4.14.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.14.0/docs/RELEASE-4.14.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV, open **Screensavers**, search for the scene and choose **Install**.

- [Crown Orbit](https://github.com/jeremykenedy/crown-orbit/releases/tag/v1.0.0) (`crown-orbit`) A floating mechanical watch with a live date and moving hands.
- [Prism Dial](https://github.com/jeremykenedy/prism-dial/releases/tag/v1.0.0) (`prism-dial`) A curved digital watch with live time and a moving seconds light.

In the terminal, run `firetv-screensavers --install=crown-orbit` to install Crown Orbit. To activate it, run `screensaver --set=crown-orbit`. Substitute any other ID above to choose another scene.

## Minor changes and fixes

The [gallery](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.15.0/docs/SCREENSHOTS.md) shows each scene on Fire TV and includes updated macOS views.

## Verification and rollback

Both signed APKs ran on Fire TV Edition devices. Automatic idle and dismissal were checked on Google TV API 34. Stick and Cube performance remains unverified.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. Choose another screensaver before removing an active one.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.15.0/docs/DESKTOP.md) | [Compare 4.14.0 to 4.15.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.14.0...v4.15.0)
