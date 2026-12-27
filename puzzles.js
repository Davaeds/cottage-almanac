// Words, riddles and little games for the Parlor.
// Each list is walked one entry per day, so nothing repeats until the list runs out.

const RIDDLES = [
  ['What gets wetter the more it dries?', 'A towel'],
  ['What has a neck but no head?', 'A bottle'],
  ['The more you take, the more you leave behind. What are they?', 'Footsteps'],
  ['What has one eye but cannot see?', 'A needle'],
  ['What goes up when the rain comes down?', 'An umbrella'],
  ['I have cities but no houses, rivers but no water, and forests but no trees. What am I?', 'A map'],
  ['What is full of holes but still holds water?', 'A sponge'],
  ['What can travel around the world while staying in one corner?', 'A postage stamp'],
  ['What has four legs in the kitchen but cannot walk?', 'A table'],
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
  ['What can run but has no legs, and drips when it is tired?', 'A kitchen faucet'],
  ['What has many rings but no fingers?', 'A tree'],
  ['What goes through a door but never goes in or comes out?', 'A keyhole'],
  ['What has a face and two hands but no arms or legs?', 'A clock'],
  ['What kind of band never plays music?', 'A rubber band'],
  ['What has a head and a tail but no body?', 'A coin'],
  ['What gets bigger when it is turned upside down?', 'The number 6'],
  ['What has lots of eyes but cannot see?', 'A potato'],
  ['What can you hold in your right hand but never in your left?', 'Your left elbow'],
  ['What kind of tree can you carry in your hand?', 'A palm'],
  ['What has legs but does not walk, and a seat but never sits?', 'A chair'],
  ['What begins with T, ends with T, and has tea in it?', 'A teapot'],
  ['What do you throw out when you want to use it and take in when you are done?', 'An anchor'],
  ['What is black when it is clean and white when it is dirty?', 'A chalkboard'],
  ['What comes down but never goes up?', 'Rain'],
  ['What has a tongue but cannot taste, and a sole but no spirit?', 'A shoe'],
  ['What can you serve but never eat?', 'A tennis ball'],
  ['What has one head, one foot and four legs?', 'A bed'],
  ['What kind of cup will not hold water?', 'A cupcake'],
  ['What invention lets you look right through a wall?', 'A window'],
  ['What has a ring but no finger?', 'A telephone'],
  ['What starts with E, ends with E, and has only one letter in it?', 'An envelope'],
  ['What loses its head in the morning and gets it back at night?', 'A pillow'],
  ['What is light as a feather, yet the strongest person cannot hold it for long?', 'Breath'],
  ['What has branches but no fruit, trunk or leaves?', 'A bank'],
  ['What can clap without hands?', 'Thunder'],
  ['What is easy to get into but hard to get out of?', 'Trouble'],
  ['What asks no questions but must be answered?', 'A doorbell'],
  ['What word is always pronounced wrong?', 'Wrong'],
  ['What do you buy to eat but never eat?', 'A plate or a fork'],
  ['What wears a cap but has no head?', 'A bottle'],
  ['What stands on one leg with its heart in its head?', 'A cabbage'],
  ['What is orange and sounds like a parrot?', 'A carrot'],
  ['What has bark but no bite?', 'A tree'],
  ['What goes around the yard but never moves?', 'A fence'],
  ['What is at the end of a rainbow?', 'The letter W'],
  ['What can honk without a horn?', 'A goose'],
  ['What has a bed but never sleeps and a mouth but never eats?', 'A river'],
  ['What is white when it falls and wet when it stays indoors?', 'Snow'],
  ['What comes in many sizes, hides your toes, and always loses its twin in the wash?', 'A sock'],
  ['What do you break every time you speak it aloud?', 'A secret'],
  ['What has a hundred limbs but cannot walk?', 'A tree'],
  ['What is so full of thread, yet holds no needle, and is spun by an eight-legged weaver?', 'A spider web'],
  ['What house has no door, and is broken by the one who lives in it?', 'An egg'],
  ['Round as a biscuit, deep as a cup, yet all the king\'s horses cannot pull it up. What is it?', 'A well'],
  ['Thirty white horses upon a red hill. Now they tramp, now they champ, now they stand still. What are they?', 'Your teeth'],
  ['Two brothers we are, great burdens we bear, all day we are bitterly pressed. Yet this I must say: we are full all the day and empty when we go to rest. What are we?', 'A pair of shoes'],
  ['In marble walls as white as milk, lined with a skin as soft as silk, within a fountain crystal clear a golden apple does appear. What am I?', 'An egg'],
  ['What has a foot on each side and one in the middle?', 'A yardstick'],
  ['What gets answered but never asks, and hangs on the kitchen wall?', 'A telephone'],
  ['What dances on one foot and knows only one tune at a time?', 'A spinning top'],
  ['What has pages but is not a book, and shows less of itself every month?', 'A calendar'],
  ['What turns everything around but does not move?', 'A mirror'],
  ['What flies without wings?', 'Time'],
  ['What can go up a chimney down, but not down a chimney up?', 'An umbrella'],
  ['What has no beginning, middle or end?', 'A circle, or a doughnut'],
  ['What do you fill with empty hands?', 'Gloves'],
  ['What is the best thing to put into a pie?', 'Your teeth'],
  ['What gets served hot, has a handle, and never talks back?', 'A cup of coffee'],
  ['What has a big mouth, holds the cookies, and never tells who took one?', 'A cookie jar'],
  ['What kind of dress can never be worn?', 'Your address'],
  ['What has ten letters and starts with gas?', 'An automobile'],
  ['What must be taken before you can get it?', 'A photograph'],
  ['What has wheels and flies, but is not an airplane?', 'A garbage truck'],
  ['What walks all day on its head?', 'A nail in a horseshoe'],
  ['What has a horn but does not honk, and a coat but no buttons?', 'A goat'],
  ['What month do people talk the least?', 'February, because it is the shortest'],
  ['What is taken from a mine and shut in a wooden case, yet used by almost everyone?', 'Pencil lead'],
  ['What is it that everybody does at the same time?', 'Grow older'],
  ['What can be cracked, made, told and played?', 'A joke'],
  ['What has four fingers and a thumb, keeps you warm, and comes in twos?', 'A pair of gloves'],
  ['What ship has two mates but no captain?', 'A courtship'],
  ['What table has no legs?', 'A times table'],
  ['What kind of bow cannot be tied?', 'A rainbow'],
  ['What nut has no shell?', 'A doughnut'],
  ['What bird can lift the heaviest load?', 'A crane'],
  ['What bow does everyone remove before opening?', 'The bow on a present'],
  ['What animal is always at a baseball game?', 'A bat'],
  ['What goes up a hill and down a hill but never moves?', 'A road'],
  ['What did the big flower say to the little flower?', '"Hi, bud!"'],
  ['What has patches but is proud of every one?', 'A quilt'],
  ['What do you call a bear with no teeth?', 'A gummy bear'],
  ['Why did the cookie go to the doctor?', 'It felt crumby'],
  ['What kind of button will not unbutton?', 'A belly button'],
  ['What has eighteen legs and catches flies?', 'A baseball team'],
  ['What is the longest word? It has a mile between its first and last letters.', 'Smiles'],
  ['What word looks the same upside down and backward?', 'NOON'],
  ['What five-letter word keeps its sound when you take away four of its letters?', 'Queue'],
  ['What is always in front of you but cannot be seen?', 'The future'],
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
  ['What is the smallest number of coins (pennies, nickels, dimes, quarters) that makes 41 cents?', '4. A quarter, a dime, a nickel and a penny.'],
  ['What number is spelled with its letters in alphabetical order?', 'Forty.'],
  ['What three positive numbers give the same answer whether you add them or multiply them?', '1, 2 and 3. Both ways make 6.'],
  ['If two is company and three is a crowd, what are four and five?', 'Nine.'],
  ['I have two coins that make 30 cents. One of them is not a nickel. What are they?', 'A quarter and a nickel. The other one is the nickel.'],
  ['How many months have 31 days?', 'Seven: January, March, May, July, August, October and December.'],
  ['A baker\'s dozen and a plain dozen together make how many?', '25. A baker\'s dozen is 13.'],
  ['A rope ladder hangs over the side of a boat with its rungs a foot apart. The tide rises 3 feet. How many more rungs are under water?', 'None. The boat rises with the tide.'],
  ['How many squares are on a checkerboard, counting only the small ones?', '64, in 8 rows of 8.'],
  ['What comes next: J, F, M, A, M, J, …?', 'J, for July. They are the months.'],
  ['What comes next: S, M, T, W, T, F, …?', 'S, for Saturday.'],
  ['What comes next: 3, 6, 12, 24, …?', '48. Each doubles.'],
  ['What comes next: 100, 95, 85, 70, 50, …?', '25. It drops by 5, then 10, 15, 20 and 25.'],
  ['What comes next: 1, 3, 6, 10, 15, …?', '21. It goes up by one more each time.'],
  ['What comes next: 81, 27, 9, 3, …?', '1. Each is a third of the one before.'],
  ['You light a match in a dark room with a candle, an oil lamp and a fireplace. What do you light first?', 'The match.'],
  ['Half of 12 plus twice 7 makes what?', '20. That is 6 plus 14.'],
  ['Four quilters make 4 quilts in 4 weeks. How many quilts do 8 quilters make in 8 weeks?', '16. Twice the hands and twice the time.'],
  ['You cut a ribbon into 6 pieces. How many cuts did you make?', '5.'],
  ['Ten fence posts stand 6 feet apart in a straight line. How long is the fence?', '54 feet. Ten posts have nine gaps.'],
  ['If yesterday was the day before Friday, what is tomorrow?', 'Saturday. Yesterday was Thursday, so today is Friday.'],
  ['Anna is taller than Beth. Clara is shorter than Beth. Who is shortest?', 'Clara.'],
  ['A book costs $5 plus half its price. What does it cost?', '$10.'],
  ['Change one letter in "bread" to get something you feel before a hard task.', 'Dread.'],
  ['Take one letter away from "plant" and find something you make ahead of time.', 'Plan.'],
  ['Add one letter to "tea" and find something your heart feels when it runs over.', 'Tear.'],
  ['Which word becomes its own opposite when you put a T in front: "here"?', 'There.'],
  ['Rearrange "listen" to find what helps you do it.', 'Silent.'],
  ['Rearrange "dusty" to find something you do with a book.', 'Study.'],
  ['Rearrange "the eyes" to find what they do.', 'They see.'],
  ['Rearrange "night" to find something you count.', 'Thing.'],
  ['What word reads the same forward and backward and is a time of day?', 'Noon.'],
  ['What common English word has three double letters in a row?', 'Bookkeeper.'],
  ['A recipe needs 3 eggs for 12 muffins. How many eggs for 20 muffins?', '5. That is one egg for every 4 muffins.'],
  ['A jar has red and blue buttons. There are 12 in all, and twice as many red as blue. How many blue?', '4, with 8 red.'],
  ['Grandmother is 60 and her granddaughter is 10. In how many years will she be three times as old?', '15. They will be 75 and 25.'],
  ['A hen and a half lays an egg and a half in a day and a half. How many eggs does one hen lay in 3 days?', '2. One hen lays one egg every day and a half.'],
  ['You have one 7-minute and one 4-minute timer. How do you time 10 minutes?', 'Start both together. When the 4 ends, begin: 3 minutes are left on the 7. When it ends, run the 7 again. 3 plus 7 is 10.'],
  ['The day before two days after yesterday is which day?', 'Today. Two days after yesterday is tomorrow, and the day before that is today.'],
  ['A dozen eggs, and you use a third of them, then half of what is left. How many remain?', '4. A third leaves 8, and half of that is 4.'],
  ['What is the next leap year after 2028?', '2032.'],
  ['How many seconds are in a year? There is a cheeky answer.', 'Twelve: January 2nd, February 2nd, and so on.'],
  ['If you write every number from 1 to 20, how many times do you write the digit 1?', '12. Once each in 1, 10, 12 to 19, and twice in 11.'],
  ['A clock shows 3:00. What is the angle between the hands?', '90 degrees, a quarter of the circle.'],
  ['A kettle takes 5 minutes to boil. How long do two kettles take side by side?', '5 minutes.'],
];

// Ten words per theme. Each word search hides six of them, a different six each time round.
const THEMES = [
  ['In the garden', 'TULIP DAISY PEONY VIOLET PANSY LILAC ASTER FERN IVY ROSE'],
  ['In the kitchen', 'TEAPOT SPOON BREAD OVEN LADLE KETTLE WHISK APRON PIE JAM'],
  ['In the sewing basket', 'BUTTON THREAD LACE NEEDLE YARN RIBBON BOBBIN SNAP PIN HEM'],
  ['By the fire', 'EMBER QUILT COCOA CAT LAMP LOGS SLIPPER BOOK SHAWL GLOW'],
  ['Out in the orchard', 'APPLE PEAR PLUM CHERRY FIG NEST LADDER BASKET PEACH LEAVES'],
  ['Along the lane', 'GATE WREN STILE MOSS ROBIN BROOK HEDGE FOX FENCE CLOVER'],
  ['In the pantry', 'HONEY FLOUR SUGAR OATS TEA SALT BEANS RICE VANILLA PICKLES'],
  ['On the farm', 'HEN BARN COW GOAT TRACTOR HAY SHEEP DUCK PIG PLOW'],
  ['At the bakery', 'SCONE MUFFIN TART COOKIE BUN DOUGH ICING CAKE ROLL CRUST'],
  ['In the attic', 'TRUNK LETTERS DOLL HATBOX DUST PHOTO QUILT CRADLE MIRROR RADIO'],
  ['On wash day', 'SOAP LINE SHEETS BASKET STARCH IRON TOWEL SOCKS BREEZE TUB'],
  ['Under the porch light', 'SWING MOTH ROCKER LEMON CRICKET STARS FERN PIE STORY BREEZE'],
  ['Songbirds', 'ROBIN WREN FINCH LARK DOVE SPARROW THRUSH BLUEJAY ORIOLE SWALLOW'],
  ['In the herb bed', 'BASIL SAGE THYME MINT DILL PARSLEY CHIVE ROSEMARY OREGANO FENNEL'],
  ['Garden vegetables', 'CARROT PEA BEET CORN SQUASH TOMATO ONION RADISH KALE BEAN'],
  ['In the hymnal', 'GRACE JOY PRAISE MERCY HOPE CROSS PEACE GLORY FAITH SING'],
  ['Books of the Bible', 'RUTH PSALMS LUKE JOHN MARK ACTS JAMES ESTHER GENESIS TITUS'],
  ['Fruits of the Spirit and more', 'LOVE JOY PEACE PATIENCE KINDNESS GOODNESS FAITH GENTLE HOPE PRAY'],
  ['Winter at home', 'SNOW MITTEN COCOA SLED SCARF FROST SOUP PINE SKATES WOOL'],
  ['Springtime', 'BUD NEST RAIN LAMB CHICK SEEDS PUDDLE TULIP BUNNY MEADOW'],
  ['Summer days', 'PICNIC LEMON BERRY SHADE CREEK SUN MELON KITE PORCH FIREFLY'],
  ['Autumn days', 'PUMPKIN ACORN CIDER RAKE MAPLE HARVEST CORN APPLE GOOSE HAY'],
  ['Christmas morning', 'HOLLY CAROL STAR ANGEL CANDLE WREATH BELLS TREE MANGER GIFT'],
  ['Quilt patterns', 'STAR BASKET FAN CHAIN PINWHEEL ROSE LADDER CABIN DIAMOND WREATH'],
  ['Puzzle table', 'JIGSAW RIDDLE PIECE EDGE CORNER CLUE SOLVE WORD GRID PENCIL'],
  ['Reading nook', 'NOVEL PAGE CHAPTER POEM SHELF LAMP CHAIR AUTHOR PLOT INK'],
  ['Tea time', 'SCONE CREAM SUGAR SAUCER CUP JAM LEMON KETTLE HONEY SPOON'],
  ['Grandma\'s kitchen table', 'GRAVY BISCUIT HAM ROLLS PICKLE COBBLER BUTTER CORN PIE TEA'],
  ['In the china cabinet', 'PLATE TEACUP SAUCER BOWL CRYSTAL PLATTER VASE SILVER PITCHER LINEN'],
  ['Knitting and crochet', 'PURL YARN HOOK SKEIN SHAWL DOILY LOOP WOOL ROW SOCK'],
  ['At the general store', 'CANDY JAR SCALE SEED ROPE BARREL PENNY CLOTH SOAP COUNTER'],
  ['Down at the pond', 'FROG REED HERON TURTLE LILY DUCK BANK FISH CATTAIL SWAN'],
  ['In the button box', 'PEARL BRASS SNAP TOGGLE ROUND SHELL WOOD GOLD BLUE HORN'],
  ['Old-time parlor', 'PIANO CLOCK DOILY LAMP SETTEE FERN RUG MANTEL VASE ALBUM'],
  ['In the flower shop', 'LILY POSY VASE ORCHID BOUQUET DAISY RIBBON ROSE IRIS POPPY'],
  ['Pets by the hearth', 'CAT PUPPY COLLIE KITTEN TABBY YARN PURR PAWS TAIL NAP']
];
const SCRAMBLES = [...new Set(['TEAPOT', 'GARDEN', 'THIMBLE', 'LAVENDER', 'COTTAGE', 'CARDIGAN', 'HONEYCOMB', 'WICKER', 'MARMALADE', 'PANTRY', 'CROCHET', 'BONNET', 'FIREPLACE', 'CUPBOARD', 'LANTERN', 'BLOSSOM', 'ORCHARD', 'PORCELAIN', 'HEARTH', 'MEADOW', ...THEMES.flatMap(t => t[1].split(' '))])]
  .filter(w => w.length > 4 && w.length < 10);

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
  // Stepping by a number that shares no factor with the list length visits every word once.
  let step = 37;
  while (SCRAMBLES.length % step === 0) step++;
  const word = SCRAMBLES[(n * step) % SCRAMBLES.length], rnd = seeded(n);
  let mixed = word;
  while (mixed === word) mixed = shuffled([...word], rnd).join('');
  return { word, mixed };
}

const WS = 8;
function makeSearch(n) {
  const [theme, all] = THEMES[n % THEMES.length];
  const words = shuffled(all.split(' '), seeded(n + 7)).slice(0, 6);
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
