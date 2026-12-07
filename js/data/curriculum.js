// Percorso a tappe: mondi -> tappe -> attività.
import { CATEGORIES } from './words.js';
import { BY_CAT, LEVEL_INFO } from './grammar.js';

const PER_TAPPA = 6;

// Divide ogni categoria in gruppi di circa 6 parole
export const PARTS = {};
for (const c of CATEGORIES) {
  const list = BY_CAT[c.id];
  const size = c.id === 'numeri' ? 5 : PER_TAPPA;
  const n = Math.max(1, Math.ceil(list.length / size));
  PARTS[c.id] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.round((i * list.length) / n), b = Math.round(((i + 1) * list.length) / n);
    PARTS[c.id].push(list.slice(a, b).map((x) => x.id));
  }
}

const W = (cat, part) => ({ k: 'w', cat, part });
const S = (lvl) => ({ k: 's', lvl });
const R = () => ({ k: 'r' });

const WORLDS_DEF = [
  { name: 'Ciao!', icon: '👋', color: '#ff8a65', bg: '#fff3e0', steps: [W('saluti', 0), W('persone', 0), W('gatti', 0), W('numeri', 0), W('colori', 0), W('azioni', 0), S(1), R()] },
  { name: 'Gatti e amici', icon: '🐱', color: '#ffb74d', bg: '#fff8e1', steps: [W('gatti', 1), W('frutta', 0), W('cibo', 0), W('saluti', 1), W('gatti', 2), W('azioni', 1), S(1), S(2), R()] },
  { name: 'Terra dei dinosauri', icon: '🦖', color: '#66bb6a', bg: '#e8f5e9', steps: [W('dinosauri', 0), W('dinosauri', 1), W('numeri', 1), W('corpo', 0), W('dinosauri', 2), W('azioni', 2), S(2), S(1), R()] },
  { name: 'Mondo dei mattoncini', icon: '🧱', color: '#e53935', bg: '#ffebee', steps: [W('giochi', 0), W('giochi', 1), W('colori', 1), W('casa', 0), W('emozioni', 0), S(3), W('giochi', 2), S(2), R()] },
  { name: 'Campo da basket', icon: '🏀', color: '#fb8c00', bg: '#fff3e0', steps: [W('sport', 0), W('sport', 1), W('vestiti', 0), W('saluti', 2), W('sport', 2), W('giochi', 3), S(6), S(3), R()] },
  { name: 'Giungla e mare', icon: '🦁', color: '#fbc02d', bg: '#fffde7', steps: [W('selvatici', 0), W('selvatici', 1), W('aggettivi', 0), W('selvatici', 2), W('selvatici', 3), S(3), S(4), S(2), R()] },
  { name: 'La fattoria', icon: '🐮', color: '#7cb342', bg: '#f1f8e9', steps: [W('fattoria', 0), W('fattoria', 1), W('frutta', 1), W('cibo', 1), W('fattoria', 2), W('numeri', 2), S(5), S(4), R()] },
  { name: 'Natura e cielo', icon: '🌈', color: '#29b6f6', bg: '#e1f5fe', steps: [W('natura', 0), W('natura', 1), W('emozioni', 1), W('natura', 2), W('natura', 3), W('frutta', 2), S(4), S(6), S(5), R()] },
  { name: 'Casa dolce casa', icon: '🏠', color: '#8d6e63', bg: '#efebe9', steps: [W('casa', 1), W('casa', 2), W('vestiti', 1), W('vestiti', 2), W('persone', 1), W('corpo', 1), S(7), S(6), R()] },
  { name: 'Veicoli e razzi', icon: '🚀', color: '#42a5f5', bg: '#e3f2fd', steps: [W('veicoli', 0), W('veicoli', 1), W('veicoli', 2), W('aggettivi', 1), W('cibo', 2), W('persone', 2), S(5), S(7), S(4), R()] },
  { name: 'Scuola e città', icon: '🏫', color: '#7e57c2', bg: '#ede7f6', steps: [W('citta', 0), W('citta', 1), W('citta', 2), W('citta', 3), W('numeri', 3), W('saluti', 3), W('azioni', 3), S(6), S(7), R()] },
  { name: 'Super campione', icon: '🏆', color: '#fdd835', bg: '#fffde7', steps: [W('frutta', 3), W('cibo', 3), W('corpo', 2), W('casa', 3), W('persone', 3), S(4), S(5), S(6), S(7), R()] },
];

// Aggiunge automaticamente eventuali gruppi non usati all'ultimo mondo
const used = new Set();
for (const w of WORLDS_DEF) for (const s of w.steps) if (s.k === 'w') used.add(s.cat + '#' + s.part);
const last = WORLDS_DEF[WORLDS_DEF.length - 1];
const extra = [];
for (const c of CATEGORIES) PARTS[c.id].forEach((_, i) => { if (!used.has(c.id + '#' + i)) extra.push(W(c.id, i)); });
last.steps.splice(last.steps.length - 1, 0, ...extra);

// Costruisce la lista piatta delle tappe
export const TAPPE = [];
export const WORLDS = WORLDS_DEF.map((w, wi) => {
  const tappe = [];
  for (const s of w.steps) {
    if (s.k === 'w' && !PARTS[s.cat][s.part]) continue;
    const t = { ...s, idx: TAPPE.length, world: wi };
    const cat = CATEGORIES.find((c) => c.id === s.cat);
    if (s.k === 'w') {
      t.items = PARTS[s.cat][s.part];
      t.icon = cat.icon; t.color = cat.color; t.title = cat.name;
      // Ogni gruppo di parole fa anche costruire frasi con le icone, fin dalla prima tappa
      t.acts = TAPPE.length < 3 ? ['learn', 'find', 'build', 'memory', 'speak']
        : TAPPE.length % 3 === 0 ? ['learn', 'find', 'memory', 'build', 'speak'] : ['learn', 'find', 'build', 'speak'];
    } else if (s.k === 's') {
      t.icon = '💬'; t.color = '#26a69a'; t.title = 'Frasi: ' + LEVEL_INFO[s.lvl].name;
      t.acts = ['listen', 'scene', 'build', 'speakS'];
    } else {
      t.icon = '🔁'; t.color = '#78909c'; t.title = 'Ripasso';
      t.acts = ['find', 'scene', 'build', 'speak'];
    }
    TAPPE.push(t); tappe.push(t);
  }
  return { ...w, idx: wi, tappe };
});

// Parole imparate fino alla tappa idx (esclusa)
export function knownBefore(idx) {
  const set = new Set();
  for (const t of TAPPE) { if (t.idx >= idx) break; if (t.items) t.items.forEach((i) => set.add(i)); }
  return set;
}
// Livello di frase più alto raggiunto prima di idx
export function maxLevelBefore(idx) {
  let m = 1;
  for (const t of TAPPE) { if (t.idx >= idx) break; if (t.k === 's') m = Math.max(m, t.lvl); }
  return m;
}
