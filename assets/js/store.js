/**
 * Estado da demo, salvo no localStorage do navegador.
 * Numa versão real, a fila viria de um backend compartilhado entre a
 * recepção, o celular do tutor e o consultório.
 */
const KEY = 'triagem-hrk-v1';
const MIN = 60_000;

export const emptyDraft = () => ({
  pet: '', tutor: '', species: 'cao', breed: 'srd', age: '', ageUnit: 'y', kg: '',
  sex: 'M', neutered: true, vax: 'ok', history: [], meds: '', notes: '', symptoms: [],
});

/** Pacientes de exemplo, chegando em horários diferentes. */
function seedQueue(now) {
  const p = (min, d) => ({ ...emptyDraft(), status: 'wait', override: null, vetNote: '', ...d, t: now - min * MIN });
  return [
    p(48, { id: 1, pet: 'Nina', tutor: 'Paulo M.', breed: 'golden', age: 6, kg: 30, sex: 'F', history: ['alergia'],
      symptoms: [{ id: 'coceira', dur: 'w', int: 2 }, { id: 'orelha', dur: 'w', int: 2 }, { id: 'lambedura', dur: 'w', int: 1 }],
      status: 'done', vetNote: 'Otite bilateral. Citologia feita, retorno em 10 dias.' }),
    p(34, { id: 2, pet: 'Bob', tutor: 'Renata L.', breed: 'labrador', age: 9, kg: 34, history: ['articular'],
      symptoms: [{ id: 'rigidez', dur: 'c', int: 2 }, { id: 'claudicacao', dur: 'w', int: 2 }],
      status: 'room', notes: 'Piora depois que acorda.' }),
    p(27, { id: 3, pet: 'Thor', tutor: 'André S.', breed: 'bulldog_fr', age: 3, kg: 12, neutered: false,
      symptoms: [{ id: 'ronco', dur: 'c', int: 2 }, { id: 'cansaco', dur: 'w', int: 2 }, { id: 'vomito', dur: 'd', int: 1 }],
      notes: 'Ronca muito e cansa rápido no passeio, ainda mais no calor.' }),
    p(19, { id: 4, pet: 'Mel', tutor: 'Júlia F.', species: 'gato', breed: 'persa', age: 11, kg: 3.8, sex: 'F',
      symptoms: [{ id: 'poliuria', dur: 'c', int: 2 }, { id: 'perda_peso', dur: 'c', int: 2 }, { id: 'anorexia', dur: 'd', int: 1 }, { id: 'mau_halito', dur: 'w', int: 1 }],
      notes: 'Bebe muita água e está mais magrinha.' }),
    p(12, { id: 5, pet: 'Luna', tutor: 'Beatriz C.', breed: 'shihtzu', age: 5, kg: 6, sex: 'F',
      symptoms: [{ id: 'olho_vermelho', dur: 'h', int: 3 }, { id: 'coceira', dur: 'h', int: 2 }], meds: 'Colírio lubrificante' }),
    p(6, { id: 6, pet: 'Fred', tutor: 'Camila R.', species: 'gato', breed: 'srd', age: 6, kg: 5.2,
      symptoms: [{ id: 'esforco_urinar', dur: 'h', int: 3 }, { id: 'lambedura', dur: 'h', int: 2 }, { id: 'apatia', dur: 'h', int: 2 }],
      notes: 'Vai na caixinha toda hora e não sai nada. Está chorando.' }),
    p(2, { id: 7, pet: 'Paçoca', tutor: 'Lucas T.', breed: 'srd', age: 0.33, kg: 3.5, vax: 'none', neutered: false,
      symptoms: [{ id: 'diarreia_sangue', dur: 'd', int: 3 }, { id: 'vomito', dur: 'd', int: 2 }, { id: 'apatia', dur: 'd', int: 2 }, { id: 'anorexia', dur: 'd', int: 2 }],
      notes: 'Adotei semana passada, ainda não vacinou.' }),
  ];
}

export function seed() {
  const now = Date.now();
  return { v: 1, seq: 7, sel: 6, queue: seedQueue(now), draft: emptyDraft(), step: 0, sent: null };
}

export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    return d && d.v === 1 ? d : null;
  } catch {
    return null;
  }
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado */ }
}
