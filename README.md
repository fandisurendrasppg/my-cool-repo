# Lumen Softworks website

Static site for GitHub Pages. No build step: plain HTML, CSS and JS.

## Structure

```
index.html            Home
about/index.html      About Us        -> /about/
careers/index.html    Careers         -> /careers/
merch/index.html      Merch           -> /merch/
verify/index.html     Verify Outreach -> /verify/
privacy/index.html    Privacy Policy  -> /privacy/
contact/index.html    Contact         -> /contact/
404.html              Not-found page (GitHub Pages uses it automatically)
.nojekyll             Tells GitHub Pages to serve files as-is
CNAME                 The custom domain, lumensoftworks.com (GitHub Pages reads it)
robots.txt            Lets search engines index the site and points them at the sitemap
sitemap.xml           Every page's address, for search engines
.gitignore            Keeps local tool folders out of the repository
assets/
  css/style.css       All styling (colours are at the top under :root)
  js/config.js        ALL editable data: games, stats, partners, merch, team IDs, links
  js/main.js          Shared header/footer/contact form + animations
  js/avatar3d.js      The 3D blocky avatar in the home hero (wave/dance/jump/spin buttons, game screens)
  img/                logo.png, favicon.png; add games/ and merch/ folders for images
```

Each page lives in its own folder as `index.html`, so URLs are clean (`/careers/` instead of `/careers.html`).
All links are relative, so the site works at `username.github.io`, at `username.github.io/repo-name/`, or on a custom domain.

## Editing content

- Numbers, games, partners, merch, team Discord IDs: `assets/js/config.js`
- Page wording: the matching `index.html`
- Colours/fonts: top of `assets/css/style.css`

## 3D avatar

The home hero's avatar is built from boxes in code (no model files) with Three.js 0.160,
loaded from jsDelivr through the import map in `index.html`. The game screens behind it
come from `games` in `config.js`; clicking one opens the game. Without WebGL the original
gold logo shows instead.

The Careers page uses the same avatar in its three picture frames: the crew
(`data-3d="squad"`), building the L (`data-3d="story" data-pose="build"`) and dancing
(`data-pose="dance"`). If 3D can't run, the game cover inside each frame shows.

## Contact form

GitHub Pages can't receive form submissions. Create a free form at https://formspree.io,
then paste its endpoint into `formEndpoint` in `config.js`. Until then, the form opens the visitor's email app.

## Deploying (GitHub Pages, free)

On a free GitHub account, Pages only works on a **public** repository.

1. Create a new public repository on GitHub (for example `lumen-website`).
2. Upload everything in this folder, keeping the folder structure. The easiest
   way that keeps the hidden files (`.nojekyll`, `.gitignore`) is GitHub Desktop:
   *File, Add local repository*, choose this folder, commit, then *Publish repository*.
   Uploading through the website also works: drag the folder's contents into
   *Add file, Upload files*.
3. In the repository: **Settings, Pages, Build and deployment**. Source = *Deploy from a branch*,
   Branch = `main`, folder = `/ (root)`, Save.
4. After a minute the site is live. Because this folder includes the `CNAME` file, GitHub
   sets it up for lumensoftworks.com straight away (see below).

## Custom domain

The site is set up for **lumensoftworks.com**: the `CNAME` file holds the domain, and each
page's share preview and canonical address point there. `www.lumensoftworks.com` redirects
to it automatically once the `www` record below is in place.

1. **Settings, Pages, Custom domain**: check it shows `lumensoftworks.com` (type it and Save
   if it doesn't).
2. At the registrar where you bought lumensoftworks.com, add these DNS records:

   | Type  | Name  | Value                       |
   | ----- | ----- | --------------------------- |
   | A     | @     | 185.199.108.153             |
   | A     | @     | 185.199.109.153             |
   | A     | @     | 185.199.110.153             |
   | A     | @     | 185.199.111.153             |
   | AAAA  | @     | 2606:50c0:8000::153         |
   | AAAA  | @     | 2606:50c0:8001::153         |
   | AAAA  | @     | 2606:50c0:8002::153         |
   | AAAA  | @     | 2606:50c0:8003::153         |
   | CNAME | www   | `<username>.github.io`      |

   Delete any other A, AAAA or CNAME records for `@` and `www` (registrars often add
   "parking" ones). The AAAA rows are optional.
3. Wait for the DNS check in **Settings, Pages** to pass (minutes to a few hours), then
   tick **Enforce HTTPS**.
4. Recommended: verify the domain under your GitHub account's **Settings, Pages**
   (*Add a domain*). That stops anyone else from pointing a GitHub site at it.

## Before going live

- `formEndpoint` in `config.js`: without it, the enquiry form opens the visitor's email app.
- `team` in `config.js`: the Discord IDs the Verify Outreach page accepts. A member's live
  avatar and name only show after they join discord.gg/lanyard once; otherwise the
  `name` and `role` written there are shown.

## Preview locally

```
python -m http.server 8000
```
then open http://localhost:8000

## Image credits

- Game thumbnails (`assets/img/games/`) come from each game's Roblox page.
