/**
 * Base clínica da demo.
 *
 * Conteúdo ILUSTRATIVO, montado a partir de predisposições amplamente
 * descritas na literatura veterinária. Serve para demonstrar o motor de
 * pré-triagem e deve ser revisado pelo veterinário responsável antes de
 * qualquer uso real.
 */

/** Grupos de sintomas, na ordem em que aparecem no formulário. */
export const GROUPS = [
  { id: 'geral', label: 'Geral' },
  { id: 'gi', label: 'Digestivo' },
  { id: 'uro', label: 'Urinário e reprodutor' },
  { id: 'resp', label: 'Respiração e coração' },
  { id: 'loco', label: 'Locomoção e neurológico' },
  { id: 'pele', label: 'Pele, orelhas e olhos' },
  { id: 'evento', label: 'Acidentes' },
];

/**
 * Sintomas que o tutor pode marcar.
 * `flag`: sinal de alerta. `red` leva direto ao vermelho; `yellow` garante
 * no mínimo amarelo. Alguns alertas só valem para uma espécie/sexo (`when`).
 */
export const SYMPTOMS = {
  apatia: { g: 'geral', n: 'Apatia, mais quieto que o normal' },
  anorexia: { g: 'geral', n: 'Não quer comer' },
  perda_peso: { g: 'geral', n: 'Perda de peso' },
  ganho_peso: { g: 'geral', n: 'Ganho de peso sem motivo' },
  polifagia: { g: 'geral', n: 'Fome fora do normal' },
  febre: { g: 'geral', n: 'Corpo quente, parece com febre', flag: 'yellow' },
  gengiva_palida: { g: 'geral', n: 'Gengiva pálida ou branca', flag: 'red' },
  nodulo: { g: 'geral', n: 'Caroço ou nódulo' },
  sangramento: { g: 'geral', n: 'Sangramento no nariz ou manchas roxas na pele', flag: 'yellow' },

  vomito: { g: 'gi', n: 'Vômito' },
  diarreia: { g: 'gi', n: 'Diarreia' },
  diarreia_sangue: { g: 'gi', n: 'Diarreia com sangue', flag: 'yellow' },
  ansia: { g: 'gi', n: 'Tenta vomitar e não sai nada', flag: 'red' },
  abdomen: { g: 'gi', n: 'Barriga inchada ou dura' },
  dor_abdominal: { g: 'gi', n: 'Dor ao tocar a barriga' },
  salivacao: { g: 'gi', n: 'Babando muito' },
  mau_halito: { g: 'gi', n: 'Mau hálito forte' },
  dificuldade_mastigar: { g: 'gi', n: 'Dificuldade para mastigar' },

  poliuria: { g: 'uro', n: 'Bebendo e urinando muito' },
  esforco_urinar: { g: 'uro', n: 'Força para urinar e sai pouco ou nada', flag: 'yellow' },
  hematuria: { g: 'uro', n: 'Sangue na urina' },
  urina_fora: { g: 'uro', n: 'Urinando fora do lugar, várias vezes' },
  secrecao_vaginal: { g: 'uro', n: 'Secreção vaginal', sex: 'F' },

  tosse: { g: 'resp', n: 'Tosse' },
  espirros: { g: 'resp', n: 'Espirros ou secreção no nariz' },
  dispneia: { g: 'resp', n: 'Dificuldade para respirar', flag: 'red' },
  respiracao_boca: { g: 'resp', n: 'Respirando de boca aberta (gato)', flag: 'red', species: 'gato' },
  ronco: { g: 'resp', n: 'Ronco ou respiração barulhenta' },
  cansaco: { g: 'resp', n: 'Cansa rápido em passeios ou brincadeiras' },
  desmaio: { g: 'resp', n: 'Desmaio', flag: 'red' },

  claudicacao: { g: 'loco', n: 'Mancando' },
  sem_apoiar: { g: 'loco', n: 'Não apoia uma das patas', flag: 'yellow' },
  rigidez: { g: 'loco', n: 'Dificuldade para levantar ou subir escada' },
  dor_coluna: { g: 'loco', n: 'Grita ao ser pego ou anda curvado' },
  paralisia: { g: 'loco', n: 'Fraqueza ou paralisia nas patas de trás', flag: 'red' },
  convulsao: { g: 'loco', n: 'Convulsão', flag: 'red' },
  cabeca_inclinada: { g: 'loco', n: 'Cabeça inclinada ou perda de equilíbrio', flag: 'yellow' },

  coceira: { g: 'pele', n: 'Coceira' },
  queda_pelo: { g: 'pele', n: 'Queda de pelo ou falhas' },
  lambedura: { g: 'pele', n: 'Lambe as patas ou o corpo o tempo todo' },
  lesao_pele: { g: 'pele', n: 'Feridas, descamação ou vermelhidão na pele' },
  orelha: { g: 'pele', n: 'Coça ou chacoalha as orelhas, mau cheiro' },
  olho_vermelho: { g: 'pele', n: 'Olho vermelho, fechado ou lacrimejando' },
  olho_opaco: { g: 'pele', n: 'Olho esbranquiçado ou esbarrando nas coisas' },

  toxico: { g: 'evento', n: 'Comeu algo tóxico (veneno, remédio, chocolate, planta)', flag: 'red' },
  corpo_estranho: { g: 'evento', n: 'Engoliu um objeto (brinquedo, osso, linha)', flag: 'yellow' },
  trauma: { g: 'evento', n: 'Atropelamento, queda ou briga', flag: 'red' },
};

/** Durações e intensidades oferecidas para cada sintoma. */
export const DURATIONS = [
  { id: 'h', label: 'Menos de 24 h', days: 0.5 },
  { id: 'd', label: '1 a 3 dias', days: 2 },
  { id: 'w', label: '4 a 14 dias', days: 8 },
  { id: 'c', label: 'Mais de 2 semanas', days: 30 },
];
export const INTENSITIES = [
  { id: 1, label: 'Leve' },
  { id: 2, label: 'Moderada' },
  { id: 3, label: 'Forte' },
];

/** Condições prévias que o tutor pode informar no histórico. */
export const HISTORY = {
  cardio: 'Doença do coração',
  renal: 'Doença dos rins',
  diabetes: 'Diabetes',
  alergia: 'Alergia ou dermatite',
  epilepsia: 'Epilepsia ou convulsões antes',
  articular: 'Problema de coluna ou articulação',
  cirurgia: 'Cirurgia nos últimos 30 dias',
  carrapato: 'Teve carrapato recentemente',
  rua: 'Sai para a rua sem supervisão',
  dieta: 'Comeu algo diferente ou mudou a ração',
};

/**
 * Condições da base. Cada uma traz:
 * - `sp`: espécies em que se aplica
 * - `s`: peso de cada sintoma (0 a 3)
 * - `onset`: 'agudo', 'cronico' ou 'ambos' (compara com a duração informada)
 * - `age`: faixa de idade em anos em que é mais comum
 * - `h`: condições do histórico que aumentam a suspeita
 * - `u`: urgência base ('red' | 'yellow' | 'green')
 * - `ex`: exames sugeridos; `ask`: perguntas para a consulta
 */
export const CONDITIONS = {
  gastroenterite: {
    n: 'Gastroenterite aguda', sp: ['cao', 'gato'], onset: 'agudo', u: 'green',
    s: { vomito: 2, diarreia: 2, anorexia: 1, apatia: 1, dor_abdominal: 1 },
    h: ['dieta'], ex: ['Exame físico e hidratação', 'Coproparasitológico'],
    ask: ['Mudou a alimentação ou comeu lixo?', 'Quantos episódios por dia?'],
  },
  corpo_estranho: {
    n: 'Corpo estranho / obstrução intestinal', sp: ['cao', 'gato'], onset: 'agudo', u: 'yellow',
    s: { corpo_estranho: 3, vomito: 2, anorexia: 1, dor_abdominal: 2, apatia: 1 },
    age: [0, 4], ex: ['Raio-x abdominal', 'Ultrassom abdominal'],
    ask: ['Está faltando algum brinquedo, meia ou linha em casa?', 'Consegue manter água no estômago?'],
  },
  dvg: {
    n: 'Dilatação-vólvulo gástrico (torção)', sp: ['cao'], onset: 'agudo', u: 'red',
    s: { ansia: 3, abdomen: 3, salivacao: 2, apatia: 1, dor_abdominal: 2 },
    minKg: 20, ex: ['Raio-x abdominal imediato', 'Lactato', 'ECG'],
    ask: ['Comeu muito ou fez exercício logo após comer?'],
  },
  pancreatite: {
    n: 'Pancreatite', sp: ['cao', 'gato'], onset: 'ambos', u: 'yellow',
    s: { vomito: 2, dor_abdominal: 2, anorexia: 2, diarreia: 1, apatia: 1 },
    h: ['dieta'], age: [5, 20], ex: ['Lipase pancreática específica (SNAP cPL/fPL)', 'Ultrassom abdominal'],
    ask: ['Comeu comida gordurosa (churrasco, restos)?'],
  },
  parvovirose: {
    n: 'Parvovirose', sp: ['cao'], onset: 'agudo', u: 'yellow', vax: 3,
    s: { diarreia_sangue: 3, vomito: 2, apatia: 2, anorexia: 2, febre: 1, diarreia: 1 },
    age: [0, 1], ex: ['Teste rápido de parvovírus', 'Hemograma'],
    ask: ['Quais vacinas já tomou e quando foi a última?', 'Teve contato com outros cães?'],
  },
  cinomose: {
    n: 'Cinomose', sp: ['cao'], onset: 'ambos', u: 'yellow', vax: 3,
    s: { espirros: 2, olho_vermelho: 1, tosse: 1, febre: 2, convulsao: 2, diarreia: 1, apatia: 1 },
    age: [0, 2], ex: ['Teste rápido / PCR para cinomose', 'Hemograma'],
    ask: ['Está com tremores ou "tiques" na cabeça?'],
  },
  intoxicacao: {
    n: 'Intoxicação', sp: ['cao', 'gato'], onset: 'agudo', u: 'red',
    s: { toxico: 3, vomito: 1, salivacao: 2, convulsao: 2, apatia: 1, diarreia: 1 },
    ex: ['Identificar a substância (embalagem)', 'Bioquímico hepático e renal'],
    ask: ['O que ingeriu, quanto e há quanto tempo?', 'Trouxe a embalagem?'],
  },
  doenca_renal: {
    n: 'Doença renal crônica', sp: ['cao', 'gato'], onset: 'cronico', u: 'yellow',
    s: { poliuria: 3, perda_peso: 2, vomito: 1, mau_halito: 1, anorexia: 1, apatia: 1 },
    h: ['renal'], age: [8, 25], ex: ['Ureia, creatinina e SDMA', 'Urinálise com densidade', 'Pressão arterial'],
    ask: ['Quanto de água bebe por dia, aproximadamente?'],
  },
  diabetes: {
    n: 'Diabetes mellitus', sp: ['cao', 'gato'], onset: 'cronico', u: 'yellow',
    s: { poliuria: 3, polifagia: 2, perda_peso: 2, apatia: 1, olho_opaco: 1 },
    h: ['diabetes'], age: [6, 25], ex: ['Glicemia', 'Urinálise (glicosúria)', 'Frutosamina'],
    ask: ['Come mais que o normal e mesmo assim emagrece?'],
  },
  hipertireoidismo: {
    n: 'Hipertireoidismo felino', sp: ['gato'], onset: 'cronico', u: 'green',
    s: { perda_peso: 3, polifagia: 3, vomito: 1, poliuria: 1, diarreia: 1 },
    age: [9, 25], ex: ['T4 total', 'Pressão arterial'],
    ask: ['Está mais agitado ou vocalizando mais à noite?'],
  },
  obstrucao_uretral: {
    n: 'Obstrução uretral', sp: ['gato'], sex: 'M', onset: 'agudo', u: 'red',
    s: { esforco_urinar: 3, hematuria: 1, urina_fora: 1, lambedura: 1, apatia: 1, vomito: 1, dor_abdominal: 1 },
    ex: ['Palpação vesical imediata', 'Potássio e função renal'],
    ask: ['Quando foi a última vez que saiu urina?'],
  },
  cistite: {
    n: 'Cistite / doença do trato urinário inferior', sp: ['cao', 'gato'], onset: 'ambos', u: 'green',
    s: { hematuria: 3, urina_fora: 2, esforco_urinar: 2, lambedura: 1 },
    ex: ['Urinálise', 'Urocultura', 'Ultrassom de bexiga'],
    ask: ['Houve mudança na rotina ou na casa (estresse)?'],
  },
  piometra: {
    n: 'Piometra', sp: ['cao', 'gato'], sex: 'F', intact: true, onset: 'ambos', u: 'red',
    s: { secrecao_vaginal: 3, poliuria: 2, apatia: 2, abdomen: 1, febre: 1, anorexia: 1, vomito: 1 },
    age: [4, 20], ex: ['Ultrassom abdominal', 'Hemograma'],
    ask: ['Quando foi o último cio?', 'Já tomou injeção anticoncepcional?'],
  },
  cushing: {
    n: 'Hiperadrenocorticismo (Cushing)', sp: ['cao'], onset: 'cronico', u: 'green',
    s: { poliuria: 2, polifagia: 2, abdomen: 2, queda_pelo: 2, cansaco: 1 },
    age: [7, 20], ex: ['Teste de supressão com dexametasona', 'Fosfatase alcalina'],
    ask: ['A barriga ficou "pendular" nos últimos meses?'],
  },
  hipotireoidismo: {
    n: 'Hipotireoidismo', sp: ['cao'], onset: 'cronico', u: 'green',
    s: { ganho_peso: 3, queda_pelo: 2, apatia: 2, lesao_pele: 1, cansaco: 1 },
    age: [3, 15], ex: ['T4 livre e TSH', 'Perfil lipídico'],
    ask: ['Está procurando lugares quentes, sente mais frio?'],
  },
  dermatite: {
    n: 'Dermatite alérgica / atópica', sp: ['cao', 'gato'], onset: 'ambos', u: 'green',
    s: { coceira: 3, lambedura: 2, lesao_pele: 2, queda_pelo: 1, orelha: 1 },
    h: ['alergia'], ex: ['Raspado de pele', 'Citologia', 'Controle de pulgas'],
    ask: ['Está com controle de pulgas em dia?', 'Piora em alguma época do ano?'],
  },
  otite: {
    n: 'Otite externa', sp: ['cao', 'gato'], onset: 'ambos', u: 'green',
    s: { orelha: 3, cabeca_inclinada: 1, coceira: 1 },
    h: ['alergia'], ex: ['Otoscopia', 'Citologia de ouvido'],
    ask: ['Toma banho ou nada com frequência?'],
  },
  braquicefalica: {
    n: 'Síndrome braquicefálica', sp: ['cao', 'gato'], onset: 'ambos', u: 'yellow',
    s: { ronco: 3, dispneia: 2, cansaco: 2, desmaio: 1, vomito: 1 },
    ex: ['Avaliação de vias aéreas', 'Raio-x de tórax'],
    ask: ['Piora no calor ou depois de agitação?'],
  },
  colapso_traqueia: {
    n: 'Colapso de traqueia', sp: ['cao'], onset: 'ambos', u: 'yellow',
    s: { tosse: 3, dispneia: 2, cansaco: 1 },
    maxKg: 10, ex: ['Raio-x cervical e torácico', 'Traqueoscopia'],
    ask: ['A tosse parece um "grasnar de ganso"?', 'Piora ao puxar a coleira?'],
  },
  valvopatia: {
    n: 'Doença valvar mitral / insuficiência cardíaca', sp: ['cao'], onset: 'cronico', u: 'yellow',
    s: { tosse: 2, cansaco: 3, dispneia: 2, desmaio: 2, apatia: 1 },
    h: ['cardio'], age: [7, 20], ex: ['Ausculta cardíaca', 'Ecocardiograma', 'Raio-x de tórax'],
    ask: ['Tosse mais à noite ou deitado?', 'Contou a respiração em repouso?'],
  },
  cmh: {
    n: 'Cardiomiopatia hipertrófica', sp: ['gato'], onset: 'ambos', u: 'yellow',
    s: { dispneia: 3, respiracao_boca: 2, apatia: 2, paralisia: 2, anorexia: 1, cansaco: 1 },
    h: ['cardio'], ex: ['Ecocardiograma', 'NT-proBNP', 'Raio-x de tórax'],
    ask: ['As patas de trás estão frias ou arroxeadas?'],
  },
  asma_felina: {
    n: 'Asma felina / bronquite', sp: ['gato'], onset: 'ambos', u: 'yellow',
    s: { tosse: 3, dispneia: 2, respiracao_boca: 1, cansaco: 1 },
    ex: ['Raio-x de tórax', 'Lavado broncoalveolar'],
    ask: ['A tosse parece que ele vai pôr bola de pelo e não sai nada?'],
  },
  respiratorio_felino: {
    n: 'Complexo respiratório felino (rinotraqueíte)', sp: ['gato'], onset: 'agudo', u: 'green', vax: 2,
    s: { espirros: 3, olho_vermelho: 2, febre: 1, anorexia: 1, apatia: 1, salivacao: 1 },
    age: [0, 3], ex: ['Exame físico', 'PCR respiratório se recorrente'],
    ask: ['Tem outros gatos em casa com os mesmos sinais?'],
  },
  displasia: {
    n: 'Displasia coxofemoral / artrose', sp: ['cao', 'gato'], onset: 'cronico', u: 'green',
    s: { rigidez: 3, claudicacao: 2, cansaco: 1, dor_coluna: 1 },
    h: ['articular'], minKg: 18, ex: ['Raio-x de quadril', 'Exame ortopédico'],
    ask: ['Piora depois de deitar ou no frio?'],
  },
  patela: {
    n: 'Luxação de patela', sp: ['cao'], onset: 'ambos', u: 'green',
    s: { claudicacao: 3, sem_apoiar: 1 },
    h: ['articular'], maxKg: 12, ex: ['Exame ortopédico', 'Raio-x de joelho'],
    ask: ['Dá "pulinhos" com uma pata e depois volta ao normal?'],
  },
  ligamento: {
    n: 'Ruptura de ligamento cruzado', sp: ['cao'], onset: 'agudo', u: 'yellow',
    s: { sem_apoiar: 3, claudicacao: 2, rigidez: 1 },
    h: ['articular'], minKg: 12, ex: ['Teste de gaveta', 'Raio-x de joelho'],
    ask: ['Começou depois de correr ou pular?'],
  },
  ddiv: {
    n: 'Doença do disco intervertebral (hérnia de disco)', sp: ['cao'], onset: 'ambos', u: 'yellow',
    s: { dor_coluna: 3, paralisia: 3, rigidez: 1, claudicacao: 1, apatia: 1 },
    h: ['articular'], age: [3, 12], ex: ['Exame neurológico', 'Raio-x de coluna', 'Tomografia ou ressonância'],
    ask: ['Ainda consegue mexer os dedos das patas de trás?', 'Está fazendo xixi sozinho?'],
  },
  epilepsia: {
    n: 'Epilepsia idiopática', sp: ['cao', 'gato'], onset: 'ambos', u: 'yellow',
    s: { convulsao: 3 },
    h: ['epilepsia'], age: [1, 6], ex: ['Exame neurológico', 'Hemograma e bioquímico', 'Glicemia'],
    ask: ['Quanto tempo durou a crise?', 'Teve mais de uma crise em 24 h?'],
  },
  ulcera_cornea: {
    n: 'Úlcera de córnea', sp: ['cao', 'gato'], onset: 'agudo', u: 'yellow',
    s: { olho_vermelho: 3, olho_opaco: 1, coceira: 1 },
    ex: ['Teste de fluoresceína', 'Teste de Schirmer'],
    ask: ['Está coçando o olho com a pata?'],
  },
  catarata: {
    n: 'Catarata / doença ocular degenerativa', sp: ['cao', 'gato'], onset: 'cronico', u: 'green',
    s: { olho_opaco: 3 },
    h: ['diabetes'], age: [6, 25], ex: ['Exame oftalmológico', 'Glicemia'],
    ask: ['Esbarra mais à noite ou no escuro?'],
  },
  periodontal: {
    n: 'Doença periodontal', sp: ['cao', 'gato'], onset: 'cronico', u: 'green',
    s: { mau_halito: 3, dificuldade_mastigar: 2, salivacao: 1, anorexia: 1 },
    age: [3, 25], maxKg: 15, ex: ['Exame da cavidade oral', 'Raio-x odontológico'],
    ask: ['Já fez limpeza de tártaro?'],
  },
  neoplasia: {
    n: 'Neoplasia (investigar nódulo)', sp: ['cao', 'gato'], onset: 'cronico', u: 'yellow',
    s: { nodulo: 3, perda_peso: 2, apatia: 1, anorexia: 1 },
    age: [7, 25], ex: ['Citologia por agulha fina', 'Raio-x de tórax'],
    ask: ['O caroço cresceu rápido?', 'Já existia antes?'],
  },
  hemorragia: {
    n: 'Anemia / sangramento interno', sp: ['cao', 'gato'], onset: 'agudo', u: 'red',
    s: { gengiva_palida: 3, apatia: 2, abdomen: 2, desmaio: 2, cansaco: 1 },
    age: [6, 25], ex: ['Hematócrito imediato', 'Ultrassom abdominal (FAST)'],
    ask: ['Teve algum trauma recente?'],
  },
  hemoparasitose: {
    n: 'Doença do carrapato (erliquiose / babesiose)', sp: ['cao'], onset: 'ambos', u: 'yellow',
    s: { febre: 2, apatia: 2, anorexia: 2, sangramento: 3, gengiva_palida: 2, perda_peso: 1 },
    h: ['carrapato', 'rua'], ex: ['Hemograma com plaquetas', 'Teste rápido 4Dx / PCR'],
    ask: ['Viu carrapato nas últimas semanas?'],
  },
  trauma: {
    n: 'Trauma (avaliar lesões internas e fraturas)', sp: ['cao', 'gato'], onset: 'agudo', u: 'red',
    s: { trauma: 3, sem_apoiar: 1, claudicacao: 1, dispneia: 2, gengiva_palida: 1, dor_abdominal: 1 },
    h: ['rua'], ex: ['Avaliação primária (ABC)', 'Raio-x de tórax e membros', 'FAST abdominal'],
    ask: ['Como foi o acidente e há quanto tempo?'],
  },
};

/**
 * Raças e predisposições. `p` liga a raça a condições da base com um peso
 * (1 = predisposição descrita, 2 = predisposição forte).
 * `brachy`: raça braquicefálica.
 */
export const BREEDS = {
  cao: [
    { id: 'srd', n: 'SRD (vira-lata)', kg: 15, p: {} },
    { id: 'labrador', n: 'Labrador', kg: 32, p: { displasia: 2, ligamento: 1, dermatite: 1, otite: 2 } },
    { id: 'golden', n: 'Golden Retriever', kg: 32, p: { displasia: 2, hipotireoidismo: 2, dermatite: 1, neoplasia: 2, hemorragia: 1 } },
    { id: 'pastor', n: 'Pastor Alemão', kg: 35, p: { displasia: 2, dvg: 2, dermatite: 1, ddiv: 1 } },
    { id: 'rottweiler', n: 'Rottweiler', kg: 45, p: { displasia: 2, dvg: 2, ligamento: 2, neoplasia: 1 } },
    { id: 'boxer', n: 'Boxer', kg: 30, brachy: true, p: { neoplasia: 2, braquicefalica: 1, valvopatia: 1 } },
    { id: 'pitbull', n: 'Pit Bull', kg: 25, p: { dermatite: 2, ligamento: 2 } },
    { id: 'border', n: 'Border Collie', kg: 18, p: { epilepsia: 2 } },
    { id: 'beagle', n: 'Beagle', kg: 12, p: { epilepsia: 1, hipotireoidismo: 1, ddiv: 1 } },
    { id: 'bulldog_fr', n: 'Bulldog Francês', kg: 12, brachy: true, p: { braquicefalica: 2, ddiv: 2, dermatite: 1, ulcera_cornea: 1 } },
    { id: 'bulldog_in', n: 'Bulldog Inglês', kg: 23, brachy: true, p: { braquicefalica: 2, dermatite: 2, displasia: 1 } },
    { id: 'pug', n: 'Pug', kg: 8, brachy: true, p: { braquicefalica: 2, ulcera_cornea: 2, dermatite: 1 } },
    { id: 'shihtzu', n: 'Shih Tzu', kg: 6, brachy: true, p: { braquicefalica: 1, ulcera_cornea: 2, ddiv: 1, periodontal: 1, otite: 1 } },
    { id: 'lhasa', n: 'Lhasa Apso', kg: 7, p: { ulcera_cornea: 1, ddiv: 1, doenca_renal: 1 } },
    { id: 'dachshund', n: 'Dachshund (salsicha)', kg: 9, p: { ddiv: 2, cushing: 1, periodontal: 1 } },
    { id: 'yorkshire', n: 'Yorkshire', kg: 3, p: { colapso_traqueia: 2, patela: 2, periodontal: 2, pancreatite: 1 } },
    { id: 'spitz', n: 'Spitz Alemão (Lulu)', kg: 3, p: { colapso_traqueia: 2, patela: 2, periodontal: 1 } },
    { id: 'pinscher', n: 'Pinscher', kg: 4, p: { patela: 2, periodontal: 1 } },
    { id: 'maltes', n: 'Maltês', kg: 3, p: { periodontal: 2, patela: 1, valvopatia: 1 } },
    { id: 'poodle', n: 'Poodle', kg: 6, p: { patela: 2, periodontal: 1, cushing: 2, catarata: 1, diabetes: 1 } },
    { id: 'schnauzer', n: 'Schnauzer Miniatura', kg: 7, p: { pancreatite: 2, diabetes: 2, cistite: 1 } },
    { id: 'cavalier', n: 'Cavalier King Charles', kg: 7, p: { valvopatia: 2 } },
  ],
  gato: [
    { id: 'srd', n: 'SRD (sem raça definida)', kg: 4, p: {} },
    { id: 'persa', n: 'Persa', kg: 4.5, brachy: true, p: { doenca_renal: 2, braquicefalica: 1, ulcera_cornea: 1 } },
    { id: 'siames', n: 'Siamês', kg: 4, p: { asma_felina: 2, periodontal: 1, neoplasia: 1 } },
    { id: 'mainecoon', n: 'Maine Coon', kg: 7, p: { cmh: 2, displasia: 1 } },
    { id: 'ragdoll', n: 'Ragdoll', kg: 6, p: { cmh: 2 } },
    { id: 'british', n: 'British Shorthair', kg: 5, p: { cmh: 1, doenca_renal: 1 } },
    { id: 'sphynx', n: 'Sphynx', kg: 3.5, p: { cmh: 2, dermatite: 1 } },
    { id: 'bengal', n: 'Bengal', kg: 5, p: { cmh: 1, gastroenterite: 1 } },
    { id: 'angora', n: 'Angorá', kg: 4, p: {} },
  ],
};

/** Textos de urgência. O tutor vê só `tutor`; o painel usa `label`. */
export const URGENCY = {
  red: {
    label: 'Vermelho', short: 'Imediato',
    tutor: 'Venha para a clínica agora. Avisamos a equipe e o seu pet será atendido assim que chegar.',
  },
  yellow: {
    label: 'Amarelo', short: 'Hoje, com prioridade',
    tutor: 'O seu pet será atendido hoje, com prioridade na fila. Se piorar no caminho, ligue para a clínica.',
  },
  green: {
    label: 'Verde', short: 'Pode aguardar',
    tutor: 'O seu pet será atendido por ordem de chegada. Observe e avise a recepção se algo mudar.',
  },
};
