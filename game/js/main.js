// Tidechart — Duel of the Ninth Harbor. Open-hand card duel vs Captain Brine:
// three lanes, a rotating tide-suit, telegraphed intent, chart-pair combos, banking.
import { buildDeck, makeRng } from './deck.js';
import { resolveLanes, drawCards, winnerOf, isChartPair } from './rules.js';
import { chooseBrinePlay, playBrineTurn } from './ai-opponent.js';
import { renderTable, showOverlay, floatDamage } from './render-table.js';
import { playCardSound, bankSound, hitSound, comboSound, winSound, loseSound } from './sound.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261218);

function newDuel() {
  const rng = makeRng(seed);
  const state = {
    round: 1, yourLife: 20, enemyLife: 20, shells: 3, enemyShells: 3,
    yourDeck: buildDeck(rng), enemyDeck: buildDeck(rng),
    yourHand: [], enemyHand: [],
    lanes: [{ you: [], enemy: [] }, { you: [], enemy: [] }, { you: [], enemy: [] }],
    selected: -1, over: false, brineIntent: null,
    message: 'Pick a card, then a lane. Match the lane’s tide-suit for +2 power.',
  };
  drawCards(state, 'you', 6); drawCards(state, 'enemy', 6);
  state.brineIntent = chooseBrinePlay(state);
  return state;
}

let state = newDuel();
const handlers = { pickCard, playToLane };
const render = () => renderTable(state, handlers);

function pickCard(i) {
  if (state.over) return;
  state.selected = state.selected === i ? -1 : i;
  const c = state.yourHand[i];
  state.message = `${c.value} ${c.name} (🐚${c.cost}) — now click a lane, or press Q / W / E. B banks it.`;
  render();
}

function playToLane(laneIndex) {
  if (state.over || state.selected < 0) return;
  const card = state.yourHand[state.selected];
  if (card.cost > state.shells) { state.message = `Not enough shells for ${card.name} — bank a card (B) or end the turn.`; render(); return; }
  const combo = isChartPair(state, card, laneIndex);
  state.yourHand.splice(state.selected, 1);
  state.shells -= card.cost;
  state.lanes[laneIndex].you.push(card);
  state.selected = -1;
  playCardSound();
  if (combo) {
    drawCards(state, 'you', 1);
    state.yourLife = Math.min(20, state.yourLife + 1);
    comboSound();
    state.message = `Chart-pair! Two ${card.value}s charted — you draw a card and heal 1 ♥.`;
  } else {
    state.message = `${card.name} sails to lane ${laneIndex + 1}. Play more, bank, or end the turn.`;
  }
  render();
}

function bankSelected() {
  if (state.over || state.selected < 0) { state.message = 'Pick a card first, then bank it for +1 shell.'; render(); return; }
  const [card] = state.yourHand.splice(state.selected, 1);
  state.selected = -1; state.shells += 1; bankSound();
  state.message = `${card.name} traded at the shell market: +1 🐚.`;
  render();
}

function endTurn() {
  if (state.over) return;
  const plays = playBrineTurn(state);
  const hits = resolveLanes(state);
  if (hits.length) hitSound();
  hits.forEach((h, n) => floatDamage(`-${h.amount} ♥`, 300 + h.lane * 400, h.who === 'enemy' ? 150 : 470));
  const winner = winnerOf(state);
  if (winner) return finishDuel(winner);
  state.round += 1;
  state.shells = Math.min(9, state.shells + 2);
  state.enemyShells = Math.min(9, state.enemyShells + 2);
  drawCards(state, 'you', 1); drawCards(state, 'enemy', 1);
  state.brineIntent = chooseBrinePlay(state);
  const brineText = plays.length ? `Brine played ${plays.map(p => p.card.value + ' ' + p.card.name).join(' and ')}. ` : 'Brine held back. ';
  state.message = brineText + `Round ${state.round}: the tide has turned — check each lane's favoured suit.`;
  render();
}

function finishDuel(winner) {
  state.over = true; render();
  if (winner === 'you') {
    winSound();
    showOverlay(`<div class="bigGlyph">🏆⚓🐚</div><h1>YOU WIN!</h1><h2>The Ninth Harbor charts your name in gold</h2>
      <p>Captain Brine's life hit <b>0 ♥</b> in round ${state.round}. You finish with <b>${Math.max(0, state.yourLife)} ♥</b> and ${state.shells} shells to spare.</p>
      <div class="rules"><div class="rule"><b>♥ ${Math.max(0, state.yourLife)} — 0</b>final life totals</div>
      <div class="rule"><b>ROUND ${state.round}</b>duel length</div>
      <div class="rule"><b>≋ ◐ ♧</b>every tide read right</div></div>
      <button onclick="location.reload()">⚓ DUEL AGAIN</button>`);
  } else {
    loseSound();
    showOverlay(`<div class="bigGlyph">🦀🌊</div><h1>BRINE WINS</h1><h2>The tide takes your chart — this time</h2>
      <p>Your life hit <b>0 ♥</b> in round ${state.round}. Brine keeps <b>${Math.max(0, state.enemyLife)} ♥</b>. Contest his telegraphed intent, bank cheap cards, and chase chart-pairs.</p>
      <div class="rules"><div class="rule"><b>0 — ♥ ${Math.max(0, state.enemyLife)}</b>final life totals</div>
      <div class="rule"><b>ROUND ${state.round}</b>duel length</div>
      <div class="rule"><b>INTENT</b>read it, then counter it</div></div>
      <button onclick="location.reload()">🧭 TRY AGAIN</button>`);
  }
}

function showTitle() {
  showOverlay(`<div class="bigGlyph">⚓≋◐♧</div><h1>TIDECHART</h1><h2>Duel of the Ninth Harbor — an open-hand card duel</h2>
    <p>Both hands lie face-up. Captain Brine telegraphs his next play as <b>INTENT</b>.
    Win lanes, read the rotating tide, and sink him from <b>20 ♥</b> to zero.</p>
    <div class="rules">
      <div class="rule"><b>≋ ◐ ♧ THREE TIDES</b>Wave, Shell and Kelp. A card in its lane's favoured tide gets +2 power — and the tide rotates every round.</div>
      <div class="rule"><b>🐚 SHELLS &amp; PAIRS</b>Cards cost 0–3 shells. Bank a card for +1, or chart the same value in two lanes to draw and heal.</div>
      <div class="rule"><b>🦀 READ BRINE</b>His intent shows card and lane. Contest it, outflank it, or let him waste a leviathan.</div>
    </div>
    <button id="startBtn">⚓ START THE DUEL</button>
    <p style="margin-top:14px;font-size:15px">Mouse or keys 1–6 · Q W E · B · SPACE</p>`);
  document.getElementById('startBtn').addEventListener('click', () => { showOverlay(''); playCardSound(); });
}

// Screenshot presets: real game states, rendered by the game's own code.
function applyShot(shot) {
  if (shot === 'title') { render(); showTitle(); return; }
  if (shot === 'table') {
    state.round = 4; state.yourLife = 17; state.enemyLife = 14; state.shells = 4; state.enemyShells = 3;
    const take = (who, suit, value) => {
      const hand = who === 'you' ? state.yourHand : state.enemyHand;
      const deck = who === 'you' ? state.yourDeck : state.enemyDeck;
      let i = hand.findIndex(c => c.suit === suit && c.value === value);
      if (i >= 0) return hand.splice(i, 1)[0];
      i = deck.findIndex(c => c.suit === suit && c.value === value);
      return deck.splice(i, 1)[0];
    };
    state.lanes[0].you.push(take('you', 'kelp', 7));
    state.lanes[0].enemy.push(take('enemy', 'wave', 6));
    state.lanes[1].you.push(take('you', 'shell', 8));
    state.lanes[1].enemy.push(take('enemy', 'shell', 5));
    state.lanes[2].you.push(take('you', 'wave', 5));
    drawCards(state, 'you', 3); drawCards(state, 'enemy', 2);
    state.selected = 1;
    state.brineIntent = chooseBrinePlay(state);
    state.message = 'Round 4: Brine telegraphs his intent — contest Moon Basin, or chart a pair and heal?';
    render(); return;
  }
  if (shot === 'win') { state.round = 7; state.yourLife = 11; state.enemyLife = 0; state.shells = 2; render(); finishDuel('you'); return; }
  if (shot === 'lose') { state.round = 8; state.yourLife = 0; state.enemyLife = 6; render(); finishDuel('enemy'); return; }
  render(); showTitle();
}

document.getElementById('endBtn').addEventListener('click', endTurn);
document.getElementById('bankBtn').addEventListener('click', bankSelected);
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '6' && state.yourHand[Number(k) - 1]) pickCard(Number(k) - 1);
  else if (k === 'q') playToLane(0);
  else if (k === 'w') playToLane(1);
  else if (k === 'e') playToLane(2);
  else if (k === 'b') bankSelected();
  else if (k === ' ' || k === 'enter') { e.preventDefault(); if (document.getElementById('overlay').className === 'show') showOverlay(''); else endTurn(); }
});

applyShot(params.get('shot') || 'title');
