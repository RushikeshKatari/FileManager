# File Manager · Local edition

Track a physical folder from a shelf to an employee and back. Each transfer records who handled the folder, when it moved and where it went.

## Interview walkthrough

[Print both A4 sheets](https://rushikeshkatari.github.io/gitbeam/demo/Interview-QR.pdf) · [Open the browser demo](https://rushikeshkatari.github.io/gitbeam/filemanager/)

In version 1.3 select **Scan login QR** and scan DEMO-ATTENDER, or choose the same role from the menu. Scan **Rack → TAKE → Desk → KEEP** one at a time. Sign out and choose DEMO-OFFICER to check FILE-1024. Switch back to DEMO-ATTENDER and scan **Desk → TAKE → Rack → KEEP**. DEMO-ADMIN shows movement history. Camera unavailable? Tap the matching sheet buttons in the attender portal.

The three public role codes use a separate in-memory workspace. Stay in the same tab to switch roles. Reload or use **Restart demo** for a fresh run. The printed codes never authenticate against SQLite or open your saved workspace. Ordinary sign-ins and issued badges still use the regular workspace.

## Demo sign-in

| Portal | User ID | Password |
| --- | --- | --- |
| Admin | admin | admin |
| Officer | officer | officer |
| Attender | attender | attender |

These public defaults give anyone access to the demo, including Admin. Use sample data only. No GitBeam passphrase is required.

1. Sign in as Admin and expand **Manage QR codes**. Choose **Login**, select yourself or a staff member and click **Create login QR**. Save the image or take a screenshot before leaving the panel.
2. Sign out and select **Scan login QR**. Scan the saved badge from another screen or paper, or paste its copied code. A badge works only in the workspace that issued it. Separate devices do not sync.
3. Choose **Revoke login QR** to disable future sign-ins with that badge. Creating a replacement also invalidates the old one. Active sessions last up to 30 minutes. Resetting the demo removes all badges.
4. Only Admin has label creation controls. Choose **File** for KEEP and TAKE labels, **Officer desk** for a table or **Rack** for a shelf. Attenders scan the destination or source first and then the file. These labels cannot be used to sign in.

## FileManager for iPhone

[**Open on iPhone**](https://rushikeshkatari.github.io/gitbeam/filemanager/)

1. Open the link in Safari on iOS 16.4 or newer with an internet connection.
2. Tap **Share → Add to Home Screen**. If shown, turn on **Open as Web App**, then tap **Add**.
3. Launch FileManager from its Home Screen icon while online. Wait for **Offline ready**. Sign in with the demo credentials or a login QR. If an older screen appears, close all FileManager windows and reopen online.
4. Try ATT-001 with SHELF-04-02 and FILE-1024 using manual scan entry. Allow camera access only if you want to scan real labels.

This is an installable web app. Skip the APK and Load parts on iPhone. Set up your workspace in the Home Screen app because Safari and the installed app can have separate storage. Demo records stay in browser storage on that device. Clearing site data, removing the app or storage eviction can erase them. Anyone with access to this workspace can open all three roles. Use sample data only. The records are unencrypted and do not sync across devices.

## Download FileManager for Android

[**Download app with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json) · [Play the QR transfer](https://rushikeshkatari.github.io/gitbeam/player/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json) · [Transfer manifest](https://github.com/RushikeshKatari/FileManager/blob/local-edition/gitbeam/local-v1/transfer.json)

On Android, select **Load parts**, wait for **SHA-256 matched**, then select **Save file**. This transfer is public and unencrypted. It delivers **FileManager.apk** directly. No extraction or Node.js is required. If you see an older ZIP, reload the Decoder and reopen this link.

[Direct APK download](https://github.com/RushikeshKatari/FileManager/raw/refs/heads/local-edition/release/FileManager.apk) · [Android source and build notes](https://github.com/RushikeshKatari/FileManager/tree/local-edition/android)

**Version 1.3** · Android 9+ with an updated Android System WebView · 185,032 bytes · debug-signed demo for testing only.

SHA-256  `a337091866071d9becc220ac18157ea697fc2ad7226d6467bc944178a9469446`

Install v1.3 over the previous APK to retain local records. Sign in with a demo account or a login QR.

**Try it.** Choose ATT-001, scan or simulate SHELF-04-02 and the TAKE side of FILE-1024, then check the history. Camera access is optional. Use the desktop edition for printing and browser exports.

## Desktop ZIP via GitBeam

[**Recover FileManager-local.zip with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Fdesktop-v1%2Ftransfer.json) · [Play the QR transfer](https://rushikeshkatari.github.io/gitbeam/player/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Fdesktop-v1%2Ftransfer.json) · [Transfer manifest](https://github.com/RushikeshKatari/FileManager/blob/local-edition/gitbeam/desktop-v1/transfer.json)

Select **Load parts** in Decoder. Once GitBeam shows **SHA-256 matched**, select **Save file**. Compare the recovered archive with the digest below.

For a two-device demo, open Player on a laptop and [Decoder](https://rushikeshkatari.github.io/gitbeam/decoder/) on a phone. Load the transfer before disconnecting. Start with a small grid and point the phone at the entire grid. Camera speed depends on focus and lighting.

[Direct ZIP download](release/FileManager-local.zip) · [Part 1](gitbeam/desktop-v1/part-001.gif) · [Part 2](gitbeam/desktop-v1/part-002.gif)

The two GIFs also work with **Open GIFs** in Decoder if the hosted manifest is unavailable. This public release contains no private credentials or database. The ZIP is 185,123 bytes.

SHA-256  `80420f1e75471f0b3c2c4c10f5eb3290de9f58cd842d2b6f7f0bf280e2f32d79`

[Powered by GitBeam by Rushikesh Katari](https://github.com/RushikeshKatari/gitbeam)

## Recover offline with Node.js 24+

Open the [transfer directory](gitbeam/desktop-v1/) in a terminal. It contains a standalone copy of the GitBeam verifier, both GIFs and the manifest. Run this command inside that directory.

```sh
node verify.mjs . 80420f1e75471f0b3c2c4c10f5eb3290de9f58cd842d2b6f7f0bf280e2f32d79 FileManager-local.zip
```

GitBeam checks both GIFs, decodes the QR frames and checks the recovered ZIP against the expected digest before saving. Existing files are never overwritten. [Play the GIFs locally](gitbeam/desktop-v1/index.html) by opening the HTML file in a browser after downloading the directory and selecting both GIFs.

## Run the desktop app

1. Install Node.js 24 or newer on a computer. Extract the ZIP.
2. Open a terminal in the extracted folder and run `node server.mjs`.
3. Visit http://127.0.0.1:4173 and use one of the demo accounts. The interface locks after 30 minutes. Ten failed login attempts trigger a one-minute cooldown on this local server.
4. Sign in as ATT-001. Try manual scan entry with shelf SHELF-04-02 and the TAKE side of FILE-1024. Check the movement history. Use the admin account to reset sample data.

## How the desktop edition works

React and TypeScript render the three portals. QR labels identify files and destinations. The local Node server authenticates users with demo passwords or issued login QRs, sets an HttpOnly session cookie and checks each operation against the signed-in role. A versioned SQLite update saves custody and movement history together. A stale write is rejected and the page reloads.

This edition is a single-computer demo based on commit 3579f39. It uses synthetic records and three default logins. Admin can issue login QRs for additional staff. All signed-in roles can read the demo dataset. Changes appear optimistically. Refresh and sign in again to see changes from another tab. Use sample data only. Keep records.sqlite private. The hosted Supabase version is separate.

## Develop

Run `npm ci`, `npm run build`, then `node server.mjs`. Run `node test.mjs` to exercise the HTTP handler with an isolated database and simulated requests. The static Vite server alone cannot authenticate users.

To reproduce the QR release, run `node ../gitbeam/cli.js release/FileManager-local.zip gitbeam/new-version 500` with GitBeam checked out alongside this repository. Update the links and digest for each new build.
