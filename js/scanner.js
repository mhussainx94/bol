// Row-column switch scanning. One switch press (Space key or a face gesture)
// enters the highlighted row; the next press chooses the highlighted item.
// A second switch steps back from items to rows.

const st = { on: false, paused: false, level: 'row', r: 0, i: 0, loops: 0, idx: 0, t: null };
const cfg = {
  rows: () => [],          // returns arrays of elements, one array per row
  interval: () => 1500,    // ms per step
  tick: () => {},          // called on each step (sound)
  after: () => 0,          // row to restart at after an item is chosen
  start: () => 0,          // row to start at when scanning turns on
  auto: () => true,        // true: row-then-item scanning on a timer; false: one item at a time, moved by next()
  flat: () => [],          // step mode: every option in order, one at a time
  afterFlat: () => 0,      // step mode: index to go to after choosing
  onChange: () => {}       // called when scanning turns on or off
};

export function configure(options) { Object.assign(cfg, options); }
export const isOn = () => st.on;

export function setOn(on) {
  st.on = on;
  st.level = 'row';
  st.r = cfg.start();
  st.i = 0;
  st.loops = 0;
  st.idx = 0;
  highlight();
  schedule();
  cfg.onChange(on);
}

export function toggle() { setOn(!st.on); }

export function pause() {
  st.paused = true;
  clearTimeout(st.t);
  clearMarks();
}

export function resume() {
  st.paused = false;
  highlight();
  schedule();
}

export function refresh() { highlight(); }

export function press() {
  if (!st.on) { setOn(true); return; }
  if (st.paused) return;
  const R = cfg.rows();
  if (!R.length) return;
  st.r %= R.length;
  const row = R[st.r];
  if (st.level === 'row') {
    if (row.length === 1) { activate(row[0]); return; }
    st.level = 'item';
    st.i = 0;
    st.loops = 0;
    highlight();
    schedule();
    return;
  }
  activate(row[st.i]);
}

// Step mode: move the highlight one place back (wraps to the last option).
export function prev() {
  if (!st.on) { setOn(true); return; }
  if (st.paused || cfg.auto()) return;
  const F = cfg.flat();
  if (!F.length) return;
  st.idx = (st.idx - 1 + F.length) % F.length;
  cfg.tick();
  highlight();
}

// Step mode, switch 1: move the highlight one place. Past the last item of a row,
// it goes back to choosing rows, on the next row.
export function next() {
  if (!st.on) { setOn(true); return; }
  if (st.paused) return;
  if (!cfg.auto()) {
    const F = cfg.flat();
    if (!F.length) return;
    st.idx = (st.idx + 1) % F.length;
    cfg.tick();
    highlight();
    return;
  }
  const R = cfg.rows();
  if (!R.length) return;
  if (st.level === 'row') {
    st.r = (st.r + 1) % R.length;
  } else {
    st.i += 1;
    if (st.i >= R[st.r % R.length].length) { st.level = 'row'; st.i = 0; st.r = (st.r + 1) % R.length; }
  }
  cfg.tick();
  highlight();
}

// Step mode, switch 2: open the highlighted row, or choose the highlighted item.
export function select() {
  if (!st.on) { setOn(true); return; }
  if (st.paused) return;
  if (!cfg.auto()) {
    const F = cfg.flat();
    const el = F[st.idx % (F.length || 1)];
    if (!el) return;
    el.click();
    st.idx = cfg.afterFlat(el);
    highlight();
    return;
  }
  press();
}

export function back() {
  if (!st.on || st.paused || st.level !== 'item') return;
  st.level = 'row';
  highlight();
  schedule();
}

function activate(el) {
  if (!el) return;
  el.click();
  st.level = 'row';
  st.r = cfg.after(el);
  st.i = 0;
  highlight();
  schedule();
}

function step() {
  const R = cfg.rows();
  if (R.length) {
    if (st.level === 'row') {
      st.r = (st.r + 1) % R.length;
    } else {
      st.i += 1;
      if (st.i >= R[st.r % R.length].length) {
        st.i = 0;
        st.loops += 1;
        if (st.loops >= 2) st.level = 'row';
      }
    }
    cfg.tick();
    highlight();
  }
  schedule();
}

function schedule() {
  clearTimeout(st.t);
  if (st.on && !st.paused && cfg.auto()) st.t = setTimeout(step, cfg.interval());
}

function clearMarks() {
  document.querySelectorAll('.sr, .si').forEach((e) => e.classList.remove('sr', 'si'));
}

function highlight() {
  clearMarks();
  if (!st.on || st.paused) return;
  if (!cfg.auto()) {
    const F = cfg.flat();
    if (!F.length) return;
    st.idx %= F.length;
    F[st.idx].classList.add('si');
    F[st.idx].scrollIntoView({ block: 'nearest' });
    return;
  }
  const R = cfg.rows();
  if (!R.length) return;
  st.r %= R.length;
  const row = R[st.r];
  if (st.level === 'row') {
    row.forEach((e) => e.classList.add('sr'));
    if (row[0]) row[0].scrollIntoView({ block: 'nearest' });
  } else {
    const el = row[st.i];
    if (el) { el.classList.add('si'); el.scrollIntoView({ block: 'nearest' }); }
  }
}

// For tests and debugging.
export const debugState = () => ({ ...st, t: undefined });
