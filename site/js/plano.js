// Plano inicial para Polo Highline 200 TSI 2021 (1.0 turbo flex, cambio automatico de 6 marchas).
// Os intervalos sao ponto de partida e devem ser conferidos no manual do carro.
const S = 'Intervalo sugerido. Confirme no manual ou na concessionária.';
export const SISTEMAS = ['Motor', 'Transmissão', 'Freios', 'Suspensão e pneus', 'Elétrica', 'Conforto', 'Outros'];
export const PLANO = [
  ['Óleo e filtro de óleo', 'Motor', 'trocar', 10000, 12, 1000, 30, `Óleo norma VW 508 88, 5W40. Filtro 04E115561T (revista O Mecânico). ${S}`],
  ['Correia dentada e tensor', 'Motor', 'trocar', 120000, 54, 5000, 90, 'A revista O Mecânico cita 120 mil km ou 4 anos e meio em uso normal, e 60 mil km ou 2 anos e meio em uso severo (trânsito intenso, estrada de terra). Trocar tensor e parafusos junto.'],
  ['Velas de ignição', 'Motor', 'trocar', 60000, null, 3000, 30, S],
  ['Filtro de ar do motor', 'Motor', 'trocar', 30000, null, 2000, 30, `Código 04C129620A para motores 1.0 (revista O Mecânico). ${S}`],
  ['Filtro de combustível', 'Motor', 'trocar', 20000, null, 1500, 30, S],
  ['Correia de acessórios', 'Motor', 'verificar', 30000, null, 2000, 30, S],
  ['Líquido de arrefecimento', 'Motor', 'trocar', null, 60, 1000, 45, `Fluido G12 Evo (revista O Mecânico). ${S}`],
  ['Fluido do câmbio automático', 'Transmissão', 'trocar', 60000, null, 3000, 30, `Câmbio Aisin de 6 marchas, ATF G055025A2 (revista O Mecânico). ${S}`],
  ['Fluido de freio', 'Freios', 'trocar', null, 24, 1000, 30, `DOT 4. ${S}`],
  ['Pastilhas e discos dianteiros', 'Freios', 'verificar', 10000, null, 1000, 30, `Troque quando a medição pedir. ${S}`],
  ['Freios traseiros', 'Freios', 'verificar', 20000, null, 1500, 30, S],
  ['Pneus', 'Suspensão e pneus', 'trocar', 45000, 60, 3000, 60, `A duração varia muito com o uso. Acompanhe o TWI. ${S}`],
  ['Rodízio, alinhamento e balanceamento', 'Suspensão e pneus', 'verificar', 10000, null, 1000, 30, S],
  ['Amortecedores, batentes e coxins', 'Suspensão e pneus', 'verificar', 20000, null, 1500, 30, S],
  ['Bateria', 'Elétrica', 'trocar', null, 36, 1000, 45, `Teste a carga antes de trocar. ${S}`],
  ['Filtro de cabine', 'Conforto', 'trocar', 15000, 12, 1000, 30, S],
  ['Palhetas do limpador', 'Conforto', 'trocar', null, 12, 1000, 30, S],
  ['Higienização do ar-condicionado', 'Conforto', 'verificar', null, 12, 1000, 30, S],
].map(([nome, sistema, acao, intervalo_km, intervalo_meses, aviso_km, aviso_dias, obs]) => ({ nome, sistema, acao, intervalo_km, intervalo_meses, aviso_km, aviso_dias, obs, ativo: true }));

// Resolucao SEF/MG 6.097/2026, conforme noticias de 15 e 16/12/2026.
const IPVA27 = [['2027-02-15', '2027-03-15', '2027-04-14'], ['2027-02-16', '2027-03-16', '2027-04-15'], ['2027-02-17', '2027-03-17', '2027-04-16'], ['2027-02-18', '2027-03-18', '2027-04-19'], ['2027-02-19', '2027-03-19', '2027-04-20']];
export const ALIQUOTA_MG = 0.04;
export function vencimentosMG(final, valor, parcelado) {
  const datas = IPVA27[(final === 0 ? 9 : final - 1) >> 1];
  const imposto = valor ? valor * ALIQUOTA_MG : null;
  const cent = (v) => (v == null ? null : Math.round(v * 100) / 100);
  const base = { data_estimada: false, repete_meses: 12, aviso_dias: 30 };
  const ipva = parcelado
    ? datas.map((vence_em, i) => ({ ...base, tipo: 'ipva', descricao: `IPVA, parcela ${i + 1} de 3`, vence_em, valor: cent(imposto && imposto / 3) }))
    : [{ ...base, tipo: 'ipva', descricao: 'IPVA, cota única', vence_em: datas[0], valor: cent(imposto && imposto * 0.97) }];
  return [...ipva, { ...base, tipo: 'licenciamento', descricao: 'Taxa de licenciamento (TRLAV)', vence_em: '2027-03-31', valor: 36.09 }];
}
