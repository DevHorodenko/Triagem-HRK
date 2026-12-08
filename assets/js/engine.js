/**
 * Motor de pré-triagem.
 *
 * Recebe o que o tutor informou e devolve:
 * - a cor do semáforo de urgência, com os motivos;
 * - hipóteses ordenadas por compatibilidade, cada uma com o "porquê".
 *
 * É um sistema de pontuação explicável (sem caixa-preta): cada fator que
 * mexe na pontuação vira um motivo legível no painel do veterinário.
 * Ele organiza a informação para a consulta e NÃO substitui o diagnóstico.
 */
import { SYMPTOMS, CONDITIONS, BREEDS, HISTORY, DURATIONS } from './data.js';

const DAYS = Object.fromEntries(DURATIONS.map((d) => [d.id, d.days]));
const RANK = { green: 0, yellow: 1, red: 2 };

export const findBreed = (species, id) =>
  (BREEDS[species] || []).find((b) => b.id === id) || BREEDS[species]?.[0];

/** Um sintoma vale para este paciente? (alguns são só de gato ou só de fêmea) */
export const symptomApplies = (id, p) => {
  const s = SYMPTOMS[id];
  if (!s) return false;
  if (s.species && s.species !== p.species) return false;
  if (s.sex && s.sex !== p.sex) return false;
  return true;
};

/** Pontua uma condição. Devolve null quando não se aplica ao paciente. */
function scoreCondition(id, c, p, breed) {
  if (!c.sp.includes(p.species)) return null;
  if (c.sex && c.sex !== p.sex) return null;
  if (c.intact && p.neutered) return null;

  const why = [];
  let raw = 0;
  let total = 0;
  const matched = [];
  for (const [sid, w] of Object.entries(c.s)) {
    total += w;
    const hit = p.symptoms.find((s) => s.id === sid);
    if (!hit) continue;
    raw += w * (0.6 + 0.2 * (hit.int || 2));
    matched.push({ sid, w, hit });
  }
  if (!matched.length) return null;

  // Sintomas que batem, do mais característico para o menos.
  matched.sort((a, b) => b.w - a.w);
  why.push({ k: 'sym', t: matched.map((m) => SYMPTOMS[m.sid].n.toLowerCase()).join(', ') });

  // Quanto do quadro do paciente esta condição explica.
  const explained = matched.length / p.symptoms.length;
  const coverage = matched.reduce((s, m) => s + m.w, 0) / total;
  let score = raw * (0.45 + 0.55 * explained) * (0.7 + 0.3 * coverage);

  // Evolução: aguda x crônica.
  const days = Math.max(...matched.map((m) => DAYS[m.hit.dur] ?? 2));
  if (c.onset === 'agudo' && days >= 30) score *= 0.55;
  else if (c.onset === 'cronico' && days <= 2) score *= 0.6;
  else if (c.onset !== 'ambos') {
    score *= 1.15;
    why.push({ k: 'onset', t: c.onset === 'agudo' ? 'Início recente, compatível com quadro agudo' : 'Evolução longa, compatível com quadro crônico' });
  }

  // Idade.
  if (c.age && p.age != null) {
    const [lo, hi] = c.age;
    if (p.age >= lo && p.age <= hi) {
      score *= 1.2;
      why.push({ k: 'age', t: `Idade (${fmtAge(p.age)}) na faixa mais comum` });
    } else if (p.age < lo - 2 || p.age > hi + 3) score *= 0.65;
  }

  // Porte.
  const kg = p.kg || breed?.kg;
  if (kg && c.minKg) {
    if (kg >= c.minKg) { score *= 1.15; why.push({ k: 'size', t: `Porte grande (${fmtKg(kg)})` }); } else score *= 0.45;
  }
  if (kg && c.maxKg) {
    if (kg <= c.maxKg) { score *= 1.15; why.push({ k: 'size', t: `Porte pequeno (${fmtKg(kg)})` }); } else score *= 0.5;
  }

  // Raça.
  const pre = breed?.p?.[id];
  if (pre) {
    score *= 1 + 0.35 * pre;
    why.push({ k: 'breed', t: `${breed.n}: predisposição ${pre > 1 ? 'forte' : 'descrita'}` });
  }
  if (id === 'braquicefalica') {
    if (breed?.brachy) { score *= 1.6; if (!pre) why.push({ k: 'breed', t: `${breed.n} é raça braquicefálica` }); } else score *= 0.3;
  }

  // Histórico.
  for (const h of c.h || []) {
    if (p.history?.includes(h)) {
      score *= 1.4;
      why.push({ k: 'hist', t: `Histórico: ${HISTORY[h].toLowerCase()}` });
    }
  }

  // Vacinação (doenças infecciosas evitáveis).
  if (c.vax) {
    if (p.vax === 'ok') score *= 0.35;
    else if (p.vax === 'late' || p.vax === 'none') {
      score *= 1 + 0.3 * c.vax;
      why.push({ k: 'vax', t: p.vax === 'none' ? 'Nunca foi vacinado' : 'Vacinação atrasada' });
    } else why.push({ k: 'vax', t: 'Tutor não sabe informar as vacinas' });
  }

  if (c.sex === 'F' && c.intact) why.push({ k: 'sex', t: 'Fêmea não castrada' });
  if (c.sex === 'M') why.push({ k: 'sex', t: `${p.species === 'gato' ? 'Gato' : 'Cão'} macho` });

  const key = matched.some((m) => m.w === 3);
  return { id, n: c.n, u: c.u, score, key, why, ex: c.ex, ask: c.ask };
}

/** Classifica a urgência. Devolve { level, why[] }. */
function classify(p, hyps) {
  const why = [];
  let level = 'green';
  const up = (to, t) => {
    if (RANK[to] > RANK[level]) level = to;
    if (RANK[to] >= RANK.yellow) why.push({ level: to, t });
  };

  for (const s of p.symptoms) {
    const def = SYMPTOMS[s.id];
    if (def.flag) up(def.flag, `Sinal de alerta: ${def.n.toLowerCase()}`);
    else if (s.int === 3) up('yellow', `Sintoma forte: ${def.n.toLowerCase()}`);
  }

  const has = (id) => p.symptoms.find((s) => s.id === id);
  if (p.species === 'gato' && p.sex === 'M' && has('esforco_urinar'))
    up('red', 'Gato macho com esforço para urinar: risco de obstrução uretral');
  if (has('diarreia_sangue') && p.age != null && p.age < 1 && p.vax !== 'ok')
    up('red', 'Filhote com diarreia com sangue e vacinação incompleta');
  if (has('abdomen') && (has('ansia') || has('salivacao')))
    up('red', 'Barriga inchada com ânsia ou salivação: descartar torção gástrica');
  const ano = has('anorexia');
  if (p.species === 'gato' && ano && ano.dur !== 'h')
    up('yellow', 'Gato sem comer há mais de 24 h: risco de lipidose hepática');
  const vom = has('vomito');
  if (vom && vom.int >= 2 && (has('diarreia') || has('diarreia_sangue')) && p.kg && p.kg < 5)
    up('yellow', 'Animal pequeno com vômito e diarreia: risco de desidratação');
  if (p.age != null && (p.age < 0.5 || p.age >= 12) && p.symptoms.some((s) => s.int >= 2))
    up('yellow', p.age < 0.5 ? 'Filhote com menos de 6 meses' : 'Paciente idoso com sintoma moderado ou forte');
  if (p.history?.includes('cirurgia') && (has('febre') || has('apatia')))
    up('yellow', 'Cirurgia recente com febre ou apatia');

  // A hipótese mais compatível também pesa, se tiver um sintoma-chave.
  const top = hyps[0];
  if (top && top.key && top.pct >= 30 && top.u !== 'green')
    up(top.u, `Hipótese principal costuma exigir atendimento ${top.u === 'red' ? 'imediato' : 'no mesmo dia'}: ${top.n.toLowerCase()}`);

  // Remove motivos repetidos, mantendo os mais graves primeiro.
  const seen = new Set();
  const list = why
    .sort((a, b) => RANK[b.level] - RANK[a.level])
    .filter((w) => !seen.has(w.t) && seen.add(w.t));
  return { level, why: list };
}

/**
 * Ponto de entrada.
 * @param {object} p paciente: { species, breed, age, kg, sex, neutered, vax, history[], symptoms[{id,dur,int}] }
 */
export function triage(p) {
  const patient = { ...p, symptoms: (p.symptoms || []).filter((s) => symptomApplies(s.id, p)) };
  const breed = findBreed(patient.species, patient.breed);
  if (!patient.symptoms.length) {
    return { urgency: { level: 'green', why: [] }, hyps: [] };
  }

  const all = Object.entries(CONDITIONS)
    .map(([id, c]) => scoreCondition(id, c, patient, breed))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);

  const top = all.slice(0, 5);
  const sum = top.reduce((s, h) => s + h.score, 0) || 1;
  let acc = 0;
  top.forEach((h, i) => {
    // Arredonda mantendo a soma em 100.
    h.pct = i === top.length - 1 ? 100 - acc : Math.round((h.score / sum) * 100);
    acc += h.pct;
  });

  return { urgency: classify(patient, top), hyps: top };
}

export const fmtAge = (y) => {
  if (y == null) return '?';
  if (y < 1) {
    const m = Math.max(1, Math.round(y * 12));
    return `${m} ${m === 1 ? 'mês' : 'meses'}`;
  }
  const a = Math.floor(y);
  return `${a} ${a === 1 ? 'ano' : 'anos'}`;
};
export const fmtKg = (kg) => `${String(Math.round(kg * 10) / 10).replace('.', ',')} kg`;
