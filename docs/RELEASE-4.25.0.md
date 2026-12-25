# Fire TV Toolkit 4.25.0

Browse screensavers on your computer before installing them on a TV.

## Upgrade guide

From 4.24.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.24.0/docs/RELEASE-4.24.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Open **Preview gallery** to search all 60 screensavers, including 23 with eight-second motion previews. The recordings play locally with no sound. Fireworks Bay contains bright flashes and starts only when you press Play. Entries marked **Still** show a screenshot.

## Minor changes and fixes

**Preview** also appears in the connected screensaver list. It opens the desktop viewer without installing or activating a screensaver on your TV. Press Escape to stop playback.

## Verification and rollback

The packaged macOS app loaded all 60 screenshots and played all 23 clips. Testing included search, navigation and closing the viewer. The [desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.25.0/docs/DESKTOP.md#preview-gallery) includes a screenshot.

To roll back, quit Toolkit and reinstall your previous verified package. Keep the data directory to retain TV profiles, favorites and settings history.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.25.0/docs/DESKTOP.md) | [Compare 4.24.0 to 4.25.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.24.0...v4.25.0)
