# 06 — Release Build & Signing

## Current configuration

| Item | Value |
|---|---|
| applicationId | `com.jncomputer` |
| versionCode | `1` |
| versionName | `1.0` |
| minSdk | 24 (Android 7.0) |
| targetSdk / compileSdk | 36 / 36 |
| Native libraries in AAB | `arm64-v8a` only |
| Signing properties | `MYAPP_UPLOAD_STORE_FILE`, `MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_ALIAS`, `MYAPP_UPLOAD_KEY_PASSWORD` |
| Build file | `android/app/build.gradle` |
| Source project | `D:\Work\MobileApp\sujon-all-personal-mobile-apps\ecommerce` |

> The release build previously used `debug.keystore`. That is not valid for Play. `android/app/build.gradle` was changed to use the existing upload key through the four `MYAPP_UPLOAD_*` properties — no new keystore was created.

---

## 1. Upload key (existing)

| Item | Value |
|---|---|
| Keystore | `D:\Work\MobileApp\sujon-all-personal-mobile-apps\prophet\android\app\my-upload-key.keystore` |
| Alias | `upload` |
| Certificate | `CN=Shahinul Islam Sujon, OU=Software, O=SIS Foundation, L=Dhaka, ST=Dhaka, C=BD` |
| SHA-1 | `82:11:3C:62:E4:0A:49:72:14:9E:50:05:BA:A9:49:5B:5C:D9:30:18` |
| SHA-256 | `8F:18:B6:EC:64:EF:DA:AF:FA:0D:E4:57:9F:CD:CB:DF:7A:5A:01:AE:4B:5C:CE:8A:44:24:3A:51:B8:3F:10:44` |
| Signature algorithm | SHA256withRSA, 2048-bit |
| Valid | 18 Sep 2026 → 04 Jul 2300 |

The passwords and alias live in `%USERPROFILE%\.gradle\gradle.properties` (user-level), not in this folder and not in the project. They were never printed during the build.

### Important: the keystore is in the `prophet` project

`MYAPP_UPLOAD_STORE_FILE` is set to a relative name (`my-upload-key.keystore`). Gradle resolves it against `ecommerce/android/app`, where no keystore exists. For this app, pass an absolute path at build time:

```powershell
cd D:\Work\MobileApp\sujon-all-personal-mobile-apps\ecommerce\android
.\gradlew.bat bundleRelease --no-daemon -PMYAPP_UPLOAD_STORE_FILE="D:\Work\MobileApp\sujon-all-personal-mobile-apps\prophet\android\app\my-upload-key.keystore"
```

Do not copy the keystore into this publish kit. One key signs several apps, so a leak or loss affects all of them. Keep two offline backups of the keystore and passwords.

---

## 2. Build output

Gradle writes to the shared build cache:

```
D:\Work\MobileApp\.build-cache\ecommerce\app\outputs\bundle\release\app-release.aab
```

A copy for upload is kept at:

```
appspublished\jncomputer\build\jncomputer-1.0-release.aab   (24.79 MB / 24,787,414 bytes)
```

| Check | Result |
|---|---|
| Build | `BUILD SUCCESSFUL` — 549 tasks |
| Signature | Verified — `SHA256withRSA`, owner `CN=Shahinul Islam Sujon` |
| Package | `com.jncomputer` |
| Version | `1` / `1.0` |
| Architecture | `arm64-v8a` only (64-bit devices) |

Play requires an **AAB**, not an APK.

### Clean build note

`.\gradlew.bat clean bundleRelease` failed once with a CMake codegen error (`react_codegen_AsyncStorageSpec` directory missing). The subsequent `bundleRelease` without `clean` succeeded. If a clean build fails, run `bundleRelease` again rather than changing source or native code.

---

## 3. Verify before uploading

```powershell
keytool -printcert -jarfile appspublished\jncomputer\build\jncomputer-1.0-release.aab
```

Checklist:

- [ ] SHA-256 matches `8F:18:B6:EC:...:10:44`.
- [ ] Package inside the bundle is `com.jncomputer`.
- [ ] versionCode is `1`, versionName `1.0`.
- [ ] Play icon is `apps_photo/ecommerce/play_store_512.png` (copied to `assets/jncomputer-icon-512.png`).

Install locally (optional) with bundletool:

```powershell
adb uninstall com.jncomputer
java -jar bundletool.jar build-apks --bundle=jncomputer-1.0-release.aab --output=jncomputer.apks --ks=<path-to-my-upload-key.keystore> --ks-key-alias=upload --ks-pass=pass:**** --key-pass=pass:****
java -jar bundletool.jar install-apks --apks=jncomputer.apks
```

---

## 4. Bump the version for every upload

In `android/app/build.gradle`:

```gradle
versionCode 2          // must increase on every Play upload
versionName "1.1"      // shown to users
```

Rules:

- `versionCode` is an integer and must always increase.
- `versionName` is free text; use semantic versioning.
- A versionCode cannot be reused in Play, even after deleting a release.

---

## 5. Play App Signing

New apps use Play App Signing by default:

- You sign the AAB with the **upload key**.
- Google re-signs the distributed APKs with the **app signing key**.
- If the upload key is lost, request an upload key reset in Play Console.
- If the app signing key is lost, recovery is much harder — this is why enrolment matters.

---

## 6. Test tracks

| Track | Use |
|---|---|
| Internal testing | Up to 100 testers, fastest review — use for every build |
| Closed testing | Larger group, collect feedback |
| Open testing | Public beta, still needs review |
| Production | Staged rollout: 10% → 50% → 100% |

Upload to **internal testing** first and install from Play. That validates signing, the AAB and the store listing together.

---

## 7. Common build failures

| Error | Fix |
|---|---|
| `Keystore file not found` | Pass the absolute `-PMYAPP_UPLOAD_STORE_FILE=...` shown above |
| `SigningConfig "release" is missing` | Pass all four `MYAPP_UPLOAD_*` properties (they are in `%USERPROFILE%\.gradle\gradle.properties`) |
| CMake `react_codegen_AsyncStorageSpec` error after `clean` | Rerun `bundleRelease` without `clean` |
| `versionCode already used` | Increment `versionCode` |
| `App bundle was signed with the wrong key` | Use the same upload keystore as the first upload |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | Uninstall the debug build first |
| Gradle runs out of memory | `org.gradle.jvmargs=-Xmx4096m` is already set |
