# 02 — Privacy Policy (source text)

> Replace the `[...]` placeholders before publishing. Host `02-privacy-policy.html` at a public HTTPS URL, then paste that URL into Play Console (App content → Privacy policy) and into the in-app privacy link.

**Effective date:** `[26 November 2026]`
**Last updated:** `[26 November 2026]`

JN Computer ("the app", "we", "us") is an online shopping app published by **Jncomputer Bd**, Shop# 764, Level# 7, Multiplan Center, 69-71, New Elephant Road, Dhaka 1205, Bangladesh. Contact: **support@jncomputerbd.com**, **+8801837441061** (WhatsApp).

---

## 1. Summary

- You can browse products, search and use the cart **without an account**.
- Checkout, orders, addresses, reviews and the account section **require an account**.
- We collect the details you give us for orders and delivery: name, phone, address, email and the division/district/upazila you select.
- We send a **device identifier** and a **push notification token** to our server so order/offer notifications reach your phone.
- Product orders and delivery details go to our own backend. Payment is completed on a separate payment page operated by our admin panel; the app does not store card details.
- We use **Firebase Cloud Messaging** for push notifications. The app has **no ads, no advertising SDK and no analytics SDK**.
- You can ask us to delete your account and associated data by emailing **support@jncomputerbd.com**. Locally stored data can be removed by clearing the app data or uninstalling.

---

## 2. Information you provide

### 2.1 Account and registration

When you register or log in we receive:

- name
- phone number
- password (used only for authentication; stored as a token on your device after login)
- division, district and upazila
- address
- OTP during registration and password reset
- profile fields you choose to add: email, contact number, gender, birth date, occupation, organization

Login uses the phone number and password. The app stores the signed-in user's name, phone and profile picture locally so you stay signed in.

### 2.2 Delivery addresses

For each saved address we receive your name, phone, division, district, upazila, full address and user ID. These are used to deliver your order.

### 2.3 Orders, checkout and payment

At checkout we send your name, phone, selected address, user ID, payment type, EMI option, customer note, shipping charge, subtotal and order total to our server.

- **Cash on delivery:** no card or bank details are collected by the app.
- **Online payment:** you are taken to a payment page at `adminpanel.jncomputerbd.com`. Payment information is handled there; the app does not see or store your card number, CVV or bank credentials.
- **EMI information** shown in the app is provided by our backend and is for information only.

### 2.4 Reviews, feedback and support

- A product review includes your name, phone, user ID, rating and comment.
- Feedback includes your name, email and message.
- An order note you write at checkout is sent with the order.
- If you email or message us, we receive your contact details and whatever you write.

Reviews, feedback and notes are visible to our staff. Do not include sensitive personal information in them.

---

## 3. Information collected automatically

### 3.1 Device identifier and push token

The app reads a unique device identifier using `react-native-device-info` and obtains a Firebase Cloud Messaging (FCM) token. It sends the device ID, FCM token, platform and app version to our server at `https://www.websiteapi.jncomputerbd.com` to register the device for notifications, and sends the device ID with login/logout and notification-read requests. We use these to deliver order, product and offer notifications to the right device.

### 3.2 Technical data

Our server and host receive your IP address, request time and app version as part of normal HTTPS requests and server logs. A connectivity check requests `https://www.google.com` to detect internet access.

### 3.3 Search history

Product search terms are saved **only on your device** (AsyncStorage key `@search_history`). They are not sent to our server by the app.

### 3.4 Embedded external content

Product pages may show video from YouTube inside an embedded WebView, and links to WhatsApp and external sites. Those services apply their own privacy policies when you use them.

---

## 4. Information stored only on your device

- signed-in user details and session token (`auth`)
- cart contents
- saved search history
- notification preference (`notifications_enabled`)
- app theme preference

Clear them with **Android Settings → Apps → JN Computer → Storage → Clear data**, or by uninstalling the app.

---

## 5. Third parties

| Party | Purpose | Data involved |
|---|---|---|
| Our backend `websiteapi.jncomputerbd.com` | Accounts, catalog, cart, orders, addresses, notifications | Account, order and device data listed above |
| `adminpanel.jncomputerbd.com` | Product images and the hosted payment page | Payment-page data handled by that host |
| Google Firebase Cloud Messaging | Push notification delivery | FCM token, device identifier |
| YouTube | Embedded product video | Standard data collected by YouTube when video loads |
| WhatsApp | Support link that opens WhatsApp | Only what you choose to send |

We do **not** use advertising networks, ad identifiers, crash reporting or analytics SDKs in this app.

---

## 6. Purposes and legal bases

We process data to:

- create and manage your account and sign you in (contract)
- take and deliver your orders, including address and payment handling (contract)
- answer reviews, feedback and support requests (legitimate interest)
- send order and offer notifications you can toggle (consent / legitimate interest)
- prevent fraud and keep records required by law (legitimate interest / legal obligation)

---

## 7. Sharing

We do not sell your personal information. We share data only with:

- our backend host and the payment page host, to provide the service
- Google Firebase, to deliver push notifications
- delivery staff, with the address and phone needed to deliver your order
- authorities, when required by law

---

## 8. Retention

- Account and profile data: until you ask us to delete your account.
- Order, address and payment records: kept for accounting, returns and legal requirements, normally up to 5 years.
- Reviews and feedback: kept until removed or the account is deleted.
- Local data: until you clear the app data or uninstall.
- Server logs: kept for a limited period for security and troubleshooting.

---

## 9. Security

Data is sent over HTTPS. The signed-in session is stored in app-private storage. Android's app sandbox protects local data. No method of transmission or storage is completely secure; please keep your password private and do not share your account.

---

## 10. Children

The app is intended for users aged **18 and older**, because it includes purchases and EMI information. We do not knowingly collect personal information from children. If you believe a child has provided information, contact us and we will delete it.

---

## 11. Your rights

Depending on where you live, you may have the right to access, correct, delete, restrict or object to processing of your data, and to data portability.

- **Local data:** clear app data in Android Settings or uninstall the app.
- **Account and server data:** email **support@jncomputerbd.com** from your registered phone/email and ask for deletion. We complete verified requests within **30 days**, except records we must keep by law.
- **Notifications:** use the toggle in the app, or revoke notification permission in Android Settings.

---

## 12. International transfers

Our hosting provider and Google may process data outside Bangladesh. They rely on appropriate legal mechanisms for cross-border transfers.

---

## 13. Third-party links

The app opens external sites (payment page, YouTube, WhatsApp, Play Store). Those sites have their own privacy policies.

---

## 14. Changes

We may update this policy. The updated version will be posted at the same HTTPS URL with a new effective date.

---

## 15. Contact

**Jncomputer Bd**
Shop# 764, Level# 7, Multiplan Center, 69-71, New Elephant Road, Dhaka 1205, Bangladesh
**support@jncomputerbd.com** · **+8801837441061** (WhatsApp)

---

## Bangla সংক্ষেপ

- পণ্য দেখা, সার্চ ও কার্ট লগইন ছাড়াই করা যায়; চেকআউট ও অর্ডারের জন্য অ্যাকাউন্ট লাগে।
- অ্যাকাউন্ট খুললে নাম, ফোন, পাসওয়ার্ড, ঠিকানা, জেলা/উপজেলা ও (ঐচ্ছিক) ইমেইল সংরক্ষিত হয়।
- অর্ডারের জন্য নাম, ফোন, ঠিকানা, পেমেন্ট পদ্ধতি ও অর্ডারের পরিমাণ সার্ভারে যায়; কার্ডের তথ্য অ্যাপে থাকে না।
- নোটিফিকেশনের জন্য ডিভাইস আইডি ও FCM টোকেন সার্ভারে পাঠানো হয়।
- সার্চ ইতিহাস, কার্ট ও সেশন শুধু ফোনে থাকে।
- Google Firebase নোটিফিকেশন ছাড়া কোনো বিজ্ঞাপন, অ্যানালিটিক্স বা ক্র্যাশ রিপোর্ট SDK নেই।
- অ্যাকাউন্ট ও সার্ভার ডেটা মুছতে **support@jncomputerbd.com** এ ইমেইল করুন; ৩০ দিনের মধ্যে মুছে ফেলা হবে।
- লোকাল ডেটা মুছতে Settings → Apps → JN Computer → Storage → Clear data বা অ্যাপ আনইনস্টল করুন।
