/** Utilitários de interface. */
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => MAP[c]);

export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const ago = (t) => {
  const m = Math.max(0, Math.round((Date.now() - t) / 60_000));
  if (m < 1) return 'agora';
  if (m < 60) return `há ${m} min`;
  return `há ${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
};

export const hhmm = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

const RANK = { red: 0, yellow: 1, green: 2 };

/** Fila de espera: mais urgente primeiro; no mesmo nível, quem chegou antes. */
export const sortWaiting = (queue, triageOf) =>
  queue
    .filter((p) => p.status === 'wait')
    .map((p) => ({ p, level: triageOf(p).level }))
    .sort((a, b) => RANK[a.level] - RANK[b.level] || a.p.t - b.p.t)
    .map((x) => x.p);

/** Idade informada no formulário em anos (aceita meses). */
export const ageYears = (d) => (d.age === '' || d.age == null ? '' : d.ageUnit === 'm' ? +d.age / 12 : +d.age);
