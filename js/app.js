import { h, E, wait, shuffle, confetti, celebrate, toast, PHRASES, ALL_APP_PHRASES } from './ui.js';
import { say, stop, sfx, audioCtx, loadRecordedKeys, hasRecording, saveRecording, deleteRecording, record, italianVoices, micSupported } from './audio.js';
import { state, save, completeTappa, totalStars, pickReview, resetAll, saveResume } from './store.js';
import { ITEMS, BY_CAT, makeSentence, LEVEL_INFO } from './data/grammar.js';
import { CATEGORIES } from './data/words.js';
import { WORLDS, TAPPE, knownBefore, maxLevelBefore } from './data/curriculum.js';
import { ACTIVITIES, ACT_ICON } from './activities.js';

const app = document.getElementById('app');
const graphemes = (s) => [...new Intl.Segmenter('it', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
const STICKERS = [...new Set(graphemes(
  '🦖🦕🐱🐶🦁🐯🐼🐨🐸🐵🦄🐲🐙🦈🐬🐳🦋🐞🐝🦉🦜🐧🦩🦒🐘🦓🦔🐿️🦊🐺🐻🐰🐹🐢🦎🐊🦀🐠🐡' +
  '🚀🛸🌍🪐⭐🌈☀️🌙⚡🔥❄️🌋🏰🧱🤖🎮🧸🪁🎈🎁🏆🥇🏀⚽🎾🏓🛹🚲🚗🚒🚓🚑🚜🚂✈️🚁⛵🍕🍦🍩🍪🎂🍓🍉🍌🍒🥝🍿' +
  '🎸🥁🎺🎨🖍️🎪🎡🎢🧩🎲🃏🔮💎👑🦸🧙🧚🧜🏴‍☠️👻🤠🥷🧑‍🚀🌵🌻🌷🍄🌴🐚🦴🥚☄️🗿🧲🔭🎯🪀🛷⛄🎃🎄🦃🐓🦆🦢🦚🦥🦦🦨🦘🦬🐉'
).filter((x) => x.trim()))];
const stickerFor = (idx) => STICKERS[idx % STICKERS.length];

function clouds() {
  const c = h('div', { class: 'clouds' });
  for (let i = 0; i < 4; i++) {
    const cl = h('div', { class: 'cloud emoji' }, '☁️');
    cl.style.top = 5 + i * 22 + '%';
    cl.style.animationDuration = 40 + i * 13 + 's';
    cl.style.animationDelay = -i * 11 + 's';
    c.append(cl);
  }
  return c;
}
function show(screen) { stop(); app.innerHTML = ''; app.append(screen); }

// ---------- Schermata iniziale ----------
function startScreen() {
  const s = h('div', { class: 'screen start' }, clouds(),
    h('button', { class: 'btn round parent-btn', onclick: parentGate }, E('⚙️')),
    h('div', { class: 'mascot emoji' }, '🦖'),
    h('div', {}, h('h1', {}, 'Parliamo!'), h('div', { class: 'flag' }, h('i'), h('i'), h('i'))),
    h('button', { class: 'btn primary play-btn', onclick: async () => {
      audioCtx(); sfx.unlock();
      say(PHRASES.hello);
      mapScreen();
    } }, E('▶️')));
  show(s);
}

// ---------- Mappa ----------
const OFFS = [50, 68, 78, 68, 50, 32, 22, 32];
function mapScreen(scrollTo) {
  const scroll = h('div', { class: 'map-scroll' });
  let currentNode = null;
  for (const w of WORLDS) {
    const wEl = h('div', { class: 'world', style: { background: w.bg } },
      h('div', { class: 'world-banner', style: { background: w.color } }, E(w.icon), w.name));
    // Decorazioni a tema ai lati del percorso
    const decos = [...new Set(w.tappe.filter((t) => t.k === 'w').map((t) => t.icon))];
    decos.forEach((d, k) => {
      const el = h('div', { class: 'deco emoji' }, d);
      el.style.top = 8 + ((k * 23) % 84) + '%';
      el.style[k % 2 ? 'right' : 'left'] = 4 + ((k * 7) % 12) + '%';
      el.style.transform = `rotate(${(k % 3 - 1) * 12}deg)`;
      wEl.append(el);
    });
    const path = h('div', { class: 'path' });
    w.tappe.forEach((t, i) => {
      const locked = t.idx > state.unlocked;
      const stars = state.stars[t.idx] || 0;
      const half = state.resume[t.idx];
      let icon = t.icon;
      if (t.k === 's') icon = LEVEL_INFO[t.lvl].icon.split(/(?=\p{Extended_Pictographic})/u)[0] || '💬';
      const node = h('button', { class: 'node' + (locked ? ' locked' : '') + (t.idx === state.unlocked ? ' current' : ''), style: { '--c': t.color } },
        E(icon),
        t.k !== 'w' ? h('span', { class: 'kind' }, t.k === 's' ? '💬' : '🔁') : null,
        !locked && stars ? h('span', { class: 'stars' }, '⭐'.repeat(stars)) : null,
        half && !stars ? h('span', { class: 'half' }, t.acts.map((_, k) => h('i', { class: k < half.act ? 'on' : '' }))) : null);
      node.addEventListener('click', () => {
        if (locked) { sfx.no(); node.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 300 }); return; }
        sfx.pop(); runTappa(t);
      });
      const row = h('div', { class: 'node-row' });
      node.style.marginLeft = `calc(${OFFS[i % OFFS.length]}% - 54px)`;
      row.append(node);
      path.append(row);
      if (t.idx === (scrollTo ?? state.unlocked)) currentNode = node;
    });
    wEl.append(path);
    scroll.append(wEl);
  }
  const s = h('div', { class: 'screen' }, clouds(),
    h('div', { class: 'topbar' },
      h('button', { class: 'btn round', onclick: startScreen }, E('🏠')),
      h('div', { class: 'pill' }, E('⭐'), String(totalStars())),
      h('div', { class: 'spacer' }),
      h('button', { class: 'btn round', onclick: albumScreen }, E('📒'))),
    scroll);
  show(s);
  if (currentNode) requestAnimationFrame(() => { scroll.style.scrollBehavior = 'auto'; currentNode.scrollIntoView({ block: 'center' }); scroll.style.scrollBehavior = ''; });
}

// ---------- Tappa ----------
let lessonToken = 0;
async function runTappa(t) {
  const token = ++lessonToken;
  const known = knownBefore(t.idx);
  let items = [];
  if (t.k === 'w') items = t.items.map((id) => ITEMS[id]);
  else if (t.k === 'r') items = pickReview([...known].filter((id) => ITEMS[id].type !== 'verb'), 8).map((id) => ITEMS[id]);
  const knownAll = new Set([...known, ...(t.items || [])]);
  const level = t.k === 's' ? t.lvl : maxLevelBefore(t.idx);
  const mk = () => makeSentence(level, knownAll);
  const sentences = [];
  // Prima le frasi che usano le parole nuove della tappa, poi le altre
  const fresh = new Set(t.items || []);
  const pool = [];
  for (let k = 0; k < 120; k++) { const s = mk(); if (s && !pool.some((x) => x.text === s.text)) pool.push(s); }
  const uses = (s) => s.tiles.some((x) => fresh.has(x.id));
  for (const s of [...pool.filter(uses), ...pool.filter((s) => !uses(s))]) if (sentences.length < 10) sentences.push(s);
  const extraPool = [...knownAll].map((id) => ITEMS[id]).filter(Boolean);

  const bar = h('div');
  const stage = h('div', { class: 'stage' });
  const helper = h('div', { class: 'helper emoji' }, '🦖');
  const s = h('div', { class: 'screen lesson' },
    h('div', { class: 'topbar' },
      h('button', { class: 'btn round', onclick: () => { lessonToken++; mapScreen(t.idx); } }, E('✖️')),
      h('div', { class: 'progress' }, bar),
      h('div', { class: 'pill' }, E(t.icon))),
    stage, helper);
  show(s);

  // Se la tappa era stata lasciata a metà, riparte dall'attività raggiunta
  const saved = state.resume[t.idx];
  const first = saved && saved.act < t.acts.length ? saved.act : 0;
  let mistakes = first ? saved.mistakes : 0;
  bar.style.width = (first / t.acts.length) * 100 + '%';
  for (let i = first; i < t.acts.length; i++) {
    if (token !== lessonToken) return;
    const act = t.acts[i];
    // Intro dell'attività
    stage.innerHTML = '';
    stage.append(h('div', { class: 'word-card' }, h('div', { class: 'pic' }, E(ACT_ICON[act]))));
    await say(PHRASES[act]);
    await wait(250);
    if (token !== lessonToken) return;
    const ctx = {
      stage, helper, items, sentences: shuffle(sentences), extraPool, world: t.world, makeSentence: mk,
      progress: (f) => { if (token === lessonToken) bar.style.width = ((i + f) / t.acts.length) * 100 + '%'; },
    };
    mistakes += await ACTIVITIES[act](ctx);
    if (token === lessonToken && i + 1 < t.acts.length) saveResume(t.idx, i + 1, mistakes);
  }
  if (token !== lessonToken) return;
  bar.style.width = '100%';
  const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
  const firstTime = !state.stars[t.idx];
  const sticker = stickerFor(t.idx);
  completeTappa(t.idx, stars, sticker);
  rewardScreen(t, stars, firstTime ? sticker : null);
}

function rewardScreen(t, stars, sticker) {
  const st = h('div', { class: 'big-stars' });
  for (let i = 0; i < 3; i++) { const sp = E('⭐'); if (i >= stars) sp.classList.add('off'); sp.style.animationDelay = i * 0.25 + 's'; st.append(sp); }
  const next = TAPPE[t.idx + 1];
  const s = h('div', { class: 'screen reward' },
    h('div', { class: 'mascot emoji' }, '🦖'),
    st,
    sticker ? h('div', { class: 'sticker-win emoji' }, sticker) : null,
    h('div', { class: 'prompt-row' },
      h('button', { class: 'btn round big', onclick: () => mapScreen() }, E('🗺️')),
      h('button', { class: 'btn round big', onclick: () => runTappa(t) }, E('🔁')),
      next ? h('button', { class: 'btn primary round big', onclick: () => runTappa(next) }, E('➡️')) : null));
  show(s);
  sfx.fanfare(); confetti();
  say(PHRASES.done);
}

// ---------- Album adesivi ----------
function albumScreen() {
  const grid = h('div', { class: 'album-grid' });
  TAPPE.forEach((t) => {
    const st = stickerFor(t.idx);
    const got = state.stickers.includes(st);
    const el = h('button', { class: 'sticker emoji' + (got ? '' : ' no') }, st);
    if (got) el.addEventListener('click', () => { sfx.pop(); celebrate(el, 6); el.animate([{ transform: 'scale(1.2) rotate(-10deg)' }, { transform: 'none' }], { duration: 400 }); });
    grid.append(el);
  });
  show(h('div', { class: 'screen' }, clouds(),
    h('div', { class: 'topbar' }, h('button', { class: 'btn round', onclick: () => mapScreen() }, E('🗺️')),
      h('div', { class: 'pill' }, E('📒'), `${state.stickers.length} / ${TAPPE.length}`)),
    h('div', { class: 'map-scroll' }, grid)));
}

// ---------- Cancello genitori ----------
function parentGate() {
  const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
  let val = '';
  const ans = h('div', { class: 'ans' }, '');
  const box = h('div', { class: 'box' }, h('div', {}, 'Area genitori'), h('div', { class: 'q' }, `${a} × ${b} = ?`), ans);
  const pad = h('div', { class: 'pad' });
  const ov = h('div', { class: 'gate', onclick: (e) => { if (e.target === ov) ov.remove(); } }, box);
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '✖', '0', '✔'].forEach((k) => pad.append(h('button', { onclick: () => {
    if (k === '✖') { val = ''; } else if (k === '✔') {
      if (Number(val) === a * b) { ov.remove(); parentsScreen(); return; }
      val = ''; box.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 300 });
    } else if (val.length < 3) val += k;
    ans.textContent = val;
  } }, k)));
  box.append(pad);
  document.body.append(ov);
}

// ---------- Area genitori ----------
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; });

function parentsScreen(tab = 'progress') {
  const body = h('div', { class: 'pbody' });
  const tabs = [['progress', '📊 Progressi'], ['voice', '🎙️ Registra la tua voce'], ['settings', '⚙️ Impostazioni'], ['guide', '📖 Guida']];
  const tabEls = h('div', { class: 'ptabs' }, tabs.map(([id, label]) => h('button', { class: 'ptab' + (id === tab ? ' on' : ''), onclick: () => parentsScreen(id) }, label)));
  show(h('div', { class: 'screen parents' },
    h('div', { class: 'topbar' }, h('button', { class: 'btn round', onclick: startScreen }, E('🏠')), h('h2', {}, 'Area genitori')),
    tabEls, body));
  ({ progress: pProgress, voice: pVoice, settings: pSettings, guide: pGuide })[tab](body);
}

function confirmReset() {
  if (confirm('Ricominciare da zero? Stelle, adesivi e tappe completate verranno cancellati. Le registrazioni della tua voce e le impostazioni restano.')) resetAll();
}

function pProgress(body) {
  const done = Object.keys(state.stars).length;
  const known = knownBefore(state.unlocked);
  const words = [...known].length;
  const hardest = Object.entries(state.itemStats).filter(([, s]) => s.w > 0).sort((a, b) => b[1].w - a[1].w).slice(0, 12);
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10); days.push([d, state.days[d] || 0]); }
  const maxD = Math.max(10, ...days.map((d) => d[1]));
  const curWorld = WORLDS.find((w) => w.tappe.some((t) => t.idx === Math.min(state.unlocked, TAPPE.length - 1)));
  body.append(
    h('div', { class: 'pcard' }, h('h3', {}, 'Riepilogo'),
      h('div', { class: 'stat-row' },
        h('div', { class: 'stat' }, h('b', {}, `${done} / ${TAPPE.length}`), 'tappe completate'),
        h('div', { class: 'stat' }, h('b', {}, String(words)), 'parole e frasi incontrate'),
        h('div', { class: 'stat' }, h('b', {}, String(totalStars())), 'stelle'),
        h('div', { class: 'stat' }, h('b', {}, String(state.spoken)), 'volte che ha parlato'),
        h('div', { class: 'stat' }, h('b', {}, `${state.minutes} min`), 'tempo totale')),
      h('p', {}, `Mondo attuale: ${curWorld ? curWorld.icon + ' ' + curWorld.name : '🏆 Completato!'}`)),
    h('div', { class: 'pcard' }, h('h3', {}, 'Ultimi 7 giorni (minuti)'),
      h('div', { style: { display: 'flex', gap: '10px', alignItems: 'flex-end', height: '140px' } },
        days.map(([d, m]) => h('div', { style: { flex: 1, textAlign: 'center', fontSize: '13px' } },
          h('div', { style: { height: (m / maxD) * 100 + 'px', background: '#3d8bfd', borderRadius: '8px 8px 0 0', minHeight: '3px' } }),
          `${m}`, h('br'), d.slice(5))))),
    h('div', { class: 'pcard' }, h('h3', {}, 'Parole più difficili'),
      hardest.length ? h('div', { class: 'cat-chips' }, hardest.map(([id, s]) => h('span', { class: 'chip' }, `${ITEMS[id] ? ITEMS[id].emoji + ' ' + ITEMS[id].text : id} — ${s.w} errori`)))
        : h('p', {}, 'Nessun errore registrato finora. 👏'),
      h('p', { style: { color: '#5c677d' } }, 'Le tappe "Ripasso" 🔁 ripropongono automaticamente queste parole.')),
    h('div', { class: 'pcard' }, h('h3', {}, 'Ricomincia da zero'),
      h('p', {}, "I progressi restano salvati su questo dispositivo anche chiudendo l'app. Si cancellano solo con questo tasto (o cancellando i dati del sito in Chrome)."),
      h('button', { class: 'pbtn danger', onclick: confirmReset }, '🗑️ Azzera i progressi')),
  );
}

function pVoice(body, catId = 'saluti') {
  body.innerHTML = '';
  const chips = h('div', { class: 'cat-chips' },
    [...CATEGORIES.map((c) => [c.id, c.icon + ' ' + c.name]), ['_app', '🦖 Frasi dell\'app']].map(([id, label]) =>
      h('button', { class: 'chip' + (id === catId ? ' on' : ''), onclick: () => pVoice(body, id) }, label)));
  const list = h('div', { class: 'rec-list' });
  const entries = catId === '_app' ? ALL_APP_PHRASES.map((p) => ({ say: p, text: p, emoji: '🦖' })) : BY_CAT[catId];
  for (const it of entries) {
    const key = it.say;
    const row = h('div', { class: 'rec-item' });
    const render = () => {
      row.innerHTML = '';
      const has = hasRecording(key);
      let rec = null;
      const recBtn = h('button', { class: 'sbtn rec', title: 'Registra' }, '⏺️');
      recBtn.addEventListener('click', async () => {
        if (rec) { rec.stop(); return; }
        try {
          recBtn.classList.add('recording'); recBtn.textContent = '⏹️';
          rec = await record({ maxMs: 6000 });
          const blob = await rec.done; rec = null;
          await saveRecording(key, trimBlob(blob));
          render();
          say(key);
        } catch (e) { toast('Impossibile usare il microfono'); rec = null; render(); }
      });
      row.append(...[h('span', { class: 'e emoji' }, it.emoji || '🔢'),
        h('div', { class: 'w' }, key, h('small', {}, has ? '✅ la tua voce' : 'voce sintetica')),
        h('button', { class: 'sbtn' + (has ? ' has' : ''), title: 'Ascolta', onclick: () => say(key) }, '▶️'),
        recBtn,
        has ? h('button', { class: 'sbtn', title: 'Elimina', onclick: async () => { await deleteRecording(key); render(); } }, '🗑️') : null].filter(Boolean));
    };
    render();
    list.append(row);
  }
  const recCount = entries.filter((e) => hasRecording(e.say)).length;
  body.append(
    h('div', { class: 'pcard' }, h('h3', {}, 'Registra la tua voce'),
      h('p', {}, 'Premi ⏺️, pronuncia la parola esattamente come è scritta (con l\'articolo) e premi ⏹️. La tua registrazione sostituisce la voce sintetica in tutta l\'app. Registra in un posto silenzioso, tenendo il tablet a 20–30 cm.'),
      micSupported() ? null : h('p', { class: 'warn' }, 'Il microfono non è disponibile: apri l\'app da HTTPS (GitHub Pages) in Chrome.'),
      h('p', {}, `In questa categoria: ${recCount} / ${entries.length} registrate.`)),
    chips, list);
}
const trimBlob = (b) => b;

function pSettings(body) {
  const voices = italianVoices();
  const sel = h('select', { onchange: (e) => { state.settings.voiceURI = e.target.value; save(); say('Ciao! Io sono la voce italiana.'); } },
    h('option', { value: '' }, 'Automatica'),
    voices.map((v) => { const o = h('option', { value: v.voiceURI }, `${v.name} (${v.lang})`); if (v.voiceURI === state.settings.voiceURI) o.selected = true; return o; }));
  const rate = h('input', { type: 'range', min: '0.55', max: '1.15', step: '0.05', value: String(state.settings.rate) });
  const rateVal = h('span', {}, String(state.settings.rate));
  rate.addEventListener('input', () => { rateVal.textContent = rate.value; });
  rate.addEventListener('change', () => { state.settings.rate = Number(rate.value); save(); say('Il gatto mangia la pizza.'); });
  const toggle = (key, label) => {
    const cb = h('input', { type: 'checkbox' }); cb.checked = !!state.settings[key];
    cb.addEventListener('change', () => { state.settings[key] = cb.checked; save(); });
    return h('div', { class: 'field' }, h('label', {}, label), cb);
  };
  body.append(
    h('div', { class: 'pcard' }, h('h3', {}, 'Voce'),
      voices.length ? null : h('p', { class: 'warn' }, '⚠️ Nessuna voce italiana trovata sul tablet. Vai in Impostazioni Android → Sistema → Lingue → Sintesi vocale (Google) e scarica la voce Italiano.'),
      h('div', { class: 'field' }, h('label', {}, 'Voce italiana'), sel),
      h('div', { class: 'field' }, h('label', {}, 'Velocità'), rate, rateVal),
      h('button', { class: 'pbtn ghost', onclick: () => say('Il bambino gioca a basket con il papà.') }, '▶️ Prova')),
    h('div', { class: 'pcard' }, h('h3', {}, 'Opzioni'),
      toggle('sfx', 'Effetti sonori'),
      toggle('mic', 'Usa il microfono (ripetizione)')),
    h('div', { class: 'pcard' }, h('h3', {}, 'App'),
      deferredInstall ? h('p', {}, h('button', { class: 'pbtn', onclick: async () => { deferredInstall.prompt(); deferredInstall = null; } }, '📲 Installa sulla schermata Home')) : null,
      h('div', { class: 'field' },
        h('button', { class: 'pbtn ghost', onclick: () => { state.unlocked = TAPPE.length - 1; save(); toast('Tutte le tappe sbloccate'); } }, '🔓 Sblocca tutte le tappe'),
        h('button', { class: 'pbtn danger', onclick: confirmReset }, '🗑️ Azzera progressi'))),
  );
}

function pGuide(body) {
  const tot = Object.values(BY_CAT).reduce((a, b) => a + b.length, 0);
  body.append(h('div', { class: 'pcard', html: `
    <h3>Come funziona</h3>
    <p>L'app contiene <b>${tot} parole ed espressioni</b> in ${CATEGORIES.length} categorie, organizzate in <b>${WORLDS.length} mondi</b> e <b>${TAPPE.length} tappe</b>. Le frasi sono generate da un motore grammaticale, quindi sono sempre diverse: migliaia di combinazioni corrette (articoli, plurali, accordi, verbi coniugati).</p>
    <p><b>Tappe parole</b>: 👂 ascolta e ripeti → 🔎 trova l'immagine → 🧩 costruisci la frase → 🃏 memory (in alcune) → 🗣️ dillo tu.<br>
    <b>Tappe frasi</b> 💬: 👂 ascolta la frase → 🖼️ quale disegno? → 🧩 costruisci la frase → 🗣️ dilla tu.<br>
    <b>Ripasso</b> 🔁: ripropone le parole sbagliate più spesso o non viste da tempo.</p>
    <p>Livelli delle frasi: ${Object.entries(LEVEL_INFO).map(([k, v]) => `${k}. ${v.name}`).join(' · ')}.</p>
    <p>I colori delle tessere aiutano a "vedere" la struttura della frase senza saper leggere:
    <span style="color:#3d8bfd">■ chi</span> · <span style="color:#ff5964">■ fa</span> · <span style="color:#2fbf71">■ cosa</span> · <span style="color:#ffb703">■ com'è</span> · <span style="color:#9b5de5">■ dove</span>.</p>
  ` }),
  h('div', { class: 'pcard', html: `
    <h3>Consigli</h3>
    <ul>
      <li>10–15 minuti al giorno funzionano meglio di una sessione lunga a settimana.</li>
      <li>La ripetizione con il microfono non dà mai un voto: l'importante è che provi a parlare. Lui sente prima il modello e poi la sua voce.</li>
      <li>Registra la tua voce nella scheda 🎙️: per lui sentire il papà è molto più motivante.</li>
      <li>La mamma può giocare con lui anche senza parlare italiano: basta seguire le icone.</li>
      <li>Rifare una tappa già fatta va benissimo: le frasi cambiano ogni volta.</li>
    </ul>` }),
  h('div', { class: 'pcard', html: `
    <h3>Installare sul tablet Android</h3>
    <ol><li>Apri l'indirizzo dell'app in <b>Chrome</b>.</li><li>Menu ⋮ → <b>Aggiungi a schermata Home</b> (o <b>Installa app</b>).</li><li>Al primo avvio consenti l'uso del <b>microfono</b>.</li><li>Se la voce non è italiana: Impostazioni Android → Lingue → Sintesi vocale → scarica <b>Italiano</b>.</li></ol>` }));
}

// Aggancio per i test dalla console
window.__parliamo = { runTappa, TAPPE, mapScreen, ACTIVITIES, makeSentence, ITEMS };

// ---------- Avvio ----------
loadRecordedKeys().finally(startScreen);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
