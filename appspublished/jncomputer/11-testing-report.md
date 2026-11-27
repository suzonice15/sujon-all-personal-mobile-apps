# 11 — Testing Report

**Build tested:** release AAB, version 1.0 (versionCode 1), signed with the existing upload key
**Date:** 26 November 2026
**Source project:** `D:\Work\MobileApp\sujon-all-personal-mobile-apps\ecommerce`

---

## 1. Build verification

| Output | Path | Result |
|---|---|---|
| AAB (upload key) | `appspublished/jncomputer/build/jncomputer-1.0-release.aab` | 24,787,414 bytes (24.79 MB) |
| Gradle output | `D:\Work\MobileApp\.build-cache\ecommerce\app\outputs\bundle\release\app-release.aab` | same build |

- Initial `bundleRelease`: **BUILD SUCCESSFUL** (unsigned/debug-key signed at that stage).
- Clean build attempt: failed with a CMake codegen error (`react_codegen_AsyncStorageSpec` directory missing).
- Final `bundleRelease` with the absolute `-PMYAPP_UPLOAD_STORE_FILE=...`: **BUILD SUCCESSFUL in 2m 49s** — 549 tasks.
- Kotlin deprecation warnings from third-party libraries are non-fatal and were present before the signing change.
- No application source files were changed. Only `android/app/build.gradle` was edited to add the release signing config.

## 2. Signature

```powershell
keytool -printcert -jarfile jncomputer-1.0-release.aab
```

| Field | Value |
|---|---|
| Owner | `CN=Shahinul Islam Sujon, OU=Software, O=SIS Foundation, L=Dhaka, ST=Dhaka, C=BD` |
| SHA-1 | `82:11:3C:62:E4:0A:49:72:14:9E:50:05:BA:A9:49:5B:5C:D9:30:18` |
| SHA-256 | `8F:18:B6:EC:64:EF:DA:AF:FA:0D:E4:57:9F:CD:CB:DF:7A:5A:01:AE:4B:5C:CE:8A:44:24:3A:51:B8:3F:10:44` |
| Algorithm | SHA256withRSA, 2048-bit |
| Valid | 18 Sep 2026 → 04 Jul 2300 |

Matches the certificate used by the other published apps. **No new keystore was created.**

## 3. Bundle contents

Verified inside the AAB:

| Check | Result |
|---|---|
| Package | `com.jncomputer` |
| versionCode / versionName | `1` / `1.0` |
| `base/manifest/AndroidManifest.xml` | present |
| `base/res/mipmap-*/ic_launcher.png` | present, 48–192 px |
| `base/res/mipmap-*/ic_launcher_round.png` | present |
| adaptive foreground/background and `mipmap-anydpi-v26/ic_launcher.xml` | present |
| Native libraries | `arm64-v8a` only — no 32-bit support |

## 4. What has NOT been tested

These checks are still open before the first Play upload:

| Test | Status |
|---|---|
| Install AAB on a clean device | Not run |
| Login / account flow with live backend | Not run |
| Product listing and product detail from API | Not run |
| Cart add/remove and persistence | Not run |
| Checkout / order placement | Not run |
| Order history and order detail | Not run |
| Push notification receive and tap-to-open | Not run |
| Airplane-mode behaviour | Not run |
| Logcat error check (`adb logcat -s ReactNativeJS:E`) | Not run |
| Play pre-launch report, crashes, ANRs, accessibility | Not run |
| Play icon and feature graphic in the real listing | Assets ready locally (`assets/jncomputer-icon-512.png`, `assets/jncomputer-feature-graphic-1024x500.png`); not yet seen in a live listing |
| Store screenshots captured from the app | **Done** — 7 images in `store/`, 1080×2160, guest state, no personal data (see `07-store-graphics.md`) |

## 5. Manual pass before upload

- [ ] `adb uninstall com.jncomputer`, then install the AAB via internal testing on a clean device.
- [ ] Open the app and confirm the home screen loads.
- [ ] Log in with a test account; confirm session survives a restart.
- [ ] Browse products, open a detail page, add to cart, remove from cart.
- [ ] Place a test order and confirm it appears in order history.
- [ ] Trigger a test push notification and verify tap-to-open navigation.
- [ ] Airplane mode: confirm no crash and a clear error message.
- [ ] Check `adb logcat -s ReactNativeJS:E` is empty.
- [ ] Run the Play pre-launch report and fix crashes/ANRs.
- [x] Store screenshots captured: `store/phone-01…07.png` (see `07-store-graphics.md`). Optional: add logged-in checkout/order screens with a test account.

## 6. Notes

- The app supports **64-bit ARM only**; Play will show it as unavailable on 32-bit devices. Add `armeabi-v7a` to `reactNativeArchitectures` in `android/gradle.properties` and rebuild if 32-bit support is needed.
- The first upload uses versionCode `1`. Every later upload must increase it.
- Do not upload the debug-signed AAB or any APK from an earlier build.
