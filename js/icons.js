// Line icons for every phrase (24x24, stroke only), matching the design canvas.
// Keyed by phrase id (see js/vocab.js). A phrase without an icon falls back to its emoji.

const FACE = 'M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18z';
const PERSON = 'M12 3a4 4 0 1 1 0 8a4 4 0 1 1 0-8zM4 21a8 8 0 0 1 16 0';
const CHILD = 'M12 6a3 3 0 1 1 0 6a3 3 0 1 1 0-6zM6.5 21a5.5 5.5 0 0 1 11 0';
const HAND = 'M7 11V6a1.5 1.5 0 0 1 3 0v4V4.5a1.5 1.5 0 0 1 3 0V10V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-2.6 0-3.8-1.6-5.6-4.6L2.9 13a1.5 1.5 0 0 1 2.5-1.6z';
const TURN = 'M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4';

export const ICONS = {
  // Needs
  'i-need-water': 'M12 3c3.5 4.2 6 7.3 6 10.2A6 6 0 0 1 6 13.2C6 10.3 8.5 7.2 12 3z',
  'i-am-hungry': 'M3 11h18a9 9 0 0 1-18 0zM8 7.5c0-1 1-1.5 1-2.5M12 7.5c0-1 1-1.5 1-2.5M16 7.5c0-1 1-1.5 1-2.5',
  'i-need-the-washroom': 'M7 3h4v8H7zM4 11h16a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM9 17l-1 4h8l-1-4',
  'i-need-my-medicine': 'M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 7l7 7',
  'i-want-to-rest': 'M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 9a2 2 0 1 1 0 4a2 2 0 1 1 0-4',
  'please-turn-me-over': TURN,
  'i-feel-cold': 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5',
  'i-feel-hot': 'M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8',
  'i-want-to-pray': 'M5 20v-8a7 7 0 0 1 14 0v8zM12 5V2.5M3 20h18M10 20v-4a2 2 0 0 1 4 0v4',
  'turn-on-the-fan': 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7',
  'turn-on-the-tv': 'M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM8 21h8M9 2l3 4 3-4',
  'i-want-to-go-outside': 'M14 3H6v18h8M11 12h10M17 8l4 4-4 4',
  // Pain and body
  'i-am-in-pain': 'M13 2L4 14h7l-1 8 9-12h-7z',
  'my-head-hurts': 'M12 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14zM5.4 9.5h13.2M12 18v3M9 21h6',
  'my-stomach-hurts': 'M8 3v5a5 5 0 0 0-3 4.5V21M16 3v5a5 5 0 0 1 3 4.5V21M12 12a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5',
  'my-tooth-hurts': 'M7 3C5 3 4 5 4 7c0 3 1 4 1.5 7S7 21 8.5 21s1.5-5 3.5-5 2 5 3.5 5 1.5-4 2-7S20 10 20 7c0-2-1-4-3-4-2 0-3 1-5 1S9 3 7 3z',
  'my-leg-hurts': 'M9 2v10c0 2-1 4-1 6v3h7v-2l-2-1v-6c0-2 1-4 1-6V2',
  'it-is-hard-to-breathe': 'M12 3v8M12 11l-3-2M12 11l3-2M9 7C6 7 4 12 4 16c0 2 1 4 3 4s3-1.5 3-3.5V9M15 7c3 0 5 5 5 9 0 2-1 4-3 4s-3-1.5-3-3.5V9',
  'i-feel-like-vomiting': `${FACE}M8 16c2-2 6-2 8 0M8.5 9l2 1.2M15.5 9l-2 1.2`,
  'i-feel-dizzy': 'M12 12a2 2 0 1 1 2-2a4 4 0 1 1-4-4a6 6 0 1 1-6 6',
  'a-little-pain': 'M3 20h18M6 20v-4',
  'a-lot-of-pain': 'M3 20h18M6 20v-4M12 20v-9M18 20V5',
  'call-the-doctor': 'M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2M18 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  'call-the-nurse': `${FACE}M12 8v8M8 12h8`,
  // Feelings
  'i-am-happy': `${FACE}M8 14a5 5 0 0 0 8 0M9 9.5h.01M15 9.5h.01`,
  'i-am-sad': `${FACE}M8 16.5a5 5 0 0 1 8 0M9 9.5h.01M15 9.5h.01`,
  'i-am-scared': `${FACE}M9.5 15h5v2.5h-5zM8 8.5l2 1M16 8.5l-2 1M9 11.5h.01M15 11.5h.01`,
  'i-am-angry': `${FACE}M8 16h8M7.5 8l3 1.5M16.5 8l-3 1.5M9 11.5h.01M15 11.5h.01`,
  'i-feel-tired': `${FACE}M8 10h3M13 10h3M10 16h4`,
  'i-feel-restless': `${FACE}M7.5 15.5c1-1 2 1 3 0s2 1 3 0 2 1 3 0M9 9.5h.01M15 9.5h.01`,
  'i-did-not-understand': `${FACE}M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4V14M12 17h.01`,
  'i-love-you': 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  // People
  'call-my-mother': `${PERSON}M8 7c0-3 8-3 8 0`,
  'call-my-father': PERSON,
  'call-my-sister': CHILD,
  'call-my-brother': CHILD,
  'call-the-teacher': 'M2 4h14v9H2zM5 8h8M18 9a2 2 0 1 1 0 4a2 2 0 1 1 0-4zM14 21a4 4 0 0 1 8 0',
  'please-make-a-call-for-me': 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  'someone-come-to-me': 'M15 3a4 4 0 1 1 0 8a4 4 0 1 1 0-8zM8 21a7 7 0 0 1 14 0M2 12h6M5 9l3 3-3 3',
  'please-leave-me-alone': `${PERSON}M3 3l18 18`,
  // Quick replies
  'yes': 'M4 12.5l5 5L20 6.5',
  'no': 'M6 6l12 12M18 6L6 18',
  'maybe': `${FACE}M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4V14M12 17h.01`,
  'okay': `${FACE}M8 12.5l3 3 5-6`,
  'thank-you': 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM9 11l2 2 4-4',
  'wait-stop': HAND,
  'say-it-again': TURN,
  'not-now': `${FACE}M12 7v5l3 2`,
  'hello': `${HAND}M18 3l2-1M19.5 6h2`,
  'goodbye': 'M10 3H4v18h6M14 8l4 4-4 4M8 12h10'
};
