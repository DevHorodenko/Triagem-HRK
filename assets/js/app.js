/**
 * Casca da demo: estado, abas com rota por hash (#tutor, #consultorio,
 * #base), avisos e animações da landing page.
 * Cada tela vive em assets/js/views/ e expõe { render, actions, input }.
 */
import { seed, load, save as persist } from './store.js';
import { SYMPTOMS, CONDITIONS, BREEDS } from './data.js';
import { triage } from './engine.js';
import tutor from './views/tutor.js';
import clinic from './views/clinic.js';
import base from './views/base.js';

const VIEWS = { tutor, consultorio: clinic, base };
const TABS = Object.keys(VIEWS);
const $ = (s, r = document) => r.querySelector(s);

let S = load() || seed();
let cur = 'tutor';

/** Contexto compartilhado com as telas. */
const ctx = {
  get S() { return S; },
  set S(v) { S = v; },
  save: () => persist(S),
  render: (name = cur) => { VIEWS[name].render($(`#v-${name}`), ctx); renderBadges(); },
  renderAll: () => { TABS.forEach((t) => VIEWS[t].render($(`#v-${t}`), ctx)); renderBadges(); },
  go: (name, scroll = false) => go(name, scroll),
  toast,
  triageOf: (p) => {
    const r = triage({ ...p, age: p.age === '' ? null : +p.age, kg: p.kg === '' ? null : +p.kg });
    const level = p.override || r.urgency.level;
    return { ...r, level };
  },
};

function renderBadges() {
  const waiting = S.queue.filter((p) => p.status === 'wait');
  const reds = waiting.filter((p) => ctx.triageOf(p).level === 'red').length;
  const b = $('#qcount');
  b.hidden = !waiting.length;
  b.textContent = waiting.length;
  b.className = reds ? 'r' : '';
  b.title = reds ? `${reds} em vermelho` : '';
}

function go(name, scroll) {
  if (!TABS.includes(name)) return;
  const swap = () => {
    cur = name;
    TABS.forEach((t) => {
      $(`#t-${t}`).setAttribute('aria-selected', t === name);
      $(`#v-${t}`).classList.toggle('on', t === name);
    });
    VIEWS[name].render($(`#v-${name}`), ctx);
  };
  const animate = cur !== name && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animate) {
    const vt = document.startViewTransition(swap);
    vt.ready.catch(() => {}); // transição abortada não é erro
  } else swap();
  if (location.hash.slice(1) !== name) history.replaceState(null, '', `#${name}`);
  if (scroll) $('#demo').scrollIntoView({ behavior: 'smooth' });
}

function toast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  $('#toasts').append(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3800);
}

/* ---------- eventos (delegação) ---------- */
document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-go]');
  if (tab) { go(tab.dataset.go); return; }
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const a = b.dataset.a;
  if (a === 'reset') {
    S = seed();
    persist(S);
    ctx.renderAll();
    go(cur);
    toast('Demo reiniciada com os pacientes de exemplo.');
    return;
  }
  for (const v of Object.values(VIEWS)) {
    if (v.actions?.[a]) { v.actions[a](b, ctx, e); return; }
  }
});
document.addEventListener('input', (e) => {
  for (const v of Object.values(VIEWS)) v.input?.(e.target, ctx);
});
document.addEventListener('change', (e) => {
  for (const v of Object.values(VIEWS)) v.change?.(e.target, ctx);
});

const fromHash = () => {
  const h = location.hash.slice(1);
  if (TABS.includes(h)) go(h, true);
};
window.addEventListener('hashchange', fromHash);

/* ---------- landing ---------- */
const nums = [
  [Object.keys(SYMPTOMS).length, 'sintomas'],
  [Object.keys(CONDITIONS).length, 'condições'],
  [BREEDS.cao.length + BREEDS.gato.length, 'raças de cães e gatos'],
];
$('#nums').innerHTML = nums.map(([n, l]) => `<li><b data-n="${n}">0</b><span>${l}</span></li>`).join('');
document.querySelectorAll('#nums b').forEach((el) => {
  const n = +el.dataset.n;
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 1100);
    el.textContent = Math.round(n * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

// Revela as seções ao rolar (só com JS ativo, para nunca esconder conteúdo).
document.documentElement.classList.add('js');
const io = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Luz que segue o mouse nos cards de recursos.
document.querySelectorAll('.spot').forEach((el) => el.addEventListener('pointermove', (e) => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}));

ctx.renderAll();
if (TABS.includes(location.hash.slice(1))) fromHash();
else go('tutor');
// Atualiza os tempos de espera.
setInterval(() => { if (cur === 'consultorio') clinic.tick?.($('#v-consultorio'), ctx); }, 30_000);
