# 09 — Ads & Monetization

## Current state

| Item | Value |
|---|---|
| Ads in the app | **No** |
| Ad SDK / AdMob app ID | None |
| Advertising ID used | No |
| `app-ads.txt` | **Not needed** — only required for apps with ads |
| Monetization | Sale of physical goods (cash on delivery or external payment page) |
| In-app purchases (Play Billing) | No |

The app contains no banner, interstitial, rewarded or native ads. Do not declare ads in Play Console and do not add an advertising ID to the Data safety form.

## Why no `app-ads.txt` is included

`app-ads.txt` is an IAB file required when an app displays ads through ad networks. This app has no ad network, so there is nothing to verify. Add the file only if ads are introduced later.

## If ads are added in a future version

1. Add the AdMob (or other network) SDK and test ads in debug builds only.
2. Set `Contains ads: Yes` in the store listing and App content questionnaire.
3. Redo the IARC content rating — "Contains ads" changes that answer.
4. Redo Data safety: declare **Device or other IDs** (advertising ID, app set ID) and **Approximate location** if the SDK derives it from IP; add the partner names to the privacy policy.
5. Host `app-ads.txt` at the developer website root and list every ad network used.
6. Use test ad unit IDs while developing; never click your own live ads.

## Payment and revenue notes

- Orders are for physical goods. Checkout offers cash on delivery and an online payment page hosted at `adminpanel.jncomputerbd.com`.
- The app does not collect card numbers, CVV or bank credentials.
- EMI information is informational and supplied by the backend; the app does not offer loans or credit itself.
- Keep product prices, stock and delivery charges in sync with the live backend. The listing must not promise prices or availability the server does not provide.
- Return and delivery policies are served from the CMS pages `refund-and-returns-policy` and `delivery` — verify those pages load before release.
