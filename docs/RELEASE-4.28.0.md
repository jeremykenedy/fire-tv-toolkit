# Fire TV Toolkit 4.28.0

Configure installed screensavers from your computer.

## Upgrade guide

From 4.27.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.27.0/docs/RELEASE-4.27.0.md) for the earlier release.

## Breaking changes

None. Existing TV profiles and CLI commands stay in place.

## Major changes

Open Screensavers and select Configure next to a compatible installation. Choose a setting, select Apply and confirm the change. Toolkit reads it back from the TV. Changes take effect at the next start of the screensaver.

51 catalog screensavers support configuration. Koi Pond offers 20 individual settings plus Randomize all.

## Minor changes and fixes

The dialog identifies the selected TV and checks for changes made while you were editing. Reopen Configure to refresh stale values. Choosing a setting leaves the current screensaver selection and timers alone.

## Verification and rollback

The desktop controls read Koi Pond on a physical Fire TV. The API 34 emulator exercised cancellation, changing the sky, reopening the dialog and restoring Local time. Other screensavers were checked for readable settings on Fire TV. Individual writes across all 51 remain unverified.

To undo a setting, apply its former value. To roll back Toolkit, quit the desktop app and replace it with your previous verified package. Keep your local data.

[Controls](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.28.0/docs/DESKTOP.md#configure-a-screensaver) | [Compare 4.27.0 to 4.28.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.27.0...v4.28.0)
