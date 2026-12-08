/**
 * Função serverless (Vercel) da camada de IA.
 *
 * GET  /api/analisar  -> { ok: true } (o app usa para saber se a IA está ativa)
 * POST /api/analisar  -> { resumo, sugestoes[] }
 *
 * A chave fica só no servidor (variável ANTHROPIC_API_KEY na Vercel).
 * O caso é remontado aqui a partir dos campos clínicos, com a mesma base
 * e o mesmo motor do navegador, então o cliente não controla o prompt.
 */
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM, SCHEMA, buildCase, parseResult } from '../assets/js/ai/prompt.js';
import { SYMPTOMS, BREEDS } from '../assets/js/data.js';

const MODEL = process.env.AI_MODEL || 'claude-opus-5-5';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';
const LIMIT_PER_HOUR = Number(process.env.AI_LIMIT_PER_HOUR || 20);

const client = new Anthropic(); // lê ANTHROPIC_API_KEY do ambiente

// Limite simples por IP, por instância. Para produção, use um store (ex.: Upstash).
const hits = new Map();
function allowed(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (list.length >= LIMIT_PER_HOUR) return false;
  list.push(now);
  hits.set(ip, list);
  return true;
}

/** Aceita só campos conhecidos, com valores da própria base. */
function sanitize(p) {
  if (!p || typeof p !== 'object') return null;
  const species = p.species === 'gato' ? 'gato' : p.species === 'cao' ? 'cao' : null;
  if (!species) return null;
  const breed = BREEDS[species].some((b) => b.id === p.breed) ? p.breed : 'srd';
  const symptoms = (Array.isArray(p.symptoms) ? p.symptoms : [])
    .filter((s) => s && SYMPTOMS[s.id])
    .slice(0, 30)
    .map((s) => ({ id: s.id, dur: ['h', 'd', 'w', 'c'].includes(s.dur) ? s.dur : 'd', int: [1, 2, 3].includes(s.int) ? s.int : 2 }));
  if (!symptoms.length) return null;
  const num = (v, max) => (Number.isFinite(+v) && +v >= 0 && +v <= max ? +v : null);
  return {
    species, breed, symptoms,
    age: num(p.age, 30), kg: num(p.kg, 120) || '',
    sex: p.sex === 'F' ? 'F' : 'M', neutered: !!p.neutered,
    vax: ['ok', 'late', 'none', 'unknown'].includes(p.vax) ? p.vax : 'unknown',
    history: (Array.isArray(p.history) ? p.history : []).filter((h) => typeof h === 'string').slice(0, 12),
    meds: typeof p.meds === 'string' ? p.meds : '',
    notes: typeof p.notes === 'string' ? p.notes : '',
  };
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGIN && origin === ALLOWED_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    res.setHeader('Vary', 'Origin');
  }
}

export default async function handler(req, res) {
  cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ ok: Boolean(process.env.ANTHROPIC_API_KEY) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'anon';
  if (!allowed(ip)) return res.status(429).json({ error: 'Limite de análises por hora atingido. Tente mais tarde.' });

  const patient = sanitize(req.body?.patient);
  if (!patient) return res.status(400).json({ error: 'Ficha incompleta: informe espécie e ao menos um sintoma.' });

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: 'user', content: buildCase(patient) }],
    });
    if (response.stop_reason === 'refusal') {
      return res.status(422).json({ error: 'A IA não analisou este caso. Siga com as hipóteses da base.' });
    }
    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    const result = parseResult(text);
    if (!result) return res.status(502).json({ error: 'Resposta da IA em formato inesperado.' });
    return res.status(200).json(result);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: 'IA ocupada no momento. Tente de novo em instantes.' });
    if (err instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: 'Chave da API inválida no servidor.' });
    if (err instanceof Anthropic.APIError) return res.status(502).json({ error: 'Falha ao falar com a IA.' });
    console.error(err);
    return res.status(500).json({ error: 'Erro inesperado.' });
  }
}
