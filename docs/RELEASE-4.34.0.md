# Fire TV Toolkit 4.34.0

Browse current native previews and configure the expanded options in 22 updated screensavers.

## Upgrade guide

From 4.33.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and retain its data directory to keep saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. No profile migration, new dependency, cache cleanup, TV reboot or default change is required. See the [4.33.0 upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.33.0/docs/RELEASE-4.33.0.md) for the earlier release.

After connecting your TV, open Screensavers and choose Update beside an installed scene. Install all adds missing screensavers. Use Configure after updating to see the controls supplied by that version. Choosing an active screensaver remains a separate action. The reviewed Slot Vision build is 1.2.1, code 16, to support updates from earlier local builds with higher version codes.

To roll back Toolkit, quit the app and replace it with the previous verified package while retaining the local data directory. Rollback of a TV app follows that app's Android version and signer requirements.

## Breaking changes

None. Existing profiles, CLI commands and package identities remain in place. The gallery still contains 61 scenes and 24 motion previews.

## Major changes

The reviewed releases update native scene previews and expand the choices available through Configure. Toolkit reads each screensaver's provider, so its controls appear after that app is updated. The [scene guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.34.0/docs/SCREENSAVERS.md#scene-updates) lists every included version and its controls.

Four new recordings replace the older previews for Grand Hearth, Ion Vault, Orbital Console and Shark Passage. Each is an eight second silent recording of the native preview. The gallery and Configure thumbnails use the updated scenes.

## Minor changes and fixes

Lumen Breaker now describes 24 stages and up to eight balls. Shark Passage includes its Great White scene. Preview labels say Native recording to cover captures from Fire TV and Android TV.

## Verification and limits

Release APK hashes, signatures, package versions and preview code were verified against the published artifacts. Native desktop checks use recorded provider responses to verify every listed control, choice and saved value, along with preview playback and unchanged fixture settings and profiles. See each screensaver's release for its TV rendering checks.

[Scene updates](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.34.0/docs/SCREENSAVERS.md#scene-updates) | [Compare 4.33.0 to 4.34.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.33.0...v4.34.0)
