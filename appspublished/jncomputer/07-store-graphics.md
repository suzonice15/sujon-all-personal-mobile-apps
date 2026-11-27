# 07 — Store Graphics

## Provided assets

| File | Size | Use |
|---|---|---|
| `assets/jncomputer-icon-512.png` | 512×512 | Play Store app icon (copied from `apps_photo/ecommerce/play_store_512.png`) |
| `assets/jncomputer-feature-graphic-1024x500.png` | 1024×500, 98,930 bytes | Feature graphic — **available** |

The launcher icon source is available in two places:

```
apps_photo/ecommerce/mipmap-*/ic_launcher.png      (48–192 px)
ecommerce/android/app/src/main/res/mipmap-*/       (same icon, bundled in the AAB)
```

The AAB was verified to contain `base/res/mipmap-*/ic_launcher.png`, `ic_launcher_round.png`, the adaptive foreground/background layers and `mipmap-anydpi-v26/ic_launcher.xml`.

---

## Still needed before upload

| Asset | Requirement | Status |
|---|---|---|
| App icon | 512×512, 32-bit PNG, ≤1 MB, no transparency | **Ready** — `assets/jncomputer-icon-512.png` |
| Feature graphic | 1024×500 PNG/JPEG, no transparency | **Ready** — `assets/jncomputer-feature-graphic-1024x500.png` |
| Phone screenshots | 2–8, 320–3840 px | **Ready** — 7 captured from the real app |
| Tablet screenshots | Optional | Not captured |
| Promo video | Optional | — |

The feature graphic was drawn locally from the existing app icon — no external image service was used. Do not upload mockups or screenshots from another app.

---

## Captured screenshots

Captured on a **Moto G35 5G (Android 15)** from the installed `com.jncomputer` app, 1080×2400 raw, centre-cropped to **1080×2160** (2:1) — within Play's 320–3840 px and 2:1 aspect rules. Guest state, no login, no personal data visible.

| File | Screen shown | Suggested caption |
|---|---|---|
| `store/phone-01-home.png` | Home — Popular Category | পণ্য খুঁজুন সহজে |
| `store/phone-02-category.png` | Motherboard category, 3 items + price + Add to Cart | ক্যাটাগরি অনুযায়ী পণ্য |
| `store/phone-03-product-detail.png` | Product detail — stock, specs, ৳2,000 / Save 20%, COD, WhatsApp | পণ্যের বিস্তারিত ও দাম |
| `store/phone-04-cart.png` | Cart — 2 items, quantity controls, total ৳6,200 | কার্টে পণ্য যোগ করুন |
| `store/phone-05-login.png` | Login — phone + password, Forgot Password, Sign up | অর্ডারের জন্য লগইন |
| `store/phone-06-search.png` | Search results — "Epson", 123 products found | সার্চে পণ্য খুঁজুন |
| `store/phone-07-register.png` | Create Account form — name, phone, division/district/thana, address | নতুন অ্যাকাউন্ট খুলুন |

**Not captured:** the Notification tab. The live list contains a test message (`ad` / `dfd`, 22 Nov 2026) and is not suitable for the store. The checkout/order/account screens need a real login, so they were not captured. Add them later with a dedicated test account and no personal data.

Rules applied:

- Real app only, no mockups, no fake ratings or install counts.
- No personal data, names, phone numbers or addresses in the captured screens.
- Status/navigation bars cropped out by the 2:1 centre crop.
- One message per screenshot, 3–6 words, Bengali captions.

---

## Recapturing

```powershell
adb shell screencap -p /sdcard/shot1.png
adb pull /sdcard/shot1.png .\store\phone-01-home.png
```

Crop raw captures to 1080×2160 without stretching. Keep real product data; replace a screen if its content becomes outdated.

---

## Feature graphic

File: `assets/jncomputer-feature-graphic-1024x500.png`

- **1024×500 PNG**, opaque, 98,930 bytes — meets Play's feature graphic requirement.
- Built locally from the existing Play icon (`play_store_512.png`) on a solid brand-orange background sampled from the icon (`#E75E2D`).
- Text is **English only**: `JN Computer`, `ONLINE SHOP`, `Computers & Electronics`. Bengali was omitted because the local font/encoding path could not render it reliably — if you want Bangla text, replace this file with a designed version.
- All text is inside the central safe area; no text near the edges, so Play's crops will not cut it off.
- No fake prices, ratings, install counts or third-party logos.

> **Please visually inspect the image before uploading.** This was drawn with a basic local script, not a designed asset. If it looks plain, replace it with a designed 1024×500 graphic at the same path.
