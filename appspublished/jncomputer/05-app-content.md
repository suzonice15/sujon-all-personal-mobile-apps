# 05 — App Content Declarations

Play Console → **App content**. Fill each section as below.

## 1. Ads

```
Does your app contain ads?  →  No
```

No ad SDK, ad placement or advertising ID is present in this build. Do not select "Yes".

## 2. App access

```
Some functionality requires sign-in.
```

- Guest access: browse categories/products, search, product details, cart, EMI info, CMS settings pages.
- Sign-in required: checkout, saved addresses, account/profile, order history and detail, reviews and feedback.
- Provide a **test account** in the App access field before submitting:

```
[test phone] / [test password]
```

Use a dedicated test account, never a real customer's account. Confirm with the backend team that it has a sample order so the reviewer can open Order Detail.

## 3. Target audience

```
Age groups: 18+
Primary audience: 18+
```

Reasons: the app is a shopping app with online payment and EMI information. Do not select an under-18 group while purchases and EMI are available.

## 4. News app

```
No
```

The app is a storefront; it is not a news publication.

## 5. COVID-19 contact tracing / status

```
No
```

## 6. Data deletion

```
Yes
```

Text:

```
Users can clear local data in Android Settings → Apps → JN Computer → Storage →
Clear data, or by uninstalling. Account and server data (profile, addresses,
orders, reviews and feedback) are deleted on request by emailing
support@jncomputerbd.com from the registered phone/email; verified requests are
completed within 30 days.
```

> **Gap to fix before release:** there is no in-app "Delete account" action and no public web deletion request URL. Play's account-deletion policy requires both. Add a *Delete account* action under Account → Profile and a web form at the privacy URL, then update this declaration.

## 7. Financial features

```
None of the above
```

The app does not provide banking, loans, credit, insurance, investment, cryptocurrency or payment-account services. It shows informational EMI options from the backend and opens an external payment page for physical goods. Describe this honestly in the listing and terms; do not present EMI as a loan offered by the app.

> Note: Play's "Digital purchases" declaration should be **No**. Orders are for physical goods and are not billed through Play Billing.

## 8. Health

```
No
```

## 9. Government app

```
No
```

## 10. Permissions review

Declared in `android/app/src/main/AndroidManifest.xml`:

| Permission | Needed? | Action |
|---|---|---|
| `INTERNET` | Yes (API, images, payment page) | Keep |
| `POST_NOTIFICATIONS` | Yes (FCM + Notifee order/offer alerts) | Keep; runtime prompt on Android 13+ exists |
| `READ_EXTERNAL_STORAGE` | No | **Remove** |
| `WRITE_EXTERNAL_STORAGE` | No | **Remove** |

Also remove `android:usesCleartextTraffic="true"` — every endpoint is HTTPS, and leaving it on contradicts the "encrypted in transit: Yes" answer in Data safety.

```
Note: removing these requires a rebuild of the AAB and a new versionCode.
```

## 11. Advertising ID declaration

```
Not used
```

No advertising SDK is present. Do not declare the advertising ID.

## 12. User-generated content

Declare UGC and describe moderation:

```
Product reviews, feedback messages and checkout order notes can be submitted by
signed-in users. They are stored on our server and reviewed before being shown.
```

Before submitting, confirm the admin panel actually moderates reviews and notes. Feedback already has a "pending" state. Add a way to report or remove abusive content if one does not exist.

## 13. Play Integrity / app signing

- Enrol in **Play App Signing** (default for new apps).
- Upload the AAB signed with the shared **upload keystore**, not `debug.keystore` — see `06-release-build.md`.
- Keep the keystore and passwords in two secure backups.

## 14. Content accuracy and consistency

- App label: `JN Computer`; store title: `JN Computer — Online Shop`.
- Package: `com.jncomputer`. Share/rate links in `src/navigation/DrawerMenuScreen.js` still point to `com.prophet` — fix or remove those links before release, otherwise the "Rate us" and "Share" actions open the wrong app.
- `src/screens/settings/FeedbackScreen.js` still contains `support@example.com` / `https://example.com` placeholders.
- `apps_title`, `apps_slug`, `app_version`, `lastUpdate` are imported but not exported from `src/config/url.js`; Feedback, About and Home stack screens can break. Fix the imports or remove the unused values.
- `PrivacyScreen.js` and `AboutAppsScreen.js` never load their `settings` state and stay on a spinner. Fix them or remove those routes.
- `TermsScreen.js` describes a non-commercial educational/religious app; update it to e-commerce terms.
- `RegisterScreen.js` logs OTP/response to the console. Remove the logs before release.
- Prices, stock, offers and delivery charges must match the live backend. Do not advertise products or prices the server does not provide.
