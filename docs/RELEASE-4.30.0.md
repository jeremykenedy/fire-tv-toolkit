# Fire TV Toolkit 4.30.0

Find installed apps by name or package and open them on the TV you select.

## Upgrade guide

From 4.29.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.29.0/docs/RELEASE-4.29.0.md) for the earlier release.

## Breaking changes

None. Existing TV profiles and CLI commands stay in place.

## Major changes

Connect to a TV and open **Overview > Installed apps**. Search the enabled user-installed packages. Choose **Open on TV** to bring an app to the foreground. Check the TV name and address first because opening an app can interrupt playback.

## Minor changes and fixes

Refresh the list after changing an installation. Toolkit rechecks the selected TV and package before launch, tries the TV entry point first and explains when a background service has no launcher screen.

## Verification and limits

The packaged macOS interface handled two sample TVs, a changed address, launch failures, an empty list and a failed refresh. The launch command also opened Koi Pond on a Google TV API 34 emulator. System and disabled packages are excluded. Unrecognized apps use their package names. No new dependencies are required.

To roll back, quit Toolkit and replace it with the previous verified desktop package. Keep the local data directory.

[Installed apps](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.30.0/docs/DESKTOP.md#installed-apps) | [Compare 4.29.0 to 4.30.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.29.0...v4.30.0)
