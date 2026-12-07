# Putting this page on Madinah (WordPress / Divi)

The page is one HTML file, one CSS file and one JS file, so it moves as-is.

1. Upload `assets/img/*` to the Media Library (or the theme folder) and replace `assets/img/` in `index.html` with the uploaded paths.
2. Put `css/styles.css` in the page's custom CSS (or enqueue it), and load the Google Fonts link from the `<head>` of `index.html`.
3. Paste everything between `<body>` and `</body>` into a Divi Code module (or a full-width Code section), minus the last `<script>` line.
4. Add this to the page head, before the main script, so the reveal animations know JS is on:
   `<script>document.documentElement.classList.add("js");setTimeout(function(){document.documentElement.classList.add("ready")},2500);</script>`
5. Enqueue `js/main.js` in the footer. Print the live total before it:
   `<script>window.EDURISE_PROGRESS = { raised: 1300, supporters: 3 };</script>`
6. Place the FunnelKit checkout below the giving levels with `id="donate"`, and set `CONFIG.donateUrl` in `js/main.js` to `#donate` so the giving-level cards scroll to it instead of leaving the page.

Classes are prefixed per section (`.hero`, `.kid`, `.tier` …). If Divi styles leak in, wrap the pasted markup in `<div class="edurise">` and scope the CSS under it.
