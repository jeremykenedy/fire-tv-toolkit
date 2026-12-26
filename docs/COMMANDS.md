# Commands

Every command explains what it is about to change and waits for you to
confirm. Every command accepts `--help`. At any prompt, Esc or Ctrl-C cancels;
Esc is ignored while a change is already running, so it can never stop one
halfway. Commands that fail or refuse to act exit with a non-zero status.

Until setup has finished (a valid `FIRE_TV_IP` and `INSTALLED=true` in
`.env`), every command except `start`, `update`, `info`, `uninstall`, `delete`
and `remove` refuses to run and points you at `start`.

## Setup and help

`firetv-diagnostics` reads a device snapshot without changing TV settings or starting or stopping apps. The guided menu also has an Advanced diagnostics entry. It reports the selected and running screensaver separately, Android display modes, window sizes, system memory, app storage, installed catalog versions, and available exit and UI frame summaries for the selected screensaver. Unsupported or permission-protected reads show as unavailable. Android UI frame counters do not measure OpenGL, Filament or video playback FPS, and a reported display mode does not prove an app's rendering resolution. Redirect the text to a local file if needed: `firetv-diagnostics > diagnostics.txt`.

| Command | What it does | Flags |
|---------|--------------|-------|
| `start` | Opens the guided menu. Runs setup the first time, then hands off to `update`. | none |
| `update` | Opens published update checking and installation. Alias for `firetv-updates`. | See `firetv-updates` |
| `firetv-updates` | Checks Toolkit itself or the explicitly targeted TV's installed apps, then offers verified replacement updates. | `--ip`, `--check`, `--install`, `--self`, `--yes` |
| `fire-tv-toolkit` | Runs the full guided installer. | none |
| `info`, `information`, `guide`, `firetv` | Lists every command in a table grouped by area, the same table as "List all commands" in the guided menu. Shows only `start` until setup has finished. | none |
| `firetv-install-adb` | Installs adb with Homebrew on macOS or apt on Linux. | `--yes` installs without asking |

## Alexa deep-sleep fix

| Command | What it does | Flags |
|---------|--------------|-------|
| `enable-alexa-fix` | Turns the fix on. | `--yes` applies it without asking |
| `disable-alexa-fix` | Turns the fix off (factory behavior). | `--yes` skips the prompt, and needs `--force` too, since this brings the bug back |

## Screensavers

| Command | What it does | Flags |
|---------|--------------|-------|
| `firetv-screensavers` | Installs or removes screensavers with a checklist. | `--install=<ids>`, `--uninstall=<ids>` (needs `--force`), `--yes`, `--force` |
| `screensaver`, `firetv-set-screensaver` | Chooses which installed screensaver is active. | `--set=<aerial\|black-screen-dream\|androsaver\|snoozy\|aquarium-live\|aquarium-4k\|cloud-drift-clock\|skycast-weather\|prism-clock\|jellyfish-drift\|jellyfish-drift-v2\|firefly-grove\|neon-corridor\|starfield-drift\|rain-on-glass\|rainforest-cascade\|blue-meridian\|twilight-hearth\|nebula-drift\|vortex-spiral\|signal-rain\|retro-flight\|pipeworks-dream\|molten-marble\|thin-film-drift\|spectral-silk\|chromatic-plumes\|lagoon-glass\|ion-vault\|harbor-lights\|ember-bed\|orbital-console\|night-gallery\|solar-atlas\|cloud-passage\|crown-orbit\|prism-dial\|heart-voyage\|pipe-foundry\|grand-hearth\|shark-passage\|jellyfish-tides\|fireworks-bay\|enamel-bloom\|cobalt-dust\|glass-cadence\|koi-pond\|alloy-tide\|slot-vision\|hearth-presence\|aqua-surface\|earthbound-orbit\|perseid-passage\|split-flap-drift\|canopy-drift\|contour-flow\|skyburst-nocturne\|pulse-circuit\|helios-lightfield\|nibbles-hd\|lumen-breaker\|colors\|amazon>`, `--yes` picks Aerial Views, or the only installed one |

Screensaver ids: `aerial` (the default), `black-screen-dream`, `androsaver`, `snoozy`,
`aquarium-live`, `aquarium-4k`, `cloud-drift-clock`, `skycast-weather`, `prism-clock`, `jellyfish-drift`, `jellyfish-drift-v2`, `firefly-grove`, `neon-corridor`, `starfield-drift`, `rain-on-glass`, `rainforest-cascade`, `blue-meridian`, `twilight-hearth`, `nebula-drift`, `vortex-spiral`, `signal-rain`, `retro-flight`, `pipeworks-dream`, `molten-marble`, `thin-film-drift`, `spectral-silk`, `chromatic-plumes`, `lagoon-glass`, `ion-vault`, `harbor-lights`, `ember-bed`, `orbital-console`, `night-gallery`, `solar-atlas`, `cloud-passage`, `crown-orbit`, `prism-dial`, `heart-voyage`, `pipe-foundry`, `grand-hearth`, `shark-passage`, `jellyfish-tides`, `fireworks-bay`, `enamel-bloom`, `cobalt-dust`, `glass-cadence`, `koi-pond`, `alloy-tide`, `slot-vision`, `hearth-presence`, `aqua-surface`, `earthbound-orbit`, `perseid-passage`, `split-flap-drift`, `canopy-drift`, `contour-flow`, `skyburst-nocturne`, `pulse-circuit`, `helios-lightfield`, `nibbles-hd`, `lumen-breaker`. `colors` (Android's built-in Colors) and
`amazon` (Amazon with Ads) come with the TV, for `--set` only.

## Optimizing for screensavers

| Command | What it does | Flags |
|---------|--------------|-------|
| `optimize`, `firetv-optimize` | Lists the settings this TV has that stop or spoil a screensaver, then fixes the ones you keep checked. See [Optimizing](OPTIMIZE.md). | `--yes` makes every change without asking |

## Guard

| Command | What it does | Flags |
|---------|--------------|-------|
| `guard`, `firetv-guard` | Keeps Amazon from undoing your setup. See [Guard](GUARD.md). | `--check` puts back anything Amazon changed and reports it, `--off` turns the guard off, `--unlock=screensaver` / `--lock=screensaver` stop or restart guarding which screensaver is active, `--yes` skips the confirmation |

## Home screen

| Command | What it does | Flags |
|---------|--------------|-------|
| `launcher`, `firetv-launcher` | Installs AT4K or LTvLauncher with the Home Redirect app, or switches Home between AT4K, LTvLauncher and Amazon. | `--install`, `--install-ltv`, `--use=<at4k\|ltv\|amazon>`, `--yes` (still needs `--install`, `--install-ltv` or `--use`) |
| `firetv-ltv-notifications` | Lets LTvLauncher read notifications, which Android TV only allows over adb. `launcher --install-ltv` turns it on too. See [Home screen](LAUNCHER.md). | `--yes` allows it without asking, `--off` turns it off |
| `firetv-ltv-backup` | Copies a backup exported in LTvLauncher from the TV's Download folder to this computer. Never overwrites a file. | `--pull=<file>` saves the newest backup to that new file |

## Free live TV

| Command | What it does | Flags |
|---------|--------------|-------|
| `fire-iptv` | Install or update fire-iptv and open its automatic live TV setup. See [IPTV](IPTV.md). | `--install`, `--uninstall` (deletes its private library), `--yes` |
| `firetv-iptv` | Choose fire-iptv or OwnTV. | `--app=fire-iptv`, `--app=owntv`, `--install`, `--uninstall`, `--yes`. Without `--app`, legacy flag-only commands target OwnTV. |

## Timeouts

| Command | What it does | Flags |
|---------|--------------|-------|
| `firetv-timeouts` | Reviews, edits or resets both timeouts in one checklist. Choose Skip to leave them. | none |
| `firetv-timeout-sleep` | Changes the sleep timeout. | `--ms=<n>` or `--minutes=<n>`, `--yes` (still needs a value) |
| `firetv-timeout-screensaver` | Changes the screensaver timeout. | `--ms=<n>` or `--minutes=<n>`, `--yes` (still needs a value) |
| `firetv-timeouts-reset` | Resets timeouts to the values first seen on your TV. | `--all` or `--only=<sleep,screensaver>`, `--yes` (still needs one of them) |
| `firetv-timeouts-current` | Shows each timeout's current value and its baseline. | none |
| `firetv-timeouts-possible` | Shows which timeouts this TV supports, and any other timeout-like settings it has. | none |

## Reverting and removing

| Command | What it does | Flags |
|---------|--------------|-------|
| `firetv-revert` | Puts the TV back how it was with a checklist: the Alexa fix, the active screensaver, installed screensavers, changed timeouts, the Home button, the launcher apps, LTvLauncher's notification access, OwnTV, the screensaver optimizations and the guard. AT4K and LTvLauncher start unticked, because removing them deletes your home screen layout, and so does OwnTV, because removing it deletes its playlists. | `--all` reverts everything except removing AT4K, LTvLauncher, fire-iptv and OwnTV, `--force` skips the typed confirmation, `--yes` (reverts nothing without `--all`) |
| `uninstall` | Runs `firetv-revert` first, then removes the commands and resets `.env`, then offers to delete the repo. | none |
| `delete`, `remove` | Deletes this repo from your computer after you type `confirm`. Does not touch the TV. | none |

## Examples

```bash
enable-alexa-fix --yes
firetv-screensavers --install=aquarium-4k,aquarium-live --yes
screensaver --set=aquarium-4k
firetv-screensavers --install=jellyfish-drift --yes
screensaver --set=jellyfish-drift
firetv-screensavers --install=firefly-grove --yes
screensaver --set=firefly-grove
firetv-screensavers --install=neon-corridor --yes
screensaver --set=neon-corridor
firetv-screensavers --install=starfield-drift --yes
screensaver --set=starfield-drift
firetv-screensavers --install=rain-on-glass --yes
screensaver --set=rain-on-glass
firetv-screensavers --install=rainforest-cascade --yes
screensaver --set=rainforest-cascade
firetv-screensavers --install=blue-meridian --yes
screensaver --set=blue-meridian
firetv-screensavers --install=twilight-hearth --yes
screensaver --set=twilight-hearth
firetv-screensavers --install=nebula-drift,vortex-spiral,signal-rain --yes
screensaver --set=nebula-drift
firetv-screensavers --install=earthbound-orbit --yes
screensaver --set=earthbound-orbit
optimize --yes
guard --yes
guard --check
guard --unlock=screensaver
launcher --install --use=at4k
launcher --install-ltv --use=ltv
firetv-iptv --install
firetv-timeout-sleep --minutes=30 --yes
firetv-revert --all --force
```

For version checks and verified replacement installs, see [Published updates](UPDATES.md).
