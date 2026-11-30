# Cadence Clinical Website (`cadenceclinical.com`)

Marketing home page and Platform showcase for **Cadence Clinical** and **Podium Activate**.

## Structure
- `index.html` — Home page with interactive Antigravity-inspired directional particle field, AI × Clinical Trial Operations narrative, and Request a Demo modal.
- `platform.html` (`/platform`) — Platform & Tools showcase featuring **Podium Activate**, 4-step walkthrough, Log In links, and Request a Demo.
- `styles.css` — Responsive dark architectural design system in Cadence Clinical brand colors (`#0F1B2D`, `#17937B`, `#7FE7D0`, `#5BB8F5`, `#4F7DF9`).
- `js/particles.js` — 60fps Retina directional capsule particle engine with cursor/touch swirl physics.
- `js/site.js` — App login link configuration (`PODIUM_ACTIVATE_URL`), mobile menu, scroll reveals, and Netlify Forms demo submission.
- `assets/` — Official Cadence Clinical SVG & PNG logos and favicons.
- `netlify.toml` — Clean URL routing (`/platform` → `/platform.html`) and security headers.

## Deploying to `cadenceclinical.com` on Netlify
1. Push this repository to GitHub (or drag-and-drop this folder into Netlify → **Add new project**).
2. In Netlify → **Domain management**, add `cadenceclinical.com` (and `www.cadenceclinical.com`).
3. In Netlify → **Forms**, click **Enable form detection** (then trigger 1 redeploy) so `demo-request` submissions are captured and emailed automatically.
4. Once you map Podium Activate to a subdomain (e.g., `https://activate.cadenceclinical.com`), update `PODIUM_ACTIVATE_URL` at the top of `js/site.js`.
