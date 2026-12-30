# personal-website

A portfolio in plain HTML, CSS and a little JavaScript, with nothing to build.

| File | What it is |
|---|---|
| `public/index.html` | Home: opening scene, projects painted on scroll, tools, career, about, contact |
| `public/work.html` | Work: case studies, more projects, experience, contact |
| `public/work/` | One page for each case study |
| `public/style.css` | The look. Sizes and colours are at the top, and explained in `DESIGN.md` |
| `public/app.js` | Phone menu, clock, scroll animations, the dark mode switch, pop-ups and the copy button |
| `public/favicon.png` | The still tab icon |
| `public/images/` | Profile photo and the sketch pictures |

## Change the content

- **Name, email and clock:** the name is in the header of every page, and the email and clock are at the bottom, so change them in all of them. The email appears three times in each: the link, its text and `data-email`.
- **Case studies:** each has a card in `work.html`, an entry in the project list in `index.html` and a page in `work/`.
- **More projects:** copy a card in `work.html`. Give the card a new `id`, and give its pop-up title a new `id` matched by `aria-labelledby`. A link to `work.html#card-id` opens that pop-up.
- **Experience:** each entry in `work.html` has an `<article>`, a link in the list and a platform in the drawing, all in the same order. The career section in `index.html` lists the same places, oldest first.
- **Link preview:** the `og:` lines at the top of each page set the title, text and picture (`public/images/share.jpg`, 1200 by 630) shown when the link is shared. They need the full site address, so change it there if the address changes.
- **Counting numbers:** `data-count` is the number to count to. The text inside is what it ends on.

## Pictures and motion

Each picture has two see-through WebP files of the same size: `name-line.webp`, a fine line drawing, and `name.webp`, the same drawing in colour on top. The page sweeps the colour across the lines as you scroll. To swap a picture, replace both files in `public/images/`.

The sketches are based on illustrations from [ManyPixels](https://www.manypixels.co/gallery), which are free to use without credit but may not be resold or shared as a pack.

The browser tab shows a mask in glowing red dots. `app.js` moves a scan line over it for about 5 seconds, then goes back to `favicon.png`, the same mask fully lit. Safari may only show the still one.

## Light and dark

The switch in the header slides a moon over the sun for dark mode, and away again for light. Click it, tap it, drag the moon, or press Enter or Space. Inspired by a [toggle by Sergi Zal](https://x.com/sergizal/status/2137166712927592644); the code and the moon picture here are our own. The first visit follows the device's own setting, and after that the site remembers the choice. Both sets of colours are at the top of `style.css`.

People whose device asks for reduced motion get the same content, in full colour and without the scrolling effects.

## See it on your computer

Open `public/index.html` in a browser, or run `npx wrangler dev` (needs Node.js).

## Put it online with Cloudflare

1. In [dash.cloudflare.com](https://dash.cloudflare.com), open **Workers & Pages** and create an application from this GitHub repository.
2. Leave the build command empty and use `npx wrangler deploy` as the deploy command.
3. Deploy, then open the `workers.dev` address it shows.

After that, every push to `main` updates the site.

The typeface is Figtree, under the licence in `public/fonts/LICENSE.txt`.
