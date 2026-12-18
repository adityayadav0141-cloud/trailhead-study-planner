# Trailhead

An offline study planner that fits whole practice topics into the time you have. With 10 minutes free and topics of 8, 6 and 4 minutes, Trailhead picks 6 + 4.

## Run

From this folder in Windows PowerShell, run

```powershell
Start-Process .\index.html
```

Or double-click **index.html** in a modern browser. No installation, account, server or internet connection is required.

## Features

- Add and remove up to 50 topics. Each needs a unique name (1–60 characters) and a whole-minute estimate from 1 to 240.
- Enter a budget of 1–240 minutes and select **Build session**. See planned minutes and spare time.
- Check off topics in either list. The progress bar counts finished topics. Uncheck to undo, or use **Clear finished topics** to permanently remove checked items.
- Resume from browser storage. Five removable CS examples appear on first use. Remove them with × to start fresh.

## Design decisions

Python was unavailable, so the app uses plain HTML, CSS, JavaScript, an original SVG landscape and browser storage. The dependency list is empty. Browser tests replace pytest so the project runs with the same tools it needs for testing.

The planner in `planner.js` uses a 0/1 knapsack algorithm. For each topic, it visits minute totals from high to low, saving the first combination found for each total. Going backwards prevents counting a topic twice. The largest reachable total wins. The input limits keep the table small, even with a copy of each winning list.

A session stays fixed while you check boxes or add topics. Building again replaces the session and skips completed topics. Removing a topic also removes it from the session. This keeps progress predictable. Topic names are displayed as plain text. Invalid saved data opens an empty list with a warning, and failed saves leave the app usable in memory.

## Tests

Run in PowerShell or open **tests.html** directly.

```powershell
Start-Process .\tests.html
```

Expect **PASS 25 checks**. Tests cover validation, optimal selection, empty lists, repeated use of a topic, completed items and saved data. Edge also ran the app and a temporary interface test covering duplicate submissions, deletion, repeated builds, progress, clearing and reload. Loading the scripts in Edge checked JavaScript syntax.

## Known limitations

- Local file storage depends on the browser, profile and file path. Moving the folder, private browsing or clearing browser data can lose progress. There is no cloud sync.
- Estimates are fixed. Remove and re-add a topic to change it. Deletions have no undo.
- The planner optimizes minutes only. It does not rank difficulty or schedule breaks.
