/**
 * Tela do tutor: formulário em 4 passos e, ao lado, o que ele vê no
 * celular. O tutor recebe só a orientação de urgência, nunca hipóteses.
 */
import { GROUPS, SYMPTOMS, DURATIONS, INTENSITIES, HISTORY, BREEDS, URGENCY } from '../data.js';
import { findBreed, symptomApplies, fmtAge, fmtKg } from '../engine.js';
import { emptyDraft } from '../store.js';
import { esc, sortWaiting, ageYears } from '../util.js';

const STEPS = ['O pet', 'Sintomas', 'Histórico', 'Revisão'];
const VAX = { ok: 'Em dia', late: 'Atrasada', none: 'Nunca vacinou', unknown: 'Não sei' };
let grp = 'all';
let q = '';

const EXAMPLES = [
  { pet: 'Zeca', tutor: 'Marina P.', species: 'cao', breed: 'dachshund', age: '7', kg: '9', sex: 'M',
    symptoms: [{ id: 'dor_coluna', dur: 'd', int: 3 }, { id: 'rigidez', dur: 'd', int: 2 }], history: ['articular'],
    notes: 'Pulou do sofá ontem e desde então chora quando pego no colo.' },
  { pet: 'Bisteca', tutor: 'Rafael O.', species: 'cao', breed: 'pastor', age: '8', kg: '38', sex: 'M', neutered: false,
    symptoms: [{ id: 'abdomen', dur: 'h', int: 3 }, { id: 'ansia', dur: 'h', int: 3 }, { id: 'salivacao', dur: 'h', int: 2 }],
    notes: 'Comeu bastante e foi correr no quintal. Agora tenta vomitar e não sai nada.' },
  { pet: 'Amora', tutor: 'Carla V.', species: 'gato', breed: 'mainecoon', age: '5', kg: '7', sex: 'F',
    symptoms: [{ id: 'dispneia', dur: 'h', int: 2 }, { id: 'apatia', dur: 'd', int: 2 }, { id: 'anorexia', dur: 'd', int: 1 }] },
  { pet: 'Pipoca', tutor: 'Tiago N.', species: 'cao', breed: 'yorkshire', age: '10', kg: '3', sex: 'F',
    symptoms: [{ id: 'tosse', dur: 'c', int: 2 }, { id: 'cansaco', dur: 'w', int: 1 }], history: ['cardio'],
    notes: 'Tosse parece um ganso, piora quando puxa a coleira.' },
];

const seg = (k, opts, val, act = 'set') =>
  `<div class="seg" role="group">${opts.map(([v, l]) =>
    `<button type="button" data-a="${act}" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${l}</button>`).join('')}</div>`;

const draftPatient = (d) => ({ ...d, age: ageYears(d) });

/* ---------- passos ---------- */
function stepPet(d) {
  const breed = findBreed(d.species, d.breed);
  return `
    <h3>Sobre o pet</h3>
    <p class="sub">Leva menos de 2 minutos. Essas informações chegam ao veterinário antes da consulta.</p>
    <div class="row">
      <label class="field"><span>Nome do pet</span><input class="inp" data-f="pet" value="${esc(d.pet)}" autocomplete="off" placeholder="Ex.: Thor"></label>
      <label class="field"><span>Seu nome</span><input class="inp" data-f="tutor" value="${esc(d.tutor)}" autocomplete="off" placeholder="Ex.: Ana"></label>
    </div>
    <div class="field"><span>Espécie</span>${seg('species', [['cao', 'Cão'], ['gato', 'Gato']], d.species)}</div>
    <label class="field"><span>Raça</span><select class="inp" data-f="breed">${BREEDS[d.species].map((b) =>
      `<option value="${b.id}"${b.id === d.breed ? ' selected' : ''}>${esc(b.n)}</option>`).join('')}</select></label>
    <div class="row">
      <div class="field"><span>Idade</span><div style="display:flex;gap:8px"><input class="inp" data-f="age" type="number" min="0" max="30" step="1" inputmode="numeric" value="${esc(d.age)}" style="max-width:110px" placeholder="0">${seg('ageUnit', [['y', 'anos'], ['m', 'meses']], d.ageUnit)}</div></div>
      <label class="field"><span>Peso aproximado (kg)</span><input class="inp" data-f="kg" type="number" min="0" step="0.1" inputmode="decimal" value="${esc(d.kg)}" placeholder="Ex.: ${String(breed.kg).replace('.', ',')}"></label>
    </div>
    <div class="row">
      <div class="field"><span>Sexo</span>${seg('sex', [['M', 'Macho'], ['F', 'Fêmea']], d.sex)}</div>
      <div class="field"><span>Castrado</span>${seg('neutered', [['true', 'Sim'], ['false', 'Não']], d.neutered)}</div>
    </div>
    <div><button class="lnk" type="button" data-a="example" style="padding-left:0">Preencher com um caso de exemplo</button></div>`;
}

function symList(d) {
  const terms = q.trim().toLowerCase();
  const list = Object.entries(SYMPTOMS).filter(([id, s]) =>
    symptomApplies(id, d) && (grp === 'all' || s.g === grp) && (!terms || s.n.toLowerCase().includes(terms)));
  if (!list.length) return '<p class="empty">Nenhum sintoma encontrado com esse termo.</p>';
  return list.map(([id, s]) =>
    `<button type="button" class="chip" data-a="sym" data-id="${id}" aria-pressed="${d.symptoms.some((x) => x.id === id)}">${esc(s.n)}</button>`).join('');
}

function picked(d) {
  if (!d.symptoms.length) return '';
  return `<div class="picked" aria-label="Sintomas marcados">${d.symptoms.map((s) => `
    <div class="pk">
      <b>${esc(SYMPTOMS[s.id].n)}</b>
      <button type="button" class="x" data-a="sym" data-id="${s.id}" aria-label="Remover ${esc(SYMPTOMS[s.id].n)}">×</button>
      <div class="ctl">
        <div class="seg xs" role="group" aria-label="Há quanto tempo">${DURATIONS.map((x) =>
          `<button type="button" data-a="sdur" data-id="${s.id}" data-v="${x.id}" aria-pressed="${s.dur === x.id}">${x.label}</button>`).join('')}</div>
        <div class="seg xs" role="group" aria-label="Intensidade">${INTENSITIES.map((x) =>
          `<button type="button" data-a="sint" data-id="${s.id}" data-v="${x.id}" aria-pressed="${s.int === x.id}">${x.label}</button>`).join('')}</div>
      </div>
    </div>`).join('')}</div>`;
}

function stepSymptoms(d) {
  return `
    <h3>O que você notou?</h3>
    <p class="sub">Marque tudo o que percebeu. Depois diga há quanto tempo e com que intensidade.</p>
    <div id="picked">${picked(d)}</div>
    <div style="display:grid;gap:10px">
      <input class="inp" id="sq" type="search" placeholder="Buscar sintoma (ex.: vômito, tosse)" value="${esc(q)}" autocomplete="off">
      <div class="chips scroll">${[['all', 'Todos'], ...GROUPS.map((g) => [g.id, g.label])].map(([id, l]) =>
        `<button type="button" class="chip" data-a="grp" data-v="${id}" aria-pressed="${grp === id}">${l}</button>`).join('')}</div>
    </div>
    <div class="chips" id="symlist">${symList(d)}</div>`;
}

function stepHistory(d) {
  return `
    <h3>Histórico</h3>
    <p class="sub">Ajuda o veterinário a entender o quadro completo.</p>
    <div class="field"><span>Vacinação</span>${seg('vax', Object.entries(VAX), d.vax)}</div>
    <div class="field"><span>Já teve ou tem</span><div class="row">${Object.entries(HISTORY).map(([id, l]) =>
      `<label class="check"><input type="checkbox" data-h="${id}"${d.history.includes(id) ? ' checked' : ''}>${esc(l)}</label>`).join('')}</div></div>
    <label class="field"><span>Remédios em uso</span><input class="inp" data-f="meds" value="${esc(d.meds)}" placeholder="Nome e dose, se souber"></label>
    <label class="field"><span>Quer contar mais alguma coisa?</span><textarea class="inp" data-f="notes" placeholder="Com as suas palavras: quando começou, o que mudou na rotina...">${esc(d.notes)}</textarea></label>`;
}

function stepReview(d) {
  const b = findBreed(d.species, d.breed);
  const age = ageYears(d);
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `
    <h3>Confira antes de enviar</h3>
    <p class="sub">A clínica recebe a ficha na hora e você vê a orientação ao lado.</p>
    <dl class="review">
      ${row('Pet', `${esc(d.pet)} · ${d.species === 'cao' ? 'cão' : 'gato'} ${esc(b.n)}`)}
      ${row('Idade e peso', `${fmtAge(age)}${d.kg ? ` · ${fmtKg(+d.kg)}` : ''}`)}
      ${row('Sexo', `${d.sex === 'M' ? 'Macho' : 'Fêmea'}, ${d.neutered ? '' : 'não '}castrad${d.sex === 'F' ? 'a' : 'o'}`)}
      ${row('Sintomas', d.symptoms.map((s) => `${esc(SYMPTOMS[s.id].n)} <span style="color:var(--mute)">(${DURATIONS.find((x) => x.id === s.dur).label.toLowerCase()}, ${INTENSITIES.find((x) => x.id === s.int).label.toLowerCase()})</span>`).join('<br>'))}
      ${row('Vacinação', VAX[d.vax])}
      ${row('Histórico', d.history.length ? d.history.map((h) => esc(HISTORY[h])).join(', ') : 'Nada informado')}
      ${d.meds ? row('Remédios', esc(d.meds)) : ''}
      ${d.notes ? row('Observações', esc(d.notes)) : ''}
    </dl>`;
}

function stepSent(S) {
  const p = S.queue.find((x) => x.id === S.sent);
  return `
    <div class="sent">
      <h3>Ficha enviada</h3>
      <p class="sub" style="margin-top:6px">A ficha de ${esc(p?.pet || 'seu pet')} já está no painel da clínica, com a urgência classificada.</p>
    </div>
    <ol class="next">
      <li style="animation-delay:.05s"><div><b>A recepção vê a urgência</b><span>Casos em vermelho sobem para o topo da fila e a equipe é avisada.</span></div></li>
      <li style="animation-delay:.12s"><div><b>O veterinário recebe a ficha</b><span>Com o relato, o histórico e as hipóteses para investigar, antes de chamar o paciente.</span></div></li>
      <li style="animation-delay:.19s"><div><b>Você acompanha pelo celular</b><span>A orientação e a posição na fila ficam nesta tela.</span></div></li>
    </ol>
    <div class="cta"><button class="btn g" type="button" data-a="seevet">Ver como o veterinário recebe</button><button class="btn" type="button" data-a="new">Preencher outra ficha</button></div>`;
}

/* ---------- celular do tutor ---------- */
function side(ctx) {
  const { S } = ctx;
  const d = S.draft;
  let body;
  if (S.step === 4 && S.sent) {
    const p = S.queue.find((x) => x.id === S.sent);
    if (!p) return '';
    const { level } = ctx.triageOf(p);
    const pos = sortWaiting(S.queue, ctx.triageOf).findIndex((x) => x.id === p.id) + 1;
    body = `
      <p class="lbl" style="margin:0">Orientação para ${esc(p.pet)}</p>
      <div class="light ${level}" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="ulabel ${level}">${URGENCY[level].short}</div>
      <p style="margin:6px 0 14px">${URGENCY[level].tutor}</p>
      ${p.status === 'wait' && pos ? `<p class="lbl" style="margin:0">Posição na fila</p><div class="sent"><span class="pos">${pos}º</span></div>` : ''}`;
  } else if (d.symptoms.length) {
    const { urgency } = ctx.triageOf(draftPatient(d));
    const level = urgency.level;
    body = `
      <p class="lbl" style="margin:0">Prévia da orientação</p>
      <div class="light ${level}" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="ulabel ${level}">${URGENCY[level].short}</div>
      <p style="margin-top:6px">${URGENCY[level].tutor}</p>`;
  } else {
    body = `
      <h4>Pré-triagem</h4>
      <div class="light" aria-hidden="true"><i></i><i></i><i></i></div>
      <p>Assim que você marcar os sintomas, aparece aqui a orientação de urgência.</p>`;
  }
  return `
    <p class="lbl" style="margin:0">O que o tutor vê no celular</p>
    <div class="phone" aria-live="polite"><div class="top"><span>9:41</span><span>Clínica Vila Serena</span></div>${body}</div>
    <p class="vetnote">Nenhuma hipótese de doença aparece para o tutor. Elas vão direto para o painel do veterinário.</p>
    <button class="btn sm" type="button" data-go="consultorio">Abrir o painel do consultório →</button>`;
}

/* ---------- render ---------- */
function render(el, ctx) {
  const { S } = ctx;
  const d = S.draft;
  const sent = S.step === 4;
  const body = sent ? stepSent(S) : [stepPet, stepSymptoms, stepHistory, stepReview][S.step](d);
  el.innerHTML = `
    <div class="tutor">
      <div class="tform">
        <nav class="steps" aria-label="Passos do formulário">${STEPS.map((l, i) =>
          `<button type="button" class="step${i < S.step ? ' done' : ''}" data-a="tstep" data-v="${i}"${i === S.step ? ' aria-current="step"' : ''}${sent ? ' disabled' : ''}><i>${i < S.step ? '✓' : i + 1}</i>${l}</button>`).join('')}</nav>
        <div class="sbody" id="sbody">${body}</div>
        ${sent ? '' : `<div class="sfoot">
          <button class="btn" type="button" data-a="back"${S.step === 0 ? ' disabled' : ''}>Voltar</button>
          ${S.step < 3 ? '<button class="btn g" type="button" data-a="next">Continuar</button>' : '<button class="btn g" type="button" data-a="send">Enviar para a clínica</button>'}
        </div>`}
      </div>
      <aside class="tside" id="tside">${side(ctx)}</aside>
    </div>`;
}

const refreshSide = (ctx) => {
  const el = document.getElementById('tside');
  if (el) el.innerHTML = side(ctx);
};

function check(step, d, ctx) {
  if (step === 0) {
    if (!d.pet.trim()) return 'Informe o nome do pet.';
    if (d.age === '' || +d.age < 0) return 'Informe a idade aproximada.';
  }
  if (step === 1 && !d.symptoms.length) return 'Marque pelo menos um sintoma.';
  return '';
}

function goStep(n, ctx) {
  const { S } = ctx;
  for (let i = 0; i < n; i++) {
    const err = check(i, S.draft, ctx);
    if (err) { S.step = i; ctx.save(); ctx.render('tutor'); ctx.toast(err, 'w'); return; }
  }
  S.step = n;
  ctx.save();
  ctx.render('tutor');
  document.getElementById('sbody')?.scrollTo(0, 0);
}

const actions = {
  set(b, ctx) {
    const d = ctx.S.draft;
    const { k, v } = b.dataset;
    d[k] = k === 'neutered' ? v === 'true' : v;
    if (k === 'species') {
      d.breed = 'srd';
      d.symptoms = d.symptoms.filter((s) => symptomApplies(s.id, d));
    }
    if (k === 'sex') d.symptoms = d.symptoms.filter((s) => symptomApplies(s.id, d));
    ctx.save();
    ctx.render('tutor');
  },
  sym(b, ctx) {
    const d = ctx.S.draft;
    const id = b.dataset.id;
    const i = d.symptoms.findIndex((s) => s.id === id);
    if (i >= 0) d.symptoms.splice(i, 1);
    else d.symptoms.push({ id, dur: 'd', int: 2 });
    ctx.save();
    document.getElementById('picked').innerHTML = picked(d);
    document.getElementById('symlist').innerHTML = symList(d);
    refreshSide(ctx);
  },
  sdur(b, ctx) { setSym(b, ctx, 'dur', b.dataset.v); },
  sint(b, ctx) { setSym(b, ctx, 'int', +b.dataset.v); },
  grp(b, ctx) { grp = b.dataset.v; ctx.render('tutor'); },
  tstep(b, ctx) { goStep(+b.dataset.v, ctx); },
  next(b, ctx) { goStep(ctx.S.step + 1, ctx); },
  back(b, ctx) { ctx.S.step = Math.max(0, ctx.S.step - 1); ctx.save(); ctx.render('tutor'); },
  example(b, ctx) {
    const ex = EXAMPLES[(ctx.S.exampleIdx = ((ctx.S.exampleIdx ?? -1) + 1) % EXAMPLES.length)];
    ctx.S.draft = { ...emptyDraft(), ...structuredClone(ex) };
    ctx.S.step = 1;
    ctx.save();
    ctx.render('tutor');
    ctx.toast(`Exemplo carregado: ${ex.pet}. Confira os sintomas e continue.`);
  },
  send(b, ctx) {
    const { S } = ctx;
    for (let i = 0; i < 3; i++) {
      const err = check(i, S.draft, ctx);
      if (err) { goStep(i, ctx); return; }
    }
    const d = S.draft;
    const p = {
      ...structuredClone(d), id: ++S.seq, age: ageYears(d), kg: d.kg === '' ? '' : +d.kg,
      t: Date.now(), status: 'wait', override: null, vetNote: '',
    };
    delete p.ageUnit;
    S.queue.push(p);
    S.sent = p.id;
    S.sel = p.id;
    S.step = 4;
    S.draft = emptyDraft();
    ctx.save();
    ctx.renderAll();
    const { level } = ctx.triageOf(p);
    ctx.toast(`${p.pet} entrou na fila como ${URGENCY[level].label.toLowerCase()}.`, level === 'red' ? 'w' : 'ok');
  },
  seevet(b, ctx) { ctx.go('consultorio'); },
  new(b, ctx) { ctx.S.step = 0; ctx.S.sent = null; ctx.save(); ctx.render('tutor'); },
};

function setSym(b, ctx, k, v) {
  const s = ctx.S.draft.symptoms.find((x) => x.id === b.dataset.id);
  if (!s) return;
  s[k] = v;
  ctx.save();
  b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  refreshSide(ctx);
}

function input(t, ctx) {
  const d = ctx.S.draft;
  if (t.dataset.f && t.closest('#v-tutor')) {
    d[t.dataset.f] = t.value;
    ctx.save();
    if (t.dataset.f === 'age' || t.dataset.f === 'kg') refreshSide(ctx);
  }
  if (t.id === 'sq') {
    q = t.value;
    document.getElementById('symlist').innerHTML = symList(d);
  }
}

function change(t, ctx) {
  const d = ctx.S.draft;
  if (t.dataset.h) {
    const h = t.dataset.h;
    d.history = t.checked ? [...new Set([...d.history, h])] : d.history.filter((x) => x !== h);
    ctx.save();
    refreshSide(ctx);
  }
  if (t.dataset.f === 'breed') {
    d.breed = t.value;
    ctx.save();
    ctx.render('tutor');
  }
}

export default { render, actions, input, change };
