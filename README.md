# personal-website

A portfolio in plain HTML, CSS and a little JavaScript, with nothing to build.

| File | What it is |
|---|---|
| `public/index.html` | The main page: introduction, results, case studies, more projects, experience, about, contact |
| `public/work/` | One page for each case study |
| `public/style.css` | The look, including the colours at the top |
| `public/app.js` | Phone menu, clock, project filters and pop-ups, and the experience marker |
| `public/images/` | Drawings, and where your own images go |

## Add your content

Search for `EDIT` in the HTML files to find each place with placeholder text.

- **Name, photo and clock:** these are in the header of every page, so change them in `index.html` and in each file in `work/`. Set the clock with `data-city` and `data-zone`, for example `data-zone="Europe/London"`.
- **Case studies:** each has a card in `index.html` and a page in `work/`. To add one, copy both and point the card's link at the new page.
- **More projects:** copy a card and give its pop-up title a new `id`, matched by `aria-labelledby`. `data-type` sets which filters show it: `design`, `development`, `brand`, or several separated by spaces.
- **Experience:** each role has an `<article>`, a link in the list and a `stop` circle in the drawing, all in the same order.

Before you share the site, delete the two lines marked `DRAFT` in every page: the notice at the top, and the tag that asks search engines not to list it.

## See it on your computer

Open `public/index.html` in a browser, or run `npx wrangler dev` (needs Node.js).

## Put it online with Cloudflare

1. In [dash.cloudflare.com](https://dash.cloudflare.com), open **Workers & Pages** and create an application from this GitHub repository.
2. Leave the build command empty and use `npx wrangler deploy` as the deploy command.
3. Deploy, then open the `workers.dev` address it shows.

After that, every push to `main` updates the site.

The typeface is Figtree, under the licence in `public/fonts/LICENSE.txt`.
