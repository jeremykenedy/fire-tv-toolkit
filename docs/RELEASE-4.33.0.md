# Fire TV Toolkit 4.33.0

Install a standalone Android APK from your computer after checking the app identity and target TV.

## Upgrade guide

From 4.32.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and retain its data directory to keep saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. Local settings are retained. No profile migration, cache cleanup, new dependency, TV reboot or change to existing defaults is required. See the [4.32.0 upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.32.0/docs/RELEASE-4.32.0.md) for the previous release.

After connecting a TV, choose **Overview > Installed apps > Install APK**, select a standalone APK and review the target address, filename, package, version and size. Confirm to install. To roll back Toolkit, quit the app and replace it with the previous verified package while retaining the local data directory. Downgrading a TV app is a separate Android operation and is not provided by this installer.

## Breaking changes

None. CLI commands, existing profiles and default behavior stay in place. The local installer is optional and runs only after file selection and confirmation.

## Major changes

The desktop app can install a local APK up to 250 MB. A private temporary copy keeps the reviewed and installed bytes together. The installer checks the Android requirement and existing app version before confirmation, checks the target again afterward and verifies the installed version when the process finishes. The app stays closed until you choose Open on TV.

## Minor changes and fixes

Clear errors cover signature conflicts, insufficient TV storage, missing splits, incompatible processors and Android requirements. Split archives, app bundles, equal versions and downgrades are rejected. Android enforces package signatures. Toolkit keeps the installed app when signatures conflict and removes its local temporary copy after success, cancellation or failure. Local preview video now uses the streaming protocol flag required by Electron media elements.

## Verification and limits

Local checks passed 521 CLI tests, 89 desktop tests, lint and native macOS fixture checks for progress, cancellation, signature errors and switching the selected TV. The complete native source walkthrough passed with real Cobalt Dust playback, preview dismissal, profile selection and preserved Home settings. Those desktop checks used temporary profiles and simulated TV responses.

On Google TV API 34, the installer backend installed Koi Pond 1.3.0 and upgraded it to 1.4.0 using test file selection, confirmation and an emulator address adapter. Verification checked the APK digest and all 21 saved preferences. Cancellation, equal version and downgrade rejection were also checked. The physical Fire OS local APK flow and Windows and Linux runtime behavior remain unverified by these local checks.

[Local APK instructions](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.33.0/docs/DESKTOP.md#install-a-local-apk) | [Screenshots](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.33.0/docs/SCREENSHOTS.md#install-a-local-apk) | [Compare 4.32.0 to 4.33.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.32.0...v4.33.0)
