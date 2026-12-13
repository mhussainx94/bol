// Yes/No mode: answer a caregiver's question with one gesture, without scanning.
// With two gestures: first = yes, second = no.
// With one gesture: once = yes, twice quickly = no.
import { S, GESTURES, hasSecond } from './settings.js';
import { YES, NO } from './vocab.js';
import * as speech from './speech.js';
import { beep } from './sound.js';

const $ = (id) => document.getElementById(id);
let open = false;
let pending = null;
let log = [];
let onClose = () => {};

export const isOpen = () => open;

export function init(options = {}) {
  if (options.onClose) onClose = options.onClose;
  $('yn-yes').addEventListener('click', () => answer('yes'));
  $('yn-no').addEventListener('click', () => answer('no'));
  $('yn-close').addEventListener('click', hide);
  updateHints();
}

export function show() {
  open = true;
  $('yesno').hidden = false;
  updateHints();
  $('yn-yes').focus();
}

export function hide() {
  if (!open) return;
  open = false;
  cancelPending();
  $('yesno').hidden = true;
  $('b-yesno').focus();
  onClose();
}

export function updateHints() {
  const first = GESTURES[S.gesture];
  if (hasSecond()) {
    const second = GESTURES[S.second];
    $('yn-yes-how').textContent = first.en;
    $('yn-no-how').textContent = second.en;
    $('yn-hint').textContent = `To answer, ${first.how} for yes, or ${second.how} for no. Keyboard: Y and N.`;
  } else {
    $('yn-yes-how').textContent = `${first.en} once`;
    $('yn-no-how').textContent = `${first.en} twice`;
    $('yn-hint').textContent = `To answer, ${first.how} once for yes, or twice quickly for no. Keyboard: Y and N.`;
  }
}

// Switch 1 (first gesture or Space).
export function primary() {
  if (hasSecond()) { answer('yes'); return; }
  if (pending) { answer('no'); return; }
  $('yn-yes').classList.add('wait');
  const pend = $('yn-pending');
  pend.hidden = false;
  pend.textContent = 'Yes in a moment. Do it again now for no.';
  pending = setTimeout(() => answer('yes'), S.doubleMs);
}

// Switch 2 (second gesture or Enter).
export function second() { answer('no'); }

function cancelPending() {
  if (pending) clearTimeout(pending);
  pending = null;
  $('yn-yes').classList.remove('wait');
  $('yn-pending').hidden = true;
}

export function answer(kind) {
  cancelPending();
  const el = $(kind === 'yes' ? 'yn-yes' : 'yn-no');
  el.classList.remove('hit');
  void el.offsetWidth;
  el.classList.add('hit');
  setTimeout(() => el.classList.remove('hit'), 700);
  if (S.sound) beep(kind === 'yes' ? 1046 : 523, 0.12, 0.12);
  speech.speak([kind === 'yes' ? YES : NO]);
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  log = [{ kind, time }, ...log].slice(0, 6);
  $('yn-log').innerHTML = log.map((l) => `<li>${l.kind === 'yes' ? 'Yes' : 'No'} · ${l.time}</li>`).join('');
}
