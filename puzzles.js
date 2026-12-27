// Words, riddles and little games for the Parlor.
// Each list is walked one entry per day, so nothing repeats until the list runs out.

const RIDDLES = [
  ['What has hands but cannot clap?', 'A clock'],
  ['What gets wetter the more it dries?', 'A towel'],
  ['What has a neck but no head?', 'A bottle'],
  ['What has teeth but cannot bite?', 'A comb'],
  ['The more you take, the more you leave behind. What are they?', 'Footsteps'],
  ['What has one eye but cannot see?', 'A needle'],
  ['What goes up when the rain comes down?', 'An umbrella'],
  ['I have cities but no houses, rivers but no water, and forests but no trees. What am I?', 'A map'],
  ['What has to be broken before you can use it?', 'An egg'],
  ['What is full of holes but still holds water?', 'A sponge'],
  ['What can travel around the world while staying in one corner?', 'A postage stamp'],
  ['What has four legs in the kitchen but cannot walk?', 'A table'],
  ['What runs but never walks, and has a bed but never sleeps?', 'A river'],
  ['What has ears but cannot hear?', 'A field of corn'],
  ['What belongs to you, but other people use it more than you do?', 'Your name'],
  ['I am tall when I am young and short when I am old. What am I?', 'A candle'],
  ['What can you catch but never throw?', 'A cold'],
  ['What has a spine but no bones?', 'A book'],
  ['What goes up and down but never moves?', 'A staircase'],
  ['What can fill a whole room without taking up any space?', 'Light'],
  ['What has keys but opens no locks, and sits in the front parlor?', 'A piano'],
  ['What grows bigger the more you take away from it?', 'A hole'],
  ['What is always coming but never arrives?', 'Tomorrow'],
  ['Feed me and I live. Give me a drink and I die. What am I?', 'A fire'],
  ['What has a thumb and four fingers but is not alive?', 'A glove'],
  ['What can you keep after giving it to someone?', 'Your word'],
  ['What has thirteen hearts but no other organs?', 'A deck of cards'],
  ['What kind of coat is best put on wet?', 'A coat of paint'],
  ['What is so delicate that saying its name breaks it?', 'Silence'],
  ['I follow you all day long, but when the sun goes in I am gone. What am I?', 'Your shadow'],
  ['What has words but never speaks?', 'A book, or a letter'],
  ['What comes once in a minute, twice in a moment, but never in a thousand years?', 'The letter M'],
  ['What gets sharper the more you use it?', 'Your mind'],
  ['What has a bottom at the top?', 'Your legs'],
  ['What room can no one walk into?', 'A mushroom'],
  ['What building has the most stories?', 'The library'],
  ['Two in a corner, one in a room, none in a house, but one in a shelter. What am I?', 'The letter R'],
  ['Little Nancy Etticoat, in a white petticoat and a red nose. The longer she stands, the shorter she grows. What is she?', 'A lit candle'],
  ['What flies all day but never goes anywhere?', 'A flag'],
  ['What can run but has no legs, and drips when it is tired?', 'A kitchen tap'],
  ['What has many rings but no fingers?', 'A tree'],
  ['What is put on the table and cut, but never eaten?', 'A deck of cards'],
  ['What goes through a door but never goes in or comes out?', 'A keyhole'],
];

const TEASERS = [
  ['A farmer has 17 sheep. All but 9 wander off. How many are left?', '9. "All but 9" means 9 stayed.'],
  ['You have a 3-cup jug and a 5-cup jug and plenty of water. How do you measure exactly 4 cups?', 'Fill the 5 and pour it into the 3, leaving 2. Empty the 3 and pour the 2 in. Refill the 5 and top up the 3, which takes 1 cup. That leaves 4.'],
  ['A teapot and its lid cost $11 together. The teapot costs $10 more than the lid. What does the lid cost?', '50 cents. The teapot is $10.50, and together they make $11.'],
  ['A quilt block is made of 3 rows of 3 squares. How many squares of every size can you find in it?', '14. Nine small, four that are 2 by 2, and the whole block.'],
  ['What comes next: O, T, T, F, F, S, S, …?', 'E. They are the first letters of one, two, three, four, five, six, seven, eight.'],
  ['Lily pads double in number every day. The pond is full on day 30. When was it half full?', 'Day 29.'],
  ['Mary\'s mother has four daughters: April, May, June and …?', 'Mary.'],
  ['You have 10 socks, 5 blue and 5 white, in a dark drawer. How many must you take to be sure of a matching pair?', '3. With only two colors, the third must match one of the first two.'],
  ['If 5 hens lay 5 eggs in 5 days, how many hens lay 100 eggs in 100 days?', '5. Each hen lays one egg every 5 days, so each lays 20 in 100 days.'],
  ['How can you add eight 8s to make exactly 1,000?', '888 + 88 + 8 + 8 + 8 = 1,000.'],
  ['A snail climbs a 10-foot well. It goes up 3 feet each day and slips back 2 each night. On which day does it get out?', 'Day 8. After 7 nights it is at 7 feet, and the next climb reaches the top.'],
  ['Which month has 28 days?', 'All of them.'],
  ['Divide 30 by one half and add 10. What do you get?', '70. Dividing by a half doubles it to 60.'],
  ['You are running a race and pass the person in second place. What place are you in?', 'Second.'],
  ['Three friends each shake hands once with each other. How many handshakes?', '3.'],
  ['What number comes next: 1, 1, 2, 3, 5, 8, …?', '13. Each number is the sum of the two before it.'],
  ['Remove one letter from "startling" to make a new word, and keep going one letter at a time. How far can you get?', 'All the way: startling, starting, staring, string, sting, sing, sin, in, I.'],
  ['A clock strikes 6 in 5 seconds. How long does it take to strike 12?', '11 seconds. Count the gaps: 6 strikes have 5 gaps, 12 strikes have 11.'],
  ['You have a cake and may make 3 straight cuts. What is the most pieces you can get?', '8. Two crossing cuts from above, then one sideways through the middle.'],
  ['What comes next: 2, 6, 12, 20, 30, …?', '42. The steps grow by two each time: 4, 6, 8, 10, 12.'],
  ['A grandmother has six sons, and each son has one sister. How many children does she have?', '7. The brothers all share the same sister.'],
  ['Which word in the dictionary is spelled incorrectly?', '"Incorrectly."'],
  ['Two mothers and two daughters share three scones and each eats a whole one. How?', 'There are three people: a grandmother, her daughter, and her granddaughter.'],
  ['What five-letter word becomes shorter when you add two letters?', '"Short."'],
  ['It takes 3 minutes to toast one side of bread, and the pan holds 2 slices. How fast can you toast 3 slices on both sides?', '9 minutes. Toast A and B, then A and C, then B and C.'],
  ['I am an odd number. Take away one letter and I become even. What am I?', 'Seven.'],
  ['How many times can you subtract 5 from 25?', 'Once. After that you are subtracting from 20.'],
  ['What comes next: 1, 4, 9, 16, 25, …?', '36. They are the square numbers.'],
  ['A brick weighs 2 pounds plus half a brick. What does the brick weigh?', '4 pounds. The other half must be the 2 pounds.'],
  ['Mix up all the letters of "ocean" to spell something you can ride in.', 'Canoe.'],
  ['Using only addition, what is the smallest number of coins (pennies, nickels, dimes, quarters) that makes 41 cents?', '4. A quarter, a dime, a nickel and a penny.'],
];

const SCRAMBLES = ['TEAPOT','GARDEN','QUILT','THIMBLE','LAVENDER','KETTLE','COTTAGE','BUTTON','BISCUIT','CARDIGAN','HONEYCOMB','ROSEMARY','WICKER','DOILY','MARMALADE','PANTRY','CROCHET','BONNET','SPARROW','FIREPLACE','CUPBOARD','PICNIC','APRON','LANTERN','BLOSSOM','TEACUP','ORCHARD','RIBBON','PORCELAIN','HEARTH','MEADOW'];

const SEARCHES = [
  ['In the garden', ['ROSE','TULIP','BEES','IVY','DAISY','FERN']],
  ['In the kitchen', ['TEAPOT','SPOON','PIE','BREAD','JAM','OVEN']],
  ['In the sewing basket', ['BUTTON','THREAD','LACE','PIN','YARN','HEM']],
  ['By the fire', ['EMBER','BOOK','QUILT','COCOA','CAT','LAMP']],
  ['Out in the orchard', ['APPLE','PEAR','PLUM','CHERRY','FIG','NEST']],
  ['Along the lane', ['GATE','WREN','STILE','MOSS','ROBIN','BROOK']],
  ['In the pantry', ['HONEY','FLOUR','SUGAR','OATS','TEA','SALT']],
];

const HOBBIES = ['Read a chapter with a cup of tea','Work a jigsaw puzzle','Press a flower or leaf','Write a letter by hand','Sketch something on the windowsill','Try a few rows of crochet or knitting','Do a crossword','Paint a small watercolor','Bake something from an old recipe','Mend or embroider something','Copy a favorite verse in your best handwriting','Arrange something from the garden in a jar','Play a hand of solitaire','Write one page in a journal','Make a bookmark','Sing or play a favorite hymn','Color a page','Take photographs on a walk','Start a scrapbook page','Copy out a family recipe','Learn a new riddle and tell it to someone'];

// Small seeded random generator (mulberry32): same date in, same puzzle out.
function seeded(n) {
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(list, rnd) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeScramble(n) {
  const word = SCRAMBLES[n % SCRAMBLES.length], rnd = seeded(n);
  let mixed = word;
  while (mixed === word) mixed = shuffled([...word], rnd).join('');
  return { word, mixed };
}

const WS = 8;
function makeSearch(n) {
  const [theme, words] = SEARCHES[n % SEARCHES.length];
  for (let tries = 0; ; tries++) {
    const rnd = seeded(n * 1000 + tries), g = Array(WS * WS).fill('');
    const ok = [...words].sort((a, b) => b.length - a.length).every(w => {
      for (let k = 0; k < 60; k++) {
        const [dx, dy] = [[1, 0], [0, 1], [1, 1]][Math.floor(rnd() * 3)];
        const x = Math.floor(rnd() * (WS - dx * (w.length - 1)));
        const y = Math.floor(rnd() * (WS - dy * (w.length - 1)));
        const at = [...w].map((_, i) => (y + dy * i) * WS + x + dx * i);
        if (at.every((c, i) => !g[c] || g[c] === w[i])) {
          at.forEach((c, i) => (g[c] = w[i]));
          return true;
        }
      }
      return false;
    });
    if (ok) return { theme, words, grid: g.map(c => c || 'ABCDEFGHILMNOPRSTUWY'[Math.floor(rnd() * 20)]) };
  }
}
// The cells on the straight line between two taps, or null if they don't line up.
function lineBetween(a, b) {
  const ax = a % WS, ay = Math.floor(a / WS), bx = b % WS, by = Math.floor(b / WS);
  const dx = bx - ax, dy = by - ay, len = Math.max(Math.abs(dx), Math.abs(dy));
  if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return null;
  return Array.from({ length: len + 1 }, (_, i) => (ay + Math.sign(dy) * i) * WS + ax + Math.sign(dx) * i);
}

function sudokuChoices(g, i) {
  const r = Math.floor(i / 9), c = i % 9, used = new Set();
  for (let k = 0; k < 9; k++) {
    used.add(g[r * 9 + k]);
    used.add(g[k * 9 + c]);
    used.add(g[(Math.floor(r / 3) * 3 + Math.floor(k / 3)) * 9 + Math.floor(c / 3) * 3 + (k % 3)]);
  }
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => !used.has(v));
}
// Counts solutions up to `max` by always filling the most constrained square first.
function countSolutions(g, max) {
  let best = -1, opts = null;
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const o = sudokuChoices(g, i);
    if (!opts || o.length < opts.length) { best = i; opts = o; }
    if (!o.length) return 0;
  }
  if (best < 0) return 1;
  let n = 0;
  for (const v of opts) {
    g[best] = v;
    n += countSolutions(g, max - n);
    if (n >= max) break;
  }
  g[best] = 0;
  return n;
}
function makeSudoku(n) {
  const rnd = seeded(n * 7 + 3), pick = a => shuffled(a, rnd);
  // A known valid pattern, shuffled in ways that keep it valid.
  const lines = () => pick([0, 1, 2]).flatMap(b => pick([0, 1, 2]).map(k => b * 3 + k));
  const rows = lines(), cols = lines(), nums = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const answer = rows.flatMap(r => cols.map(c => nums[(r * 3 + Math.floor(r / 3) + c) % 9]));
  const start = [...answer];
  let clues = 81;
  for (const i of pick([...Array(81).keys()])) {
    if (clues <= 40) break;
    const was = start[i];
    start[i] = 0;
    if (countSolutions([...start], 2) === 1) clues--;
    else start[i] = was;
  }
  return { start, answer };
}
