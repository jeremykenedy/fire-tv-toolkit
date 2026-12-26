# Fire TV Toolkit 4.26.0

Install Koi Pond from the desktop app or CLI.

## Upgrade guide

From 4.25.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.25.0/docs/RELEASE-4.25.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV, open **Screensavers**, search for the scene and choose **Install**.

- [Koi Pond](https://github.com/jeremykenedy/koi-pond/releases/tag/v1.0.0) (`koi-pond`) Watch individual koi swim below lotus flowers and send ripples across the pond.

In the terminal, run `firetv-screensavers --install=koi-pond` to install Koi Pond. To activate it, run `firetv-set-screensaver --set=koi-pond`. Use the same ID for updates or removal.

## Minor changes and fixes

The [gallery](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.26.0/docs/SCREENSHOTS.md) shows the scene on Fire TV and includes updated macOS views.

## Verification and rollback

The signed APK ran on Fire TV Edition. Automatic idle and dismissal were checked on Google TV API 34. Stick and Cube performance remains unverified.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. Choose another screensaver before removing an active one.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.26.0/docs/DESKTOP.md) | [Compare 4.25.0 to 4.26.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.25.0...v4.26.0)
