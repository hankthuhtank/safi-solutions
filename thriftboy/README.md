# THRIFT BOY · Drop 001 storefront (preview)

Static site, no build step. Copy this whole folder to any host and it runs.

## Before launch

| What | Where |
| --- | --- |
| Drop date and time (countdown, checkout unlock) | `script.js`, `DROP_AT` |
| Products, prices, sizes, stock, copy | `script.js`, the `P` array |
| Lookbook frames and captions | `script.js`, the `FRAMES` array |
| Instagram / TikTok links | `index.html`, links marked `data-todo` |
| Real checkout (Shopify, Stripe, etc.) | `script.js`, the `[data-checkout]` click handler |
| Email list (Klaviyo, Mailchimp, etc.) | `script.js`, `initSignup()` |
| Remove the search-engine block | `index.html`, the `robots` meta tag |

Add `?live=1` to the URL to preview the store as it will look after the drop.
The bag and the email form currently save to the visitor's browser only.

## Assets

- Photos: placeholder photography from Pexels (free license, no attribution required), color-graded for this site.
  Swap in the brand's own shoots before launch. Pexels IDs: hero 18774604; products 14474175, 6059864, 14650932,
  8532638, 13568423, 35568704, 7539638, 17456578, 1390172, 6182355, 16341730, 14530893; lookbook 1238968, 18893148,
  14474177, 1816870, 18846711, 4880408, 1230684, 18972022, 35610286, 32782833, 5370617, 17806646; story 6069539,
  4049148, 16390585, 12708056.
- Fonts: Anybody, Redaction, Courier Prime (SIL OFL 1.1) and Permanent Marker (Apache 2.0). See `assets/fonts/LICENSES.txt`.
- Icons: Phosphor Icons (MIT). See `assets/LICENSE-phosphor-icons.txt`.
