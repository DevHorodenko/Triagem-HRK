/**
 * Escolhe de onde vem a IA, nesta ordem:
 * 1. Runtime de artifacts do Claude (demo publicada no claude.ai), sem chave.
 * 2. Função serverless (Vercel), que guarda a chave da API no servidor.
 * 3. Nenhuma: o painel mostra que a IA não está ativa nesta versão.
 */
import { AI_ENDPOINT } from '../config.js';
import { SYSTEM, SCHEMA, buildCase, parseResult } from './prompt.js';

let pending = null;

/** Só os dados clínicos saem do navegador: sem nome do tutor, do pet ou anotações da equipe. */
export const clinicalOnly = (p) => ({
  species: p.species, breed: p.breed, age: p.age, kg: p.kg, sex: p.sex, neutered: p.neutered,
  vax: p.vax, history: p.history, meds: p.meds, notes: p.notes,
  symptoms: (p.symptoms || []).map(({ id, dur, int }) => ({ id, dur, int })),
});

async function fromArtifact() {
  if (!window.claude?.use) return null;
  const sample = await Promise.race([
    window.claude.use('sample'),
    new Promise((r) => setTimeout(() => r(null), 8000)),
  ]);
  if (!sample) return null;
  return {
    kind: 'artifact',
    async analyze(p) {
      const input = `${SYSTEM}\n\nResponda só com um objeto JSON neste formato (JSON Schema):\n${JSON.stringify(SCHEMA)}\n\nCaso:\n${buildCase(clinicalOnly(p))}`;
      const out = await sample.json(input, { modelTier: 'default' });
      return parseResult(out);
    },
  };
}

async function fromEndpoint() {
  const url = AI_ENDPOINT || new URL('api/analisar', location.href).href;
  try {
    const r = await fetch(url, { method: 'GET' });
    if (!r.ok || !(await r.json()).ok) return null;
  } catch {
    return null;
  }
  return {
    kind: 'serverless',
    async analyze(p) {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ patient: clinicalOnly(p) }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(data.error || 'Falha na análise.'), { code: r.status });
      return parseResult(data);
    },
  };
}

/** Resolve uma vez e reaproveita. Devolve null quando não há IA disponível. */
export function getAnalyzer() {
  pending ??= (async () => (await fromArtifact()) || (await fromEndpoint()))();
  return pending;
}
