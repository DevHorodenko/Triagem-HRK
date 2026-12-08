import { test } from 'node:test';
import assert from 'node:assert/strict';
import { triage } from '../assets/js/engine.js';
import { SYMPTOMS, CONDITIONS, BREEDS } from '../assets/js/data.js';

const base = { species: 'cao', breed: 'srd', age: 4, kg: 15, sex: 'M', neutered: true, vax: 'ok', history: [] };
const s = (id, dur = 'd', int = 2) => ({ id, dur, int });

test('base clínica: todo sintoma e toda predisposição citados existem', () => {
  for (const [id, c] of Object.entries(CONDITIONS)) {
    for (const sid of Object.keys(c.s)) assert.ok(SYMPTOMS[sid], `${id} cita sintoma inexistente ${sid}`);
  }
  for (const list of Object.values(BREEDS)) {
    for (const b of list) for (const cid of Object.keys(b.p)) assert.ok(CONDITIONS[cid], `${b.id} cita ${cid}`);
  }
});

test('sem sintomas: verde e sem hipóteses', () => {
  const r = triage({ ...base, symptoms: [] });
  assert.equal(r.urgency.level, 'green');
  assert.equal(r.hyps.length, 0);
});

test('compatibilidades das hipóteses somam 100', () => {
  const r = triage({ ...base, symptoms: [s('vomito'), s('diarreia'), s('apatia')] });
  assert.equal(r.hyps.reduce((t, h) => t + h.pct, 0), 100);
});

test('gato macho com esforço para urinar é vermelho, com obstrução no topo', () => {
  const r = triage({ ...base, species: 'gato', kg: 5, symptoms: [s('esforco_urinar', 'h', 3), s('lambedura', 'h')] });
  assert.equal(r.urgency.level, 'red');
  assert.equal(r.hyps[0].id, 'obstrucao_uretral');
});

test('obstrução uretral não aparece para gata', () => {
  const r = triage({ ...base, species: 'gato', sex: 'F', kg: 4, symptoms: [s('esforco_urinar'), s('hematuria')] });
  assert.ok(!r.hyps.some((h) => h.id === 'obstrucao_uretral'));
});

test('piometra só em fêmea não castrada', () => {
  const sym = [s('poliuria', 'w'), s('apatia', 'd'), s('secrecao_vaginal', 'd')];
  const intact = triage({ ...base, sex: 'F', neutered: false, age: 7, symptoms: sym });
  const spayed = triage({ ...base, sex: 'F', neutered: true, age: 7, symptoms: sym });
  assert.equal(intact.hyps[0].id, 'piometra');
  assert.ok(!spayed.hyps.some((h) => h.id === 'piometra'));
});

test('raça braquicefálica com ronco: síndrome braquicefálica no topo', () => {
  const r = triage({ ...base, breed: 'bulldog_fr', kg: 12, symptoms: [s('ronco', 'c'), s('cansaco', 'c')] });
  assert.equal(r.hyps[0].id, 'braquicefalica');
  assert.ok(r.hyps[0].why.some((w) => w.k === 'breed'));
});

test('dachshund com dor na coluna: hérnia de disco no topo', () => {
  const r = triage({ ...base, breed: 'dachshund', kg: 9, age: 6, symptoms: [s('dor_coluna', 'd', 3), s('rigidez', 'd')] });
  assert.equal(r.hyps[0].id, 'ddiv');
});

test('filhote não vacinado com diarreia com sangue: parvovirose e vermelho', () => {
  const r = triage({ ...base, age: 0.3, kg: 4, vax: 'none', symptoms: [s('diarreia_sangue', 'd', 3), s('vomito'), s('apatia')] });
  assert.equal(r.hyps[0].id, 'parvovirose');
  assert.equal(r.urgency.level, 'red');
});

test('vacina em dia reduz a suspeita de parvovirose', () => {
  const sym = [s('diarreia_sangue'), s('vomito'), s('apatia')];
  const none = triage({ ...base, age: 0.5, vax: 'none', symptoms: sym }).hyps.find((h) => h.id === 'parvovirose');
  const ok = triage({ ...base, age: 0.5, vax: 'ok', symptoms: sym }).hyps.find((h) => h.id === 'parvovirose');
  assert.ok(!ok || ok.pct < none.pct);
});

test('gato que não come há dias fica no mínimo amarelo', () => {
  const r = triage({ ...base, species: 'gato', kg: 4, symptoms: [s('anorexia', 'd', 1)] });
  assert.equal(r.urgency.level, 'yellow');
});

test('coceira leve em adulto é verde', () => {
  const r = triage({ ...base, breed: 'labrador', kg: 30, symptoms: [s('coceira', 'w', 1), s('lambedura', 'w', 1)] });
  assert.equal(r.urgency.level, 'green');
  assert.equal(r.hyps[0].id, 'dermatite');
});

test('sintoma de outra espécie é ignorado', () => {
  const r = triage({ ...base, symptoms: [s('respiracao_boca')] });
  assert.equal(r.hyps.length, 0);
});
