# personal-website

A one-page portfolio: a shelf of projects, a short about section and contact details. Plain HTML and CSS, with nothing to build.

## Add your content

Everything is in `public/index.html`. Search for `EDIT` to find each place with placeholder text.

- **Projects:** each one has an object on the shelf and a section below it. Keep the `href="#project-1"` on the shelf matched to the `id="project-1"` on the section.
- **Images:** put them in `public/images/` and replace the `<svg class="art">` in a project with `<img class="art" src="images/your-file.jpg" alt="What it shows">`.
- **Links:** where a project says "Link to come", swap it for `<a class="go" href="https://...">Visit the project</a>`.

Before you share the site, delete the two lines marked `DRAFT`: the notice at the top of the page, and the tag that asks search engines not to list it.

## See it on your computer

Open `public/index.html` in a browser, or run `npx wrangler dev` (needs Node.js).

## Put it online with Cloudflare

1. In [dash.cloudflare.com](https://dash.cloudflare.com), open **Workers & Pages** and create an application from this GitHub repository.
2. Leave the build command empty and use `npx wrangler deploy` as the deploy command.
3. Deploy, then open the `workers.dev` address it shows.

After that, every push to `main` updates the site.

The typeface is Familjen Grotesk, under the licence in `public/fonts/LICENSE.txt`.
