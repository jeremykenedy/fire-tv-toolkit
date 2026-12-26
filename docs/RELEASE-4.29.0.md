# Fire TV Toolkit 4.29.0

Browse shared folders and copy files between a TV and your computer.

## Upgrade guide

From 4.28.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.28.0/docs/RELEASE-4.28.0.md) for the earlier release.

## Breaking changes

None. Existing TV profiles and CLI commands stay in place.

## Major changes

Connect to your TV. In Overview, choose TV files. Open Downloads, Music, Movies or Pictures. Use Send file to copy to the current folder, or Save a copy to download one file. No new service or account is required.

## Minor changes and fixes

The dialog shows available storage, names, sizes and dates. Cancel stops a transfer. Hidden files, private app storage and symbolic links stay outside the browser.

## File safety

Toolkit checks the connected device, verifies each copy with SHA256 and refuses to overwrite existing files. Leave at least 64 MB free on the TV. For downloads use a local folder that supports hard links. Refresh after a disconnect. An interrupted transfer can leave a hidden temporary file.

## Verification and rollback

A physical Fire TV completed an upload and download with matching contents and rejected a duplicate name. On Google TV API 34 the packaged macOS interface also handled cancellation, nested folders and an existing local file. Windows and Linux have separate CI builds.

To roll back, quit the desktop app and replace it with the previous verified package. Keep its local data. Files already transferred remain in their destination folders.

[TV files](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.29.0/docs/DESKTOP.md#tv-files) | [Compare 4.28.0 to 4.29.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.28.0...v4.29.0)
