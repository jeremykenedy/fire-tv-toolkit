# Fire TV Toolkit 4.31.0

Go directly to the Android settings for a selected app on your TV.

## Upgrade guide

From 4.30.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.30.0/docs/RELEASE-4.30.0.md) for the earlier release.

## Breaking changes

None. Existing TV profiles and CLI commands stay in place.

## Major changes

Choose **Overview > Installed apps**, verify the TV name and address and select **App info**. Use the TV remote to review the version, storage and actions available on that TV. Opening the page leaves the app installed and its settings unchanged.

## Minor changes and fixes

Toolkit checks that the app is still enabled on the selected TV before opening its settings. When the TV cannot open that page directly, use Settings on the TV. The screensaver guide now covers Koi Pond weather and feeding with the remote.

## Verification and limits

The packaged macOS app opened App info with simulated devices. The same command opened the Koi Pond settings page in Android system settings on a Google TV API 34 emulator. Available actions depend on the TV software. No new dependencies are required.

To roll back, quit Toolkit and replace the desktop app with the previous verified package. Keep your local data directory.

[Installed apps](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.31.0/docs/DESKTOP.md#installed-apps) | [Compare 4.30.0 to 4.31.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.30.0...v4.31.0)
