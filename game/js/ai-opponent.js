// Captain Brine: an open-hand rival. His next play is telegraphed as INTENT,
// so every turn is a readable puzzle: contest his lane, pair elsewhere, or bank.
import { cardPower, favoredSuit, lanePower } from './rules.js';
import { SUITS } from './deck.js';

// Score every (card, lane) Brine could play; he favours winning a lane cheaply,
// loves his favoured tide, and hoards his biggest cards early.
export function chooseBrinePlay(state) {
  let best = null;
  state.enemyHand.forEach((card, handIndex) => {
    if (card.cost > state.enemyShells) return;
    state.lanes.forEach((lane, laneIndex) => {
      const mine = lanePower(lane.enemy, laneIndex, state.round) + cardPower(card, laneIndex, state.round);
      const yours = lanePower(lane.you, laneIndex, state.round);
      let score = mine - yours;
      if (mine > yours) score += 6;                       // taking a lane
      if (card.suit === favoredSuit(laneIndex, state.round)) score += 3;
      score -= card.cost * 1.4;                           // shell thrift
      if (state.round <= 2 && card.value >= 8) score -= 5; // save the leviathans
      if (!best || score > best.score) best = { handIndex, laneIndex, score };
    });
  });
  return best;
}

export function intentText(state) {
  const play = state.brineIntent;
  if (!play) return 'holds his shells';
  const card = state.enemyHand[play.handIndex];
  if (!card) return '—';
  const laneNames = ['WEST DOCK', 'LANTERN PIER', 'MOON BASIN'];
  return `${card.value}${SUITS[card.suit].glyph} → ${laneNames[play.laneIndex]}`;
}

// Brine plays his telegraphed card first, then a second one only if shell-rich.
export function playBrineTurn(state) {
  const plays = [];
  for (let step = 0; step < 3; step++) {
    const play = step === 0 && state.brineIntent ? state.brineIntent : chooseBrinePlay(state);
    if (!play) break;
    const card = state.enemyHand[play.handIndex];
    if (!card || card.cost > state.enemyShells) break;
    if (step >= 1 && (state.enemyShells < 2 || card.value < 3)) break;
    state.enemyHand.splice(play.handIndex, 1);
    state.enemyShells -= card.cost;
    state.lanes[play.laneIndex].enemy.push(card);
    plays.push({ card, laneIndex: play.laneIndex });
  }
  state.brineIntent = chooseBrinePlay(state);
  return plays;
}
