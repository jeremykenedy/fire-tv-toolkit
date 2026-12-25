# Fire TV Toolkit 4.9.0

Install [Alloy Tide](https://github.com/jeremykenedy/alloy-tide/releases/tag/v1.0.0) from the desktop app or terminal. Its moving wall of beveled tiles has reflective Metal and illuminated Neon scenes.

## Upgrade guide

From 4.8.2 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.8.2/docs/RELEASE-4.8.2.md) for the launcher signature checks.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV, open **Screensavers**, search for **Alloy Tide** and choose **Install**. To install from the terminal, run `firetv-screensavers --install=alloy-tide`. To make it active, run `screensaver --set=alloy-tide`. Open the TV app to adjust color, lighting, tile size and motion.

## Minor changes and fixes

The [gallery](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.9.0/docs/SCREENSHOTS.md) includes a Fire TV capture of Metal mode and updated desktop views.

## Verification and rollback

The packaged macOS app found Alloy Tide and displayed the correct Install action with a sample TV. The CLI downloaded the signed APK and verified its published checksum. The same APK ran on a Fire TV Edition. Stick and Cube performance remains unverified.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. To stop using Alloy Tide, choose your previous screensaver before removing it.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.9.0/docs/DESKTOP.md) | [Compare 4.8.2 to 4.9.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.8.2...v4.9.0)
