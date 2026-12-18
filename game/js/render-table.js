// Rendering the harbour table: both open hands, lanes, life totals, intent, overlays.
import { SUITS } from './deck.js';
import { LANES, favoredSuit, lanePower } from './rules.js';
import { intentText } from './ai-opponent.js';

const $ = id => document.getElementById(id);

export function cardElement(card, opts = {}) {
  const el = document.createElement('div');
  el.className = `card suit-${card.suit}` + (opts.selected ? ' selected' : '') + (opts.unaffordable ? ' unaffordable' : '');
  el.innerHTML = `<div class="value">${card.value}</div><div class="cost">🐚${card.cost}</div>` +
    `<div class="glyph">${SUITS[card.suit].glyph}</div>` +
    (opts.keyHint ? `<div class="keyHint">${opts.keyHint}</div>` : '') +
    `<div class="cardName">${card.name.toUpperCase()}</div>`;
  if (opts.onClick) el.addEventListener('click', opts.onClick);
  return el;
}

export function renderTable(state, handlers) {
  $('yourLife').textContent = Math.max(0, state.yourLife);
  $('enemyLife').textContent = Math.max(0, state.enemyLife);
  $('shellCount').textContent = state.shells;
  $('enemyDeck').textContent = state.enemyDeck.length;
  $('roundBadge').textContent = `ROUND ${state.round} · TIDE TURNS EACH ROUND`;
  $('intentText').textContent = intentText(state);
  $('messageBar').textContent = state.message;

  const enemyHand = $('enemyHand'); enemyHand.innerHTML = '';
  state.enemyHand.forEach(card => enemyHand.appendChild(cardElement(card)));

  const yourHand = $('yourHand'); yourHand.innerHTML = '';
  state.yourHand.forEach((card, i) => yourHand.appendChild(cardElement(card, {
    selected: state.selected === i,
    unaffordable: card.cost > state.shells,
    keyHint: String(i + 1),
    onClick: () => handlers.pickCard(i),
  })));

  const lanes = $('lanes'); lanes.innerHTML = '';
  state.lanes.forEach((lane, i) => {
    const fav = favoredSuit(i, state.round);
    const el = document.createElement('div');
    el.className = 'lane';
    el.innerHTML = `<div class="laneHead"><span class="laneName">${LANES[i].name}</span>` +
      `<span class="tideBadge tide-${fav}">${SUITS[fav].glyph} ${SUITS[fav].label} +2 · ${LANES[i].key}</span></div>` +
      `<div class="laneCards"><div class="side yourSide"></div>` +
      `<div class="vs"><span class="powerYou">YOU</span><b>${lanePower(lane.you, i, state.round)} : ${lanePower(lane.enemy, i, state.round)}</b><span class="powerEnemy">BRINE</span></div>` +
      `<div class="side enemySide"></div></div>`;
    lane.you.forEach(c => el.querySelector('.yourSide').appendChild(cardElement(c)));
    lane.enemy.forEach(c => el.querySelector('.enemySide').appendChild(cardElement(c)));
    el.addEventListener('click', () => handlers.playToLane(i));
    lanes.appendChild(el);
  });
}

export function showOverlay(html) {
  const o = $('overlay');
  o.innerHTML = html ? `<div class="panel">${html}</div>` : '';
  o.className = html ? 'show' : '';
}

export function floatDamage(text, left, top) {
  const el = document.createElement('div');
  el.className = 'damageFloat'; el.textContent = text;
  el.style.left = left + 'px'; el.style.top = top + 'px';
  document.getElementById('harbor').appendChild(el);
  setTimeout(() => el.remove(), 1150);
}
