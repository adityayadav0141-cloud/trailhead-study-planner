# Trailhead

Plan a study session around the time you have. Inspect the algorithm’s choices, focus on one topic at a time and track how long you studied.

![Trailhead with three topics fitted into a 60-minute study session](preview.png)

## Run locally

Open `index.html` in a modern browser. If Windows launches your editor, run these commands in PowerShell from the project folder to use Microsoft Edge.

```powershell
Start-Process msedge.exe -ArgumentList ([uri](Resolve-Path .\index.html).Path).AbsoluteUri
Start-Process msedge.exe -ArgumentList ([uri](Resolve-Path .\tests.html).Path).AbsoluteUri
```

The first command opens the app and the second runs the tests. No install, account, server, API key or internet connection is required. GitHub Pages can serve the files directly from the repository root.

## Try it in one minute

1. Choose **Build session**. With the sample bank, enter 45 minutes. Switch between **Priority first** and **Most topics** to compare two high-priority topics with three shorter topics.
2. Open **Explore the algorithm**. Step back and forward through the bank. Choose a colored minute total to see which topics make it possible. Green marks the winning combination.
3. Return to the preview and select **Use this plan**. Use the sliders beside **Build session** to reorder or remove topics.
4. Click **Start focus**. Open **Soundscapes** to mix rain, pine wind, lakeshore and campfire sounds. Pause, resume, or use the checkmark to finish early. A five-minute break is available between topics.
5. Open **Insights** for your daily goal, weekly focus time, streak and study log. Change your name, goal, motion or end chime in Settings.

## Features and decisions

- **Topic bank.** Add up to 50 unique topics with names of 1–60 characters, a priority, an icon and a whole-minute estimate from 1 to 240. Click a name to edit it. The three-dot menu also lets you add a topic directly to the queue or delete it. Search, status and sort only change the bank display.
- **Session planner.** Plan up to 240 minutes at a time. Only unfinished topics are eligible. Existing sessions stay in place until you explicitly change them. Rebuilding skips completed topics. Session progress counts topics equally.
- **Focus timer.** The timer calculates elapsed time from a start timestamp and previously accumulated time. Pauses, reloads and sleeping tabs do not rely on a perfectly regular interval. Space pauses or resumes on the Focus page when the page itself has focus. Only one timer runs at a time.
- **Study history.** Finishing a timed topic logs the elapsed time, capped at the topic duration. Finishing in under a second, manually checking off a topic, taking a break, resetting or discarding a timer adds no time. Reopening a topic preserves past work. A streak stays active through today if you studied yesterday.
- **Local data.** The app reads the original Trailhead save format and assigns medium priority and an icon to older topics. New visitors see five editable examples. Settings includes JSON export and import. An exported running timer is paused in the backup. Import validates the file and asks before replacing the current data.

## How planning works

With ten minutes and topics of eight, six and four minutes, taking the longest first leaves two minutes unused. Trailhead finds the six-plus-four combination.

The solver in [planner.js](planner.js) uses one-dimensional 0/1 knapsack dynamic programming. Slot zero starts reachable. Each topic updates reachable minute totals in descending order so it can appear only once. Each winning slot points to its previous choice. Following those links reconstructs the plan.

| Strategy | Objective |
| --- | --- |
| Best fit | Maximize occupied minutes. |
| Priority first | Maximize the number of high-priority topics, then medium-priority topics, then minutes. One high scores 51, more than all possible medium topics combined. |
| Most topics | Maximize the number of topics, then minutes. |

Equal scores at the same duration keep the first combination found in bank insertion order. Priority plans display higher priorities first. The visualizer runs the same solver on the first *k* unfinished topics. For *N* topics and budget *B*, the planner takes O(NB) time with O(B) slots and up to O(NB) space for linked choices.

## Implementation and testing

Plain HTML, CSS and JavaScript keep the original no-build setup. [app.js](app.js) handles the DOM, timer, forms and browser storage. [sound.js](sound.js) synthesizes stereo loops through Web Audio after user interaction. [icons.js](icons.js) supplies inline SVG icons. The generated alpine landscape and [DM Sans](FONT-LICENSE.txt) font ship locally.

Open [tests.html](tests.html) in a browser. Expect **PASS 226 checks**. They cover invalid input, migration, timer math, history, streaks and all three strategies. For 60 time budgets per strategy, the solver is checked against exhaustive enumeration of a small bank. The tests run independently of your saved state. Browser QA also covered editing, filters, rearranging, exports, imports, timer recovery, sound controls and narrow layouts in Edge.

## Known limitations

- Data belongs to the current browser profile and origin. A local file and the hosted site have different saves. Local file storage behavior varies by browser. Export before switching devices, moving files or clearing site data. Concurrent edits in multiple tabs can overwrite one another.
- Saved focus history keeps the latest 2,000 entries. Each entry counts on its local finish date. Switching time zones may change daily totals. A running timer measures wall-clock time even when you leave the page.
- Background tabs can delay the completion display and chime. Browsers may require interaction after reload before allowing sound. Ambient audio starts muted on each visit.
- The planner assumes whole topics and user-supplied estimates. It does not predict learning outcomes. There is no cloud account or automatic device sync.
