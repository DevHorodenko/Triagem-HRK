/**
 * Base clínica: raças atendidas e as predisposições que o motor usa.
 * Mostra ao veterinário (e ao cliente da HRK) de onde vêm as hipóteses.
 */
import { BREEDS, CONDITIONS, SYMPTOMS } from '../data.js';
import { fmtKg } from '../engine.js';
import { esc } from '../util.js';

let sp = 'cao';
let q = '';

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function cards() {
  const t = norm(q.trim());
  const list = BREEDS[sp].filter((b) => !t || norm(b.n).includes(t) ||
    Object.keys(b.p).some((c) => norm(CONDITIONS[c].n).includes(t)));
  if (!list.length) return '<p class="empty">Nenhuma raça ou condição encontrada.</p>';
  return list.map((b, i) => {
    const pre = Object.entries(b.p).sort((x, y) => y[1] - x[1]);
    return `
      <div class="br" style="animation-delay:${Math.min(i, 12) * 0.03}s">
        <h4>${esc(b.n)}</h4>
        <small>Porte médio ${fmtKg(b.kg)}${b.brachy ? ' · braquicefálica' : ''}</small>
        <div class="why">${pre.length ? pre.map(([c, w]) =>
          `<span class="${w > 1 ? 'breed' : ''}" title="${w > 1 ? 'Predisposição forte' : 'Predisposição descrita'}">${esc(CONDITIONS[c].n)}</span>`).join('')
          : '<span class="age">Sem predisposição específica: o motor usa só sintomas, idade e porte</span>'}</div>
      </div>`;
  }).join('');
}

function render(el) {
  const nCond = Object.values(CONDITIONS).filter((c) => c.sp.includes(sp)).length;
  el.innerHTML = `
    <div class="base">
      <div class="btools">
        <div class="seg" role="group">${[['cao', 'Cães'], ['gato', 'Gatos']].map(([v, l]) =>
          `<button type="button" data-a="bsp" data-v="${v}" aria-pressed="${sp === v}">${l}</button>`).join('')}</div>
        <input class="inp" id="bq" type="search" placeholder="Buscar raça ou condição" value="${esc(q)}" autocomplete="off">
        <span class="note" style="margin:0">${BREEDS[sp].length} raças · ${nCond} condições · ${Object.keys(SYMPTOMS).length} sintomas</span>
      </div>
      <div class="breeds" id="blist">${cards()}</div>
      <p class="note">Em dourado, predisposições fortes. Base ilustrativa para a demonstração: na implantação ela é revisada com o veterinário responsável.</p>
    </div>`;
}

const actions = {
  bsp(b, ctx) { sp = b.dataset.v; ctx.render('base'); },
};

function input(t) {
  if (t.id !== 'bq') return;
  q = t.value;
  document.getElementById('blist').innerHTML = cards();
}

export default { render, actions, input };
