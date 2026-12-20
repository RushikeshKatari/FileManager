# File Manager · Local edition

Track a physical folder from a shelf to an employee and back. Each transfer records who handled the folder, when it moved and where it went.

## Download with GitBeam

[**Recover FileManager-local.zip with GitBeam**](https://rushikeshkatari.github.io/gitbeam/decoder/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json) · [Play the QR transfer](https://rushikeshkatari.github.io/gitbeam/player/#url=https%3A%2F%2Fgithub.com%2FRushikeshKatari%2FFileManager%2Fblob%2Flocal-edition%2Fgitbeam%2Flocal-v1%2Ftransfer.json) · [Transfer manifest](https://github.com/RushikeshKatari/FileManager/blob/local-edition/gitbeam/local-v1/transfer.json)

Select **Load parts** in Decoder. Once GitBeam shows **SHA-256 matched**, select **Save file**. Compare the recovered archive with the digest below.

For a two-device demo, open Player on a laptop and [Decoder](https://rushikeshkatari.github.io/gitbeam/decoder/) on a phone. Load the transfer before disconnecting. Start with a small grid and point the phone at the entire grid. Camera speed depends on focus and lighting.

[Direct ZIP download](release/FileManager-local.zip) · [Part 1](gitbeam/local-v1/part-001.gif) · [Part 2](gitbeam/local-v1/part-002.gif)

The two GIFs also work with **Open GIFs** in Decoder if the hosted manifest is unavailable. This public release contains no passwords or database. The ZIP is 184,663 bytes.

SHA-256  `67ca1e08f74fdee83fd9167980d1bbad6d44eb11d5a724c24df91597f71ac9f7`

[Powered by GitBeam by Rushikesh Katari](https://github.com/RushikeshKatari/gitbeam)

## Recover offline with Node.js 24+

Open the [transfer directory](gitbeam/local-v1/) in a terminal. It contains a standalone copy of the GitBeam verifier, both GIFs and the manifest. Run this command inside that directory.

```sh
node verify.mjs . 67ca1e08f74fdee83fd9167980d1bbad6d44eb11d5a724c24df91597f71ac9f7 FileManager-local.zip
```

GitBeam checks both GIFs, decodes the QR frames and checks the recovered ZIP against the expected digest before saving. Existing files are never overwritten. [Play the GIFs locally](gitbeam/local-v1/index.html) by opening the HTML file in a browser after downloading the directory and selecting both GIFs.

## Run the app

1. Install Node.js 24 or newer on a computer. Extract the ZIP.
2. Open a terminal in the extracted folder and run `node server.mjs`.
3. Visit http://127.0.0.1:4173 and use a temporary account printed in the terminal. Restarting rotates credentials. The interface locks after 30 minutes. Ten failed login attempts trigger a one-minute cooldown on this local server.
4. Sign in as ATT-001. Try the scan simulator with shelf SHELF-04-02 and the TAKE side of FILE-1024. Check the movement history. Use the admin account to reset sample data.

## How it works

React and TypeScript render the three portals. QR labels identify files and destinations. The local Node server authenticates users with temporary passwords, sets an HttpOnly session cookie and checks each operation against the signed-in role. A versioned SQLite update saves custody and movement history together. A stale write is rejected and the page reloads.

This edition is a single-computer demo based on commit 3579f39. It uses synthetic records and three temporary logins. Additional staff records do not create login accounts. All signed-in roles can read the demo dataset. Changes appear optimistically. Refresh and sign in again to see changes from another tab. Use sample data only. Keep records.sqlite private. The hosted Supabase version is separate.

## Develop

Run `npm ci`, `npm run build`, then `node server.mjs`. Run `node test.mjs` to exercise the HTTP handler with an isolated database and simulated requests. The static Vite server alone cannot authenticate users.

To reproduce the QR release, run `node ../gitbeam/cli.js release/FileManager-local.zip gitbeam/new-version 400` with GitBeam checked out alongside this repository. Update the links and digest for each new build.
