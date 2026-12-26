# Fire TV Toolkit 4.27.0

Capture a screenshot or a short recording from the TV connected in Overview.

## Upgrade guide

From 4.26.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.26.0/docs/RELEASE-4.26.0.md) for the earlier release.

## Breaking changes

None. Existing TV profiles and CLI commands stay in place.

## Major changes

Open Overview to save a PNG or a silent 720p MP4. Choose 5, 10, 15 or 30 seconds, review the result in Toolkit and select Show in folder to find it in Pictures / Fire TV Toolkit.

## Minor changes and fixes

Toolkit rechecks the connected TV before capturing. It gives each file a unique name and removes the temporary recording from the TV after transfer. Changing TVs clears the preview.

## Verification and rollback

The packaged macOS arm64 app saved a PNG and played a five-second clip from Fire TV. Recording support varies by TV and protected content may be black. No audio is recorded.

To roll back, quit Toolkit and reinstall your previous verified package. Keep the local app data and your Pictures folder.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.27.0/docs/DESKTOP.md#capture-tv-screen) | [Compare 4.26.0 to 4.27.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.26.0...v4.27.0)
