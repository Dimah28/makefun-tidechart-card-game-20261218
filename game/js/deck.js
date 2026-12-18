// Deck building for Tidechart: three tide-suits, told apart by colour AND shape.
export const SUITS = {
  wave:  { glyph: '≋', label: 'WAVE',  names: ['Foam Pup','Tide Runner','Breaker','Riptide','Swell King','Undertow','Maelstrom','Ninth Wave','Harbor Storm'] },
  shell: { glyph: '◐', label: 'SHELL', names: ['Pebble Crab','Pearl Sprite','Conch Guard','Coral Knight','Shell Duchess','Reef Warden','Pearl Leviathan','Crown Conch','Mother of Pearl'] },
  kelp:  { glyph: '♧', label: 'KELP',  names: ['Kelp Sprout','Moss Eel','Fern Fisher','Grove Turtle','Kelp Ranger','Deep Gardener','Ancient Kelp','Forest Whale','World Root'] },
};
export const SUIT_KEYS = Object.keys(SUITS);

// Small seeded RNG (mulberry-style LCG) so a seed always deals the same duel.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildDeck(rng) {
  const deck = [];
  for (const suit of SUIT_KEYS)
    for (let value = 1; value <= 9; value++)
      deck.push({ suit, value, cost: Math.max(0, Math.floor((value - 1) / 3)), name: SUITS[suit].names[value - 1] });
  deck.push({ suit: 'wave', value: 5, cost: 1, name: 'Second Tide' });
  deck.push({ suit: 'shell', value: 5, cost: 1, name: 'Twin Pearl' });
  deck.push({ suit: 'kelp', value: 5, cost: 1, name: 'Twin Frond' });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
