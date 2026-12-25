# Fire TV Toolkit 4.13.0

Install Orbital Console and Night Gallery from the desktop app or CLI.

## Upgrade guide

From 4.12.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.12.0/docs/RELEASE-4.12.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV, open **Screensavers**, search for the scene and choose **Install**.

- [Orbital Console](https://github.com/jeremykenedy/orbital-console/releases/tag/v1.0.0) (`orbital-console`) Watch the stars through a spacecraft cockpit with working instruments.
- [Night Gallery](https://github.com/jeremykenedy/night-gallery/releases/tag/v1.0.0) (`night-gallery`) Travel through a rotating collection of animated night scenes.

In the terminal, run `firetv-screensavers --install=orbital-console` to install Orbital Console. To activate it, run `screensaver --set=orbital-console`. Substitute any other ID above to choose another scene.

## Minor changes and fixes

The [gallery](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.13.0/docs/SCREENSHOTS.md) shows each scene on Fire TV and includes updated macOS views.

## Verification and rollback

Both signed APKs ran on Fire TV Edition devices. Automatic idle and dismissal were checked on Google TV API 34. Stick and Cube performance remains unverified.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. Choose another screensaver before removing an active one.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.13.0/docs/DESKTOP.md) | [Compare 4.12.0 to 4.13.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.12.0...v4.13.0)
