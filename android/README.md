# Android offline demo

[**Download app with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json)

The app runs the React portals inside an Android WebView, with bundled assets and an app-private SQLite database. Android 9 or newer and an updated Android System WebView are required. No internet permission is requested. The QR camera is optional. Use sample records only.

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

The SQLite file itself is unencrypted. The desktop server provides separate user authentication. Browser-only printing, file downloads and multi-device sync are outside the Android demo.

## Build from local-edition

Use JDK 21, Node 24+, Android platform 35, Build Tools 36.0.0, zip and a standard Android Studio debug keystore in ~/.android. Set ANDROID_HOME to the SDK and put the JDK tools on PATH. From the repository root in a fresh checkout run

```sh
npm ci
node --import tsx --test android/store.test.mjs
bash android/build.sh
```

The script writes release/FileManager.apk and verifies its signature. A new build with a different key has a different digest. Keep signing keys private. This is a debug-signed test build. Before distribution to real users, use a dedicated release key and validate on physical devices.

## Verify the published transfer

From the repository root run

```sh
node gitbeam/local-v1/verify.mjs gitbeam/local-v1 a337091866071d9becc220ac18157ea697fc2ad7226d6467bc944178a9469446 recovered.apk
cmp release/FileManager.apk recovered.apk
```

The verifier requires a new output path.
