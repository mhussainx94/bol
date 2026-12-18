// Settings: defaults, saving in this browser, and the colour theme.

export const GESTURES = {
  brows: { en: 'Raise eyebrows', how: 'raise your eyebrows', doIt: 'Raise your eyebrows and hold', ur: 'بھنویں اوپر اٹھائیں' },
  mouth: { en: 'Open mouth', how: 'open your mouth', doIt: 'Open your mouth and hold', ur: 'منہ کھولیں' },
  blink: { en: 'Long blink', how: 'close both eyes for a moment', doIt: 'Close both eyes and hold', ur: 'دونوں آنکھیں بند کریں' }
};

export const DEFAULTS = Object.freeze({
  gesture: 'brows',
  second: 'mouth',
  thr: { brows: 0.4, mouth: 0.3, blink: 0.6 },
  hold: { brows: 200, mouth: 200, blink: 600 },
  mode: 'step',
  scanMs: 1500,
  doubleMs: 1600,
  speak: true,
  sound: true,
  big: false,
  voice: '',
  theme: 'light',
  label: 'roman',
  v: 2
});

const KEY = 'bol-settings-v1';
const clone = (o) => JSON.parse(JSON.stringify(o));

function load() {
  const s = clone(DEFAULTS);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    for (const k of Object.keys(s)) {
      if (!(k in saved)) continue;
      if (typeof s[k] === 'object') {
        for (const g of Object.keys(s[k])) if (typeof saved[k]?.[g] === 'number') s[k][g] = saved[k][g];
      } else if (typeof saved[k] === typeof s[k]) {
        s[k] = saved[k];
      }
    }
  } catch (e) {
    // Storage blocked or corrupt: run with defaults.
  }
  // Settings saved before v2 used automatic colours; the approved design opens in light.
  try { if ((JSON.parse(localStorage.getItem(KEY) || '{}') || {}).v !== 2) { s.theme = 'light'; s.v = 2; } } catch (e) { /* defaults */ }
  // Brows below 0.30 sits inside resting noise and moves by itself: reset it.
  if (s.thr.brows < 0.3) s.thr.brows = DEFAULTS.thr.brows;
  if (!GESTURES[s.gesture]) s.gesture = DEFAULTS.gesture;
  if (s.second !== 'none' && (!GESTURES[s.second] || s.second === s.gesture)) s.second = 'none';
  return s;
}

export const S = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* not saved */ }
}

export function resetSettings() {
  const d = clone(DEFAULTS);
  for (const k of Object.keys(d)) S[k] = d[k];
  save();
}

// Step mode needs two switches: first = next, second = choose.
export function stepMode() {
  return S.mode === 'step' && hasSecond();
}

export function hasSecond() {
  return S.second !== 'none' && S.second !== S.gesture;
}

const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function resolvedTheme() {
  if (S.theme === 'auto') return darkQuery && darkQuery.matches ? 'night' : 'light';
  return S.theme === 'night' ? 'night' : 'light';
}

export function applyTheme() {
  const t = resolvedTheme();
  document.documentElement.dataset.theme = t;
  document.body.classList.toggle('big', S.big);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = t === 'night' ? '#181B30' : '#171A33';
}

if (darkQuery && darkQuery.addEventListener) {
  darkQuery.addEventListener('change', () => { if (S.theme === 'auto') applyTheme(); });
}
