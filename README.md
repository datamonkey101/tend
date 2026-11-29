# Tend

A free pain-science program and daily pain tracker. Installable web app (PWA), works offline, and keeps all data on the user's device (localStorage). No accounts, servers, ads or AI.

## Files
- `index.html`: app shell
- `styles.css`: styles
- `content.js`: lessons, practices, writing prompts and evidence labels (edit content here)
- `app.js`: app logic
- `sw.js`: service worker for offline use (bump `VERSION` when you change any file so users get the update)
- `manifest.webmanifest`, `icons/`: install metadata

## Run locally
    python3 -m http.server 8000
then open http://localhost:8000

## Deploy for free
Any static host works. GitHub Pages: push these files to a repository, then Settings > Pages > Deploy from branch > main / root. Cloudflare Pages or Netlify also work with no build step.

## Before launch
- Have a pain clinician review `content.js` (lessons, practices, evidence labels, red flags).
- Add a privacy note page and your contact details.

## After the program
When someone finishes the 10 units they get a graduation summary, choose a lighter rhythm (2 to 4 days a week), and Today switches to refresher lessons (flares, sleep, work, relationships) plus their most-used practices. A flare plan is available at any time. If average pain over the last 7 days is 1.5 or more points above the previous 4 weeks, Tend offers a 5-day reset week that revisits key units. A copyable progress summary for clinicians is on the Track tab.

## Body map
The daily check-in has an optional front and back body map (25 areas, left and right sides). Marked areas are saved with that day's check-in, shown as a 14-day heat map on the Track tab, and included in the CSV export and clinician summary.
