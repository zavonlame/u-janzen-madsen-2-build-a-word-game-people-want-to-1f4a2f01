// The sign bank for Lettertown. Every entry is a word whose vowels the thief
// can steal, a one-line clue a player can solve from, and the shop or place
// whose sign it hangs on. Words avoid Y-as-vowel ambiguity on purpose: the
// missing letters are always A, E, I, O or U, so the rules never wobble.

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const SIGNS = [
  { word: 'BANANA', clue: 'A curved yellow fruit monkeys adore', place: 'Fruit Stall' },
  { word: 'PIRATE', clue: 'A sailor who hunts for buried treasure', place: 'Harbour' },
  { word: 'ROCKET', clue: 'It blasts off toward the Moon', place: 'Launch Pad' },
  { word: 'CASTLE', clue: 'A king and queen live behind its walls', place: 'Old Town' },
  { word: 'GUITAR', clue: 'Six strings you strum to make music', place: 'Music Shop' },
  { word: 'PENGUIN', clue: 'A flightless bird in a tuxedo suit', place: 'Ice Rink' },
  { word: 'VOLCANO', clue: 'A mountain that sometimes erupts', place: 'Lookout' },
  { word: 'LIBRARY', clue: 'Quiet shelves full of borrowed books', place: 'Book Lane' },
  { word: 'DIAMOND', clue: 'The hardest, sparkliest gem of all', place: 'Jeweller' },
  { word: 'OCTOPUS', clue: 'Eight arms and three hearts', place: 'Aquarium' },
  { word: 'RAINBOW', clue: 'Colours arc across the sky after rain', place: 'Hilltop' },
  { word: 'POPCORN', clue: 'It pops in the pan at the movies', place: 'Cinema' },
  { word: 'ELEPHANT', clue: 'The largest land animal, with a trunk', place: 'Zoo Gate' },
  { word: 'TELESCOPE', clue: 'Point it at the stars to see them close', place: 'Observatory' },
  { word: 'CHOCOLATE', clue: 'A sweet brown treat made from cacao', place: 'Candy Store' },
  { word: 'ADVENTURE', clue: 'A daring journey full of surprises', place: 'Travel Office' },
  { word: 'BUTTERFLY', clue: 'A caterpillar grows up into this', place: 'Garden' },
  { word: 'UMBRELLA', clue: 'It keeps the rain off your head', place: 'Rainy Corner' },
  { word: 'KANGAROO', clue: 'It hops and carries babies in a pouch', place: 'Outback Post' },
  { word: 'SNOWMAN', clue: 'Built from snow, with a carrot nose', place: 'Winter Square' },
  { word: 'FIREWORK', clue: 'It explodes into colours on New Year', place: 'Festival Field' },
  { word: 'MOUNTAIN', clue: 'Taller than a hill, capped with snow', place: 'Trail Head' },
  { word: 'TREASURE', clue: 'Gold and jewels buried in a chest', place: 'Pirate Cove' },
  { word: 'DOLPHIN', clue: 'A clever swimmer that leaps and clicks', place: 'Bay Watch' },
  { word: 'CUPCAKE', clue: 'A small cake with a swirl of frosting', place: 'Bakery' },
  { word: 'JOURNEY', clue: 'A long trip from here to somewhere new', place: 'Station' },
  { word: 'LANTERN', clue: 'A portable light with a handle', place: 'Night Market' },
  { word: 'MYSTERY', clue: 'A puzzle nobody has solved yet', place: 'Detective Office' },
  { word: 'PUMPKIN', clue: 'A big orange squash carved at Halloween', place: 'Farm Stand' },
  { word: 'QUICKSAND', clue: 'Wet sand that swallows your boots', place: 'Desert Edge' },
  { word: 'SAXOPHONE', clue: 'A golden horn played in jazz bands', place: 'Jazz Club' },
  { word: 'TORNADO', clue: 'A spinning funnel of wind', place: 'Storm Watch' },
  { word: 'WATERFALL', clue: 'A river leaping off a cliff', place: 'River Walk' },
  { word: 'XYLOPHONE', clue: 'Wooden bars you tap with mallets', place: 'Music Shop' },
  { word: 'AVALANCHE', clue: 'Snow thundering down a mountainside', place: 'Ski Lodge' },
  { word: 'BLUEBERRY', clue: 'A tiny blue fruit in muffins', place: 'Berry Patch' },
  { word: 'CAMPFIRE', clue: 'Logs crackling under the stars', place: 'Camp Ground' },
  { word: 'DRAGONFLY', clue: 'A jewel-winged insect over ponds', place: 'Pond Side' },
  { word: 'EGGPLANT', clue: 'A glossy purple vegetable', place: 'Market Row' },
  { word: 'FLAMINGO', clue: 'A pink bird standing on one leg', place: 'Lagoon' },
  { word: 'GRAPEFRUIT', clue: 'A big, tart citrus cousin of the orange', place: 'Orchard' },
  { word: 'HEDGEHOG', clue: 'A small mammal covered in spines', place: 'Hedge Maze' },
  { word: 'IGLOO', clue: 'A dome house built from blocks of snow', place: 'Arctic Post' },
  { word: 'JELLYFISH', clue: 'It drifts and stings, with no brain', place: 'Aquarium' },
  { word: 'KOALA', clue: 'A sleepy marsupial that eats eucalyptus', place: 'Eucalyptus Grove' },
  { word: 'LEMONADE', clue: 'A sweet-sour drink for hot days', place: 'Drinks Cart' },
  { word: 'NIGHTINGALE', clue: 'A small bird famous for singing at night', place: 'Rose Garden' },
  { word: 'ORCHESTRA', clue: 'Dozens of musicians playing as one', place: 'Concert Hall' },
];

/** True when a letter is one the thief steals. */
export function isVowel(letter) {
  return VOWELS.includes(letter);
}

/** The consonant skeleton of a word: vowels become null slots to fill. */
export function skeletonOf(word) {
  return [...word].map((letter) => (isVowel(letter) ? null : letter));
}

/** How many vowels a word is missing (its difficulty in one number). */
export function missingCount(word) {
  return [...word].filter(isVowel).length;
}
