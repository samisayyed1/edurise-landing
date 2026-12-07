# EduRise — 100 Seats (Yahia × EduRise · Gaza)

Donation landing page for the EduRise school in Tal al-Hawa, Gaza City. A redesign of the approved page at
https://edurise.madinah.com/donation-form/gaza/ with the same copy, numbers and photos.

Plain HTML, CSS and JS. No build step, so it copies straight into WordPress / Divi on Madinah.

## Update the total (progress bar and the 100 seats)

Edit `data/progress.json`:

```json
{ "raised": 1300, "supporters": 3 }
```

Every amount, the percentage, the progress bars and the seat grid update from it (one seat = $208, so
$1,300 fills 6 seats). Open pages re-read it every 60 seconds.

On WordPress, print this before `js/main.js` instead and the JSON file is not needed:

```html
<script>window.EDURISE_PROGRESS = { raised: 1300, supporters: 3 };</script>
```

## Settings

All in `CONFIG` at the top of `js/main.js`:

| Key | What it does |
| --- | --- |
| `donateUrl` | Checkout the giving-level cards link to. Now: the approved page's checkout (`#donate`). The Donate Now buttons scroll to the giving levels. |
| `amountParam` | If the checkout can pre-fill an amount from the URL, its parameter name. Empty = no amount added. |
| `goal`, `seatPrice`, `seats` | $20,800, $208, 100. |
| `facebookUrl` | Link for "Facebook page" in the FAQ. Empty = plain text (the approved page had no link yet). |
| `videos` | Yahia's video (Google Drive), the Educide talk and the three Voices videos (YouTube ids). |

After editing CSS or JS, bump the `?v=` number on the links in `index.html`.

## Structure

- `index.html` — page and copy
- `css/styles.css` — design system, layout, motion
- `js/main.js` — progress, seat grid, reveals, count-ups, video/lightbox dialog, share, mobile donate bar
- `data/progress.json` — amount raised and supporters
- `assets/img` — WebP photos taken from the approved page, logos, `og.jpg` share image

Motion respects the visitor's "reduce motion" setting, and all content stays visible if JavaScript fails.
