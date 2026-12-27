# Cottage almanac

A vintage cottage planner that lives on an iPhone Home Screen. Plain HTML, CSS and JavaScript: no build step, no server, no accounts.

| File | What it does |
|---|---|
| `index.html` | The empty page that loads everything else |
| `style.css` | All colors, fonts and layout. The palette is the `:root` block at the top |
| `app.js` | The app: saved data, when chores come up, what each page draws, what each tap does |
| `puzzles.js` | Riddles, brain teasers, hobby ideas, and the word search and sudoku makers |
| `sw.js` | Service worker. Keeps a copy on the phone so the app opens offline |
| `manifest.webmanifest`, `icon-*.png` | Name and icon for the Home Screen |

## Run it on a computer

From this folder, in a terminal: `python3 -m http.server 8000`, then open `http://localhost:8000`.

## How it works

`state` is one object holding everything. A tap runs an entry in `ACT`, which changes `state`; `save()` writes it to `localStorage`; `draw()` rebuilds the page from it. Nothing is ticked except by a tap.

Chores never need resetting. A tick is stored under the day, week, month or year it belongs to, so a new period starts unticked and old ones stay in the calendar.

## Data

Entries stay in the browser storage of one phone. Nothing is uploaded, and nothing personal belongs in this repository. The app offers a backup file, because deleting the app or losing the phone loses the entries.

## Publishing a change

Raise `VERSION` in `sw.js` every time any file changes. Otherwise phones keep showing the old copy. The new version appears after the app is fully closed and reopened.

Fonts: Caprasimo, Patrick Hand and Goudy Bookletter 1911, from the Fontsource packages, under the SIL Open Font License.
