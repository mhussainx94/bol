// Face control: the camera feeds Google's MediaPipe Face Landmarker, which runs
// inside the browser. It gives scores from 0 to 1 for face movements
// ("blendshapes"). We turn three of them into switch presses.
// No camera frame is ever uploaded: only the model files are downloaded.

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const NAMES = ['brows', 'mouth', 'blink'];
const COOLDOWN_MS = 450;   // no two presses closer than this
const REARM = 0.7;         // a gesture must drop below 70% of its threshold before it can fire again
const SMOOTH = 0.5;        // blend each frame with the last one, to remove flicker
const LOST_GRACE_MS = 500; // keep the last face for this long when tracking drops for a moment

let landmarker = null;
let stream = null;
let video = null;
let running = false;
let raf = 0;
let lastT = -1;
let lastFire = 0;
let lastName = '';
let sampler = null;
let aborted = false;
let smooth = { brows: 0, mouth: 0, blink: 0 };
let lastSeen = 0;

const state = Object.fromEntries(NAMES.map((n) => [n, { above: 0, armed: true }]));
const cb = { gesture: () => {}, frame: () => {}, status: () => {} };
let getConfig = () => ({ active: ['brows'], thr: { brows: 0.4 }, hold: { brows: 200 } });

export function on(event, fn) { cb[event] = fn; }
export function configure(fn) { getConfig = fn; }
export const isRunning = () => running;

export function scoresFrom(m) {
  return {
    brows: ((m.browInnerUp || 0) + (m.browOuterUpLeft || 0) + (m.browOuterUpRight || 0)) / 3,
    mouth: m.jawOpen || 0,
    blink: Math.min(m.eyeBlinkLeft || 0, m.eyeBlinkRight || 0)
  };
}

async function loadModel() {
  if (landmarker) return;
  cb.status('loading');
  const vision = await import(`${MP}/vision_bundle.mjs`);
  const files = await vision.FilesetResolver.forVisionTasks(`${MP}/wasm`);
  const options = (delegate) => ({
    baseOptions: { modelAssetPath: MODEL, delegate },
    outputFaceBlendshapes: true,
    runningMode: 'VIDEO',
    numFaces: 1,
    // More forgiving than the defaults (0.5), so a turned head or dim light keeps tracking.
    minFaceDetectionConfidence: 0.3,
    minFacePresenceConfidence: 0.3,
    minTrackingConfidence: 0.3
  });
  try {
    landmarker = await vision.FaceLandmarker.createFromOptions(files, options('GPU'));
  } catch (e) {
    landmarker = await vision.FaceLandmarker.createFromOptions(files, options('CPU'));
  }
}

export async function start(videoEl) {
  if (running) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    const err = new Error('Camera needs a secure page. Open Bol from localhost or an https address.');
    err.name = 'InsecureContext';
    throw err;
  }
  video = videoEl;
  await loadModel();
  cb.status('permission');
  stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false
  });
  video.srcObject = stream;
  await video.play();
  running = true;
  cb.status('running');
  raf = requestAnimationFrame(loop);
}

export function stop() {
  running = false;
  cancelAnimationFrame(raf);
  if (stream) stream.getTracks().forEach((t) => t.stop());
  stream = null;
  if (video) video.srcObject = null;
  cb.status('off');
}

function loop() {
  if (!running) return;
  if (video.readyState >= 2 && video.currentTime !== lastT) {
    lastT = video.currentTime;
    let m = null;
    try {
      const r = landmarker.detectForVideo(video, performance.now());
      const face = r.faceBlendshapes && r.faceBlendshapes[0];
      if (face) {
        m = {};
        for (const c of face.categories) m[c.categoryName] = c.score;
      }
    } catch (e) {
      // Skip this frame.
    }
    const now = performance.now();
    if (m) {
      const raw = scoresFrom(m);
      for (const n of NAMES) smooth[n] = SMOOTH * smooth[n] + (1 - SMOOTH) * raw[n];
      lastSeen = now;
    }
    const found = !!m || now - lastSeen < LOST_GRACE_MS;
    if (!found) smooth = { brows: 0, mouth: 0, blink: 0 };
    const scores = { ...smooth };
    if (sampler) {
      if (m) for (const n of NAMES) sampler[n].push(scores[n]);
    } else if (found) {
      detect(scores, now);
    } else {
      for (const n of NAMES) state[n].above = 0;
    }
    cb.frame({ face: found, scores });
  }
  raf = requestAnimationFrame(loop);
}

// A gesture "fires" when its score stays above its threshold for its hold time.
// With a priority gesture (step mode: "choose"), other gestures can't fire while it
// is half-raised, and it ignores the shared cooldown and is never disarmed by them.
// The cooldown only separates different gestures: the same one repeats after re-arming
// (needed for a double eyebrow raise).
export function detect(scores, now = performance.now()) {
  const { active, thr, hold, priority = null } = getConfig();
  const pr = priority && active.includes(priority) ? priority : null;
  for (const n of active) {
    const s = state[n];
    const isPr = n === pr;
    if (scores[n] >= thr[n]) {
      if (!s.above) s.above = now;
      const blocked = pr && !isPr && scores[pr] >= thr[pr] * 0.5;
      if (s.armed && !blocked && now - s.above >= hold[n] && (isPr || n === lastName || now - lastFire > COOLDOWN_MS)) {
        lastFire = now;
        lastName = n;
        // Disarm every gesture that is currently raised, so one movement
        // (for example a wide mouth that also lifts the brows) gives one press.
        for (const other of active) {
          if (other === pr && !isPr) continue;
          if (scores[other] >= thr[other] * REARM) state[other].armed = false;
        }
        cb.gesture(n);
      }
    } else {
      s.above = 0;
      if (scores[n] < thr[n] * REARM) s.armed = true;
    }
  }
}

/* ---------- calibration ---------- */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wait(ms) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    if (aborted) return false;
    await sleep(100);
  }
  return true;
}

async function collect(ms, tick) {
  sampler = { brows: [], mouth: [], blink: [] };
  const end = performance.now() + ms;
  while (performance.now() < end) {
    if (aborted) { sampler = null; return null; }
    tick(Math.ceil((end - performance.now()) / 1000));
    await sleep(100);
  }
  const s = sampler;
  sampler = null;
  return s;
}

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length * p)] : 0; };

export function cancelCalibration() { aborted = true; }

// Threshold from calibration: well above resting noise, and past halfway to the gesture.
// Returns null when the gesture barely rises above rest (keep the old threshold).
export function thresholdFrom(restMean, restP95, gestureP90) {
  if (gestureP90 - restP95 < 0.1) return null;
  const t = Math.max(restP95 + 0.08, restMean + 0.55 * (gestureP90 - restMean));
  return Math.ceil(t * 100) / 100;
}

// Measures the person's resting face, then each gesture, and sets each
// threshold from thresholdFrom(). Returns null if cancelled.
export async function calibrate(gestures, ui) {
  aborted = false;
  const total = gestures.length + 1;
  ui({ phase: 'relax', step: 1, total });
  if (!(await wait(1200))) return null;
  const base = await collect(2500, (count) => ui({ phase: 'relax', step: 1, total, count }));
  if (!base) return null;
  const out = {};
  for (let k = 0; k < gestures.length; k++) {
    const g = gestures[k];
    ui({ phase: 'ready', g, step: k + 2, total });
    if (!(await wait(1500))) return null;
    const peak = await collect(2500, (count) => ui({ phase: 'do', g, step: k + 2, total, count }));
    if (!peak) return null;
    const thr = thresholdFrom(mean(base[g]), pct(base[g], 0.95), pct(peak[g], 0.9));
    if (base[g].length < 5 || peak[g].length < 5) out[g] = { ok: false, reason: 'face' };
    else if (thr === null) out[g] = { ok: false, reason: 'small' };
    else out[g] = { ok: true, thr };
  }
  for (const n of NAMES) { state[n].armed = true; state[n].above = 0; }
  return out;
}
