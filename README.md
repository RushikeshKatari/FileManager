# File Manager | QR-based physical file tracking

Track a physical folder from a shelf to an employee and back. Each transfer records who handled the folder, when it moved and where it went.

## Choose an edition

| Edition | Storage | Use |
| --- | --- | --- |
| [iPhone web app](#filemanager-for-iphone) | Browser storage | Add to Home Screen using Safari. |
| [Android demo](#download-filemanager-for-android) | On-device SQLite | Offline demo on one phone. |
| [Local demo](https://github.com/RushikeshKatari/FileManager/tree/local-edition) | Node.js and SQLite | Run on one computer with temporary demo accounts. |
| [Hosted prototype](https://file-manager-katari1.vercel.app/) | React, TypeScript and Supabase | Restricted preview. Vercel sign-in is required. |

The local demo is recommended for walkthroughs. Its server verifies roles, expires sessions after 30 minutes and rejects conflicting writes. The hosted prototype uses a separate login and sync implementation. Use sample data only. The editions do not share records.

## FileManager for iPhone

[**Open on iPhone**](https://rushikeshkatari.github.io/gitbeam/filemanager/)

1. Open the link in Safari on iOS 16.4 or newer with an internet connection.
2. Tap **Share → Add to Home Screen**. If shown, turn on **Open as Web App**, then tap **Add**.
3. Launch FileManager from its Home Screen icon while online. Wait for **Offline ready**. Tap **Admin**, **Officer** or **Attender**. If an older screen appears, close all FileManager windows and reopen online.
4. Try ATT-001 with SHELF-04-02 and FILE-1024 in the simulator. Allow camera access only if you want to scan real labels.

This is an installable web app. Skip the APK and Load parts on iPhone. Set up your workspace in the Home Screen app because Safari and the installed app can have separate storage. Demo records stay in browser storage on that device. Clearing site data, removing the app or storage eviction can erase them. Anyone with access to this workspace can open all three roles. Use sample data only. The records are unencrypted and do not sync across devices.

## Download FileManager for Android

[**Download app with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json) · [Play the QR transfer](https://rushikeshkatari.github.io/gitbeam/player/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json) · [Transfer manifest](https://github.com/RushikeshKatari/FileManager/blob/local-edition/gitbeam/local-v1/transfer.json)

On Android, select **Load parts**, wait for **SHA-256 matched**, then select **Save file**. This transfer is public and unencrypted. It delivers **FileManager.apk** directly. No extraction or Node.js is required. If you see an older ZIP, reload the Decoder and reopen this link.

[Direct APK download](https://github.com/RushikeshKatari/FileManager/raw/refs/heads/local-edition/release/FileManager.apk) · [Android source and build notes](https://github.com/RushikeshKatari/FileManager/tree/local-edition/android)

**Version 1.1** · Android 9+ with an updated Android System WebView · 189,128 bytes · debug-signed demo for testing only.

SHA-256  `dfaec040e8be8844625f42a7c696575cc3ad2642397f657345ac6627a030ef79`

**First launch.** Tap **Admin**, **Officer** or **Attender** to open that role directly. Anyone using the app can access all three roles. Install v1.1 over the previous APK to keep existing records. Use synthetic records only. This standalone edition keeps its own SQLite database on the phone. It does not sync with the desktop server or hosted prototype. Clearing app data removes the records.

**Try it.** Choose ATT-001, scan or simulate SHELF-04-02 and the TAKE side of FILE-1024, then check the history. Camera access is optional. Use the desktop edition for printing and browser exports.

## Desktop ZIP via GitBeam

[**Recover FileManager-local.zip with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Fdesktop-v1%2Ftransfer.json) · [Play the QR transfer](https://rushikeshkatari.github.io/gitbeam/player/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Fdesktop-v1%2Ftransfer.json) · [Transfer manifest](https://github.com/RushikeshKatari/FileManager/blob/local-edition/gitbeam/desktop-v1/transfer.json)

Select **Load parts** in Decoder. Once GitBeam shows **SHA-256 matched**, select **Save file**. Compare the recovered archive with the digest below.

For a two-device demo, open Player on a laptop and [Decoder](https://rushikeshkatari.github.io/gitbeam/decoder/) on a phone. Load the transfer before disconnecting. Start with a small grid and point the phone at the entire grid. Camera speed depends on focus and lighting.

[Direct ZIP download](https://github.com/RushikeshKatari/FileManager/raw/refs/heads/local-edition/release/FileManager-local.zip) · [Part 1](https://github.com/RushikeshKatari/FileManager/blob/local-edition/gitbeam/desktop-v1/part-001.gif) · [Part 2](https://github.com/RushikeshKatari/FileManager/blob/local-edition/gitbeam/desktop-v1/part-002.gif)

The two GIFs also work with **Open GIFs** in Decoder if the hosted manifest is unavailable. This public release contains no passwords or database. The ZIP is 184,663 bytes.

SHA-256  `67ca1e08f74fdee83fd9167980d1bbad6d44eb11d5a724c24df91597f71ac9f7`

[Powered by GitBeam by Rushikesh Katari](https://github.com/RushikeshKatari/gitbeam)

## Run the downloaded ZIP

1. Install Node.js 24 or newer on a computer. Extract the ZIP.
2. Open a terminal in the extracted folder and run `node server.mjs`.
3. Visit http://127.0.0.1:4173 and use a temporary account printed in the terminal. Restarting rotates credentials. The interface locks after 30 minutes. Ten failed login attempts trigger a one-minute cooldown on this local server.
4. Sign in as ATT-001. Try the scan simulator with shelf SHELF-04-02 and the TAKE side of FILE-1024. Check the movement history. Use the admin account to reset sample data.

## How the desktop edition works

React and TypeScript render the three portals. QR labels identify files and destinations. The local Node server authenticates users with temporary passwords, sets an HttpOnly session cookie and checks each operation against the signed-in role. A versioned SQLite update saves custody and movement history together. A stale write is rejected and the page reloads.

This edition is a single-computer demo based on commit 3579f39. It uses synthetic records and three temporary logins. Additional staff records do not create login accounts. All signed-in roles can read the demo dataset. Changes appear optimistically. Refresh and sign in again to see changes from another tab. Use sample data only. Keep records.sqlite private. The hosted Supabase version is separate.

## Verification

The [Chrome smoke test](https://github.com/RushikeshKatari/FileManager/actions/runs/50661205285) extracts the release ZIP and checks sign-in, admin control visibility and sign-out for all three demo accounts.

For a desktop ZIP camera test, open its Player on the laptop and Decoder on a phone. Start at 1 × 1 and allow camera access on the phone. Wait for the ZIP name, 184,663-byte size and matching checksum before saving. This checks camera focus and screen readability separately from importing the GIFs.

## Development

The default branch contains the hosted Vite client. For the downloadable app, follow the [local build, test and recovery instructions](https://github.com/RushikeshKatari/FileManager/tree/local-edition#develop). The ZIP contains the compiled interface and server. Keep the generated SQLite database private.
