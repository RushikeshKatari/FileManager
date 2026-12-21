# Android offline demo

[**Download app with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json)

The app runs the React portals inside an Android WebView, with bundled assets and an app-private SQLite database. Android 9 or newer and an updated Android System WebView are required. No internet permission is requested. The QR camera is optional. Use sample records only.

The installation has one passphrase shared across all selectable demo roles. The passphrase gates the UI and the database stores a salted verifier. The SQLite file itself is unencrypted. The desktop server provides separate user authentication. Browser-only printing, file downloads and multi-device sync are outside the Android demo.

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
node gitbeam/local-v1/verify.mjs gitbeam/local-v1 a394b271dd97a5e92a4b4bad29b343065e612a7ef969c6b08b7f00dcca6389e2 recovered.apk
cmp release/FileManager.apk recovered.apk
```

The verifier requires a new output path. The on-device passphrase is chosen after installation and is independent of GitBeam encryption.
