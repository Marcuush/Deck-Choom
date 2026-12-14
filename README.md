# Deck Choom

Cyberpunk TCG deck builder, AI bots and practice games, as an installable web app.

**Install on your phone:** open the GitHub Pages link in your browser, then
- iPhone (Safari): Share › Add to Home Screen
- Android (Chrome): ⋮ › Install app

It works offline after the first visit and updates itself when you're online. Everything you save stays on your device.

`tools/build.py` rebuilds the site from the Deck Choom page.

## Master copy

This repository is the single master copy of Deck Choom.

- `src/index.html` is the app's source. The Claude artifact version is published from this file unchanged.
- The phone app at the site root is built from it with `python3 tools/build.py src/index.html .`, which adds the Firebase sign-in, the offline service worker and the app icons.
- `offart.json` is refreshed automatically every 2 hours by the "Card picture links" workflow.

To change the app: edit `src/index.html`, rebuild, commit, then republish the artifact from `src/index.html`.
