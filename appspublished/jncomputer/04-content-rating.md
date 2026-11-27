# 04 — Content Rating (IARC questionnaire)

Play Console → **App content → Content rating**. Choose **Shopping**, then answer:

| Question | Answer |
|---|---|
| Violence (realistic or fantasy) | No |
| Blood or gore | No |
| Sexual content or nudity | No |
| Profanity or crude humour | No |
| Alcohol, tobacco or drugs | No |
| Gambling or simulated gambling | No |
| Horror or fear elements | No |
| Social features (chat, forums, user profiles) | No |
| Users can interact or share content | **Yes** — product reviews, feedback and checkout notes |
| Shares user location | No |
| Allows purchases of digital goods | No — physical goods only |
| Contains ads | No |
| Unrestricted web access | No — WebView opens a specific payment page |
| User-generated content | **Yes** — product reviews, feedback and order notes |
| Miscellaneous: content that may be unsuitable for children? | No |

## Expected result

- **IARC:** Everyone / 3+
- **PEGI:** 3
- **ESRB:** Everyone
- **USK:** 0

## Notes for this app

1. **User-generated content needs moderation.** Product reviews are stored on our server; feedback has a server-side "pending" state. Confirm the admin side reviews or filters reviews and order notes before publishing. If no moderation exists, add it — unmoderated UGC can change the rating result and trigger policy issues.
2. **No social features.** The account screen is a private profile, not a public social profile. There is no chat, forum or in-app messaging.
3. **Payment WebView is restricted.** It opens `https://adminpanel.jncomputerbd.com/pay/{order_id}?amount=...`. Answer "No" to unrestricted web access. If the WebView is ever changed to a general browser, answer "Yes".
4. **EMI information is not a financial service.** The app shows bank EMI options from `emiInfo`/`emiShow` endpoints; it does not provide loans, credit, investment or banking.
5. **Target audience is 18+** because purchases and EMI are involved. Declare that separately in `05-app-content.md`; the content rating can still be Everyone.
6. **Unused content:** `src/data/prophets.js` contains Bengali religious stories but is not referenced anywhere. They are not part of the app experience. Remove the file in a future update to avoid confusion.
7. **TermsScreen conflict:** `src/screens/settings/TermsScreen.js` says the app is only for educational/religious, non-commercial use. That contradicts an e-commerce app. Fix the wording before release; see `10-support-terms.md`.

## Consistency check

- The listing says "no ads" — content rating says "Contains ads: No". Match.
- The listing mentions product reviews — content rating says UGC: Yes. Match.
- Data safety declares user actions and device IDs — see `03-data-safety.md`.
