# 03 — Data Safety Form (exact answers)

Play Console → **App content → Data safety**.

This app is **not** a "no data collected" app: it has accounts, delivery addresses, orders, device-ID-based push notifications and user reviews/feedback. It has **no ads, ad ID, analytics or crash SDK**. Use the answers below.

---

## Section 1 — Data collection and security

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** |
| Is all of the user data collected by your app encrypted in transit? | **Yes** (HTTPS for the API, images and payment page) |
| Do you provide a way for users to request that their data is deleted? | **Yes — by email** (see blocker below) |

Deletion text for the form:

```
Users can remove local data (session, cart, search history, theme and notification
preference) with Android Settings → Apps → JN Computer → Storage → Clear data, or
by uninstalling the app. Account and server data (profile, saved addresses, orders,
reviews and feedback) are deleted on request by emailing support@jncomputerbd.com
from the registered phone/email address. Verified requests are completed within 30
days, except records we must keep by law.
```

> **Blocker before release:** Play's account-deletion policy also requires an easily reachable **in-app** delete-account action and a **public web deletion URL**. The app currently has neither. Add both and update this answer before submitting. The email path alone is not enough.

---

## Section 2 — Data types

### Personal info

| Type | Collected | Shared | Optional | Purposes |
|---|---|---|---|---|
| **Name** | Yes | No | No for account/checkout | App functionality, Account management |
| **Email address** | Yes | No | Yes | App functionality, Account management, Support |
| **Phone number** | Yes | No | No for account/checkout | App functionality, Account management, Fraud prevention |
| **Physical address** (division, district, upazila, full address) | Yes | No | Yes | App functionality (order delivery) |
| **User ID** (account identifier) | Yes | No | No for account | App functionality, Account management |

Reason: these fields are used for registration, sign-in, delivery, order records and support. Browsing, search and cart work without them.

### Financial info

| Type | Collected | Shared | Optional | Purposes |
|---|---|---|---|---|
| **Purchase history** (order total, payment type, EMI option, shipping charge) | Yes | No | No for checkout | App functionality, Fraud prevention |

The app does **not** collect card numbers, CVV, bank credentials or bKash details. Online payment happens on the external payment page at `adminpanel.jncomputerbd.com`.

### Device or other IDs

| Type | Collected | Shared | Optional | Purposes |
|---|---|---|---|---|
| **Device or other IDs** (unique device ID, FCM token) | Yes | **Yes** | No | App functionality (push notification delivery), Fraud prevention |

Reason: the device ID and FCM token are sent to our backend and Firebase Cloud Messaging to deliver order/offer notifications. There is **no advertising ID** and no ad SDK.

### App activity

| Type | Collected | Shared | Optional | Purposes |
|---|---|---|---|---|
| **Other in-app actions** (cart changes, orders, reviews, feedback, notification reads) | Yes | No | No | App functionality, Fraud prevention |

Do **not** declare "App interactions" for analytics — the app has no Firebase Analytics, Crashlytics or other analytics SDK.

### Location

Do **not** declare precise or approximate location. The app does not request location permission and has no location SDK. The delivery address is a user-entered **Physical address** under Personal info, not a location permission.

---

## Section 3 — Not collected

Do **not** declare these:

- Precise or approximate location (no location permission)
- Contacts, calendar, SMS or call logs
- Photos, videos, audio or files
- Health and fitness
- Messages
- Web browsing history (the in-app payment WebView is not a browser feature)
- Installed apps list
- Credit card, bank or payment-account credentials
- Advertising ID (no ads)
- Product reviews shown publicly? Reviews are sent to our server and shown on product pages; declare **User-generated content** in App content, not in Data safety as a separate data type.

---

## Section 4 — Consistency checks

- The privacy policy names accounts, addresses, orders, device ID, Firebase and the deletion path. `02-privacy-policy.md` does.
- The listing says accounts are needed only for checkout/orders and that there are no ads. `01-store-listing.md` does.
- The data-safety "encrypted in transit" answer requires removing `android:usesCleartextTraffic="true"` from `AndroidManifest.xml` and rebuilding — all endpoints are HTTPS.
- The app's own Privacy Policy screen currently stays on a spinner (`PrivacyScreen.js` never loads `settings`). The Play Console privacy URL must be a real public page; do not rely on that screen.
- If an ad SDK, analytics SDK or crash reporter is added later, redo this form.
- If the payment WebView is changed to allow arbitrary browsing, redo the content rating's "unrestricted web access" answer.

---

## Section 5 — Common rejection reasons

1. Declaring "No data collected" while accounts, orders and device IDs exist.
2. Declaring an advertising ID when the app has no ads.
3. Forgetting the device ID / FCM token, which is central to notifications.
4. Claiming a deletion path that does not work. Test the support email before submitting.
5. Privacy policy URL unreachable, behind a login, or missing the partner names.
6. Leaving cleartext traffic enabled while answering "encrypted in transit: Yes".
