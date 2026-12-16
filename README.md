# Sangeeth & Gayathri — Wedding Invitation

Static site (no build). Open `index.html` or run `python3 -m http.server`.

- Wedding: Sun 31 Jan 2027, White Castle Auditorium, Kozhikode
- Reception: Mon 1 Feb 2027, CR Auditorium, Eachur, Kannur

## Things to fill in later (all marked `TODO` / in the `CONFIG` block at the top of `script.js`)
| What | Where |
|---|---|
| Google Maps links | `CONFIG.events.*.mapUrl` |
| Map QR images | `CONFIG.events.*.qrImage` (e.g. `assets/qr-wedding.png`) |
| Live site URL (share + link preview) | `CONFIG.siteUrl`, and `og:` tags in `index.html` |
| Link-preview image (1200×630) | `assets/og.jpg` |
| Couple & gallery photos | `photos/couple-1.jpg`, `photos/gallery-1..6.jpg` |
| Travel, parking & stay info; family photo | `data-placeholder` blocks in `index.html` |

`?open` or a `#section` link skips the opening cover.
