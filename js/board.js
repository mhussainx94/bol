// The communication board: category tabs, phrase cards, the message bar and the toolbar.
import { CATEGORIES, BY_ID, HELP, MOST_USED_DEFAULT } from './vocab.js';
import { S } from './settings.js';
import * as speech from './speech.js';
import * as usage from './usage.js';
import { alarm } from './sound.js';
import { ICONS } from './icons.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MOST = { id: 'most', ur: 'اکثر استعمال', en: 'Most used' };
const TABS = [MOST, ...CATEGORIES];
const MOST_COUNT = 8;

let current = 'most';
let mostIds = [];
let message = [];
let note = () => {};

export function onNote(fn) { note = fn; }

export function init() {
  mostIds = usage.top(MOST_COUNT, MOST_USED_DEFAULT);
  renderTabs();
  renderGrid();
  renderMessage();
  $('cats').addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (!b) return;
    // The open tab again: keep the page as it is; the scanner wraps to its first card.
    if (b.dataset.cat === current) note('Back to the first card');
    else showCategory(b.dataset.cat);
  });
  $('grid').addEventListener('click', (e) => {
    const b = e.target.closest('.card');
    if (b) choose(BY_ID.get(b.dataset.id));
  });
  $('t-help').addEventListener('click', help);
  $('t-speak').addEventListener('click', () => speech.speak(message));
  $('t-del').addEventListener('click', () => { message.pop(); renderMessage(); });
  $('t-clear').addEventListener('click', () => { message = []; renderMessage(); });
  new ResizeObserver(setCols).observe($('grid'));
}

// "Most used" is worked out when its tab opens, not while someone is choosing,
// so cards never jump under the person's eyes. Category pages never change order.
export function showCategory(id) {
  current = id;
  if (id === 'most') mostIds = usage.top(MOST_COUNT, MOST_USED_DEFAULT);
  renderTabs();
  renderGrid();
}

export function refreshMost() {
  mostIds = usage.top(MOST_COUNT, MOST_USED_DEFAULT);
  if (current === 'most') renderGrid();
}

function itemsFor(id) {
  if (id === 'most') return mostIds.map((i) => BY_ID.get(i)).filter(Boolean);
  const cat = CATEGORIES.find((c) => c.id === id);
  return cat ? cat.items : [];
}

export function renderTabs() {
  $('cats').innerHTML = TABS.map((t) => `
    <button type="button" class="tab cat-${t.id}" data-cat="${t.id}" aria-pressed="${t.id === current}">
      <span class="ur" lang="ur">${esc(t.ur)}</span><span class="en">${esc(t.en)}</span>${t.id === current ? '<span class="here">You are here</span>' : ''}
    </button>`).join('');
}

export function renderGrid() {
  $('grid').innerHTML = itemsFor(current).map((it) => `
    <button type="button" class="card cat-${it.cat}" data-id="${it.id}" aria-label="${esc(it.en)}">
      <span class="em" aria-hidden="true">${ICONS[it.id] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[it.id]}"/></svg>` : it.sym}</span>
      <span class="ur" lang="ur">${esc(it.ur)}</span>
      <span class="en">${esc(S.label === 'english' ? it.en : it.ro)}</span>
    </button>`).join('');
  setCols();
}

export function renderMessage() {
  $('msg').innerHTML = message.length
    ? message.map((it) => `<span class="chip cat-${it.cat}"><span class="ur" lang="ur">${esc(it.ur)}</span><span class="en">${esc(it.en)}</span></span>`).join('')
    : '<span class="empty" dir="ltr">Chosen phrases appear here</span>';
}

export function choose(item) {
  if (!item) return;
  message.push(item);
  renderMessage();
  usage.bump(item.id);
  if (S.speak) speech.speak([item]);
}

export function help() {
  alarm();
  speech.speak([HELP]);
  document.body.classList.remove('alarm');
  void document.body.offsetWidth;
  document.body.classList.add('alarm');
}

export function setCols() {
  const grid = $('grid');
  const w = grid.clientWidth || 800;
  const cols = S.big ? (w < 560 ? 2 : 3) : (w < 380 ? 2 : w < 640 ? 3 : 4);
  grid.style.setProperty('--c', cols);
}

// Rows for switch scanning: toolbar, tabs, then the cards row by row.
export function rows() {
  const R = [[...$('tools').children], [...$('cats').children]];
  const cards = [...$('grid').children];
  const c = Number(getComputedStyle($('grid')).getPropertyValue('--c')) || 4;
  for (let k = 0; k < cards.length; k += c) R.push(cards.slice(k, k + c));
  return R;
}

// After choosing a card or a tab, the highlight goes to the first row of cards;
// after a toolbar button it stays on the toolbar.
export function nextRowAfter(el) { return el.closest('#tools') ? 0 : 2; }

export const getMessage = () => message.slice();
export const getCurrent = () => current;

// Step mode: every option in order, one at a time: cards, then tabs, then toolbar.
export function flat() {
  return [...$('grid').children, ...$('cats').children, ...$('tools').children];
}

// After choosing: a card keeps the highlight (and flashes so the person sees what was picked),
// a category tab goes to the first card of the new page, a toolbar button keeps its place.
export function afterFlat(el) {
  if (el.closest('#tools')) return flat().indexOf(el);
  if (el.closest('#cats')) return 0;
  // Choosing may re-render the grid (Most used), so find the card again by id.
  const card = [...$('grid').children].find((c) => c.dataset.id === el.dataset.id) || el;
  card.classList.remove('chosen');
  void card.offsetWidth;
  card.classList.add('chosen');
  setTimeout(() => card.classList.remove('chosen'), 600);
  return Math.max(0, flat().indexOf(card));
}
