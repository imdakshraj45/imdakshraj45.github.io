# Daksh Raj Singh Solanki · Portfolio

A hand-built, single-page portfolio: plain HTML, CSS and JavaScript with no framework, no build step and no third-party requests. Drop the folder on any static host and it works.

## Run locally

There is nothing to install or build. You only need a small static file server, and Python 3 (already on macOS) includes one.

1. **Open a terminal in the project folder** (the one that contains `index.html`):

   ```bash
   cd ~/portfolio
   ```

2. **Start the server:**

   ```bash
   python3 -m http.server 8080
   ```

   You should see `Serving HTTP on :: port 8080 ...`. Leave this terminal open while you browse.

3. **Open the site** at <http://localhost:8080> in your browser.

4. **See your edits:** save the file, then refresh the browser. If a CSS or JS change doesn't show up, do a hard refresh (`Cmd + Shift + R` on macOS, `Ctrl + Shift + R` on Windows/Linux).

5. **Stop the server:** press `Ctrl + C` in the terminal.

**Using Node instead of Python?** This does the same thing:

```bash
npx serve -l 8080
```

**Troubleshooting**

- *`Address already in use`*: another program is using port 8080. Use a different port, e.g. `python3 -m http.server 8000`, and open <http://localhost:8000>. On macOS, `lsof -i :8080` shows what is using the port.
- *`python3: command not found`*: try `python -m http.server 8080`, or use the Node command above.
- *Fonts look wrong or the copy-email button doesn't work*: you probably opened `index.html` by double-clicking it. Browsers block web fonts and clipboard access on `file://` pages, so use the local server to see the site the way visitors will.

## What's inside

```
portfolio/
├── index.html                  # all page content (edit text here)
├── 404.html                    # "Route not found" page
├── assets/
│   ├── css/styles.css          # design tokens at the top: colours, fonts, radii
│   ├── js/theme-init.js        # sets light/dark before first paint (no flash)
│   ├── js/main.js              # interactions; contact details are constants at the top
│   ├── img/                    # portrait cut-outs, social card, favicons
│   ├── icons/                  # tech logos (Devicon, MIT)
│   ├── fonts/                  # Bricolage Grotesque, Geist, Geist Mono (self-hosted, OFL)
│   └── docs/Daksh-Raj-Singh-Solanki-Resume.pdf
├── site.webmanifest, robots.txt, sitemap.xml
├── staticwebapp.config.json    # Azure Static Web Apps: security headers + 404
└── _headers                    # Netlify / Cloudflare Pages: security headers
```

## Before you deploy (2 minutes)

1. **Set your domain.** Social previews (LinkedIn, WhatsApp, Slack) need absolute URLs. Replace the placeholder everywhere:

   ```bash
   # macOS (use `sed -i` without '' on Linux)
   grep -rl "https://your-domain.com" . | xargs sed -i '' 's#https://your-domain.com#https://YOUR-REAL-URL#g'
   ```

   Use the full site URL without a trailing slash, e.g. `https://dakshsolanki.dev` or `https://<github-user>.github.io`.

2. **Résumé.** To update it, replace `assets/docs/Daksh-Raj-Singh-Solanki-Resume.pdf` and keep the same file name.

3. **Privacy check.** The phone number has been removed from the web page, but it is still inside the downloadable résumé PDF. Replace the PDF with a version without it if you don't want it public.

## Deploy: pick one

### Option A: Azure Static Web Apps (free tier, fits your AZ-104)
1. Push this folder to a GitHub repo.
2. Azure Portal → **Static Web Apps → Create** → Plan: *Free* → Source: *GitHub* → pick the repo/branch.
3. Build details: Preset **Custom**, App location `/`, Api location *(empty)*, Output location *(empty)*.
4. Azure adds a GitHub Actions workflow and deploys on every push. `staticwebapp.config.json` adds the security headers and the 404 page.
5. Custom domain: Static Web App → **Custom domains** → add your domain (free managed TLS).

### Option B: GitHub Pages (simplest)
1. Create a repo named `<your-github-user>.github.io` and push this folder's contents to it.
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `/ (root)`.
3. The site goes live at `https://<your-github-user>.github.io` in about a minute.

   If you use a *project* repo instead (`…github.io/portfolio/`), the main page still works. Change the `/assets/…` paths in `404.html` to `/portfolio/assets/…` so the 404 page is styled too.

### Option C: Netlify (drag and drop, no Git needed)
Go to <https://app.netlify.com/drop> and drag the `portfolio` folder onto the page. `_headers` applies the security headers automatically.

### Option D: Vercel
```bash
cd portfolio && npx vercel --prod
```

## Customising

| What | Where |
| --- | --- |
| Text, roles, bullets | `index.html` (sections are clearly commented) |
| Colours (dark & light) | `:root` and `:root[data-theme="light"]` at the top of `styles.css` |
| Hero typing phrases | `phrases` array in `assets/js/main.js` |
| Command palette actions | `commands` array in `assets/js/main.js` |
| Email / phone / LinkedIn | `index.html` and the constants at the top of `assets/js/main.js` |
| Status pill (location) | top of the hero in `index.html` |
| Make browsers load new CSS/JS | after editing `styles.css` or `main.js`, bump the `?v=` number on their two links in the `<head>` of `index.html` |

## Features

- Cut-out portrait that "pops out" of a rotating 3D globe with live shipping lanes between major container ports, steered by the cursor
- Tech logos and light trails orbit the portrait on tilted 3D rings, passing in front of the photo and behind the globe, over a perspective grid floor
- Animated "route network" canvas in the hero with depth parallax (near nodes move more on mouse and scroll), which pauses when off-screen
- Light/dark themes with a circular reveal transition; follows the OS until the visitor chooses
- Command palette (<kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>/</kbd>) to jump to sections, copy your email, download the résumé
- Scroll-linked experience timeline with an interactive career ladder for the TCS roles
- Filterable "Selected work" bento with live mini-visualisations; searchable skills with a draggable 3D sphere of tech logos
- Cards tilt in 3D toward the cursor and flip up into place as they scroll in (all motion is off with `prefers-reduced-motion`)
- Contact form that opens the visitor's email app pre-filled (no backend, no spam inbox)
- Accessible: semantic landmarks, skip link, keyboard support, visible focus, `prefers-reduced-motion` respected
- Secure and private: strict Content-Security-Policy, self-hosted fonts, no trackers or third-party scripts
- SEO: meta description, Open Graph/Twitter card (1200×630), JSON-LD `Person` schema, sitemap, web manifest

Logos: [Devicon](https://devicon.dev) (MIT). Brand marks belong to their owners and are shown only to indicate skills.
