# Cottage almanac

A vintage cottage planner that lives on an iPhone Home Screen. Plain HTML, CSS and JavaScript: no build step, no server, no accounts.

| File | What it does |
|---|---|
| `index.html` | The empty page that loads everything else |
| `style.css` | All colors, fonts and layout. The palette is the `:root` block at the top |
| `app.js` | The app: saved data, when chores come up, what each page draws, what each tap does |
| `art/` | The antique pictures and wallpaper |
| `puzzles.js` | Riddles, brain teasers, hobby ideas, and the word search and sudoku makers |
| `sw.js` | Service worker. Keeps a copy on the phone so the app opens offline |
| `manifest.webmanifest`, `icon-*.png` | Name and icon for the Home Screen |

## Run it on a computer

From this folder, in a terminal: `python3 -m http.server 8000`, then open `http://localhost:8000`.

## How it works

`state` is one object holding everything. A tap runs an entry in `ACT`, which changes `state`; `save()` writes it to `localStorage`; `draw()` rebuilds the page from it. Nothing is ticked except by a tap.

Chores never need resetting. A tick is stored under the day, week, month or year it belongs to, so a new period starts unticked and old ones stay in the calendar. Medicine ticks also keep their own copy of the name and time, so editing a medicine never changes past days.

## Data

Entries stay in the browser storage of one phone. Nothing is uploaded, and nothing personal belongs in this repository. The app offers a backup file, because deleting the app or losing the phone loses the entries.

## Publishing a change

Raise `VERSION` in `sw.js` every time any file changes. Otherwise phones keep showing the old copy. The new version appears after the app is fully closed and reopened.

## Credits

Pictures are from The Metropolitan Museum of Art's Open Access collection, public domain. The number is the museum's object ID.

| File | Work |
|---|---|
| `winter.jpg` | Winter Morning in the Country, Currier & Ives, 1873 (380483) |
| `spring.jpg` | Pussy's Return, Currier & Ives, 1868-78 (366513) |
| `summer.jpg` | Landscape, Fruit and Flowers, Fanny Palmer for Currier & Ives, 1862 (380485) |
| `autumn.jpg` | Moosehead Lake, Maine, Currier & Ives, 1857-71 (392809) |
| `calendar.jpg` | Sampler, Millsent Connor, 1799 (13757) |
| `lists.jpg`, icons | Embroidered sampler, S. M., about 1820-30 (14042) |
| `parlor.jpg` | My Little White Kitties, Currier & Ives, 1857-71 (366514) |
| `settings.jpg` | Trellis wallpaper, William Morris, 1864 (384020) |
| `paper-daisy.jpg` | Daisy wallpaper, William Morris, 1864 (384017), softened and cut to repeat |

Fonts: IM Fell English, Special Elite, Homemade Apple and Goudy Bookletter 1911, from the Fontsource packages.
