// Pure rules for Tidechart: lane power, combos, lane resolution, fatigue.
import { SUIT_KEYS } from './deck.js';

export const LANES = [
  { name: '⚓ WEST DOCK', key: 'Q' },
  { name: '🗼 LANTERN PIER', key: 'W' },
  { name: '🌙 MOON BASIN', key: 'E' },
];

// The tide-suit each lane favours this round; it rotates every round.
export function favoredSuit(laneIndex, round) {
  return SUIT_KEYS[(laneIndex + round) % 3];
}

// A card in its favoured tide is worth +2: reading the rotation is the game.
export function cardPower(card, laneIndex, round) {
  return card.value + (card.suit === favoredSuit(laneIndex, round) ? 2 : 0);
}

export function lanePower(cards, laneIndex, round) {
  return cards.reduce((sum, c) => sum + cardPower(c, laneIndex, round), 0);
}

// Playing a value you already hold in another lane is a chart-pair combo.
export function isChartPair(state, card, laneIndex) {
  return state.lanes.some((lane, i) => i !== laneIndex && lane.you.some(c => c.value === card.value));
}

// Resolve all three lanes at end of turn: margin (capped at 6) hits the loser's life.
export function resolveLanes(state) {
  const hits = [];
  state.lanes.forEach((lane, i) => {
    const you = lanePower(lane.you, i, state.round);
    const enemy = lanePower(lane.enemy, i, state.round);
    const margin = Math.min(6, Math.abs(you - enemy));
    if (you > enemy) { state.enemyLife -= margin; hits.push({ lane: i, who: 'enemy', amount: margin }); }
    else if (enemy > you) { state.yourLife -= margin; hits.push({ lane: i, who: 'you', amount: margin }); }
    lane.you = []; lane.enemy = [];
  });
  return hits;
}

export function drawCards(state, who, count) {
  const hand = who === 'you' ? state.yourHand : state.enemyHand;
  const deck = who === 'you' ? state.yourDeck : state.enemyDeck;
  for (let n = 0; n < count; n++) {
    if (deck.length) { if (hand.length < 7) hand.push(deck.pop()); }
    else if (who === 'you') state.yourLife -= 1;   // fatigue: an empty chart bites
    else state.enemyLife -= 1;
  }
}

export function winnerOf(state) {
  if (state.enemyLife <= 0 && state.yourLife > 0) return 'you';
  if (state.yourLife <= 0 && state.enemyLife > 0) return 'enemy';
  if (state.yourLife <= 0 && state.enemyLife <= 0) return state.yourLife >= state.enemyLife ? 'you' : 'enemy';
  return null;
}
