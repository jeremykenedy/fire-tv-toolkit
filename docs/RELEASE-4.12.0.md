# Fire TV Toolkit 4.12.0

Install every missing screensaver on the connected TV with one confirmation in the desktop app.

## Upgrade guide

From 4.11.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.11.0/docs/RELEASE-4.11.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV and open **Screensavers**. Choose **Install all**, check the TV address and number of downloads, then choose **Continue**. Search only filters the list. The button covers the full catalog and skips installed apps. Use **Update** for installed versions.

## Minor changes and fixes

Install all skips the current AndroSaver mirror because Google Play Protect flagged that build. Existing copies stay in the list. Toolkit also checks downloads against the two flagged APK checksums documented in [Fire TV UI](https://github.com/jeremykenedy/fire-tv-ui/blob/v1.149.0/docs/updates.md).

Toolkit verifies each download and checks for the installed package after each step. If a step fails, correct the error and choose **Install all** again. Completed installs stay on the TV.

## Verification and rollback

Desktop tests cover cancellation, failed installs, retry, and keeping the active screensaver. The desktop app can install several apps in sequence and needs enough space on the TV for the missing packages.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. Choose another screensaver before removing an active one.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.12.0/docs/DESKTOP.md) | [Compare 4.11.0 to 4.12.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.11.0...v4.12.0)
