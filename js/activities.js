// Attività delle tappe. Ogni attività riceve un contesto e restituisce una Promise
// che si risolve con il numero di errori.
import { h, E, wait, shuffle, pick, itemPic, itemLabel, renderScene, tileEl, micBlock, celebrate, praise, PHRASES } from './ui.js';
import { say, sfx, stop } from './audio.js';
import { ITEMS, looksLike } from './data/grammar.js';
import { markItem } from './store.js';

const nextBtn = (onclick) => h('button', { class: 'btn primary round big', onclick }, E('➡️'));
const speakerBtn = (fn) => h('button', { class: 'btn round', onclick: () => { sfx.pop(); fn(); } }, E('🔊'));

function promptFor(item) {
  if (item.type === 'noun') return (item.pluralOnly ? 'Dove sono ' : "Dov'è ") + item.say + '?';
  return item.say;
}

// ---------- 1. Ascolta e ripeti (parole) ----------
export async function learn(ctx) {
  const { stage, items } = ctx;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    ctx.progress(i / items.length);
    await new Promise(async (resolve) => {
      stage.innerHTML = '';
      const card = h('div', { class: 'word-card tappable', onclick: () => say(it.say) }, h('div', { class: 'pic' }, itemPic(it)), itemLabel(it));
      const next = nextBtn(() => { sfx.pop(); stop(); resolve(); });
      const row = h('div', { class: 'prompt-row' }, speakerBtn(() => say(it.say)),
        micBlock({ target: () => say(it.say), helper: ctx.helper }), next);
      stage.append(card, row);
      await wait(350);
      await say(it.say);
    });
  }
  return 0;
}

// ---------- 2. Trova l'immagine ----------
export async function find(ctx) {
  const { stage, items } = ctx;
  let mistakes = 0;
  const rounds = shuffle(items).concat(shuffle(items).slice(0, Math.min(2, items.length)));
  const nOpt = ctx.world < 2 ? 3 : 4;
  const pool = [...items, ...ctx.extraPool];
  for (let r = 0; r < rounds.length; r++) {
    const target = rounds[r];
    ctx.progress(r / rounds.length);
    const vk = (x) => (x.color || '') + x.emoji + (x.fx || '');
    const distract = shuffle(pool.filter((x) => x.id !== target.id && x.type === target.type));
    const seen = new Set([vk(target)]);
    const opts = [target];
    for (const d of distract) { if (!seen.has(vk(d)) && !opts.some((o) => looksLike(o.id, d.id))) { seen.add(vk(d)); opts.push(d); } if (opts.length >= nOpt) break; }
    mistakes += await new Promise(async (resolve) => {
      let errs = 0, done = false;
      stage.innerHTML = '';
      const ask = () => say(promptFor(target));
      const choices = h('div', { class: 'choices' });
      for (const o of shuffle(opts)) {
        const c = h('button', { class: 'choice' }, itemPic(o));
        c.addEventListener('click', async () => {
          if (done) return;
          if (o.id === target.id) {
            done = true; c.classList.add('right'); sfx.ok(); celebrate(c); markItem(target.id, errs === 0);
            choices.querySelectorAll('.choice').forEach((x) => x !== c && x.classList.add('faded'));
            await praise(); await wait(300); resolve(errs);
          } else {
            errs++; c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong'); sfx.no();
            markItem(o.id, false);
            await say(o.type === 'noun' ? PHRASES.thisIs + ' ' + o.say : o.say);
            await wait(200);
            if (errs >= 2) choices.querySelectorAll('.choice').forEach((x) => { if (x.dataset.id === target.id) x.style.animation = 'pulse 1s infinite'; });
            ask();
          }
        });
        c.dataset.id = o.id;
        choices.append(c);
      }
      stage.append(h('div', { class: 'prompt-row' }, speakerBtn(ask)), choices);
      await wait(300);
      ask();
    });
  }
  return mistakes;
}

// ---------- 3. Memory ----------
export async function memory(ctx) {
  const { stage } = ctx;
  const chosen = shuffle(ctx.items).slice(0, 4);
  const cards = shuffle([...chosen, ...chosen]);
  stage.innerHTML = '';
  const grid = h('div', { class: 'memory' });
  stage.append(grid);
  let open = [], matched = 0, flips = 0, busy = false;
  return new Promise((resolve) => {
    cards.forEach((it) => {
      const card = h('button', { class: 'mcard' }, h('div', { class: 'inner' },
        h('div', { class: 'face back' }, E('❓')), h('div', { class: 'face front' }, itemPic(it))));
      card.addEventListener('click', async () => {
        if (busy || card.classList.contains('open') || card.classList.contains('done')) return;
        sfx.flip(); flips++;
        card.classList.add('open');
        say(it.say);
        open.push([card, it]);
        if (open.length === 2) {
          busy = true;
          const [[c1, a], [c2, b]] = open;
          open = [];
          await wait(900);
          if (a.id === b.id) {
            c1.classList.add('done'); c2.classList.add('done'); sfx.ok(); celebrate(c2, 6);
            matched++;
            ctx.progress(matched / chosen.length);
            if (matched === chosen.length) { await wait(400); await praise(); await wait(300); resolve(flips > 16 ? 1 : 0); }
          } else {
            c1.classList.remove('open'); c2.classList.remove('open');
          }
          busy = false;
        }
      });
      grid.append(card);
    });
  });
}

// ---------- 4. Dillo tu (parole) ----------
export async function speak(ctx) {
  const { stage } = ctx;
  const list = shuffle(ctx.items).slice(0, 6);
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    ctx.progress(i / list.length);
    await new Promise(async (resolve) => {
      stage.innerHTML = '';
      const label = itemLabel(it); label.style.visibility = 'hidden';
      const card = h('div', { class: 'word-card' }, h('div', { class: 'pic' }, itemPic(it)), label);
      const next = nextBtn(() => { sfx.pop(); stop(); resolve(); });
      next.classList.add('hidden');
      const reveal = () => { label.style.visibility = 'visible'; next.classList.remove('hidden'); return say(it.say); };
      const hint = h('button', { class: 'btn round', onclick: () => { sfx.pop(); reveal(); } }, E('💡'));
      stage.append(card, h('div', { class: 'prompt-row' }, hint, micBlock({ target: reveal, helper: ctx.helper }), next));
      if (i === 0) { await wait(300); await say(PHRASES.speak); }
    });
  }
  return 0;
}

// ---------- Frasi: karaoke ----------
async function readWithHighlight(sentence, tilesEls) {
  const total = sentence.text.length;
  const per = 75 / 0.85;
  const p = say(sentence.text);
  let acc = 250;
  const timers = sentence.tiles.map((t, i) => {
    const start = acc;
    acc += (t.text.length + 1) * per;
    return setTimeout(() => { tilesEls.forEach((el) => el.classList.remove('lit')); tilesEls[i] && tilesEls[i].classList.add('lit'); }, start);
  });
  await p;
  timers.forEach(clearTimeout);
  await wait(100);
  tilesEls.forEach((el) => el.classList.remove('lit'));
  return total;
}

// ---------- 5. Ascolta la frase ----------
export async function listen(ctx) {
  const { stage } = ctx;
  const list = ctx.sentences.slice(0, 5);
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    ctx.progress(i / list.length);
    await new Promise(async (resolve) => {
      stage.innerHTML = '';
      const tilesEls = s.tiles.map((t) => tileEl(t));
      const tiles = h('div', { class: 'tiles' }, tilesEls);
      const read = () => readWithHighlight(s, tilesEls);
      tilesEls.forEach((el, k) => el.addEventListener('click', () => say(s.tiles[k].text)));
      const next = nextBtn(() => { sfx.pop(); stop(); resolve(); });
      stage.append(renderScene(s), tiles, h('div', { class: 'prompt-row' }, speakerBtn(read), micBlock({ target: read, maxMs: 6000, helper: ctx.helper }), next));
      await wait(400);
      await read();
    });
  }
  return 0;
}

// ---------- 6. Quale scena? ----------
export async function scene(ctx) {
  const { stage } = ctx;
  let mistakes = 0;
  const list = ctx.sentences.slice(0, 6);
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    ctx.progress(i / list.length);
    const opts = [s];
    for (let k = 0; k < 80 && opts.length < 3; k++) {
      const d = ctx.makeSentence();
      if (d && !opts.some((o) => o.sig === d.sig || o.text === d.text || o.tiles.some((a) => d.tiles.some((b) => looksLike(a.id, b.id))))) {
        const shares = d.tiles.some((t, j) => s.tiles[j] && s.tiles[j].emoji === t.emoji);
        if (shares || k > 40) opts.push(d);
      }
    }
    mistakes += await new Promise(async (resolve) => {
      let errs = 0, done = false;
      stage.innerHTML = '';
      const ask = () => say(s.text);
      const choices = h('div', { class: 'choices' });
      for (const o of shuffle(opts)) {
        const c = h('button', { class: 'choice scene-choice' }, renderScene(o, true));
        c.addEventListener('click', async () => {
          if (done) return;
          if (o === s) {
            done = true; c.classList.add('right'); sfx.ok(); celebrate(c);
            s.tiles.forEach((t) => t.id && markItem(t.id, errs === 0));
            await praise(); await wait(300); resolve(errs);
          } else {
            errs++; c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong'); sfx.no();
            await say(o.text); await wait(300); ask();
          }
        });
        choices.append(c);
      }
      stage.append(h('div', { class: 'prompt-row' }, speakerBtn(ask)), choices);
      await wait(300);
      ask();
    });
  }
  return mistakes;
}

// ---------- 7. Costruisci la frase ----------
export async function build(ctx) {
  const { stage } = ctx;
  let mistakes = 0;
  // Nelle tappe di parole si usano le frasi con le parole nuove (sono in testa)
  const list = ctx.items.length ? ctx.sentences.slice(0, 4) : ctx.sentences.slice(-5);
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    ctx.progress(i / list.length);
    mistakes += await new Promise(async (resolve) => {
      let errs = 0, pos = 0;
      stage.innerHTML = '';
      const ask = () => say(s.text);
      const slots = s.tiles.map((t) => h('div', { class: 'slot ' + t.role }));
      const pool = s.tiles.map((t) => ({ t, real: true }));
      // Icone sbagliate in mezzo: 1 nelle frasi corte, 2 in quelle lunghe
      const nWrong = s.tiles.length <= 2 ? 1 : 2;
      for (let k = 0; k < 60 && pool.length < s.tiles.length + nWrong; k++) {
        const o = ctx.makeSentence();
        const cand = o && o.tiles.find((x) => x.emoji !== '🟰' && !pool.some((y) => y.t.text === x.text || y.t.emoji === x.emoji || looksLike(y.t.id, x.id)));
        if (cand) pool.push({ t: cand, real: false });
      }
      const tilesWrap = h('div', { class: 'tiles' });
      const top = h('div', { class: 'prompt-row' }, speakerBtn(ask));
      stage.append(top, h('div', { class: 'slots' }, slots), tilesWrap);
      for (const p of shuffle(pool)) {
        const el = tileEl(p.t);
        el.querySelector('.t').style.display = 'none'; // solo icone: il bambino non legge
        el.addEventListener('click', async () => {
          const expected = s.tiles[pos];
          if (expected && p.t.text === expected.text && p.real !== false) {
            sfx.pop();
            el.classList.add('used');
            slots[pos].classList.add('filled');
            slots[pos].append(tileEl(p.t));
            say(p.t.text);
            pos++;
            if (pos === s.tiles.length) {
              await wait(700);
              sfx.ok();
              top.innerHTML = '';
              top.append(renderScene(s, true));
              celebrate(slots[slots.length - 1]);
              await say(s.text);
              await praise();
              await wait(400);
              resolve(errs);
            }
          } else {
            errs++; el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong'); sfx.no();
            await say(p.t.text);
          }
        });
        tilesWrap.append(el);
      }
      await wait(300);
      await say(PHRASES.build);
      await ask();
    });
  }
  return mistakes;
}

// ---------- 8. Dilla tu (frasi) ----------
export async function speakS(ctx) {
  const { stage } = ctx;
  const list = shuffle(ctx.sentences).slice(0, 4);
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    ctx.progress(i / list.length);
    await new Promise(async (resolve) => {
      stage.innerHTML = '';
      const tilesEls = s.tiles.map((t) => tileEl(t));
      tilesEls.forEach((el) => { el.querySelector('.t').style.visibility = 'hidden'; });
      const next = nextBtn(() => { sfx.pop(); stop(); resolve(); });
      next.classList.add('hidden');
      const reveal = () => { tilesEls.forEach((el) => { el.querySelector('.t').style.visibility = 'visible'; }); next.classList.remove('hidden'); return readWithHighlight(s, tilesEls); };
      const hint = h('button', { class: 'btn round', onclick: () => { sfx.pop(); reveal(); } }, E('💡'));
      stage.append(renderScene(s), h('div', { class: 'tiles' }, tilesEls),
        h('div', { class: 'prompt-row' }, hint, micBlock({ target: reveal, maxMs: 6000, helper: ctx.helper }), next));
      if (i === 0) { await wait(300); await say(PHRASES.speakS); }
    });
  }
  return 0;
}

export const ACTIVITIES = { learn, find, memory, speak, listen, scene, build, speakS };
export const ACT_ICON = { learn: '👂', find: '🔎', memory: '🃏', speak: '🗣️', listen: '👂', scene: '🖼️', build: '🧩', speakS: '🗣️' };
export { ITEMS };
