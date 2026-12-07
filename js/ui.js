// Elementi di interfaccia riutilizzabili
import { record, say, playUrl, micSupported, sfx } from './audio.js';
import { state, save } from './store.js';

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) sk.startsWith('--') ? el.style.setProperty(sk, sv) : (el.style[sk] = sv);
    }
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}
const SEG = new Intl.Segmenter('it', { granularity: 'grapheme' });
// Le icone doppie (es. bocca + forchetta) vengono rimpicciolite per stare insieme
export const E = (emoji, cls = '') => h('span', { class: 'emoji ' + cls + ([...SEG.segment(emoji)].length > 1 ? ' duo' : '') }, emoji);

// Grande / piccolo: due quadrati, con quello giusto colorato
export const sizePic = (fx) => h('span', { class: 'size-pic ' + fx }, h('i', { class: 'a' }), h('i', { class: 'b' }));
// Sopra / sotto / dentro: una palla rispetto a una scatola
export const prepPic = (prep) => h('span', { class: 'prep-pic ' + prep }, h('i', { class: 'box' }), h('i', { class: 'ball' }));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Disegno di una parola (emoji, colore, numero, grande/piccolo)
export function itemPic(item) {
  if (item.type === 'number') {
    const dots = h('div', { class: 'dots' });
    for (let i = 0; i < item.n; i++) dots.append(E('⭐'));
    return h('div', { class: 'number-pic' }, h('div', { class: 'digit' }, String(item.n)), dots);
  }
  if (item.color) return h('span', { class: 'blob', style: { background: item.color } });
  if (item.fx) return sizePic(item.fx);
  return E(item.emoji);
}

// Etichetta con articolo più leggero (aiuta a "vedere" la parola)
export function itemLabel(item) {
  const t = item.text;
  const m = t.match(/^(il |lo |la |i |gli |le |l')(.*)$/);
  if (item.type === 'noun' && m) return h('div', { class: 'label' }, h('span', { class: 'art' }, m[1]), m[2]);
  return h('div', { class: 'label' }, t);
}

// ---------- Scena di una frase ----------
function multi(emoji, count, cls) {
  if (!count || count === 1) return E(emoji, cls);
  const box = h('span', { class: 'multi' });
  for (let i = 0; i < count; i++) box.append(E(emoji, cls));
  return box;
}
export function renderScene(sentence, small = false) {
  const sc = h('div', { class: 'scene' + (small ? ' small' : '') });
  const t = sentence.tiles;
  const role = (r) => t.find((x) => x.role === r);
  const chi = role('chi'), fa = role('fa'), cosa = role('cosa'), come = role('come'), dove = role('dove');
  if (dove) {
    const place = h('span', { class: 'place ' + dove.prep },
      h('span', { class: 'p-big' }, E(dove.emoji)),
      h('span', { class: 'p-sub' }, multi(chi.emoji, chi.count)));
    sc.append(h('div', { class: 'part' }, place), h('div', { class: 'part' }, prepPic(dove.prep)));
    return sc;
  }
  if (chi) {
    const p = h('div', { class: 'part' }, multi(chi.emoji, chi.count, chi.fx ? 'fx-' + chi.fx : ''));
    sc.append(p);
  }
  if (fa) {
    if (fa.emoji === '🟰') {
      if (come) {
        const pic = come.color ? h('span', { class: 'blob', style: { background: come.color } }) : come.fx ? sizePic(come.fx) : E(come.emoji);
        sc.append(h('div', { class: 'part' }, h('span', { class: 'equals' }, '='), pic));
      }
    } else {
      const like = !chi; // "mi piace"
      sc.append(h('div', { class: 'part' }, h('span', { class: 'act' }, E(fa.emoji))));
      if (like) sc.prepend(h('div', { class: 'part' }, E('🙋')));
    }
  }
  if (cosa) {
    const adj = come && fa && fa.emoji !== '🟰' ? come : cosa;
    const p = h('div', { class: 'part' }, multi(cosa.emoji, cosa.count, adj.fx ? 'fx-' + adj.fx : ''));
    if (adj.color) p.append(h('span', { class: 'badge' }, h('span', { class: 'blob', style: { background: adj.color } })));
    else if (adj === come && !adj.fx) p.append(h('span', { class: 'badge' }, E(come.emoji)));
    else if (cosa.adjEmoji) p.append(h('span', { class: 'badge' }, E(cosa.adjEmoji)));
    sc.append(p);
  }
  return sc;
}

export function tileEl(t, extra = '') {
  let pic;
  if (t.role === 'come' && t.color) pic = h('span', { class: 'emoji' }, h('span', { class: 'blob', style: { background: t.color, width: '54px', height: '54px' } }));
  else if (t.role === 'come' && t.fx) pic = h('span', { class: 'emoji' }, sizePic(t.fx));
  else if (t.role === 'dove') pic = h('span', { class: 'pair' }, prepPic(t.prep), E(t.emoji));
  else if (t.emoji === '🟰') pic = h('span', { class: 'emoji equals-sign' }, '=');
  else if (t.count > 1) pic = h('span', { class: 'many' }, Array.from({ length: t.count }, () => t.emoji).join(''));
  else pic = E(t.emoji);
  return h('button', { class: `tile ${t.role} ${extra}` }, pic, h('span', { class: 't' }, t.text));
}

// ---------- Microfono: registra e confronta ----------
// target(): riproduce il modello. Restituisce l'elemento.
export function micBlock({ target, onDone, maxMs = 4000, helper }) {
  const wrap = h('div', { class: 'mic-wrap' });
  if (!state.settings.mic || !micSupported()) {
    // Senza microfono: si ripete ad alta voce e si va avanti
    const ok = h('button', { class: 'btn green big', onclick: () => { celebrate(ok); onDone && onDone(); } }, E('👄'));
    wrap.append(ok);
    return wrap;
  }
  const lvl = h('span', { class: 'lvl' });
  const mic = h('button', { class: 'mic' }, lvl, E('🎤'));
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'countdown'); svg.setAttribute('viewBox', '0 0 100 100');
  const circ = document.createElementNS(svgNS, 'circle');
  circ.setAttribute('cx', 50); circ.setAttribute('cy', 50); circ.setAttribute('r', 46);
  const len = 2 * Math.PI * 46;
  circ.style.strokeDasharray = len; circ.style.strokeDashoffset = len;
  svg.append(circ);
  let recording = null, lastUrl = null;
  const again = h('button', { class: 'btn round hidden', onclick: async () => { if (lastUrl) { sfx.pop(); await target(); await wait(250); await playUrl(lastUrl); } } }, E('🔁'));
  mic.addEventListener('click', async () => {
    if (recording) { recording.stop(); return; }
    try {
      sfx.pop();
      mic.classList.add('rec'); mic.append(svg);
      circ.style.transition = 'none'; circ.style.strokeDashoffset = len;
      requestAnimationFrame(() => { circ.style.transition = `stroke-dashoffset ${maxMs}ms linear`; circ.style.strokeDashoffset = 0; });
      recording = await record({ maxMs, onLevel: (l) => lvl.style.setProperty('--l', 1 + l * 0.6) });
      const blob = await recording.done;
      recording = null;
      mic.classList.remove('rec'); svg.remove(); lvl.style.setProperty('--l', 1);
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);
      state.spoken++; save();
      celebrate(mic);
      helper && helper.classList.add('cheer');
      await wait(300);
      await target();
      await wait(250);
      await playUrl(lastUrl);
      helper && helper.classList.remove('cheer');
      again.classList.remove('hidden');
      onDone && onDone();
    } catch (e) {
      recording = null; mic.classList.remove('rec'); svg.remove();
      toast('Microfono non disponibile');
      state.settings.mic = false; save();
      wrap.replaceWith(micBlock({ target, onDone, maxMs, helper }));
    }
  });
  wrap.append(mic, again);
  return wrap;
}

// ---------- Effetti ----------
export function celebrate(anchor, n = 10) {
  const r = anchor.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const s = h('span', { class: 'stars-burst' }, pick(['⭐', '✨', '🌟', '💫']));
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 110;
    s.style.left = r.left + r.width / 2 - 20 + 'px'; s.style.top = r.top + r.height / 2 - 20 + 'px';
    s.style.position = 'fixed';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.append(s);
    setTimeout(() => s.remove(), 1100);
  }
}
export function confetti(n = 80) {
  const colors = ['#ff5964', '#ffb703', '#2fbf71', '#3d8bfd', '#9b5de5', '#ff9f1c'];
  for (let i = 0; i < n; i++) {
    const c = h('div', { class: 'confetti' });
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = pick(colors);
    c.style.animationDuration = 2 + Math.random() * 2.5 + 's';
    c.style.animationDelay = Math.random() * 0.8 + 's';
    document.body.append(c);
    setTimeout(() => c.remove(), 5500);
  }
}
export function toast(msg, ms = 2600) {
  const t = h('div', { class: 'toast' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

// Frasi dell'app (registrabili dal papà)
export const PHRASES = {
  praise: ['Bravo!', 'Bravissimo!', 'Ottimo!', 'Fantastico!', 'Super!', 'Evviva!', 'Perfetto!', 'Grande!'],
  retry: ['Prova ancora!', 'Quasi! Riprova.'],
  learn: 'Ascolta e ripeti!',
  find: 'Trova!',
  memory: 'Trova le coppie!',
  speak: 'Come si dice?',
  listen: 'Ascolta la frase e ripeti!',
  scene: 'Quale disegno è giusto?',
  build: 'Costruisci la frase!',
  speakS: 'Prova a dire la frase!',
  done: 'Hai finito la tappa! Bravissimo!',
  hello: 'Ciao! Giochiamo con l\'italiano!',
  thisIs: 'Questo è',
};
export const ALL_APP_PHRASES = [...PHRASES.praise, ...PHRASES.retry, PHRASES.learn, PHRASES.find, PHRASES.memory, PHRASES.speak,
  PHRASES.listen, PHRASES.scene, PHRASES.build, PHRASES.speakS, PHRASES.done, PHRASES.hello];
export const praise = () => say(pick(PHRASES.praise));
