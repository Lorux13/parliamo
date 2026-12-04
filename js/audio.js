// Voce (sintesi + registrazioni del papà), microfono ed effetti sonori
import { state } from './store.js';

// ---------- Database registrazioni (IndexedDB) ----------
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('parliamo', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('voices');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction('voices', mode);
    const req = fn(t.objectStore('voices'));
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  });
}
const urlCache = new Map();
let recordedKeys = new Set();
export async function loadRecordedKeys() {
  try { recordedKeys = new Set(await tx('readonly', (s) => s.getAllKeys())); } catch (e) { recordedKeys = new Set(); }
  return recordedKeys;
}
export const hasRecording = (key) => recordedKeys.has(key);
export async function saveRecording(key, blob) {
  await tx('readwrite', (s) => s.put(blob, key));
  recordedKeys.add(key); urlCache.delete(key);
}
export async function deleteRecording(key) {
  await tx('readwrite', (s) => s.delete(key));
  recordedKeys.delete(key); urlCache.delete(key);
}
async function recordingUrl(key) {
  if (urlCache.has(key)) return urlCache.get(key);
  const blob = await tx('readonly', (s) => s.get(key));
  if (!blob) return null;
  const u = URL.createObjectURL(blob);
  urlCache.set(key, u);
  return u;
}

// ---------- Sintesi vocale ----------
let voices = [];
function refreshVoices() { voices = speechSynthesis.getVoices(); }
if ('speechSynthesis' in window) {
  refreshVoices();
  speechSynthesis.onvoiceschanged = refreshVoices;
}
// Voci italiane ordinate per qualità: neurali ("Natural"/"Online") > Google > altre it-IT > it-CH
function voiceScore(v) {
  let s = 0;
  if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 100;
  if (/google/i.test(v.name)) s += 60;
  if (/isabella|elsa|alice|federica|paola|giuseppe|diego/i.test(v.name)) s += 10;
  if (/^it[-_]IT/i.test(v.lang)) s += 20;
  return s;
}
export function italianVoices() {
  return voices.filter((v) => /^it([-_]|$)/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a));
}
export function hasItalianVoice() { return italianVoices().length > 0; }
function pickVoice() {
  const it = italianVoices();
  return it.find((v) => v.voiceURI === state.settings.voiceURI) || it[0] || null;
}

let current = null; // audio element o utterance in corso
export function stop() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (current && current.pause) { current.pause(); }
  current = null;
}

let warned = false;
function warnNoVoice() {
  if (warned) return;
  warned = true;
  const d = document.createElement('div');
  d.className = 'toast';
  d.textContent = '⚠️ Nessuna voce italiana sul dispositivo. Area genitori → Impostazioni per istruzioni.';
  document.body.append(d);
  setTimeout(() => d.remove(), 6000);
}

function tts(text, rate) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    // Mai una voce straniera che legge l'italiano: senza voce italiana si tace
    if (!v) { warnNoVoice(); return resolve(); }
    u.voice = v;
    u.lang = v.lang;
    u.rate = rate || state.settings.rate;
    u.pitch = 1;
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(to); resolve(); } };
    u.onend = finish; u.onerror = finish;
    const to = setTimeout(finish, 1500 + text.length * 140);
    current = u;
    speechSynthesis.speak(u);
  });
}

export function playUrl(url) {
  return new Promise((resolve) => {
    const a = new Audio(url);
    current = a;
    a.onended = resolve; a.onerror = resolve;
    a.play().catch(resolve);
  });
}

// Dice un testo: usa la registrazione del papà se esiste (chiave = testo)
export async function say(text, opts = {}) {
  stop();
  const key = opts.key || text;
  if (recordedKeys.has(key)) {
    const u = await recordingUrl(key);
    if (u) return playUrl(u);
  }
  return tts(text, opts.rate);
}

// ---------- Microfono ----------
let stream = null;
export const micSupported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
export async function getMic() {
  if (stream && stream.active) return stream;
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  return stream;
}

let actx;
export function audioCtx() {
  if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

// Registra fino a maxMs (o finché non viene chiamato stopFn). onLevel(0..1) per l'animazione.
export async function record({ maxMs = 4000, onLevel } = {}) {
  stop();
  const s = await getMic();
  const rec = new MediaRecorder(s);
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  let raf, analyser;
  if (onLevel) {
    const ctx = audioCtx();
    const src = ctx.createMediaStreamSource(s);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    const loop = () => {
      analyser.getByteTimeDomainData(buf);
      let m = 0;
      for (const v of buf) m = Math.max(m, Math.abs(v - 128));
      onLevel(Math.min(1, m / 60));
      raf = requestAnimationFrame(loop);
    };
    loop();
  }
  let stopTimer;
  const done = new Promise((resolve) => {
    rec.onstop = () => {
      cancelAnimationFrame(raf);
      clearTimeout(stopTimer);
      resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
    };
  });
  rec.start();
  stopTimer = setTimeout(() => rec.state !== 'inactive' && rec.stop(), maxMs);
  return { done, stop: () => rec.state !== 'inactive' && rec.stop() };
}

// ---------- Effetti sonori sintetizzati ----------
function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const ctx = audioCtx();
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
}
export const sfx = {
  ok() { if (!state.settings.sfx) return; tone(660, 0, 0.15, 'triangle'); tone(880, 0.1, 0.15, 'triangle'); tone(1320, 0.2, 0.3, 'triangle'); },
  no() { if (!state.settings.sfx) return; tone(300, 0, 0.18, 'sine', 0.15); tone(240, 0.15, 0.25, 'sine', 0.15); },
  pop() { if (!state.settings.sfx) return; tone(520, 0, 0.08, 'square', 0.06); },
  flip() { if (!state.settings.sfx) return; tone(400, 0, 0.06, 'triangle', 0.1); tone(600, 0.05, 0.06, 'triangle', 0.1); },
  fanfare() {
    if (!state.settings.sfx) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.25, 'triangle', 0.16));
    tone(1046, 0.5, 0.6, 'triangle', 0.16); tone(1318, 0.5, 0.6, 'sine', 0.08);
  },
  unlock() { if (!state.settings.sfx) return; tone(784, 0, 0.12, 'triangle'); tone(1175, 0.1, 0.3, 'triangle'); },
};
