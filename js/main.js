// Bol start-up: connects the board, scanner, face control, speech and settings.
import { S, applyTheme, GESTURES, hasSecond, stepMode } from './settings.js';
import * as board from './board.js';
import * as scanner from './scanner.js';
import * as face from './face.js';
import * as speech from './speech.js';
import * as yesno from './yesno.js';
import * as ui from './settings-ui.js';
import { beep } from './sound.js';

const $ = (id) => document.getElementById(id);

applyTheme();
board.init();
board.onNote(showNote);
ui.init({
  onOpen: () => scanner.pause(),
  onClose: () => { if (!yesno.isOpen()) scanner.resume(); },
  onChange: refreshAll
});
speech.init(ui.refreshVoices);
yesno.init({ onClose: () => scanner.resume() });

scanner.configure({
  rows: board.rows,
  interval: () => S.scanMs,
  tick: () => { if (S.sound) beep(660, 0.03, 0.04); },
  after: board.nextRowAfter,
  start: () => 2,
  auto: () => !stepMode(),
  flat: board.flat,
  afterFlat: board.afterFlat,
  onChange: (on) => {
    $('b-scan').classList.toggle('on', on);
    $('b-scan').setAttribute('aria-pressed', String(on));
    $('b-scan-label').textContent = on ? 'Scanning on' : 'Scanning off';
  }
});

face.configure(() => ({ active: hasSecond() ? [S.gesture, S.second] : [S.gesture], thr: S.thr, hold: S.hold, priority: stepMode() ? S.second : null }));
face.on('status', showCamStatus);
face.on('frame', showFrame);
face.on('gesture', routeGesture);

$('b-cam').addEventListener('click', toggleCamera);
$('b-scan').addEventListener('click', () => scanner.toggle());
$('b-yesno').addEventListener('click', () => { scanner.pause(); yesno.show(); });
$('b-set').addEventListener('click', () => ui.open());
$('b-cal').addEventListener('click', () => ui.runCalibration());

refreshAll();

/* ---------- switches: keyboard and face ---------- */

// Step mode: switch 1 moves the highlight, switch 2 chooses.
// Automatic mode: the highlight moves by itself; switch 1 chooses, switch 2 steps back.
function switch1() {
  if (stepMode()) scanner.next();
  else if (!scanner.isOn()) scanner.setOn(true);
  else scanner.press();
}

function switch2() {
  if (stepMode()) scanner.select();
  else scanner.back();
}

const NEXT_DELAY_MS = 250;
let pendingNext = 0;
const DOUBLE_MS = 700;   // two raises this close = one step back
let lastMove = -Infinity;
let moved = false;
const CHOOSE_GAP_MS = 1200;
let lastChoose = -Infinity;

function routeGesture(g) {
  const meter = g === S.gesture ? $('m1') : $('m2');
  meter.classList.remove('hit');
  void meter.offsetWidth;
  meter.classList.add('hit');
  if (ui.isBusy()) return;
  if (yesno.isOpen()) {
    if (g === S.gesture) yesno.primary();
    else yesno.second();
    return;
  }
  if (stepMode()) {
    // Opening the mouth can lift the brows first: wait briefly before moving,
    // and if "choose" arrives in that window, drop the move and choose this card.
    if (g === S.gesture) {
      const now = performance.now();
      if (now - lastMove < DOUBLE_MS) {
        // Second raise: a double raise means "back". Undo the first move if it already happened.
        lastMove = -Infinity;
        if (pendingNext) { clearTimeout(pendingNext); pendingNext = 0; }
        else if (moved) scanner.prev();
        scanner.prev();
        return;
      }
      lastMove = now;
      moved = false;
      clearTimeout(pendingNext);
      pendingNext = setTimeout(() => { pendingNext = 0; if (!ui.isBusy() && !yesno.isOpen()) { switch1(); moved = true; } }, NEXT_DELAY_MS);
    } else {
      clearTimeout(pendingNext);
      pendingNext = 0;
      // One mouth-open can register twice; ignore a second choose that comes too soon.
      const now = performance.now();
      if (now - lastChoose < CHOOSE_GAP_MS) return;
      lastChoose = now;
      switch2();
    }
    return;
  }
  if (g === S.gesture) switch1();
  else switch2();
}

document.addEventListener('keydown', (e) => {
  if (ui.isBusy()) {
    if (e.key === 'Escape') { if (ui.isOpen()) ui.close(); else face.cancelCalibration(); }
    return;
  }
  if (yesno.isOpen()) {
    if (e.key === ' ') { e.preventDefault(); yesno.primary(); }
    else if (e.key === 'Enter') { e.preventDefault(); yesno.second(); }
    else if (e.key === 'y' || e.key === 'Y') yesno.answer('yes');
    else if (e.key === 'n' || e.key === 'N') yesno.answer('no');
    else if (e.key === 'Escape') yesno.hide();
    return;
  }
  if (e.target.closest && e.target.closest('input, select, textarea')) return;
  if (e.key === ' ' && e.shiftKey && stepMode()) { e.preventDefault(); scanner.prev(); }
  else if (e.key === ' ') { e.preventDefault(); switch1(); }
  else if (e.key === 'Enter' && (scanner.isOn() || stepMode())) { e.preventDefault(); switch2(); }
});

/* ---------- camera ---------- */

async function toggleCamera() {
  if (face.isRunning()) { face.stop(); return; }
  $('b-cam').disabled = true;
  try {
    await face.start($('vid'));
    if (!yesno.isOpen() && !scanner.isOn()) scanner.setOn(true);
  } catch (e) {
    showCamStatus('error', e);
  } finally {
    $('b-cam').disabled = false;
  }
}

const CAM_TEXT = {
  loading: 'Loading the face model (about 4 MB, the first time only)…',
  permission: 'Allow camera access to continue…',
  off: 'Face control is off. Video never leaves this device.'
};

function cameraError(e) {
  if (!e) return 'Face control could not start.';
  if (e.name === 'NotAllowedError') return 'Camera permission is blocked. Allow the camera in the address bar, then try again.';
  if (e.name === 'NotFoundError') return 'No camera was found on this device.';
  if (e.name === 'NotReadableError') return 'Another app is using the camera. Close it and try again.';
  if (e.name === 'InsecureContext') return e.message;
  return 'Face control could not start. The face model loads from the internet the first time, so check the connection and try again.';
}

function showCamStatus(state, err) {
  const running = state === 'running';
  $('b-cam').classList.toggle('on', running);
  $('b-cam').setAttribute('aria-pressed', String(running));
  $('b-cam-label').textContent = running ? 'Stop face control' : 'Start face control';
  const p = $('camtxt');
  p.hidden = running;
  if (!running) {
    p.textContent = state === 'error' ? cameraError(err) : CAM_TEXT[state] || '';
    $('facepill').hidden = true;
    setMeter(1, 0);
    setMeter(2, 0);
  }
}

function showFrame({ face: found, scores }) {
  const pill = $('facepill');
  pill.hidden = false;
  pill.textContent = found ? 'Face found' : 'No face: look at the screen';
  pill.classList.toggle('lost', !found);
  setMeter(1, scores[S.gesture]);
  if (hasSecond()) setMeter(2, scores[S.second]);
}

function setMeter(n, v) {
  const g = n === 1 ? S.gesture : S.second;
  if (!GESTURES[g]) return;
  const fill = $(`m${n}-fill`);
  fill.style.width = `${Math.min(100, v * 100)}%`;
  fill.classList.toggle('over', v >= S.thr[g]);
  $(`m${n}-val`).textContent = v.toFixed(2);
}

// A short message in the hint area (read out by screen readers), then the usual hint.
let noteTimer = 0;
function showNote(text) {
  clearTimeout(noteTimer);
  $('hint').textContent = text;
  noteTimer = setTimeout(refreshAll, 2500);
}

/* ---------- refresh after settings change ---------- */

function refreshAll() {
  applyTheme();
  const step = stepMode();
  $('m1-name').textContent = `${GESTURES[S.gesture].en}: ${step ? 'move' : 'choose'}`;
  $('m1-thr').style.left = `${S.thr[S.gesture] * 100}%`;
  const two = hasSecond();
  $('m2').hidden = !two;
  if (two) {
    $('m2-name').textContent = `${GESTURES[S.second].en}: ${step ? 'choose' : 'go back'}`;
    $('m2-thr').style.left = `${S.thr[S.second] * 100}%`;
  }
  document.body.classList.toggle('step', step);
  $('m-note').hidden = !step;
  $('m-note').textContent = `${S.gesture === 'brows' ? 'Eyebrows' : GESTURES[S.gesture].en} twice = back`;
  $('hint').textContent = step
    ? `Tap a card. Or ${GESTURES[S.gesture].how} to move and ${GESTURES[S.second].how} to choose (keyboard: Space and Enter).`
    : `Tap a card, or press Space to scan. With face control on, ${GESTURES[S.gesture].how} to choose.`;
  yesno.updateHints();
  board.renderGrid();
  scanner.refresh();
}

/* ---------- offline support ---------- */

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline mode unavailable */ });
  });
}

// For tests and debugging in the browser console.
window.bol = { S, board, scanner, yesno, face };
