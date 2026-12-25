# Fire TV Toolkit 4.11.0

Install Lagoon Glass, Ion Vault, Harbor Lights and Ember Bed from the desktop app or CLI.

## Upgrade guide

From 4.10.0 or an earlier 4.x desktop version, quit Toolkit, download the package for your operating system and check it against SHA256SUMS. Replace the app and keep its data directory to retain saved TVs, favorites and restoration history. Desktop packages are unsigned. macOS and Windows may display a security warning.

For a clean CLI checkout on main, run the following command.

```sh
firetv-updates --self --install toolkit --yes
```

The updater refreshes dependencies and the linked commands. It preserves local settings. No profile migration, cache cleanup or TV reboot is required. See the [previous upgrade guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.10.0/docs/RELEASE-4.10.0.md) for the earlier release.

## Breaking changes

None. Upgrading Toolkit leaves each TV's current screensaver and timers unchanged.

## Major changes

Connect to your TV, open **Screensavers**, search for the scene and choose **Install**.

- [Lagoon Glass](https://github.com/jeremykenedy/lagoon-glass/releases/tag/v1.0.0) (`lagoon-glass`) Sunlight dances across blue mosaic tiles beneath moving water.
- [Ion Vault](https://github.com/jeremykenedy/ion-vault/releases/tag/v1.0.0) (`ion-vault`) Light travels along a machined tunnel of polished metal.
- [Harbor Lights](https://github.com/jeremykenedy/harbor-lights/releases/tag/v1.0.0) (`harbor-lights`) Out-of-focus city lights shimmer across the water.
- [Ember Bed](https://github.com/jeremykenedy/ember-bed/releases/tag/v1.0.0) (`ember-bed`) Hot embers glow under dancing flames and drifting sparks.

In the terminal, run `firetv-screensavers --install=lagoon-glass` to install Lagoon Glass. To activate it, run `screensaver --set=lagoon-glass`. Substitute any other ID above to choose another scene.

## Minor changes and fixes

The [gallery](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.11.0/docs/SCREENSHOTS.md) shows each scene on Fire TV and includes updated macOS views.

## Verification and rollback

All four signed APKs ran on Fire TV Edition devices. Automatic idle and dismissal were checked on Google TV API 34. Stick and Cube performance remains unverified.

To roll back the desktop app, quit Toolkit and reinstall your previous verified package while keeping your data. Choose another screensaver before removing an active one.

[Desktop guide](https://github.com/jeremykenedy/fire-tv-toolkit/blob/v4.11.0/docs/DESKTOP.md) | [Compare 4.10.0 to 4.11.0](https://github.com/jeremykenedy/fire-tv-toolkit/compare/v4.10.0...v4.11.0)
