// Salvataggio dei progressi (localStorage)
const KEY = 'parliamo.v1';

const DEFAULTS = {
  unlocked: 0,            // indice dell'ultima tappa sbloccata
  stars: {},              // idx -> 1..3
  stickers: [],           // adesivi vinti
  itemStats: {},          // id -> { r, w, t }
  settings: { rate: 0.85, voiceURI: '', sfx: true, mic: true },
  minutes: 0,
  days: {},               // 'YYYY-MM-DD' -> minuti
  spoken: 0,              // quante volte ha provato a parlare
  resume: {},             // idx -> { act, mistakes }: tappe lasciate a metà
};

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) return { ...structuredClone(DEFAULTS), ...s, settings: { ...DEFAULTS.settings, ...(s.settings || {}) } };
  } catch (e) { /* dati corrotti: riparte da zero */ }
  return structuredClone(DEFAULTS);
}

export const state = load();
export function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
// Azzera i progressi ma conserva le impostazioni (le registrazioni vocali stanno altrove)
export function resetAll() {
  localStorage.setItem(KEY, JSON.stringify({ ...structuredClone(DEFAULTS), settings: state.settings }));
  location.reload();
}

// Chiede al browser di non cancellare i dati se la memoria del tablet si riempie
navigator.storage?.persist?.().catch(() => {});

// Ricorda a quale attività si è arrivati in una tappa non finita
export function saveResume(idx, act, mistakes) {
  state.resume[idx] = { act, mistakes };
  save();
}

export function markItem(id, ok) {
  const s = state.itemStats[id] || (state.itemStats[id] = { r: 0, w: 0, t: 0 });
  if (ok) s.r++; else s.w++;
  s.t = Date.now();
  save();
}

export function completeTappa(idx, stars, sticker) {
  delete state.resume[idx];
  state.stars[idx] = Math.max(state.stars[idx] || 0, stars);
  if (state.unlocked <= idx) state.unlocked = idx + 1;
  if (sticker && !state.stickers.includes(sticker)) state.stickers.push(sticker);
  save();
}

export function totalStars() { return Object.values(state.stars).reduce((a, b) => a + b, 0); }

// Tempo di utilizzo
let lastTick = Date.now();
setInterval(() => {
  if (document.hidden) { lastTick = Date.now(); return; }
  const now = Date.now();
  if (now - lastTick > 55000) {
    state.minutes++;
    const d = new Date().toISOString().slice(0, 10);
    state.days[d] = (state.days[d] || 0) + 1;
    lastTick = now;
    save();
  }
}, 15000);

// Sceglie parole da ripassare: pesa errori e tempo trascorso
export function pickReview(ids, n) {
  const now = Date.now();
  const scored = ids.map((id) => {
    const s = state.itemStats[id] || { r: 0, w: 0, t: 0 };
    const age = s.t ? (now - s.t) / 86400000 : 5;
    const score = 1 + s.w * 2 - s.r * 0.3 + Math.min(age, 7) * 0.4 + Math.random() * 1.5;
    return [id, score];
  });
  scored.sort((a, b) => b[1] - a[1]);
  return scored.slice(0, n).map((x) => x[0]);
}
