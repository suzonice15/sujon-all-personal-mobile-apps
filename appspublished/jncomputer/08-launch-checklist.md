# 08 — Launch Checklist

Work top to bottom. Each item has the exact value or file to use.

## A. Fix before Play Console (blockers)

- [ ] **Add in-app account deletion** under Account → Profile and a **public web deletion request URL**. Email-only deletion does not satisfy Play's account-deletion policy. Update `03-data-safety.md` and `05-app-content.md`.
- [ ] **Host the privacy policy** — upload `02-privacy-policy.html` at a public HTTPS URL; paste it into Play Console. The in-app `PrivacyScreen.js` currently stays on a spinner, so do not rely on it.
- [ ] **Remove `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE`** from `AndroidManifest.xml`; no code uses them.
- [ ] **Remove `android:usesCleartextTraffic="true"`** from `AndroidManifest.xml`; all endpoints are HTTPS.
- [ ] **Fix wrong share/rate links** — `DrawerMenuScreen.js` uses `com.prophet`, but the package is `com.jncomputer`.
- [ ] **Fix undefined config imports** (`apps_title`, `apps_slug`, `app_version`, `lastUpdate`) in HomeStack, FeedbackScreen and AboutAppsScreen; they can crash those screens.
- [ ] **Fix broken PrivacyScreen / AboutAppsScreen** loading state (`settings` is never set).
- [ ] **Remove placeholder support links** in `FeedbackScreen.js` (`support@example.com`, `https://example.com`).
- [ ] **Remove OTP/response console logs** in `RegisterScreen.js`.
- [ ] **Update `TermsScreen.js`** — it describes a non-commercial educational/religious app, not an e-commerce store.
- [ ] **Confirm review/feedback/order-note moderation** on the server; UGC is declared in the content rating.
- [ ] **Verify Return Policy and Delivery CMS pages** are published and load (`refund-and-returns-policy`, `delivery`, `privacy-policy`).
- [ ] **Create a test account with a sample order** for the reviewer; note its credentials in App access.
- [ ] Back up the upload keystore and passwords in two secure places.

> After any source or manifest fix, rebuild the AAB. `versionCode` stays `1` for the first release; any later upload must increase it.

## B. Play Console setup

- [ ] Developer account and identity verification complete.
- [ ] Developer Programme Policies accepted.
- [ ] Create app: name `JN Computer — Online Shop`, language Bengali (bn-BD), App, Free.
- [ ] Package name `com.jncomputer` — cannot be changed later.
- [ ] Enrol in Play App Signing.

## C. Store listing

- [ ] Title: `JN Computer — Online Shop` (24 characters).
- [ ] Short description from `01-store-listing.md`.
- [ ] Full Bengali description from `01-store-listing.md`.
- [ ] Optional English custom listing from `01-store-listing.md`.
- [ ] App icon: `assets/jncomputer-icon-512.png`.
- [x] Feature graphic: `assets/jncomputer-feature-graphic-1024x500.png` (1024×500, locally drawn — visually inspect before upload) — see `07-store-graphics.md`.
- [x] 7 real phone screenshots from the app in `store/` (1080×2160) — see `07-store-graphics.md`.
- [ ] Category: Shopping. Tags: Shopping, Electronics, Computers.
- [ ] Contact email `support@jncomputerbd.com`; website URL.
- [ ] Privacy policy URL from step A.
- [ ] What's new from `01-store-listing.md`.
- [ ] "Contains ads: No" and "In-app purchases: No".

## D. App content

- [ ] Privacy policy URL saved and reachable in incognito.
- [ ] Ads: **No**. Advertising ID: **not used**.
- [ ] App access: some functions require sign-in; test credentials supplied.
- [ ] Content rating: Shopping questionnaire from `04`. Expect Everyone / 3+.
- [ ] Target audience: 18 and over only.
- [ ] Data safety: exact answers from `03`.
- [ ] Data deletion: email + local clear/uninstall + in-app/web path from step A.
- [ ] Financial features: none of the listed categories; EMI is informational.
- [ ] News app: No. COVID: No. Government: No. Health: No.
- [ ] UGC declaration with moderation method.

## E. Release

- [ ] AAB ready: `build/jncomputer-1.0-release.aab` (upload-key signed, SHA-256 verified).
- [ ] Upload to **Internal testing**.
- [ ] Add yourself as a tester.
- [ ] Uninstall any debug build, then install from Play on a clean device.
- [ ] Guest pass: home, category, search, product detail, specs, reviews, cart.
- [ ] Signed-in pass: login/register OTP, profile, add address, checkout, order history/detail, cancel order, review, feedback.
- [ ] Push notification: receive and tap through to the correct screen.
- [ ] Payment: place a small test order with COD and, if available, the online page. Do not use a real card unless you intend to pay.
- [ ] Airplane mode: no crash; clear error shown.
- [ ] `adb logcat -s ReactNativeJS:E` shows no app errors.
- [ ] Run the pre-launch report; fix crashes, ANRs and accessibility issues.
- [ ] Promote to Closed testing → Open testing (optional) → Production.
- [ ] Staged rollout: 10% → 50% → 100%.

## F. After launch

- [ ] Watch crash and ANR rates for 48 hours.
- [ ] Reply to substantive reviews.
- [ ] Test order confirmations, delivery and returns end to end.
- [ ] Verify account-deletion requests are actually processed within 30 days.
- [ ] Plan 1.1 with the top user complaint fixed.

---

## Review timeline

| Stage | Typical time |
|---|---|
| Internal testing | Minutes to a few hours |
| Closed/open testing | 1–3 days |
| Production (first release) | 3–7 days |
| Updates | 1–3 days |

New developer accounts and shopping apps with payment flows can take longer on first review.

---

## Do not submit if

- The privacy URL is broken or requires login.
- Account deletion is only by email, with no in-app or web path.
- The app declares "no ads" but an ad SDK is added.
- Data safety says "no data collected" while accounts and device IDs exist.
- The privacy/about screens still show a permanent spinner.
- Share/rate links open `com.prophet`.
- The app crashes on a clean install.
- The upload is signed with `debug.keystore`.
