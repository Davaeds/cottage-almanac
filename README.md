# Cottage almanac

A vintage cottage planner that lives on an iPhone Home Screen. Plain HTML, CSS and JavaScript: no build step, no server, no accounts.

| File | What it does |
|---|---|
| `index.html` | The empty page that loads everything else |
| `style.css` | All colors, fonts and layout. The palette is the `:root` block at the top |
| `app.js` | The app: saved data, when chores come up, what each page draws, what each tap does |
| `art/` | The antique paintings, fabric tabs and paper |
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
| `winter.jpg`, icons | Red School House (Country Scene), George Henry Durrie, 1858 (10805) |
| `spring.jpg` | Spring Blossoms, Montclair, New Jersey, George Inness, about 1891 (11234) |
| `summer.jpg`, cover | Summer Flowers, Henri Fantin-Latour, 1880 (438031) |
| `autumn.jpg` | Autumn Meadows, George Inness, 1869 (11226) |
| `calendar.jpg` | Boatman among the Reeds, Camille Corot, about 1865 (435966) |
| `lists.jpg` | The Banker's Table, William Michael Harnett, 1877 (10994) |
| `puzzles.jpg` | A Cosey Corner, Frank Millet, 1884 (11583) |
| `settings.jpg` | Still Life with Pansies, Henri Fantin-Latour, 1874 (436294) |
| `tab-*.jpg` | Morris & Co. patterns: Fruit (365338), Jasmine (383485), Pink and Rose (337071), Wild Tulip (375808), Marigold (384018) |
| `teacup.png` | Cup and saucer, 1800-1810 (208217) |
| `heather.png`, `butterfly.png` | Heather, Sweet Peas and Butterfly, British, 19th century (386438) |
| `bird.png` | A Great Titmouse, Pieter Withoos, late 17th century (372768) |
| `rabbit.png` | Rabbits on a Log, Arthur Fitzwilliam Tait, 1897 (12772) |
| `hedgehog.png` | A Hedgehog, Hans Hoffmann, before 1584 (370476) |

`cam-*.jpg` are small crops of the pictures above. All are cropped or recolored to suit the page. `paper.jpg` and `leather.jpg` were generated for this app.

Fonts: Niconne, Sofia and Goudy Bookletter 1911, from the Fontsource packages.
