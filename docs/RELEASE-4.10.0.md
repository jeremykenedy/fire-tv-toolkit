# Fire TV Toolkit 4.10.0

Install Molten Marble, Thin Film, Spectral Silk and Chromatic Plumes from the desktop app or CLI.

## Upgrade guide

From 4.9.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.9.0/docs/RELEASE-4.9.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV, open **Screensavers**, search for the scene and choose **Install**.

- [Molten Marble](https://github.com/jeremykenedy/molten-marble/releases/tag/v1.0.0) (`molten-marble`) Moving pigment carries gold veins through the stone.
- [Thin Film](https://github.com/jeremykenedy/thin-film-drift/releases/tag/v1.0.0) (`thin-film-drift`) Light breaks into moving bands on floating soap films.
- [Spectral Silk](https://github.com/jeremykenedy/spectral-silk/releases/tag/v1.0.0) (`spectral-silk`) Bands of light flow along a twisting weave.
- [Chromatic Plumes](https://github.com/jeremykenedy/chromatic-plumes/releases/tag/v1.0.0) (`chromatic-plumes`) Two streams of dye curl into one another.

In the terminal, run `firetv-screensavers --install=thin-film-drift` to install Thin Film. To activate it, run `screensaver --set=thin-film-drift`. Substitute any other ID above to choose another scene.

## Minor changes and fixes

The [gallery](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.10.0/docs/SCREENSHOTS.md) shows each scene on Fire TV and includes updated macOS views.

## Verification and rollback

All four signed APKs ran on Fire TV Edition devices. Automatic idle and dismissal were checked on Google TV API 34. Stick and Cube performance remains unverified.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. Choose another screensaver before removing an active one.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.10.0/docs/DESKTOP.md) | [Compare 4.9.0 to 4.10.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.9.0...v4.10.0)
