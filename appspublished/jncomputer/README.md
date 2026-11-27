# JN Computer — Play Store Publishing Kit

**App name (Play title):** `JN Computer — Online Shop`
**Launcher label:** `JN Computer`
**Package / applicationId:** `com.jncomputer`
**Version:** `1.0` (versionCode `1`)
**Category:** Shopping
**Pricing:** Free; physical goods sold outside Play Billing
**Ads:** None
**Default language:** Bengali (Bangladesh) — `bn-BD`
**Backend:** `https://www.websiteapi.jncomputerbd.com`
**Support:** `support@jncomputerbd.com` · WhatsApp `+8801837441061`
**Source project:** `D:\Work\MobileApp\sujon-all-personal-mobile-apps\ecommerce`

---

## Folder map

| File | Use |
|---|---|
| `01-store-listing.md` | Title, short/full description, English listing, What's new |
| `02-privacy-policy.md` | Privacy policy source text |
| `02-privacy-policy.html` | Ready-to-host privacy policy page |
| `03-data-safety.md` | Exact Data safety form answers |
| `04-content-rating.md` | IARC questionnaire answers |
| `05-app-content.md` | Ads, app access, target audience and other declarations |
| `06-release-build.md` | Upload keystore, signed AAB, versioning, test tracks |
| `07-store-graphics.md` | Icon, feature graphic and screenshot requirements |
| `08-launch-checklist.md` | Step-by-step Play Console checklist |
| `09-ads-monetization.md` | Why no ads / no `app-ads.txt`; payment notes |
| `10-support-terms.md` | Support templates, FAQ, terms, disclaimer |
| `11-testing-report.md` | Build verification and tests still to run |
| `assets/jncomputer-icon-512.png` | Play Store icon (512×512) |
| `assets/jncomputer-feature-graphic-1024x500.png` | Feature graphic (1024×500, locally drawn — inspect before upload) |
| `store/phone-01…07.png` | 7 real app screenshots (1080×2160) |
| `build/jncomputer-1.0-release.aab` | Signed release AAB for upload |
| `build/README.md` | Build output and rebuild instructions |

Not included: `app-ads.txt` (no ads), tablet screenshots. The feature graphic is a locally drawn placeholder — replace it with a designed one if you want a more polished listing.

---

## Publish in 8 steps

1. **Fix the blockers** in section A of `08-launch-checklist.md`, then rebuild the AAB.
2. **Host the privacy policy** — upload `02-privacy-policy.html` to a public HTTPS URL.
3. **Create the app in Play Console** — name, Bengali, App, Free, package `com.jncomputer`, Play App Signing.
4. **Fill the listing** — `01-store-listing.md` plus icon, feature graphic and screenshots.
5. **Complete declarations** — Data safety (`03`), content rating (`04`), app content (`05`).
6. **Upload to internal testing** first and install from Play with a test account.
7. **Run the manual pass** in `11-testing-report.md` and the pre-launch report.
8. **Promote to production** with a staged rollout (10% → 50% → 100%).

---

## Must-know before publishing

- **Accounts are required for checkout**, not for browsing. Supply a test account with a sample order in App access.
- **No ads.** Do not declare ads or an advertising ID. No `app-ads.txt` is needed.
- **No Play Billing.** Orders are physical goods; payment is cash on delivery or an external payment page.
- **Account deletion is missing inside the app.** Play requires an in-app delete action and a public web deletion URL. Email-only is not enough.
- **The in-app privacy/about screens are broken** (`settings` never loads). Use a hosted privacy policy URL in Play Console.
- **Share/rate links point to `com.prophet`** instead of `com.jncomputer`. Fix before release.
- **TermsScreen describes a non-commercial educational app** — update it to shopping terms.
- **Fill every `[...]` placeholder** (privacy URL, dates, test credentials) before submitting.
- **The AAB supports `arm64-v8a` only.** Add `armeabi-v7a` to `android/gradle.properties` if 32-bit devices matter.

---

## Facts used in the forms

| Item | Value |
|---|---|
| applicationId | `com.jncomputer` |
| versionCode / versionName | `1` / `1.0` |
| minSdk / targetSdk / compileSdk | 24 / 36 / 36 |
| Permissions declared | INTERNET, POST_NOTIFICATIONS, READ/WRITE_EXTERNAL_STORAGE (unused — remove) |
| Ads / ad ID | No / not used |
| Firebase | Cloud Messaging only — no Analytics, no Crashlytics |
| Device data sent to server | unique device ID, FCM token, platform, app version |
| User data sent to server | account, profile, addresses, orders, reviews, feedback |
| Data stored locally | session (`auth`), cart, `@search_history`, notification and theme settings |
| UGC | Product reviews, feedback, checkout order notes |
| Payment | Cash on delivery + external WebView at `adminpanel.jncomputerbd.com/pay` |
| Upload key | shared `my-upload-key.keystore`, alias `upload` |
| Key SHA-256 | `8F:18:B6:EC:64:EF:DA:AF:FA:0D:E4:57:9F:CD:CB:DF:7A:5A:01:AE:4B:5C:CE:8A:44:24:3A:51:B8:3F:10:44` |
| Support email | `support@jncomputerbd.com` |

---

## Status

The AAB is built and signed. **Nothing has been submitted or published.** All Play Console actions, including sign-in and the final release, are for the account owner to perform.
