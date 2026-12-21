# Android offline demo

[**Download app with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json)

The app runs the React portals inside an Android WebView, with bundled assets and an app-private SQLite database. Android 9 or newer and an updated Android System WebView are required. No internet permission is requested. The QR camera is optional. Use sample records only.

Tap a role to open it directly. Everyone with access to the app can use all three roles. The SQLite file itself is unencrypted. The desktop server provides separate user authentication. Browser-only printing, file downloads and multi-device sync are outside the Android demo.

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
node gitbeam/local-v1/verify.mjs gitbeam/local-v1 dfaec040e8be8844625f42a7c696575cc3ad2642397f657345ac6627a030ef79 recovered.apk
cmp release/FileManager.apk recovered.apk
```

The verifier requires a new output path. This demo opens directly to role selection.
