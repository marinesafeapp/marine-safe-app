# App Store Connect API: marketing URL

The website on the App Store listing is the version’s **Marketing URL**. The store shows that site’s title as the link text (the current listing shows “develop a website”). This repository does not store that URL.

`tools/set-app-store-marketing-url.mjs` saves the Marketing URL as `https://marinesafeapp.com.au`. Apple requires the full URL, including `https://`. The script writes that field only. It leaves the version unsubmitted.

## 1. Create a team API key

Sign in to [App Store Connect](https://appstoreconnect.apple.com) as the Account Holder or an Admin.

1. Open **Users and Access**.
2. Open the **Integrations** tab. On older layouts this key list is the **Keys** tab.
3. Select **App Store Connect API**.
4. Open **Team Keys**.
5. The first time this team uses the API, the Account Holder requests access and accepts the terms. After that, an Admin can create keys.
6. Click **Generate API Key** (or the **+** button).
7. Name the key `Marine Safe marketing URL`. The name is a label only.
8. Under **Access**, choose **App Manager** or **Admin**.
9. Click **Generate**.
10. Copy the **Key ID** from that key’s row (also the middle of the downloaded filename).
11. Copy the **Issuer ID** above the key list. Every key on the team shares it.
12. Click **Download API Key** immediately. Apple downloads `AuthKey_<Key ID>.p8` once and does not keep a copy. If the file is lost, revoke the key and create another. Keep the file off GitHub.

## 2. Put the three values in this repo

From the repository root:

```bash
cp asc/asc.env.example asc/asc.env
cp ~/Downloads/AuthKey_XXXXXXXXXX.p8 asc/AuthKey.p8
```

Edit `asc/asc.env`:

| Local field | Value from App Store Connect |
| --- | --- |
| `ASC_KEY_ID` | Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_PRIVATE_KEY_PATH` | `asc/AuthKey.p8` |

`asc/asc.env`, `asc/*.p8`, and `AuthKey_*.p8` are listed in `.gitignore`.

The script looks up the app with the iOS Runner bundle ID in `ios/Runner.xcodeproj/project.pbxproj`, which is `com.example.marineSafeAppFixed`. It does not contain an Apple app id. This checkout also has `com.example.marineSafeNew` in `lib/firebase_options.dart` and `au.com.marinesafe.app` as the Android application id. If the store app uses one of those, or any other bundle ID, set `ASC_BUNDLE_ID` in `asc/asc.env` to the bundle ID shown in App Store Connect under **App Information**.

## 3. Run the script

```bash
node tools/set-app-store-marketing-url.mjs --print-bundle-id
node tools/set-app-store-marketing-url.mjs --dry-run
node tools/set-app-store-marketing-url.mjs
```

`--print-bundle-id` reads the Xcode project and does not contact Apple. `--dry-run` signs in, prints each locale’s stored Marketing URL, and does not change it. The plain command sends `PATCH /v1/appStoreVersionLocalizations/{id}` with only `marketingUrl`. It prints the previous URL and the saved URL.

It updates iOS versions in Prepare for Submission, Developer Rejected, Rejected, Metadata Rejected, or Invalid Binary. When none of those exist, it tries the version currently on the store. If Apple refuses that edit, the script stops. It does not create a version and it does not call the review-submission endpoints.
