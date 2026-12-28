// Consumo, gastos e previsao. As regras de prazo e aviso ficam em regras.js, que tambem roda no servidor.
import { diasEntre, somaDias, somaMeses, num, soma, leituras, uso, historicoItem, situacoes } from './regras.js';
export * from './regras.js';

// Consumo so entre dois tanques cheios: e o unico trecho em que os litros sao conhecidos.
export function consumo(abastecimentos) {
  const l = [...abastecimentos].sort((a, b) => a.km - b.km || (a.data < b.data ? -1 : 1));
  const trechos = [];
  let ini = null, litros = 0, total = 0, tipos = new Set();
  for (const a of l) {
    if (ini) { litros += Number(a.litros); total += Number(a.total); }
    if (a.tanque_cheio) {
      const km = ini ? a.km - ini.km : 0;
      if (ini && km > 0) trechos.push({ id: a.id, data: a.data, km, litros, total, kml: km / litros, combustivel: tipos.size === 1 ? [...tipos][0] : 'mistura' });
      ini = a; litros = 0; total = 0; tipos = new Set([a.combustivel]);
    } else tipos.add(a.combustivel);
  }
  const media = (t) => { const x = t ? trechos.filter((y) => y.combustivel === t) : trechos; return x.length ? soma(x, (y) => y.km) / soma(x, (y) => y.litros) : null; };
  return { trechos, media: media(), gasolina: media('gasolina'), etanol: media('etanol') };
}

export function comparaCombustivel(etanol, gasolina, c) {
  const proprio = !!(c?.etanol && c?.gasolina);
  const limite = proprio ? c.etanol / c.gasolina : 0.7;
  const relacao = etanol / gasolina;
  return { limite, relacao, proprio, melhor: relacao <= limite ? 'etanol' : 'gasolina' };
}

export function gastos(d) {
  const itens = new Map();
  for (const i of d.servico_item) itens.set(i.servico_id, [...(itens.get(i.servico_id) || []), i]);
  return [
    ...d.abastecimento.map((a) => ({ data: a.data, grupo: 'Combustível', descricao: `${a.combustivel === 'etanol' ? 'Etanol' : 'Gasolina'}${a.posto ? ', ' + a.posto : ''}`, valor: Number(a.total), tabela: 'abastecimento', id: a.id })),
    ...d.servico.map((s) => { const x = itens.get(s.id) || []; return { data: s.data, grupo: 'Manutenção', descricao: x.map((i) => i.nome).join(', ') || 'Serviço', valor: Number(s.mao_de_obra) + soma(x, (i) => i.custo), tabela: 'servico', id: s.id }; }),
    ...d.vencimento.filter((v) => v.pago_em).map((v) => ({ data: v.pago_em, grupo: 'Documentos', descricao: v.descricao, valor: num(v.valor_pago) ?? num(v.valor) ?? 0, tabela: 'vencimento', id: v.id })),
    ...d.gasto.map((g) => ({ data: g.data, grupo: g.categoria, descricao: g.descricao, valor: Number(g.valor), tabela: 'gasto', id: g.id })),
  ].sort((a, b) => (a.data < b.data ? 1 : -1));
}

export function resumo12m(d, hoje) {
  const ini = somaMeses(hoje, -12);
  const l = gastos(d).filter((g) => g.data > ini && g.data <= hoje);
  const total = soma(l, (g) => g.valor);
  const ls = leituras(d).filter((x) => x.data >= ini && x.data <= hoje);
  const km = ls.length > 1 ? ls[ls.length - 1].km - ls[0].km : 0;
  const desde = ls[0]?.data;
  // custo por km so com gastos do mesmo periodo em que ha leitura de km
  const noPeriodo = desde ? soma(l.filter((g) => g.data >= desde), (g) => g.valor) : 0;
  return { total, km, porKm: km >= 300 ? noPeriodo / km : null, lista: l };
}

export function custoItem(d, item) {
  if (item.custo_estimado != null) return Number(item.custo_estimado);
  const pago = historicoItem(d, item.id).filter((h) => Number(h.custo) > 0);
  return pago.length ? Number(pago[pago.length - 1].custo) : null;
}

export function combustivelMes(d, hoje) {
  const l = d.abastecimento.filter((a) => a.data <= hoje && diasEntre(a.data, hoje) <= 120).sort((a, b) => (a.data < b.data ? -1 : 1));
  if (l.length < 2) return null;
  const span = diasEntre(l[0].data, l[l.length - 1].data);
  // o ultimo tanque ainda sera gasto, por isso fica fora da media
  return span >= 20 ? (soma(l.slice(0, -1), (a) => a.total) / span) * 30.44 : null;
}

export function previsao(d, hoje) {
  const inicio = hoje.slice(0, 7) + '-01';
  const meses = Array.from({ length: 12 }, (_, i) => ({ mes: somaMeses(inicio, i).slice(0, 7), manutencao: 0, documentos: 0, combustivel: 0, eventos: [] }));
  const por = new Map(meses.map((m) => [m.mes, m]));
  const fim = somaMeses(inicio, 12);
  const semCusto = new Set(), u = uso(d, hoje);
  const poe = (data, grupo, nome, valor) => { const m = por.get((data < hoje ? hoje : data).slice(0, 7)); if (m) { m[grupo] += valor || 0; m.eventos.push({ data, grupo, nome, valor }); } };
  for (const s of situacoes(d, hoje)) {
    if (!s.dataLimite) continue;
    const custo = custoItem(d, s.item);
    const passos = [];
    if (s.item.intervalo_km && u.kmDia > 0) passos.push(s.item.intervalo_km / u.kmDia);
    if (s.item.intervalo_meses) passos.push(s.item.intervalo_meses * 30.44);
    const passo = Math.max(7, Math.min(...passos));
    for (let dt = s.dataLimite < hoje ? hoje : s.dataLimite; dt < fim; dt = somaDias(dt, passo)) {
      if (custo == null) semCusto.add(s.item.nome);
      poe(dt, 'manutencao', s.item.nome, custo);
    }
  }
  for (const v of d.vencimento) {
    if (v.pago_em) continue;
    for (let i = 0, dt = v.vence_em; dt < fim; dt = somaMeses(v.vence_em, v.repete_meses * ++i)) {
      if (v.valor == null) semCusto.add(v.descricao);
      poe(dt, 'documentos', v.descricao, num(v.valor));
      if (!v.repete_meses) break;
    }
  }
  const comb = combustivelMes(d, hoje);
  if (comb != null) meses.forEach((m, i) => { m.combustivel = i ? comb : comb * (1 - (Number(hoje.slice(8)) - 1) / 30.44); });
  meses.forEach((m) => { m.combustivel = Math.max(0, m.combustivel); m.total = m.manutencao + m.documentos + m.combustivel; m.eventos.sort((a, b) => a.data.localeCompare(b.data)); });
  return { meses, total: soma(meses, (m) => m.total), semCusto: [...semCusto], combustivelMes: comb };
}

// Km provavel em uma data, pela reta entre as leituras vizinhas. Fora do periodo conhecido, nao arrisca.
export function kmEm(d, data) {
  const l = leituras(d), antes = l.filter((x) => x.data <= data).pop(), depois = l.find((x) => x.data >= data);
  if (!antes || !depois) return null;
  const dias = diasEntre(antes.data, depois.data);
  return dias ? Math.round((antes.km + ((depois.km - antes.km) * diasEntre(antes.data, data)) / dias) / 10) * 10 : antes.km;
}
