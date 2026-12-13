// The Settings dialog and the calibration flow.
import { S, save, resetSettings, GESTURES, hasSecond } from './settings.js';
import * as speech from './speech.js';
import * as face from './face.js';
import * as usage from './usage.js';
import * as board from './board.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cb = { onOpen: () => {}, onClose: () => {}, onChange: () => {} };
let calibrating = false;

export const isOpen = () => $('settings').classList.contains('open');
export const isBusy = () => isOpen() || calibrating;

export function init(callbacks) {
  Object.assign(cb, callbacks);
  const opts = Object.entries(GESTURES).map(([k, g]) => `<option value="${k}">${g.en}</option>`).join('');
  $('s-gesture').innerHTML = opts;
  $('s-second').innerHTML = '<option value="none">None (do the first gesture twice for no)</option>' + opts;

  const set = (fn) => (e) => { fn(e.target); save(); sync(); cb.onChange(); };
  $('s-mode').addEventListener('change', set((t) => { S.mode = t.value; }));
  $('s-gesture').addEventListener('change', set((t) => { S.gesture = t.value; if (S.second === S.gesture) S.second = 'none'; }));
  $('s-second').addEventListener('change', set((t) => { S.second = t.value === S.gesture ? 'none' : t.value; }));
  $('s-thr1').addEventListener('input', set((t) => { S.thr[S.gesture] = Number(t.value); }));
  $('s-hold1').addEventListener('input', set((t) => { S.hold[S.gesture] = Number(t.value); }));
  $('s-thr2').addEventListener('input', set((t) => { if (hasSecond()) S.thr[S.second] = Number(t.value); }));
  $('s-hold2').addEventListener('input', set((t) => { if (hasSecond()) S.hold[S.second] = Number(t.value); }));
  $('s-scan').addEventListener('input', set((t) => { S.scanMs = Number(t.value); }));
  $('s-voice').addEventListener('change', set((t) => { S.voice = t.value; }));
  $('s-label').addEventListener('change', set((t) => { S.label = t.value; }));
  $('s-theme').addEventListener('change', set((t) => { S.theme = t.value; }));
  $('s-speak').addEventListener('change', set((t) => { S.speak = t.checked; }));
  $('s-sound').addEventListener('change', set((t) => { S.sound = t.checked; }));
  $('s-big').addEventListener('change', set((t) => { S.big = t.checked; }));

  $('s-test').addEventListener('click', () => speech.speak([{ ur: 'مجھے پانی چاہیے', hi: 'मुझे पानी चाहिए', ro: 'mujhe pani chahiye' }]));
  $('s-reset').addEventListener('click', () => { resetSettings(); sync(); cb.onChange(); note('Settings are back to their defaults.'); });
  $('s-forget').addEventListener('click', () => { usage.clearUsage(); board.refreshMost(); note('Phrase history cleared from this device.'); });
  $('s-cal').addEventListener('click', runCalibration);
  $('s-close').addEventListener('click', close);
  $('settings').addEventListener('click', (e) => { if (e.target === $('settings')) close(); });
  $('c-cancel').addEventListener('click', () => face.cancelCalibration());
  sync();
}

function note(text) { $('s-note').textContent = text; }

export function sync() {
  const g1 = S.gesture;
  $('s-gesture').value = g1;
  $('s-thr1').value = S.thr[g1];
  $('o-thr1').textContent = S.thr[g1].toFixed(2);
  $('s-hold1').value = S.hold[g1];
  $('o-hold1').textContent = `${S.hold[g1]} ms`;
  $('s-second').value = S.second;
  const two = hasSecond();
  $('r-thr2').hidden = !two;
  $('r-hold2').hidden = !two;
  if (two) {
    $('s-thr2').value = S.thr[S.second];
    $('o-thr2').textContent = S.thr[S.second].toFixed(2);
    $('s-hold2').value = S.hold[S.second];
    $('o-hold2').textContent = `${S.hold[S.second]} ms`;
  }
  $('s-mode').value = S.mode;
  $('s-scan').value = S.scanMs;
  $('o-scan').textContent = `${(S.scanMs / 1000).toFixed(1)} s per step`;
  $('s-label').value = S.label;
  $('s-theme').value = S.theme;
  $('s-speak').checked = S.speak;
  $('s-sound').checked = S.sound;
  $('s-big').checked = S.big;
  refreshVoices();
}

export function refreshVoices() {
  const sel = $('s-voice');
  if (!sel) return;
  const voices = speech.list();
  sel.innerHTML = '<option value="">Automatic (Urdu, then Hindi, then English)</option>'
    + voices.map((v) => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('');
  sel.value = voices.some((v) => v.name === S.voice) ? S.voice : '';
  $('vnote').textContent = speech.describe();
}

export function open() {
  sync();
  note('');
  $('settings').classList.add('open');
  cb.onOpen();
  $('s-gesture').focus();
}

export function close() {
  if (!isOpen()) return;
  $('settings').classList.remove('open');
  $('b-set').focus();
  cb.onClose();
}

/* ---------- calibration ---------- */

function showStep({ phase, g, step, total, count }) {
  $('c-step').textContent = `Step ${step} of ${total}`;
  if (phase === 'relax') {
    $('c-big').textContent = 'Relax your face and look at the screen';
    $('c-ur').textContent = 'چہرہ نارمل رکھیں اور اسکرین کی طرف دیکھیں';
  } else {
    $('c-big').textContent = GESTURES[g].doIt;
    $('c-ur').textContent = GESTURES[g].ur;
  }
  $('c-sub').textContent = phase === 'ready' ? 'Get ready…' : count ? `${count}…` : '';
}

export async function runCalibration() {
  $('settings').classList.remove('open');
  calibrating = true;
  cb.onOpen();
  $('calib').classList.add('open');
  $('c-step').textContent = 'Starting the camera';
  $('c-big').textContent = 'One moment…';
  $('c-ur').textContent = '';
  $('c-sub').textContent = '';
  try {
    if (!face.isRunning()) await face.start($('vid'));
  } catch (e) {
    $('c-big').textContent = 'The camera did not start';
    $('c-sub').textContent = e.message || String(e);
    await new Promise((r) => setTimeout(r, 3000));
    finishCalibration();
    return;
  }
  const gestures = hasSecond() ? [S.gesture, S.second] : [S.gesture];
  const result = await face.calibrate(gestures, showStep);
  if (result) {
    const lines = [];
    for (const g of gestures) {
      const r = result[g];
      if (r.ok) { S.thr[g] = r.thr; lines.push(`${GESTURES[g].en}: set to ${r.thr.toFixed(2)}.`); }
      else if (r.reason === 'face') lines.push(`${GESTURES[g].en}: no face seen. Sit facing the camera and try again.`);
      else lines.push(`${GESTURES[g].en}: movement too small, kept ${S.thr[g].toFixed(2)}. Try again with more light.`);
    }
    save();
    sync();
    cb.onChange();
    $('c-step').textContent = 'Done';
    $('c-big').textContent = 'Calibration finished';
    $('c-ur').textContent = 'تیار ہے';
    $('c-sub').textContent = lines.join(' ');
    await new Promise((r) => setTimeout(r, 3500));
  }
  finishCalibration();
}

function finishCalibration() {
  $('calib').classList.remove('open');
  calibrating = false;
  cb.onClose();
}
