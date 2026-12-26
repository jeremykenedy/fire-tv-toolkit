# Fire TV Toolkit 4.32.0

End the selected TV session in Toolkit without losing your saved profiles.

## Upgrade guide

From 4.31.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.31.0/docs/RELEASE-4.31.0.md) for the earlier release.

## Breaking changes

None. Existing TV profiles and CLI commands stay in place.

## Major changes

Use **Disconnect TV** under the connected TV name in the sidebar. Saved TV profiles remain visible in Overview. When you are ready to use a TV, select its profile and choose Connect.

## Minor changes and fixes

Toolkit clears app and file listings, terminal output, capture previews and checked TV updates. Saved files and backups stay on disk. The preview gallery also explains how to feed the koi with the remote in Koi Pond 1.3.0 or later.

## Verification and limits

Native macOS tests with two sample profiles checked disconnection, reconnection and rejection of outdated app and update requests. Disconnect ends the current Toolkit session. It leaves shared ADB connections and the TV’s debugging authorization in place. No new dependencies are required.

To roll back, quit Toolkit and replace the app with the previous verified package. Retain the local data directory.

[Disconnect TV](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.32.0/docs/DESKTOP.md#disconnect-tv) | [Compare 4.31.0 to 4.32.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.31.0...v4.32.0)
