/**
 * Painel do consultório: fila do dia já triada e ficha do paciente
 * com semáforo, hipóteses explicadas, relato do tutor e anotações.
 */
import { SYMPTOMS, DURATIONS, INTENSITIES, HISTORY, URGENCY } from '../data.js';
import { findBreed, fmtAge, fmtKg } from '../engine.js';
import { esc, ago, hhmm, sortWaiting } from '../util.js';
import { getAnalyzer } from '../ai/client.js';

/* ---------- camada de IA ---------- */
let analyzer; // undefined: verificando; null: indisponível
const loading = new Set();

function aiHtml(p) {
  const head = '<div class="aihead"><h4>Análise com IA</h4><span class="aitag">segunda camada</span></div>';
  if (analyzer === undefined) return `${head}<p class="disc">Verificando se a IA está disponível…</p>`;
  if (analyzer === null) {
    return `${head}<p class="disc" style="margin-top:0">A IA não está ativa nesta versão. Quando ativada, ela escreve um resumo do caso e sugere hipóteses que a base não trouxe, sem mexer no semáforo de urgência.</p>`;
  }
  if (loading.has(p.id)) {
    return `${head}<div class="aiwait" aria-busy="true"><i></i><i></i><i></i></div><p class="disc">Analisando o caso de ${esc(p.pet)}…</p>`;
  }
  if (!p.ai) {
    return `${head}<p class="disc" style="margin-top:0">Gera um resumo clínico do relato e sugere até 3 hipóteses que a base de regras não trouxe.</p>
      <button class="btn sm g" type="button" data-a="ai" data-id="${p.id}">Gerar resumo e hipóteses extras</button>`;
  }
  const sug = p.ai.sugestoes.length
    ? p.ai.sugestoes.map((s) => `
      <div class="aisug">
        <div class="nm">${esc(s.nome)} <span class="aitag">sugestão da IA</span></div>
        <p>${esc(s.justificativa)}</p>
        ${s.exames.length ? `<small>Exames: ${s.exames.map(esc).join(' · ')}</small>` : ''}
      </div>`).join('')
    : '<p class="disc">A IA não sugeriu hipóteses além das da base.</p>';
  return `${head}
    <p class="aisum">${esc(p.ai.resumo)}</p>
    ${sug}
    <p class="disc">Gerado às ${hhmm(p.ai.t)}. Texto gerado por IA a partir do relato do tutor: revise antes de usar. <button class="lnk" type="button" data-a="ai" data-id="${p.id}">Gerar de novo</button></p>`;
}

function refreshAi(ctx) {
  const box = document.getElementById('aibox');
  const p = ctx.S.queue.find((x) => x.id === +box?.dataset.id);
  if (box && p) box.innerHTML = aiHtml(p);
}

const VAX = { ok: 'Em dia', late: 'Atrasada', none: 'Nunca vacinou', unknown: 'Tutor não sabe' };
const STATUS = { wait: 'Aguardando', room: 'Em atendimento', done: 'Atendido' };

const describe = (p) => {
  const b = findBreed(p.species, p.breed);
  const f = p.sex === 'F';
  return [
    p.species === 'cao' ? 'Cão' : 'Gato', b.n, fmtAge(p.age),
    p.kg ? fmtKg(p.kg) : null,
    `${f ? 'fêmea' : 'macho'}, ${p.neutered ? '' : 'não '}castrad${f ? 'a' : 'o'}`,
  ].filter(Boolean).join(' · ');
};

function item(p, ctx, S) {
  const { level } = ctx.triageOf(p);
  const b = findBreed(p.species, p.breed);
  const main = p.symptoms[0] ? SYMPTOMS[p.symptoms[0].id].n : 'Sem sintomas';
  return `
    <button type="button" class="qi${p.status === 'done' ? ' done' : ''}" data-a="qsel" data-id="${p.id}"${p.id === S.sel ? ' aria-current="true"' : ''}>
      <span class="bar bg-${level}" title="${URGENCY[level].label}"></span>
      <b>${esc(p.pet)} <span class="sr">${URGENCY[level].label}</span></b>
      <time data-t="${p.t}">${ago(p.t)}</time>
      <span class="meta">${esc(b.n)} · ${fmtAge(p.age)} · ${esc(main)}</span>
    </button>`;
}

function queueHtml(ctx) {
  const { S } = ctx;
  const groups = [
    ['Em atendimento', S.queue.filter((p) => p.status === 'room')],
    ['Aguardando, por urgência', sortWaiting(S.queue, ctx.triageOf)],
    ['Atendidos hoje', S.queue.filter((p) => p.status === 'done').sort((a, b) => b.t - a.t)],
  ];
  return groups.filter(([, l]) => l.length).map(([t, l]) =>
    `<div class="qgroup"><p>${t}</p>${l.map((p) => item(p, ctx, S)).join('')}</div>`).join('') ||
    '<p class="empty">Nenhum paciente na fila hoje.</p>';
}

function statsHtml(ctx) {
  const { S } = ctx;
  const waiting = S.queue.filter((p) => p.status === 'wait');
  const reds = waiting.filter((p) => ctx.triageOf(p).level === 'red').length;
  const avg = waiting.length ? Math.round(waiting.reduce((s, p) => s + (Date.now() - p.t), 0) / waiting.length / 60_000) : 0;
  return `
    <div class="stat"><b>${waiting.length}</b><span>aguardando</span></div>
    <div class="stat${reds ? ' r' : ''}"><b>${reds}</b><span>em vermelho</span></div>
    <div class="stat"><b>${S.queue.filter((p) => p.status === 'room').length}</b><span>em atendimento</span></div>
    <div class="stat"><b>${avg} min</b><span>espera média</span></div>`;
}

function hypHtml(h, i) {
  return `
    <details class="hyp"${i === 0 ? ' open' : ''}>
      <summary>
        <span class="n">${i + 1}</span><span class="nm">${esc(h.n)}</span><span class="pct">${h.pct}%</span>
        <span class="meter" aria-hidden="true"><i style="width:${h.pct}%;animation-delay:${i * 0.08}s"></i></span>
        <span class="why">${h.why.map((w) => `<span class="${w.k}">${w.k === 'sym' ? 'Sintomas: ' : ''}${esc(w.t)}</span>`).join('')}</span>
      </summary>
      <div class="more">
        <div><p>Exames sugeridos</p><ul>${h.ex.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div><p>Perguntar ao tutor</p><ul>${h.ask.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      </div>
    </details>`;
}

function chartHtml(p, ctx) {
  if (!p) return '<p class="empty">Selecione um paciente na fila.</p>';
  const r = ctx.triageOf(p);
  const { level } = r;
  const auto = r.urgency.level;
  const act = { wait: ['call', 'Chamar para consulta'], room: ['finish', 'Finalizar atendimento'], done: ['reopen', 'Reabrir ficha'] }[p.status];
  const why = r.urgency.why.length ? r.urgency.why.map((w) => `<li>${esc(w.t)}</li>`).join('') : '<li>Nenhum sinal de alerta no relato do tutor.</li>';
  const dur = (id) => DURATIONS.find((x) => x.id === id)?.label.toLowerCase();
  const int = (id) => INTENSITIES.find((x) => x.id === id)?.label.toLowerCase();
  return `
    <div class="chead">
      <div>
        <h3>${esc(p.pet)}</h3>
        <p>${esc(describe(p))}</p>
        <p>Tutor: ${esc(p.tutor || 'não informado')} · chegou às ${hhmm(p.t)} (<span data-t="${p.t}">${ago(p.t)}</span>) · ${STATUS[p.status]}</p>
      </div>
      <div class="acts"><button class="btn ${p.status === 'wait' ? 'g' : ''}" type="button" data-a="${act[0]}" data-id="${p.id}">${act[1]}</button></div>
    </div>

    <div class="ubox ${level}">
      <div class="light ${level}" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="ulabel ${level}">${URGENCY[level].label} · ${URGENCY[level].short}${p.override ? ' <small style="font:500 13px Inter;color:var(--mute)">reclassificado pelo veterinário</small>' : ''}</div>
      <ul>${why}</ul>
      <div class="ov">Reclassificar urgência:
        ${['red', 'yellow', 'green'].map((l) => `<button type="button" class="bg-${l}" data-a="ov" data-id="${p.id}" data-v="${l}" aria-pressed="${level === l}" aria-label="${URGENCY[l].label}" title="${URGENCY[l].label}"></button>`).join('')}
        ${p.override ? `<button type="button" class="lnk" style="width:auto;height:auto;border:0" data-a="ov" data-id="${p.id}" data-v="">voltar ao automático (${URGENCY[auto].label.toLowerCase()})</button>` : ''}
      </div>
    </div>

    <div class="cgrid">
      <div>
        <h4>Hipóteses para investigar</h4>
        ${r.hyps.length ? r.hyps.map(hypHtml).join('') : '<p class="empty">Sem sintomas suficientes para sugerir hipóteses.</p>'}
        <p class="disc">Apoio à decisão clínica. Compatibilidade relativa entre as hipóteses, calculada a partir do relato do tutor, da raça, da idade e do histórico. Não é diagnóstico.</p>
        <section class="aibox" id="aibox" data-id="${p.id}" aria-live="polite">${aiHtml(p)}</section>
      </div>
      <div>
        <h4>Relato do tutor</h4>
        <ul class="facts">${p.symptoms.map((s) => {
          const def = SYMPTOMS[s.id];
          return `<li><span class="${def.flag === 'red' ? 'f' : ''}">${esc(def.n)}</span><small>${dur(s.dur)} · ${int(s.int)}</small></li>`;
        }).join('')}</ul>
        ${p.notes ? `<p class="vetnote" style="margin:-6px 0 18px;color:var(--ink)">"${esc(p.notes)}"</p>` : ''}
        <h4>Histórico</h4>
        <ul class="facts">
          <li><span>Vacinação</span><small>${VAX[p.vax]}</small></li>
          <li><span>Condições prévias</span><small style="white-space:normal;text-align:right">${p.history.length ? p.history.map((h) => esc(HISTORY[h])).join(', ') : 'nenhuma informada'}</small></li>
          <li><span>Remédios em uso</span><small style="white-space:normal;text-align:right">${esc(p.meds || 'nenhum')}</small></li>
        </ul>
        <label class="field"><span>Anotações da consulta</span><textarea class="inp" data-vn="${p.id}" placeholder="Visível só para a equipe da clínica">${esc(p.vetNote)}</textarea></label>
      </div>
    </div>`;
}

function render(el, ctx) {
  const { S } = ctx;
  if (analyzer === undefined && !render.started) {
    render.started = true;
    getAnalyzer().then((a) => { analyzer = a; refreshAi(ctx); }, () => { analyzer = null; refreshAi(ctx); });
  }
  if (!S.queue.some((p) => p.id === S.sel)) S.sel = sortWaiting(S.queue, ctx.triageOf)[0]?.id ?? S.queue[0]?.id;
  const p = S.queue.find((x) => x.id === S.sel);
  el.innerHTML = `
    <div class="stats" id="cstats">${statsHtml(ctx)}</div>
    <div class="clinic">
      <nav class="queue" id="cqueue" aria-label="Fila do dia">${queueHtml(ctx)}</nav>
      <article class="chart" id="chart" aria-live="polite">${chartHtml(p, ctx)}</article>
    </div>`;
}

function update(ctx, toast) {
  ctx.save();
  ctx.render('consultorio');
  if (toast) ctx.toast(...toast);
}

const byId = (b, ctx) => ctx.S.queue.find((p) => p.id === +b.dataset.id);

const actions = {
  async ai(b, ctx) {
    const p = byId(b, ctx);
    if (!p || !analyzer || loading.has(p.id)) return;
    loading.add(p.id);
    refreshAi(ctx);
    try {
      const r = await analyzer.analyze(p);
      if (!r) throw new Error('A IA respondeu num formato inesperado. Tente de novo.');
      p.ai = { ...r, t: Date.now() };
      ctx.save();
    } catch (err) {
      ctx.toast(err?.code === 'rate_limited' || err?.code === 429 ? 'Muitas análises seguidas. Espere um pouco e tente de novo.' : (err?.message || 'Não foi possível gerar a análise.'), 'w');
    } finally {
      loading.delete(p.id);
      refreshAi(ctx);
    }
  },
  qsel(b, ctx) {
    ctx.S.sel = +b.dataset.id;
    ctx.save();
    const p = byId(b, ctx);
    document.querySelectorAll('#cqueue .qi').forEach((x) => x.toggleAttribute('aria-current', x === b));
    document.getElementById('chart').innerHTML = chartHtml(p, ctx);
    if (matchMedia('(max-width: 900px)').matches) document.getElementById('chart').scrollIntoView({ behavior: 'smooth' });
  },
  call(b, ctx) { const p = byId(b, ctx); p.status = 'room'; update(ctx, [`${p.pet} chamado para o consultório.`, 'ok']); },
  finish(b, ctx) { const p = byId(b, ctx); p.status = 'done'; update(ctx, [`Atendimento de ${p.pet} finalizado.`, 'ok']); },
  reopen(b, ctx) { const p = byId(b, ctx); p.status = 'room'; update(ctx); },
  ov(b, ctx) {
    const p = byId(b, ctx);
    const v = b.dataset.v || null;
    p.override = v && v === ctx.triageOf({ ...p, override: null }).level ? null : v;
    update(ctx, [v ? `${p.pet} reclassificado para ${URGENCY[v].label.toLowerCase()}.` : `${p.pet} voltou à classificação automática.`]);
  },
};

function input(t, ctx) {
  if (!t.dataset.vn) return;
  const p = ctx.S.queue.find((x) => x.id === +t.dataset.vn);
  if (p) { p.vetNote = t.value; ctx.save(); }
}

/** Atualiza tempos de espera e números sem redesenhar a ficha. */
function tick(el, ctx) {
  el.querySelectorAll('[data-t]').forEach((x) => { x.textContent = ago(+x.dataset.t); });
  const s = el.querySelector('#cstats');
  if (s) s.innerHTML = statsHtml(ctx);
}

export default { render, actions, input, tick };
