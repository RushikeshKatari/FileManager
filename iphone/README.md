## FileManager for iPhone

[**Open on iPhone**](https://rushikeshkatari.github.io/gitbeam/filemanager/)

1. Open the link in Safari on iOS 16.4 or newer with an internet connection.
2. Tap **Share → Add to Home Screen**. If shown, turn on **Open as Web App**, then tap **Add**.
3. Launch FileManager from its Home Screen icon while online. Wait for **Offline ready**. Set a demo passphrase of at least 12 characters and choose a role.
4. Try ATT-001 with SHELF-04-02 and FILE-1024 in the simulator. Allow camera access only if you want to scan real labels.

This is an installable web app. Skip the APK and Load parts on iPhone. Set up your workspace in the Home Screen app because Safari and the installed app can have separate storage. Demo records stay in browser storage on that device. Clearing site data, removing the app or storage eviction can erase them. All three demo roles share one passphrase. Use sample data only and a unique demo passphrase. The records are unencrypted and do not sync across devices.

## Build and test

From the local-edition branch root use Node 24+ and run

```sh
npm ci
node --import tsx --test iphone/db.test.mjs
node iphone/build.mjs
```

The build shares the React portals, demo login and movement engine with Android. The browser adapter implements OfficeDB using a versioned localStorage snapshot. Keep a single window open for edits. This demo does not guarantee atomic writes across tabs. The passphrase gates the interface, with a salted verifier on the same origin. It is not a multi-user security boundary.

Publish the contents of iphone/build under docs/filemanager/ in the GitBeam Pages repository. The scoped service worker caches only the application shell. Check the Home Screen launch online, then reopen offline and test a scan, sign-out and data persistence.
