// Regras do painel. Sem tela e sem rede: usado pelo app e pela funcao de avisos.
export const DIA = 86400000;
export const paraMs = (d) => Date.parse(d + 'T00:00:00Z');
export const paraData = (ms) => new Date(ms).toISOString().slice(0, 10);
export const diasEntre = (a, b) => Math.round((paraMs(b) - paraMs(a)) / DIA);
export const somaDias = (d, n) => paraData(paraMs(d) + Math.round(n) * DIA);
export function somaMeses(d, n) {
  const [a, m, dia] = d.split('-').map(Number);
  const ultimo = new Date(Date.UTC(a, m - 1 + n + 1, 0)).getUTCDate();
  return paraData(Date.UTC(a, m - 1 + n, Math.min(dia, ultimo)));
}
export const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
export const soma = (l, f) => l.reduce((t, x) => t + (num(f(x)) || 0), 0);

export function leituras(d) {
  return [...d.km, ...d.abastecimento, ...d.servico, ...d.falha.filter((f) => f.km != null)]
    .map((x) => ({ data: x.data, km: Number(x.km) }))
    .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : a.km - b.km));
}

// Quilometragem atual e ritmo de uso. Com menos de 14 dias de leituras, usa a media informada.
export function uso(d, hoje) {
  const ls = leituras(d).filter((l) => l.data <= hoje);
  const informado = (num(d.veiculo?.km_mes_estimado) ?? 1000) / 30.44;
  if (!ls.length) return { km: 0, data: null, dias: 0, kmDia: informado, estimado: true, kmHoje: 0 };
  const ult = ls[ls.length - 1];
  const janela = ls.filter((l) => diasEntre(l.data, hoje) <= 180);
  const ini = janela[0];
  const span = ini ? diasEntre(ini.data, ult.data) : 0;
  const medido = span >= 14 && ult.km > ini.km;
  const kmDia = medido ? (ult.km - ini.km) / span : informado;
  const dias = diasEntre(ult.data, hoje);
  return { km: ult.km, data: ult.data, dias, kmDia, estimado: !medido, kmHoje: Math.round(ult.km + kmDia * dias) };
}

export function historicoItem(d, itemId) {
  const servicos = new Map(d.servico.map((s) => [s.id, s]));
  return d.servico_item
    .filter((i) => i.item_id === itemId && servicos.has(i.servico_id))
    .map((i) => ({ ...i, data: servicos.get(i.servico_id).data, km: Number(servicos.get(i.servico_id).km), oficina: servicos.get(i.servico_id).oficina }))
    .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : a.km - b.km));
}

// Quanto cada troca durou de verdade ate a seguinte.
export function durabilidade(d, item) {
  const h = historicoItem(d, item.id);
  if (h.length && item.base_km != null && item.base_data && item.base_data < h[0].data)
    h.unshift({ data: item.base_data, km: Number(item.base_km), marca: null });
  return h.slice(1).map((x, i) => ({ de: h[i].data, ate: x.data, marca: h[i].marca, km: x.km - h[i].km, dias: diasEntre(h[i].data, x.data) }));
}

export function situacaoItem(d, item, hoje, u = uso(d, hoje)) {
  const h = historicoItem(d, item.id);
  const ult = h.length ? h[h.length - 1] : { km: num(item.base_km), data: item.base_data || null };
  const iKm = num(item.intervalo_km), iMes = num(item.intervalo_meses);
  const r = { item, ultima: ult, estado: 'sem', uso: null, proxKm: null, proxData: null, dataLimite: null, motivo: null, kmRestante: null, diasRestantes: null, parcial: false };
  const temKm = iKm != null && ult.km != null, temData = iMes != null && !!ult.data;
  if (!temKm && !temData) return r;
  r.parcial = (iKm != null && !temKm) || (iMes != null && !temData);
  const fr = [];
  if (temKm) {
    r.proxKm = ult.km + iKm;
    r.kmRestante = r.proxKm - u.km;
    fr.push(['km', (u.km - ult.km) / iKm, u.kmDia > 0 ? somaDias(hoje, Math.min((r.proxKm - u.kmHoje) / u.kmDia, 36500)) : null]);
  }
  if (temData) {
    r.proxData = somaMeses(ult.data, iMes);
    fr.push(['tempo', diasEntre(ult.data, hoje) / Math.max(1, diasEntre(ult.data, r.proxData)), r.proxData]);
  }
  const datas = fr.filter((f) => f[2]).sort((a, b) => (a[2] < b[2] ? -1 : 1));
  r.uso = Math.max(0, ...fr.map((f) => f[1]));
  r.motivo = (datas[0] || fr[0])[0];
  r.dataLimite = datas[0]?.[2] ?? null;
  r.diasRestantes = r.dataLimite ? diasEntre(hoje, r.dataLimite) : null;
  const vKm = temKm && r.kmRestante <= 0, vTempo = temData && r.proxData <= hoje;
  if (vKm || vTempo) { r.estado = 'vencido'; r.motivo = vTempo && !vKm ? 'tempo' : vKm && !vTempo ? 'km' : r.motivo; }
  else if ((temKm && r.proxKm - u.kmHoje <= Number(item.aviso_km)) || (temData && diasEntre(hoje, r.proxData) <= Number(item.aviso_dias))) r.estado = 'proximo';
  else r.estado = 'ok';
  return r;
}

export function situacoes(d, hoje) {
  const u = uso(d, hoje);
  const peso = { vencido: 0, proximo: 1, ok: 2, sem: 3 };
  return d.item.filter((i) => i.ativo).map((i) => situacaoItem(d, i, hoje, u))
    .sort((a, b) => peso[a.estado] - peso[b.estado] || (a.dataLimite || '9999').localeCompare(b.dataLimite || '9999') || a.item.nome.localeCompare(b.item.nome));
}

const mil = (n) => Math.round(n).toLocaleString('pt-BR');
const plural = (n, s, p) => `${mil(n)} ${n === 1 ? s : p}`;
export function textoPrazoItem(s) {
  if (s.estado === 'sem') return 'Sem registro da última vez';
  const km = s.kmRestante;
  if (s.estado === 'vencido') {
    if (s.motivo === 'km') return km === 0 ? 'Chegou no limite de km' : `Passou ${mil(-km)} km do limite`;
    return `Prazo venceu em ${s.proxData.split('-').reverse().join('/')}`;
  }
  const p = [];
  if (km != null) p.push(`faltam ${mil(km)} km`);
  if (s.proxData) p.push(`até ${s.proxData.split('-').reverse().join('/')}`);
  const t = p.join(' ou ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
export function textoDias(n) {
  if (n === 0) return 'vence hoje';
  if (n === 1) return 'vence amanhã';
  return n < 0 ? `venceu há ${plural(-n, 'dia', 'dias')}` : `vence em ${plural(n, 'dia', 'dias')}`;
}

export function avisos(d, hoje) {
  const l = [];
  for (const s of situacoes(d, hoje)) {
    if (s.estado !== 'vencido' && s.estado !== 'proximo') continue;
    l.push({ tipo: 'item', id: s.item.id, nivel: s.estado, titulo: `${s.item.acao === 'verificar' ? 'Verificar' : 'Trocar'}: ${s.item.nome}`, detalhe: textoPrazoItem(s), data: s.dataLimite || hoje, chave: `item:${s.item.id}:${s.ultima.km ?? ''}:${s.ultima.data ?? ''}:${s.estado}` });
  }
  for (const v of d.vencimento) {
    if (v.pago_em) continue;
    const n = diasEntre(hoje, v.vence_em);
    if (n > Number(v.aviso_dias)) continue;
    const faixa = n < 0 ? 'vencido' : n <= 3 ? 'reta-final' : 'proximo';
    l.push({ tipo: 'vencimento', id: v.id, nivel: n < 0 ? 'vencido' : 'proximo', titulo: v.descricao, detalhe: textoDias(n) + (v.data_estimada ? ' (data estimada)' : ''), valor: num(v.valor), data: v.vence_em, chave: `venc:${v.id}:${v.vence_em}:${faixa}` });
  }
  for (const f of d.falha) if (f.situacao !== 'resolvida' && f.gravidade === 'alta')
    l.push({ tipo: 'falha', id: f.id, nivel: 'vencido', titulo: `Falha grave: ${f.titulo}`, detalhe: 'Ainda sem solução registrada', data: f.data, chave: `falha:${f.id}` });
  for (const g of d.servico_item) {
    if (!g.garantia_ate) continue;
    const n = diasEntre(hoje, g.garantia_ate);
    if (n >= 0 && n <= 30) l.push({ tipo: 'garantia', id: g.servico_id, nivel: 'proximo', titulo: `Garantia acabando: ${g.nome}`, detalhe: textoDias(n), data: g.garantia_ate, chave: `gar:${g.id}` });
  }
  return l.sort((a, b) => (a.nivel === b.nivel ? a.data.localeCompare(b.data) : a.nivel === 'vencido' ? -1 : 1));
}
