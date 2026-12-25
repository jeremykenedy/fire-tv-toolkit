# Fire TV Toolkit 4.19.0

Install Shark Passage from the desktop app or CLI.

## Upgrade guide

From 4.18.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.18.0/docs/RELEASE-4.18.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV, open **Screensavers**, search for the scene and choose **Install**.

- [Shark Passage](https://github.com/jeremykenedy/shark-passage/releases/tag/v1.0.0) (`shark-passage`) Watch a whale shark glide past a ray, follow a hammerhead or visit a Bahamian reef.

In the terminal, run `firetv-screensavers --install=shark-passage` to install Shark Passage. To activate it, run `screensaver --set=shark-passage`. Use the same ID for updates or removal.

## Minor changes and fixes

The [gallery](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.19.0/docs/SCREENSHOTS.md) shows the scene on Fire TV and includes updated macOS views.

## Verification and rollback

The signed APK ran on Fire TV Edition. Automatic idle and dismissal were checked on Google TV API 34. Stick and Cube performance remains unverified.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. Choose another screensaver before removing an active one.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.19.0/docs/DESKTOP.md) | [Compare 4.18.0 to 4.19.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.18.0...v4.19.0)
