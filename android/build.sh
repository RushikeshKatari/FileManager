#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
bt="$sdk/build-tools/36.0.0"
jar="$sdk/platforms/android-35/android.jar"
b=android/build
mkdir -p "$b/classes" release
node_modules/.bin/vite build --config android/vite.config.ts
"$bt/aapt2" compile --dir android/res -o "$b/res.zip"
"$bt/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml -A "$b/site" -o "$b/base.apk" "$b/res.zip"
javac --release 8 -classpath "$jar" -d "$b/classes" android/MainActivity.java
"$bt/d8" --lib "$jar" --min-api 28 --output "$b" "$b"/classes/in/katari/filemanager/*.class
(cd "$b" && zip -q base.apk classes.dex)
"$bt/zipalign" -f 4 "$b/base.apk" "$b/aligned.apk"
"$bt/apksigner" sign --ks "$HOME/.android/debug.keystore" --ks-key-alias androiddebugkey --ks-pass pass:android --key-pass pass:android --v4-signing-enabled false --out release/FileManager.apk "$b/aligned.apk"
"$bt/apksigner" verify --verbose release/FileManager.apk
"$bt/aapt" dump badging release/FileManager.apk | head -14
