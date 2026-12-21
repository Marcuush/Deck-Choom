# BLACKWALL runner

The runner trains BLACKWALL on your old computer without a browser window. It uses every core for BLACKWALL alone (CHROMESMITH and GONK don't share them), keeps going with the screen off, and does what the "This computer is BLACKWALL" window does: saves progress, publishes each new version for every DAEMON, and sends the heartbeat that shows "BLACKWALL is training now" on your other devices.

Measured on a 4-core test machine, same starting brain, 5 minutes each: about 1,140 to 1,290 games a second with the runner, against about 800 in the app window.

## One-time setup

1. Install Node.js (the LTS version) from https://nodejs.org.
2. Make a folder, for example `C:\blackwall` or `~/blackwall`, and save [`blackwall-runner.js`](https://raw.githubusercontent.com/marcuush/deck-choom/main/tools/blackwall-runner.js) into it (right-click the link, Save link as).
3. Open a terminal in that folder (Windows: in File Explorer, type `cmd` in the address bar and press Enter) and run:
   ```
   npm install playwright
   npx playwright install chromium
   ```
4. In the Deck Choom phone app, signed in as you: **More › Owner tools › section 4 › Copy runner key**.
5. If the old computer has the app open with **This computer is BLACKWALL** ticked, untick it and close that window. Two BLACKWALLs would overwrite each other, so the runner refuses to start while the app one is active.

## Start it

In the same folder:
```
node blackwall-runner.js
```
The first time, it asks for the runner key: paste it and press Enter. Press Enter again at the App Check question, unless you have turned on App Check enforcement in Firebase (then paste an App Check debug token, the same kind the GitHub job uses).

It prints a line every 30 seconds with BLACKWALL's version, games and speed. The first lines can say "warming up" with 0 games/s: right after a start it first checks itself against the built-in DAEMON, which isn't counted as games (a few minutes on a slower computer). Press Ctrl+C to stop it; progress is saved and picked up at the next start.

Keep the computer from sleeping (Windows: Settings › System › Power › Sleep: Never). The screen may turn off.

## Good to know

- **Files in the folder:** `blackwall-key.txt` (the key: keep it private, it acts as your account; if it leaks, cancel it in Firebase › Authentication › Users by disabling your account and enabling it again, then sign in again on your devices; signing out alone does not cancel it), `blackwall-state.json` (progress, with a `.bak` copy), `blackwall-app.html` (the app copy it runs), `blackwall-id.txt` (tells a restart apart from a second runner).
- **Your app's DAEMON follows it:** every 5 minutes it saves BLACKWALL to your account, so DAEMON's games and version in the app on your phone and desktop keep moving (they pick it up at start and every 5 minutes while DAEMON isn't training there itself).
- **CHROMESMITH and GONK train here too:** like the app window did, the runner also evolves CHROMESMITH's and GONK's decks from your account's cards and collection, and saves them to your account every 5 minutes. If your app trained one of them further meanwhile, the runner continues from that copy; a changed collection is picked up within 5 minutes. BLACKWALL then runs about 25% slower. To train BLACKWALL alone, start with `node blackwall-runner.js --blackwall-only`.
- **Runner updates:** the app updates itself (below), but this script doesn't. When a thread says the runner changed, save `blackwall-runner.js` again from the link in step 2 and restart it.
- **App updates:** it downloads the latest app from GitHub at start and checks again every 6 hours, so rules fixes reach BLACKWALL without you doing anything.
- **Lessons from a sync file:** drop a Deck Choom sync file into the `lessons` folder. BLACKWALL tests it and adopts it only if it clearly wins, as before.
- **Try it without the account:** `node blackwall-runner.js --offline` trains and saves on this computer only and publishes nothing.
- **Start with Windows (optional):** put a shortcut to a `.bat` file containing `cd /d C:\blackwall` and `node blackwall-runner.js` in the Startup folder (Win+R, `shell:startup`).
- The runner trains against the tournament, starter and drafted decks. It doesn't see your Practice decks or GONK's deck, which the app window also mixed in.
