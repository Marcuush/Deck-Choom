# Deck Choom: notes for every new chat

Read this first at the start of every chat, and update it at the end.

## Where things live
- `src/index.html` is the whole app and the single master copy.
- The phone app (GitHub Pages, https://marcuush.github.io/Deck-Choom/) is built from it with `python3 tools/build.py src/index.html .`.
- The Claude version (artifact "Deck Choom", slug 88ab3adb-c09e-476c-9ff3-96a97ca4b5c9) is published from `src/index.html` unchanged. It is public: publish with shared_live "public" and artifact_title "Deck Choom". Treat it as a preview of the repo, never as the place to edit.
- `offart.json` holds links to official card pictures and is refreshed every 2 hours by the "Card picture links" workflow. Only the phone app uses it. The Claude version never shows official card fronts.
- `firestore.rules` is NOT deployed automatically. After every change to it, remind Marco to paste the whole file into Firebase › Firestore Database › Rules and tap Publish, and check he did.

## Every change
1. Start from the latest repo (`git pull`).
2. Bump `APPV` in `src/index.html` (date plus a number). It shows in the footer of every page.
3. Run `node tests/ci.js` and fix anything that fails. The same check runs on GitHub on every push ("Checks" workflow).
4. Rebuild the phone app, commit, then `git pull --rebase` before pushing (the "Card picture links" workflow commits offart.json after every push, so a plain push can be rejected). Check the push output, then republish the Claude version.
5. Add a line to the log below.

## Standing rules from Marco
- Bots never cheat: no seeing the rival's hand, deck order or face-down Legends.
- Cards do only what they print. If a card disagrees with the rules, the card wins.
- On Marco's own turn, he chooses everything, including targets.
- No official card fronts in the Claude version. Exception, by Marco's choice on 2026-12-14: the official card back is built in (embedded in index.html as CBK_IMG, with the pre-inverted Legend version CBK_IMGL) for everyone, in both versions.
- Write to Marco in plain, short sentences.
- At most 3 feature changes per batch, and every third batch is fixes only.
- The 12 rule cases in `tests/rules.json` were confirmed by Marco against the rulebook on 2026-12-14 (field `confirmed`). Ask him again only when a new set adds or changes rules.

## Design decisions
- Bots: DAEMON (the player AI) plays in four styles: Balanced, Aggro (RAZOR), Control (BASTION), Programs (GLITCH). The style decks are frozen (kept, not trained). A picked style always wins over DAEMON's matchup and race/defend tuning. CHROMESMITH builds a deck from every card; GONK builds from Marco's collection.
- Bot stats are bot vs bot simulations. Marco's own games vs each bot are logged from Play.
- All bots share the device's cores through one slot limiter, so phones stay responsive.
- Shared DAEMON pool: switched OFF on 2026-12-14 (Marco chose "off switch, code kept" after a council review). The code stays behind `POOL_ENABLED=false`, and the Firestore rule denies all access to /pool. If it ever comes back: App Check or verified Google sign-in only, server-set time (request.time), opt-in, and a one-tap undo for an adopted brain. Delete the code if fewer than 3 real users besides Marco by 2027-03-14.
- Judge DAEMON by Marco's real games, not by bot-vs-bot results alone.
- Sync between the Claude version and the phone app is a file (Setup › 6): each bot keeps the more-trained copy, and collections and history are merged.
- BLACKWALL (Setup › 6): a teacher bot on one always-on computer (phone app, signed in to Marco's account, box ticked). It trains DAEMON's brain around the clock and publishes it to blackwall/brain, which only Marco's uid may write (rule filled in by the app's Copy Firebase rules button). Every signed-in DAEMON checks it every 30 minutes and adopts it only if it wins clearly in local games. On that computer the player AI is named BLACKWALL. Other devices keep training their own DAEMON.
- Main path (Marco's priority): Home, Collection, Decks, Build, Play are one tap away in the bottom bar; everything else sits under More. Thin header (no bot cards there; they live on Home). Help text uses a plain sans font; monospace only for labels and numbers. Play setup shows deck, opponent and Start, with the rest under More options. At the mulligan the hand shows at the top with Keep/Mulligan pinned.

## Log
- 2026-12-14: UI pass from the council review: new bottom bar, thin header, readable help text, mulligan view, shorter Play setup.
- 2026-12-14: Training computer became BLACKWALL, the teacher bot.
- 2026-12-14: Training computer mode.
- 2026-12-14: Shared DAEMON pool switched off (app flag plus Firestore rule denying /pool).
- 2026-12-14: Marco confirmed all 12 rule cases.
- 2026-12-14: GitHub made the master copy. Sons folded into DAEMON styles. Sync file. Shared DAEMON pool. Version footer, More menu, automatic checks, NOTES.md. CHROMESMITH and GONK now start from a quick seed, so their first deck shows within minutes on a phone.
- 2026.12.14-8: Face-down Legends show the card back with the colours inverted (black and yellow). With a back photo, the app inverts it on a canvas (bright to black, dark to yellow, not a CSS invert, which would turn yellow blue). Without one, a yellow version of the built-in back is used. The official back is not bundled (no official art in the repo or the Claude version); Marco uploads his own photo in Setup section 4.
- 2026.12.14-9: Marco asked for the official card back for everyone. It is now the default back in both versions (embedded as two small JPEGs, normal and inverted for Legends). A user's own back photo still overrides it, and "Use the official back" goes back to it. The original Deck Choom SVG back is kept in the code but unused.
- 2026.12.14-10: Account moved out of the header into More › Account (`#account`: status line `#acct`, and `#fbHost`, where fbshim.js now puts the sign-in/out button). The header shows the bots again as a compact strip: DAEMON, CHROMESMITH and GONK side by side with status and games (icons hidden on phones). Header is about 110px tall on an iPhone 13. Tapping a bot still opens its page.
- 2026.12.14-11: The header bot strip shows the 3 Legends CHROMESMITH and GONK currently use (the existing `.bleg` chips, coloured by card colour, one per line). Header is about 156px on an iPhone 13.
- 2026.12.14-12: GONK is a full opponent like CHROMESMITH: it is in BOTS, has its own Home card (Legends, win rate, record, Play button) and is in the Play opponent list. Against GONK you face its own deck (built from your cards); with no deck yet it falls back to a rival deck. `pbBots` now lists only the style bots.
- 2026.12.14-13: UI pass with the design review skills. Home now shows the bottom bar (the six big tiles that repeated it are gone; Rules joined the buttons under the welcome line). The header bot strip lays Legends out side by side and wraps, so the header is about 160px instead of 215px. The bot pages (DAEMON, CHROMESMITH, GONK and the three styles) show one line, with the rest under "How it works", so their buttons are on the first screen.
- 2026.12.14-14: Fix: on wide screens Home showed only the Home tab (the tabs' dark text sat on a removed yellow background). Home keeps the yellow tab bar on desktop.
- 2026.12.14-15: Desktop layout (1100px and wider only; phones unchanged): pages use up to 1680px instead of 1240px, the header puts the logo and the bot strip on one row, and Home splits into two columns (your stuff on the left, the bots and opponents on the right; wrappers .hA/.hB/.hC in renderHome). Paragraphs are capped at 95 characters wide.
- 2026.12.14-16: Card search: keyword buttons were squashed to 32px icon size (class .mini); they are now readable chips (.cschip) under a Keywords label. The result count shows how many filters are on, with a Clear filters link only when something is set. No results shows a clear way back. Cost boxes say min and max.
- 2026.12.14-17: Card search results show a picture of each card (.csth): your own photo, else the official card picture (phone app), else the generated art. The generated art sits under the picture, so a picture that fails to load falls back to it. Tapping the picture opens the card.
- 2026.12.14-18: Sub-menus regrouped (no page removed). Collection: My collection, Add cards, Search (Value moved to More > Decks and data). Play: Play, Tracker, Real games (was More > AI lab > Real matches), Stats. More: Bots (DAEMON, CHROMESMITH, GONK, Test decks), DAEMON's styles (Aggro, Control, Programs), Decks and data (Meta, Event prep, Value, Data/sync/BLACKWALL), Practice, Rules, Account. Sub-tab strips that overflow fade at the right edge and scroll to the open page (subFit); the More back button is a short ‹.
- 2026.12.14-19: Bot versions. V1 is the basic DAEMON and each kept improvement adds one (V = S.ai.kept + 1). `aiVerTrack()` (run in saveAI) keeps `S.ai.vh`, a history of up to 40 entries; improvements made before this existed show as one "V2 to Vn" range. Header chip shows "DAEMON V8" and, on non-trainer devices, "BLACKWALL Vn" (read from blackwall/brain `kept` during each lesson check, stored in `S.ai.bwV`). The DAEMON page has a Versions card (`#verBox`, `verHtml()`).
- 2026.12.14-20: Fixed the status dot overlapping the TRAINING/IDLE text in the header bot strip (the compact header padding had removed the dot's space).
- 2026.12.14-21: The header (and so the bot strip) is hidden on Home, so the DAEMON Home card now shows the version too ("DAEMON V8", a Version history link and BLACKWALL's version).
- 2026.12.14-22: Progress bars. Best deck: `bpBar()` updates one bar in place, with the stage (testing, swapping, final check X of N) and a rough time left; optimize() now reports the first test and final check too. Editor: `edBar()` shows cards toward 40 (marker at 40 of 50), green when legal, red over 50, and how many Legends are still needed.
- 2026.12.14-23: Lessons both ways.
  - BLACKWALL learns from other DAEMONs through the sync file: on the trainer computer, `syncApply` no longer replaces the brain; it queues `S.ai.lessonQ`, and the training loop runs `bwImportLesson` (same bar as every lesson, via `lessonTry`: >52% over 1200 then 2400 games, and the vs-W0 guard). Result shows in Setup section 6 (`lastImp`).
  - Everyone else learns from BLACKWALL without signing in: `bwSrc()` reads Firestore when signed in, otherwise `blackwall.json` from the same place as the page. The "Card picture links and BLACKWALL" workflow runs `tools/bwbrain.py` every 2 hours to copy blackwall/brain into blackwall.json (Firestore REST, public read). The Claude version ships blackwall.json as a file beside index.html, so it is as fresh as the last artifact publish: include blackwall.json in every publish_files call once it exists.
  - firestore.rules: /blackwall/brain is now `allow read: if true` (bot settings only). Marco must paste the new rules.
- 2026.12.14-24: Best deck was far too slow: 8 starting decks x 201 tests x 1620 games, about 2.6 million games (about 40 min on a 4-core desktop, hours on a phone). Quick search is now the default: 4 starting decks, up to 50 swaps each, 300 games per test, a swap must win by 1 point, and a deck stops early after 15 swaps in a row that don't help. About 30 seconds on a 4-core desktop (2 to 3 minutes on a phone). "Thorough search" in Optional settings (`#bpDeep`) keeps a long search: 8 decks, 120 swaps, 810 games per test.
- 2026.12.14-25: Added the Edgerunner Open Regional Chicago top 8 (14 Dec 2026, 1,715 players) to tourndata from Night City Tracker deck pages: 8 decks, all legal per checkDeck, no side decks published. 1st and 2nd confirmed by Kanto Post; 3rd to 8th are the tracker's final standings order.
- 2026.12.15-1: The Firebase rules box in Setup section 6 now shows on any signed-in phone app (not only once BLACKWALL is ticked), with the rules in a text box (account id filled in) as well as the Copy button.
- 2026.12.15-2: Setup split in two. "Your data" (#mydata, for everyone): card art and card back, collection backup, sync. "Owner tools" (#setup, Marco only): card database, posted decklists, videos, BLACKWALL. Owner tools are hidden from More and the subnav and #setup redirects to Account unless the device is unlocked with Marco's owner code (Account › Owner; localStorage dcOwner). Only the code's SHA-256 is in the source (OWNER_H). This is a screen gate; the Firestore rules are the real protection. The code itself is never committed.
- 2026.12.15-3: Sign-in status fix. fbshim.js waited only 5 s for Firebase; on a slow phone the app gave up and showed "Not jacked in" while Firebase then signed in anyway (the Sign out button appeared). Now it waits up to 25 s, shows "Connecting to your account…" meanwhile, and Home's account line follows the Account page's.
- 2026.12.15-4: Real cause of the slow sign-in: fbshim awaited auth.getRedirectResult() on every start, which can stall for many seconds in Chrome (third-party cookie checks), and the app gave up before it finished. Now it is awaited only when this tab started a Google redirect (sessionStorage fbRedir), and the wait limit is 60 s. Also fixed Account's owner box showing both Unlock and Lock (`.bar[hidden]` was overridden by display:flex).
- 2026.12.15-6 (council batch A, fixes only):
  - Play page opens at the top: links like Home's "Play" anchors made the browser jump to the #practice section; data-hgo clicks now preventDefault and every hash change scrolls to the top. Play opponent and style options shortened ("Balanced: best overall play", "CHROMESMITH: the deck AI"). Home stat label is now "of 156 cards".
  - "Back up my cards" (Home and Your data): saves the sync file as deck-choom-backup-DATE.json (copies it where saving is blocked). One status line: last backup, last sync (sync file saved, copied or loaded) and last save to the account (localStorage dcLastBk, dcLastSync, dcLastCloud). Shown in red if no backup in 14 days.
  - Quick search checked at phone width: the deck shown is the one saved (same Legends and 40 cards, win rates stored, saved to the account by save()). The progress bar now shows 100% "Done" before the results replace it.
- 2026.12.15-7: UI/UX pass: header bot strip keeps one height while bots start training and Legends appear (status on its own line, Legend chips show first names and have a reserved row); game board zone labels 8px to 10px on phones; on touch screens sub-tabs, keyword chips, text links and How it works are at least 44px tall.
