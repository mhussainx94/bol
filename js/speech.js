// Speech output with the browser's own voices.
// Order: an Urdu voice, else a Hindi voice reading the Hindi-script text, else Roman Urdu.
import { S } from './settings.js';

let voices = [];
let onChange = () => {};

export const supported = () => 'speechSynthesis' in window;

export function init(cb) {
  if (cb) onChange = cb;
  if (!supported()) { onChange(); return; }
  const load = () => { voices = window.speechSynthesis.getVoices(); onChange(); };
  window.speechSynthesis.addEventListener('voiceschanged', load);
  load();
}

const lang = (v) => (v.lang || '').toLowerCase().replace('_', '-');

export function list() {
  const rank = (v) => (lang(v).startsWith('ur') ? 0 : lang(v).startsWith('hi') ? 1 : lang(v) === 'en-in' ? 2 : 3);
  return [...voices].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

export function pick() {
  if (S.voice) {
    const chosen = voices.find((v) => v.name === S.voice);
    if (chosen) return chosen;
  }
  const by = (p) => voices.find((v) => lang(v).startsWith(p));
  return by('ur') || by('hi') || voices.find((v) => lang(v) === 'en-in') || voices.find((v) => v.default) || voices[0] || null;
}

export function speak(items) {
  if (!supported() || !items || !items.length) return;
  const v = pick();
  const l = v ? lang(v) : 'ur-pk';
  const text = l.startsWith('ur') ? items.map((i) => i.ur).join('۔ ')
    : l.startsWith('hi') ? items.map((i) => i.hi).join('। ')
      : items.map((i) => i.ro).join('. ');
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (v) u.voice = v;
  u.lang = v ? v.lang : 'ur-PK';
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

export function describe() {
  if (!supported()) return 'This browser cannot speak. Use Microsoft Edge or Google Chrome.';
  const v = pick();
  if (!v) return 'Looking for a speech voice…';
  const where = v.localService ? 'on this device' : 'online, so spoken text goes to the voice provider';
  const urdu = lang(v).startsWith('ur');
  return `Voice: ${v.name} (${v.lang}), ${where}.${urdu ? '' : ' No Urdu voice found. Microsoft Edge on Windows has Urdu voices.'}`;
}
