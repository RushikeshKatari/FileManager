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

## Build and test

From the local-edition branch root use Node 24+ and run

```sh
npm ci
node --import tsx --test iphone/db.test.mjs
node iphone/build.mjs
```

The build shares the React portals, demo login and movement engine with Android. The browser adapter implements OfficeDB using a versioned localStorage snapshot. Keep a single window open for edits. This demo does not guarantee atomic writes across tabs. Role selection is for demonstration only. Use synthetic data.

Publish the contents of iphone/build under docs/filemanager/ in the GitBeam Pages repository. The scoped service worker caches only the application shell. Check the Home Screen launch online, then reopen offline and test a scan, sign-out and data persistence.
