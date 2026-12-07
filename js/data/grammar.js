// Motore grammaticale: articoli, plurali, accordi e generatore di frasi.
import { CATEGORIES, NUMBERS } from './words.js';

// ---------- Costruzione degli elementi ----------
export const ITEMS = {};          // id -> item
export const BY_CAT = {};         // catId -> [item]

const VOWEL = /^[aeiouàèéìòùh]/i;
const LO = /^(s[^aeiouàèéìòù]|z|gn|ps|pn|x|y|i[aeiou])/i;

function autoPlural(w, g) {
  if (/[àèéìòù]$/.test(w) || /[^aeiou]$/.test(w)) return w;
  if (g === 'f') {
    if (/ca$/.test(w)) return w.slice(0, -2) + 'che';
    if (/ga$/.test(w)) return w.slice(0, -2) + 'ghe';
    if (/a$/.test(w)) return w.slice(0, -1) + 'e';
    return w.slice(0, -1) + 'i';
  }
  if (/io$/.test(w)) return w.slice(0, -1);
  return w.slice(0, -1) + 'i';
}

export function defArt(word, g, plural) {
  const v = VOWEL.test(word), lo = LO.test(word);
  if (g === 'm') return plural ? ((v || lo) ? 'gli ' : 'i ') : (v ? "l'" : lo ? 'lo ' : 'il ');
  return plural ? 'le ' : (v && !/^h/i.test(word) ? "l'" : 'la ');
}
export function indefArt(word, g) {
  const v = VOWEL.test(word), lo = LO.test(word);
  if (g === 'm') return lo ? 'uno ' : 'un ';
  return v && !/^h/i.test(word) ? "un'" : 'una ';
}

const PREP = {
  su: { 'il ': 'sul ', 'lo ': 'sullo ', 'la ': 'sulla ', "l'": "sull'", 'i ': 'sui ', 'gli ': 'sugli ', 'le ': 'sulle ' },
  in: { 'il ': 'nel ', 'lo ': 'nello ', 'la ': 'nella ', "l'": "nell'", 'i ': 'nei ', 'gli ': 'negli ', 'le ': 'nelle ' },
  a:  { 'il ': 'al ', 'lo ': 'allo ', 'la ': 'alla ', "l'": "all'", 'i ': 'ai ', 'gli ': 'agli ', 'le ': 'alle ' },
};

for (const cat of CATEGORIES) {
  BY_CAT[cat.id] = [];
  const add = (it) => { it.cat = cat.id; ITEMS[it.id] = it; BY_CAT[cat.id].push(it); };
  if (cat.type === 'number') {
    for (let n = 1; n <= 20; n++) add({ id: 'n' + n, type: 'number', n, text: NUMBERS[n], say: NUMBERS[n], emoji: String(n) });
    continue;
  }
  for (const raw of cat.items) {
    const p = raw.split('|');
    if (cat.type === 'phrase') add({ id: p[0], type: 'phrase', text: p[0], say: p[0], emoji: p[1] });
    else if (cat.type === 'verb') add({ id: p[0], type: 'verb', text: p[0], say: p[0], emoji: p[1] });
    else if (cat.type === 'adj') {
      const ms = p[0];
      const f = (x) => (x === '=' ? ms : x);
      const it = { id: ms, type: 'adj', text: ms, say: ms, emoji: p[4],
        forms: { ms, fs: f(p[1]), mp: f(p[2]), fp: f(p[3]) } };
      if (p[5] && p[5].startsWith('#')) it.color = p[5];
      else if (p[5]) it.fx = p[5];
      add(it);
    } else {
      const [word, gRaw, emoji, plRaw] = p;
      const pluralOnly = gRaw.endsWith('p');
      const g = gRaw[0];
      const it = { id: word, type: 'noun', word, g, emoji, pluralOnly };
      if (pluralOnly) { it.pl = word; it.plg = g; }
      else if (plRaw === '-') it.pl = null;
      else if (plRaw === '=') { it.pl = word; it.plg = g; }
      else if (plRaw) { const [w, gg] = plRaw.split(':'); it.pl = w; it.plg = gg || g; }
      else { it.pl = autoPlural(word, g); it.plg = g; }
      it.text = pluralOnly ? defArt(word, g, true) + word : defArt(word, g, false) + word;
      it.say = it.text;
      add(it);
    }
  }
}

export const itemsOf = (catId) => BY_CAT[catId] || [];

// ---------- Sintagmi nominali ----------
// opts: { plural, det: 'def'|'indef'|'none'|'count', count, adj }
export function np(item, opts = {}) {
  let plural = !!opts.plural || item.pluralOnly || (opts.count && opts.count > 1);
  if (plural && !item.pl) plural = false;
  const word = plural ? item.pl : item.word;
  const g = plural ? item.plg : item.g;
  let det = opts.det || 'def';
  if (det === 'indef' && (plural || item.pl === null)) det = 'def';
  let art = '';
  if (det === 'def') art = defArt(word, g, plural);
  else if (det === 'indef') art = indefArt(word, g);
  else if (det === 'count') art = (opts.count === 1 ? indefArt(word, g) : NUMBERS[opts.count] + ' ');
  let text = art + word;
  if (opts.adj) text += ' ' + adjForm(opts.adj, g, plural);
  return { text, art, word, g, plural, count: det === 'count' ? opts.count : (plural ? 2 : 1) };
}
export function adjForm(adj, g, plural) {
  const f = adj.forms;
  return plural ? (g === 'f' ? f.fp : f.mp) : (g === 'f' ? f.fs : f.ms);
}
export function withPrep(prep, nounPhrase) {
  const map = PREP[prep];
  if (!map) return prep + ' ' + nounPhrase.text;
  const art = nounPhrase.art;
  if (map[art]) return map[art] + nounPhrase.text.slice(art.length);
  return prep + ' ' + nounPhrase.text;
}

// ---------- Etichette per soggetti ----------
const TAGS = {};
const tag = (ids, t) => ids.forEach((id) => { (TAGS[id] = TAGS[id] || new Set()).add(t); });
const PERSONS = itemsOf('persone').map((i) => i.id);
const ANIMALS = [
  'gatto', 'cane', 'coniglio', 'criceto', 'topo', 'pesce', 'pesciolino', 'pappagallo', 'tartaruga', 'cavallo',
  'uccellino', 'gatto nero', 'cagnolino', 'dinosauro', 'tirannosauro', 'lucertola', 'coccodrillo', 'drago',
  ...itemsOf('selvatici').map((i) => i.id), ...itemsOf('fattoria').map((i) => i.id),
];
tag(PERSONS.filter((p) => p !== 'neonato'), 'p');
tag(['neonato'], 'baby');
tag(ANIMALS, 'a');
tag(['pesce', 'pesciolino', 'delfino', 'balena', 'squalo', 'polpo'], 'w');
tag(['serpente', 'lumaca', 'verme', 'pesce', 'pesciolino', 'delfino', 'balena', 'squalo', 'polpo'], 'nowalk');
tag(['pesce', 'pesciolino', 'delfino', 'balena', 'squalo', 'polpo', 'anatra', 'rana', 'pinguino', 'tartaruga',
  'coccodrillo', 'cane', 'granchio', 'ippopotamo', 'cagnolino', ...PERSONS.filter((p) => p !== 'neonato' && p !== 'fantasma')], 'swim');
tag(['pappagallo', 'uccellino', 'gufo', 'aquila', 'ape', 'farfalla', 'coccinella', 'drago', 'anatra', 'supereroe', 'fantasma', 'mago'], 'fly');
tag(['dinosauro', 'tirannosauro', 'leone', 'tigre', 'drago', 'orso'], 'roar');
tag(['gatto', 'gatto nero'], 'cat');
tag(['cane', 'cagnolino'], 'dog');
tag(['pappagallo', 'uccellino', 'gallo', ...PERSONS], 'sing');
tag(['gatto', 'gatto nero', 'cane', 'cagnolino', 'coniglio', 'criceto'], 'pet');
const has = (id, t) => TAGS[id] && TAGS[id].has(t);

// ---------- Verbi ----------
const C = (s) => s.split(' ');
const ids = (...cats) => cats.flatMap((c) => itemsOf(c).map((i) => i.id));
const DRINKS = ['latte', 'acqua', 'succo', 'tè'];
const FOOD = ids('frutta', 'cibo').filter((i) => !DRINKS.includes(i));
const TOYS = ['palla', 'robot', 'orsacchiotto', 'trenino', 'macchinina', 'dado', 'aquilone', 'yo-yo', 'puzzle', 'videogioco', 'palloncino'];
const VEHICLES = ['macchina', 'autobus', 'treno', 'camion', 'trattore', 'moto', 'ambulanza', 'taxi', 'barca', 'nave', 'aereo', 'elicottero', 'razzo', 'monopattino', 'bicicletta', 'macchina della polizia', 'camion dei pompieri', 'disco volante'];

export const VERBS = [
  // Solo azioni con un'icona che mostra l'azione stessa: mai il soggetto o l'oggetto.
  { id: 'dormire', e: '😴', c: C('dormo dormi dorme dormiamo dormite dormono'), subj: ['p', 'a', 'baby'] },
  { id: 'correre', e: '🏃', c: C('corro corri corre corriamo correte corrono'), subj: ['p', 'a'], not: ['nowalk'] },
  { id: 'camminare', e: '🚶', c: C('cammino cammini cammina camminiamo camminate camminano'), subj: ['p', 'a'], not: ['nowalk'] },
  { id: 'nuotare', e: '🏊‍♂️', c: C('nuoto nuoti nuota nuotiamo nuotate nuotano'), subj: ['swim'] },
  { id: 'ballare', e: '💃', c: C('ballo balli balla balliamo ballate ballano'), subj: ['p'] },
  { id: 'cantare', e: '🧑‍🎤', c: C('canto canti canta cantiamo cantate cantano'), subj: ['sing'] },
  { id: 'ridere', e: '😆', c: C('rido ridi ride ridiamo ridete ridono'), subj: ['p', 'baby'] },
  { id: 'piangere', e: '😭', c: C('piango piangi piange piangiamo piangete piangono'), subj: ['p', 'baby'] },
  { id: 'giocare a basket', e: '⛹️', c: C('gioco giochi gioca giochiamo giocate giocano'), tail: 'a basket', subj: ['p'] },
  { id: 'giocare a calcio', e: '🦵⚽', c: C('gioco giochi gioca giochiamo giocate giocano'), tail: 'a calcio', subj: ['p'] },
  { id: 'mangiare', e: '👄🍴', c: C('mangio mangi mangia mangiamo mangiate mangiano'), subj: ['p', 'a', 'baby'], obj: FOOD },
  { id: 'bere', e: '👄🥤', c: C('bevo bevi beve beviamo bevete bevono'), subj: ['p', 'a', 'baby'], not: ['w'], obj: DRINKS },
  { id: 'guardare', e: '👀', c: C('guardo guardi guarda guardiamo guardate guardano'), subj: ['p', 'a'], not: ['w'], obj: ['televisione', 'sole', 'luna', 'stella', 'arcobaleno', 'mare', ...ANIMALS.slice(0, 20), ...VEHICLES.slice(0, 10)] },
  { id: 'costruire', e: '🔨🧱', c: C('costruisco costruisci costruisce costruiamo costruite costruiscono'), subj: ['p'], obj: ['castello', 'casa', 'robot', 'razzo', 'ponte'], det: 'indef' },
  { id: 'abbracciare', e: '🫂', c: C('abbraccio abbracci abbraccia abbracciamo abbracciate abbracciano'), subj: ['p'], obj: ['mamma', 'papà', 'nonno', 'nonna', 'neonato', 'gatto', 'cane', 'coniglio', 'orsacchiotto', 'panda', 'koala'] },
  { id: 'lavare', e: '🧽🫧', c: C('lavo lavi lava laviamo lavate lavano'), subj: ['p'], obj: ['macchina', 'cane', 'maglietta', 'scarpa', 'ciotola', 'bicicletta', 'moto', 'camion', 'pantaloni', 'calzino'] },
  { id: 'suonare', e: '🎶', c: C('suono suoni suona suoniamo suonate suonano'), subj: ['p'], obj: ['chitarra', 'tamburo', 'tromba', 'campanella'] },
];
export const VERB = Object.fromEntries(VERBS.map((v) => [v.id, v]));
const canSubj = (v, id) => v.subj.some((t) => has(id, t)) && !(v.not || []).some((t) => has(id, t));

// ---------- Aggettivi: con chi stanno bene ----------
// Solo il colore che si vede davvero nel disegno
const COLOR_OF = {
  mela: ['rosso'], banana: ['giallo'], fragola: ['rosso'], arancia: ['arancione'], limone: ['giallo'], carota: ['arancione'],
  pomodoro: ['rosso'], broccolo: ['verde'], insalata: ['verde'], cetriolo: ['verde'], peperone: ['verde'], uva: ['viola'],
  ciliegia: ['rosso'], sole: ['giallo'], mare: ['blu'], latte: ['bianco'], cioccolato: ['marrone'], rana: ['verde'],
  pulcino: ['giallo'], maiale: ['rosa'], elefante: ['grigio'], lupo: ['grigio'], orso: ['marrone'], cavallo: ['marrone'],
  coccinella: ['rosso'], cuore: ['rosso'], nuvola: ['bianco'], pecora: ['bianco'], lucertola: ['verde'], coccodrillo: ['verde'],
  drago: ['verde'], dinosauro: ['verde'], tirannosauro: ['verde'], balena: ['blu'], granchio: ['rosso'], girasole: ['giallo'],
  macchina: ['rosso'], taxi: ['giallo'], 'camion dei pompieri': ['rosso'], pantaloni: ['blu'], palla: ['bianco'],
  foglia: ['verde'], cactus: ['verde'],
};
const ADJ_SUBJ = {
  grande: ['elefante', 'balena', 'dinosauro', 'tirannosauro', 'giraffa', 'montagna', 'nave', 'aereo', 'orso', 'castello', 'ippopotamo'],
  piccolo: ['topo', 'formica', 'coccinella', 'pulcino', 'criceto', 'ape', 'neonato', 'mattoncino', 'dado', 'uccellino'],
  caldo: ['sole', 'fuoco', 'tè', 'zuppa', 'vulcano', 'pizza'],
  freddo: ['gelato', 'neve', 'acqua', 'succo'],
  veloce: ['macchina', 'razzo', 'aereo', 'treno', 'cavallo', 'moto', 'leone', 'tigre'],
  buono: ['pizza', 'gelato', 'torta', 'biscotto', 'cioccolato', 'mela', 'pasta', 'fragola', 'ciambella', 'panino'],
  forte: ['leone', 'gorilla', 'tirannosauro', 'supereroe', 'elefante', 'papà', 'orso', 'robot'],
};
export function adjFor(nounId) {
  const out = [];
  for (const c of COLOR_OF[nounId] || []) if (ITEMS[c]) out.push(ITEMS[c]);
  for (const [a, list] of Object.entries(ADJ_SUBJ)) if (list.includes(nounId)) out.push(ITEMS[a]);
  return out;
}

// ---------- Luoghi (dove?) ----------
const PLACES = {
  letto: ['su', 'sotto'], divano: ['su', 'sotto'], sedia: ['su', 'sotto'], scatola: ['in', 'su', 'sotto'], albero: ['su', 'sotto'],
  macchina: ['in', 'sotto'], cesto: ['in'], tenda: ['in'], zaino: ['in'], vasca: ['in'], ombrello: ['sotto'], casa: ['in'],
  castello: ['in'], nuvola: ['su'], mare: ['in'], barca: ['in'],
};
const PREP_WORD = { su: 'sopra', sotto: 'sotto', in: 'dentro' };
export { PREP_WORD };

// ---------- Generatore di frasi ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const nounObj = (id) => ITEMS[id] && ITEMS[id].type === 'noun' ? ITEMS[id] : null;

function tile(role, text, scene) { return { role, text, ...scene }; }
function nounTile(role, item, opts) {
  const p = np(item, opts);
  return tile(role, p.text, { emoji: item.emoji, count: p.plural && !item.pluralOnly ? (opts.count || 2) : 1, color: opts.adj && opts.adj.color, fx: opts.adj && opts.adj.fx, id: item.id });
}

// known: Set di id già imparati; restituisce { text, tiles, sig } oppure null
export function makeSentence(level, known) {
  const kn = (list) => {
    const k = list.filter((id) => known.has(id) && nounObj(id));
    return k.length >= 3 ? k : list.filter((id) => nounObj(id));
  };
  const subjFor = (v) => kn([...PERSONS, ...ANIMALS]).filter((id) => canSubj(v, id));
  for (let tries = 0; tries < 60; tries++) {
    let tiles = [];
    switch (level) {
      case 1: { // chi + fa
        const v = pick(VERBS.filter((x) => !x.obj));
        const s = subjFor(v); if (!s.length) continue;
        const subj = ITEMS[pick(s)];
        tiles = [nounTile('chi', subj, {}), verbTile(v, 2)];
        break;
      }
      case 2: { // chi + fa + cosa
        const v = pick(VERBS.filter((x) => x.obj));
        const s = subjFor(v); const o = kn(v.obj); if (!s.length || !o.length) continue;
        tiles = [nounTile('chi', ITEMS[pick(s)], {}), verbTile(v, 2), objTile(v, ITEMS[pick(o)])];
        break;
      }
      case 3: { // com'è
        const all = Object.keys(COLOR_OF).concat(Object.values(ADJ_SUBJ).flat()).filter((id) => nounObj(id) && !ITEMS[id].pluralOnly);
        const useEmo = Math.random() < 0.3;
        let subj, adj;
        if (useEmo) { subj = ITEMS[pick(kn([...PERSONS, ...ANIMALS]))]; adj = pick(itemsOf('emozioni')); }
        else { const cand = kn(all).filter((id) => adjFor(id).length); subj = ITEMS[pick(cand)]; adj = pick(adjFor(subj.id)); }
        if (!subj || !adj) continue;
        const p = np(subj, {});
        tiles = [nounTile('chi', subj, {}), tile('fa', 'è', { emoji: '🟰' }),
          tile('come', adjForm(adj, p.g, false), { emoji: adj.emoji, color: adj.color, fx: adj.fx })];
        if (adj.fx) tiles[0].fx = adj.fx;
        if (adj.color) tiles[0].tint = adj.color;
        break;
      }
      case 4: { // chi + fa + cosa + com'è
        const v = pick(VERBS.filter((x) => x.obj && x.det !== 'none'));
        const s = subjFor(v); const o = kn(v.obj).filter((id) => adjFor(id).length);
        if (!s.length || !o.length) continue;
        const obj = ITEMS[pick(o)]; const adj = pick(adjFor(obj.id));
        const p = np(obj, { det: v.det || 'def' });
        tiles = [nounTile('chi', ITEMS[pick(s)], {}), verbTile(v, 2), objTile(v, obj),
          tile('come', adjForm(adj, p.g, p.plural), { emoji: adj.emoji, color: adj.color, fx: adj.fx })];
        break;
      }
      case 5: { // plurali e numeri
        const withObj = Math.random() < 0.5;
        const v = pick(VERBS.filter((x) => withObj ? x.obj : !x.obj));
        const s = subjFor(v).filter((id) => ITEMS[id].pl && ITEMS[id].pl !== ITEMS[id].word);
        if (!s.length) continue;
        const subj = ITEMS[pick(s)];
        const count = 2 + Math.floor(Math.random() * 4);
        const st = nounTile('chi', subj, { det: 'count', count, plural: true });
        tiles = [st, verbTile(v, 5)];
        if (v.obj) { const o = kn(v.obj); if (!o.length) continue; tiles.push(objTile(v, ITEMS[pick(o)])); }
        break;
      }
      case 6: { // io / tu / noi + mi piace
        if (Math.random() < 0.3) {
          const like = Math.random() < 0.75;
          const cand = kn([...FOOD, ...ANIMALS, ...TOYS, 'basket', 'calcio', 'dinosauro', 'mattoncino']);
          const it = ITEMS[pick(cand)];
          const plural = it.pluralOnly || (Math.random() < 0.3 && it.pl && it.pl !== it.word && it.type === 'noun');
          const verb = (like ? 'mi ' : 'non mi ') + (plural ? 'piacciono' : 'piace');
          tiles = [tile('fa', verb, { emoji: like ? '😍👍' : '🤢👎' }), nounTile('cosa', it, { plural })];
          break;
        }
        const pr = pick([['io', 0, '🙋'], ['tu', 1, '👉']]);
        const v = pick(VERBS.filter((x) => x.subj.includes('p') || x.subj.includes('sing') || x.subj.includes('swim')));
        tiles = [tile('chi', pr[0], { emoji: pr[2] }), verbTile(v, pr[1])];
        if (v.obj) { const o = kn(v.obj); if (!o.length) continue; tiles.push(objTile(v, ITEMS[pick(o)])); }
        break;
      }
      case 7: { // dove?
        const place = ITEMS[pick(kn(Object.keys(PLACES)))];
        if (!place || !PLACES[place.id]) continue;
        const prep = pick(PLACES[place.id]);
        const plural = Math.random() < 0.25;
        const cand = kn([...ANIMALS.filter((a) => !has(a, 'w')), 'bambino', 'bambina', 'palla', 'orsacchiotto', 'robot', 'libro', 'chiave', 'mela']).filter((id) => id !== place.id && ITEMS[id].pl);
        const subj = ITEMS[pick(cand)];
        const pp = np(place, {});
        const where = prep === 'sotto' ? 'sotto ' + pp.text : withPrep(prep, pp);
        tiles = [nounTile('chi', subj, { plural }), tile('fa', plural ? 'sono' : 'è', { emoji: '🟰' }),
          tile('dove', where, { emoji: place.emoji, prep, id: place.id })];
        break;
      }
    }
    if (!tiles.length) continue;
    const text = tiles.map((t) => t.text).join(' ');
    const sig = tiles.map((t) => [t.emoji, t.count || 1, t.color || '', t.prep || '', t.fx || ''].join(':')).join('|');
    return { text, tiles, sig, level };
  }
  return null;
}

function verbTile(v, person) {
  let text = v.c[person];
  if (v.tail) text += ' ' + v.tail;
  return tile('fa', text, { emoji: v.e, verb: v.id });
}
function objTile(v, obj, adj) {
  if (v.prep === 'a') return tile('cosa', 'a ' + obj.word, { emoji: obj.emoji, id: obj.id });
  const p = np(obj, { det: v.det || 'def', adj });
  let text = p.text;
  if (v.prep === 'con') text = 'con ' + text;
  return tile('cosa', text, { emoji: obj.emoji, count: p.plural && !obj.pluralOnly ? 2 : 1, color: adj && adj.color, fx: adj && adj.fx, adjEmoji: adj && !adj.color && !adj.fx ? adj.emoji : null, id: obj.id });
}

// Disegni che si somigliano: non vanno mai proposti insieme come alternative
const LOOKALIKE = [['mamma', 'bambina'], ['papà', 'bambino'], ['dinosauro', 'tirannosauro'], ['macchina', 'macchinina'],
  ['topo', 'criceto'], ['cane', 'lupo'], ['gallina', 'gallo'], ['lucertola', 'coccodrillo']];
export const looksLike = (a, b) => LOOKALIKE.some((g) => a !== b && g.includes(a) && g.includes(b));

export const LEVEL_INFO = {
  1: { name: 'Chi fa?', icon: '🐱😴' },
  2: { name: 'Chi fa cosa?', icon: '👦😋🍎' },
  3: { name: "Com'è?", icon: '🍎🟰🔴' },
  4: { name: 'Frasi colorate', icon: '👧👀🚗🔴' },
  5: { name: 'Tanti tanti!', icon: '🐱🐱🐱' },
  6: { name: 'Io e tu', icon: '🙋👉' },
  7: { name: 'Dove?', icon: '🐱⬆️🛏️' },
};
