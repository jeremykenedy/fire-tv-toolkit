# Fire TV Toolkit desktop app

The desktop app browses the worldwide [iptv-org](https://github.com/iptv-org/iptv) catalog and plays online IPTV channels. Search channels, filter by country, language or category, save favorites, and choose another stream source when a channel has more than one. The catalog updates every twelve hours and keeps a saved copy for browsing during a catalog outage.

The Fire TV tools manage screensavers, home screens, OwnTV, Alexa wake, idle timers and protection. Connect the TV over ADB to use these controls. Guided TV changes require native confirmation, and the app reads settings back before reporting completion. Advanced shell access has a separate enable warning.

## Capture TV screen

Connect to the intended TV. Open **Overview** and check the model and address before capturing anything personal.

- Select **Take screenshot** to save the current screen as a PNG.
- Choose 5, 10, 15 or 30 seconds and select **Record clip** to save a silent 720p MP4. Wait for the transfer, then press Play to review it.
- Select **Show in folder** to locate the file in your computer's Pictures folder under Fire TV Toolkit. New files have unique names. Switching TVs clears the preview and keeps your files.

The TV needs ADB authorization and recording support. Protected video can appear black. Try Home if the picture is blank. Recording needs temporary space on the TV. Keep it connected until cleanup finishes. If cleanup fails, the error identifies the temporary file. The app sends no captures to a server.

[See the capture controls](SCREENSHOTS.md#capture-tv-screen).

## Saved TVs

Open a TV tools page and choose **Manage TVs** to save a name and IPv4 address for each TV. Use **TV to edit** to add another TV, rename one or update its address. **Overview** shows every saved TV by name and IP address. Select a TV and choose **Connect** to read its settings. The label changes from **Selected** to **Connected** after a successful connection. For a temporary address, choose **Enter another address**. Other TV tools keep the **Saved TV** menu. Selecting or saving an address does not contact or wake the TV.

The connection status shows the connected TV's name and address. Switching to another address clears the previous connection from the controls, so actions cannot continue against the previous TV. Wait for a running task to finish before switching. Each TV keeps its existing settings history under its hardware identity; names and address changes do not copy settings between TVs.

The previous saved address becomes the first profile on upgrade. Successful connections remember new addresses automatically. **Remove saved TV** removes only its address entry; its installed apps, TV settings and saved restoration data stay intact. Desktop profiles are local to this app. The CLI retains its separate saved address.

## Disconnect TV

The bottom of the sidebar shows the connected TV. Check its name and address and choose **Disconnect TV**. The status changes to **No TV connected**. Toolkit clears the previous device’s controls, terminal output, capture preview and TV update results. Saved profiles, backups and files on disk stay in place.

To resume, select the TV in **Overview** and choose **Connect**. Run the update check again before installing anything. Disconnect ends the selection inside Toolkit. Other apps can still use their own ADB sessions. To revoke debugging authorization, use the TV’s developer settings.

[See the connection states](SCREENSHOTS.md#disconnect-tv)

## Preview gallery

Open **Preview gallery** below **Screensavers**. You can browse all 61 scenes without connecting a TV. Search by name or turn on **Motion only** to show 24 silent native recordings. Each recording loops for eight seconds. The other 37 entries show a still image. Fireworks Bay contains bright flashes and waits for you to press Play.

Choose a scene, then use **Previous** and **Next** to move through the filtered results. Press Escape or choose **Close** to stop playback. When connected, **Preview** beside a catalog entry opens the same viewer. Previewing leaves the TV and its idle settings alone.

![Preview gallery on macOS](../art/screenshots/desktop-4.34.0-macos-gallery.png)

## Installed apps

Connect to a TV, then choose **Overview > Installed apps**. Check the TV name and address above the search box before opening an app.

1. Search by package name or by the name of an app in the Toolkit catalog. Other apps appear under their package names.
2. Choose **Open on TV** to bring the app to the foreground. This can interrupt playback.
3. Choose **App info** to see that app’s settings on the connected TV. Use the TV remote to review storage, version and available actions. Some TV models require you to open Settings manually.
4. Choose **Refresh** after installing or disabling an app. If the connection changes, reconnect to the intended TV and reopen the list.

The list includes enabled user-installed apps. It excludes system and disabled packages. Some apps only provide a background service. If an app has no launcher screen, Toolkit explains why it cannot open it.

[View the app browser](SCREENSHOTS.md#installed-apps)

## Install a local APK

Connect to your TV, open **Overview > Installed apps** and choose **Install APK**. Nothing installs until you choose a file and confirm the review.

1. Choose one standalone `.apk` file, up to 250 MB, from the app's publisher.
2. Review the target TV address, filename, package name, version and size in the confirmation dialog.
3. Choose **Continue** to install or update the app. Toolkit shows progress and checks the installed version when Android finishes.
4. Choose **Refresh** to update the app list. Use **Open on TV** separately when you want to start the app.

Toolkit rejects split APKs, `.apks` archives, app bundles, incompatible Android requirements and versions already installed or older than the TV's version. It uses a temporary copy of the selected file so the review and installation use the same bytes, even if the original file changes. Android checks signature compatibility during installation. If the signer differs, keep the installed app and get an update from its publisher. Toolkit does not uninstall the app to resolve a conflict.

The installer keeps the app closed. It leaves Home, screensavers, profiles and device settings in place. **Cancel** in the picker or review makes no installation request. If the TV disconnects, reconnect and review the APK again. Free up TV storage if Android reports insufficient space. Some apps need a different processor build or a complete standalone APK from their publisher.

[See the installer controls](SCREENSHOTS.md#install-a-local-apk)

## TV files

Connect to a TV and open **Overview > TV files**. Check the TV address and free space above the list. Choose Downloads, Music, Movies or Pictures. Open a folder, go Up one level or Refresh after making changes elsewhere.

* **Send file** opens a file picker. Check the name, folder and TV in the confirmation window. Toolkit leaves at least 64 MB free on the TV.
* **Save a copy** asks for a destination folder on your computer. Choose a local drive that supports hard links. The original stays on the TV.
* **Cancel** stops a transfer. A disconnected TV may retain a hidden temporary file. Refresh after reconnecting.

Toolkit checks that the copy matches before giving it the requested name. Existing files stay in place. For a name conflict, choose another folder or rename the source. Transfers copy one regular file at a time. Hidden entries, links, app data and names incompatible with Windows are excluded. Copying an APK does not install it.

[View TV files](SCREENSHOTS.md#tv-files)

## Configure a screensaver

[Scene updates](SCREENSAVERS.md#scene-updates) lists the reviewed versions and their available controls. Toolkit reads each installed provider so new controls appear after a screensaver update.

Connect to a TV, open **Screensavers**, find an installed scene such as Koi Pond and choose **Configure**. Check the TV shown beside the preview. The controls and their current values come from that installation.

1. Choose a setting. For example, change **Sky** from **Local time** to **Night**.
2. Select **Apply** beside that setting. Review the TV address, setting and change in the confirmation window. Cancel leaves the saved value alone.
3. After Toolkit verifies the saved value, choose **Done**. The TV uses the change the next time the screensaver starts. To undo it, apply the previous value.

If **Randomize all** is on, switch it off to use individual choices. **Preview** shows the catalog sample. Configure leaves the active screensaver and sleep timers alone. If a setting changed elsewhere, reopen Configure to load the current choices.

51 of the 61 catalog entries support this control panel. Older builds may need an update. [See Koi Pond controls](SCREENSHOTS.md#screensaver-settings).

## Install all screensavers

Connect to one TV and open **Screensavers**. **Install all** shows how many downloads are missing from the entire catalog, even when you filter the list. Check the TV address and count before choosing **Continue**.

Install all skips the current AndroSaver mirror because Google Play Protect flagged that build. Existing copies stay in the list. Toolkit also checks downloads against the two flagged APK checksums documented in [Fire TV UI](https://github.com/jeremykenedy/fire-tv-ui/blob/v1.149.0/docs/updates.md).

Toolkit verifies each download and checks the installation on the TV. It skips installed apps and keeps the current selection. If a step fails, fix the reported issue and choose **Install all** again to finish the remaining downloads. Use **Update** for an installed app or **Use** to change which screensaver runs.

## Guided setup and updates

Fire TV UI is the recommended custom home screen and appears first in the home-screen choices. A TV with only its factory launcher starts guided setup with Fire TV UI selected for review. TVs with an installed custom launcher keep their current choice. Nothing changes until the setup confirmation is accepted.

Fire TV UI uses its own Home controls and does not require the legacy Home Redirect app. Update older Fire TV UI installations before changing Home through Toolkit. AT4K, LTvLauncher and Amazon Home remain available.

Connect your TV, then open Setup assistant. Choose a screensaver, a home screen and OwnTV, then choose any timer, Alexa, optimization or protection changes. Leave a choice unchanged to keep the existing setting. Review your selections, then approve the native confirmation. The app downloads verified releases, installs missing apps before activating them, and checks each change. If a step fails, it reports the completed changes and stops the remaining steps.

Open Guided updater to select supported apps already installed on the TV and revisit timer, Alexa, optimization or protection settings. Choices start unchanged. It downloads supported GitHub releases and verifies each APK against a published or pinned SHA-256. Apps pinned to a specific version require a toolkit update to change that version; other supported apps use their latest published release. App data is retained where Android permits. The desktop releases button opens GitHub so you can download a newer toolkit version.

![Toolkit 4.34.0 guided updater on macOS](../art/screenshots/desktop-4.34.0-macos-update.png)

## Advanced settings

Advanced settings are off by default. Enabling them opens a warning: only continue if you understand the tools and the effects of your commands. Accepting the warning reveals Activity and TV terminal. The preference is saved on this computer; turning it off hides both tools and clears their displayed session history.

Activity shows tasks and results from the current session. The TV terminal runs commands on the connected Fire TV over ADB. It shows the target address, streams standard output and errors, and reports the exit status. It does not run commands in a local computer shell. Each command starts a new TV shell, without an interactive terminal. Commands stop after sixty seconds or 256 KB of output. Stop closes the ADB session, but background tasks started by a command may continue on the TV. Commands and their output are not saved to disk by the terminal.

About explains the app, platform support, device limitations, intended use, warranty and liability terms. It includes links to the repository, Apache License 2.0 and releases, and credits Jeremy Kenedy.

## Install

The desktop build workflow produces these formats:

| System                          | Format                     | Installation                                                                                                |
| ------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| macOS on Intel or Apple silicon | DMG                        | Open the disk image and drag Fire TV Toolkit to Applications.                                               |
| Windows x64                     | EXE                        | Run the installer and choose the installation folder.                                                       |
| Linux x64                       | Debian package or AppImage | Install the Debian package through the system package manager, or make the AppImage executable and open it. |

Desktop packages include Electron and Google's Platform Tools 37.0.1. End users do not need Node.js, Python or a separate ADB installation. Build downloads are pinned by version and SHA-256. Installers are available from [GitHub Releases](https://github.com/jeremykenedy/fire-tv-toolkit/releases/latest). The packages are currently unsigned. Windows and macOS may ask you to verify the publisher before opening them.

## Watch IPTV

Open Live TV and choose a channel. Use the video controls to unmute or enter full screen. Choose another source when the broadcaster offers alternatives. Stream availability, regional restrictions and codec support depend on the source. HLS and formats supported by the bundled Chromium player can play in the app.

To watch on Fire TV, connect the TV and open Home & live TV. Install OwnTV, open it on the TV, and choose a remote playlist. Follow the address or QR code shown on the TV, enter its PIN, and add the worldwide playlist:

```text
https://iptv-org.github.io/iptv/index.m3u
```

Send it to the TV and start the import in OwnTV. The desktop player and Fire TV player connect directly to the online stream sources.

## Remove

On Windows, use the installed uninstaller or Windows Settings, Apps, Installed apps. The File menu can also open the uninstaller. On macOS, use File, Remove desktop app, or move the app from Applications to Trash. On Debian based Linux, remove the package with `sudo apt remove fire-tv-toolkit-desktop`. An AppImage can be deleted after closing it.

Removing the desktop application leaves TV apps and settings in place. Restore captured timers, undo optimizations, turn protection off or choose Amazon Home in the app before removing it if you want those TV changes undone. Saved device settings stay in the operating system's user application data folder, separated by device identity.

## Run and build from source

See [Signing desktop installers](SIGNING.md) for Apple Developer ID, notarization and Windows Artifact Signing setup.

Use Node.js 22.13 or newer. From the repository root:

```sh
npm ci
npm --prefix desktop ci
npm --prefix desktop run prepare:adb
npm --prefix desktop start
```

Build an installer on its target operating system:

```sh
npm --prefix desktop run dist
```

On macOS, both Intel and Apple silicon builds can be produced with `npm --prefix desktop run dist -- --mac --x64 --arm64`. The GitHub Actions desktop workflow builds all three operating systems on their own hosted runners. It stores the installers as workflow artifacts.

Run validation with:

```sh
npm test
npm --prefix desktop test
npm --prefix desktop run lint
```

The terminal commands retain their existing dependencies and supported Node.js versions. Desktop dependencies live in their own package. Run `npm --prefix desktop ci` again after changing shared toolkit code so the desktop dependency contains the current source.

Packaged application tests run on native macOS, Windows and Linux CI runners. They check catalog browsing, filters, favorite persistence, actual HLS video decoding, the bundled ADB executable, saved TV profile editing and switching, duplicate-address handling, About, advanced warning cancellation and saved preferences, and installer removal on Windows and Linux. They use a generated test broadcast and isolated application data, so they do not contact a TV.

## fire-iptv on your TV

In Home screen, choose **Install fire-iptv**. The desktop app verifies the pinned release, installs it while keeping existing app data, and opens Discover on the TV. Live TV and guide feeds are prepared automatically. Choose Add provider in the TV app for movies and series.

The setup assistant recommends fire-iptv and keeps OwnTV as an optional alternative. The update assistant includes fire-iptv when it is installed. The desktop Live TV browser remains a separate worldwide channel browser; it does not import provider credentials into the TV app.
