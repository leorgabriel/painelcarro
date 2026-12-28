import { PLANO, vencimentosMG } from './plano.js';
import { somaDias } from './calculo.js';
// Dados inventados para conhecer o painel antes de preencher o seu.
export function dadosDemo(hoje) {
  const D = (n) => somaDias(hoje, -n);
  const item = PLANO.map((p, i) => ({ ...p, id: 'i' + i }));
  const id = (n) => item.find((i) => i.nome.startsWith(n)).id;
  const por = (n, o) => Object.assign(item.find((i) => i.nome.startsWith(n)), o);
  por('Correia dentada', { base_km: 0, base_data: '2021-03-10', custo_estimado: 1900 });
  por('Velas', { base_km: 21000, base_data: D(1200), custo_estimado: 420 });
  por('Filtro de ar', { base_km: 52000, base_data: D(700), custo_estimado: 90 });
  por('Fluido de freio', { base_km: 58000, base_data: D(712), custo_estimado: 180 });
  por('Fluido do câmbio', { base_km: 32000, base_data: D(1050), custo_estimado: 950 });
  por('Pneus', { base_km: 41000, base_data: D(900), custo_estimado: 2600 });
  por('Bateria', { base_km: 60000, base_data: D(600), custo_estimado: 620 });
  por('Pastilhas', { base_km: 74000, base_data: D(140), custo_estimado: 380 });
  por('Rodízio', { base_km: 71000, base_data: D(215), custo_estimado: 160 });
  por('Palhetas', { base_km: 70000, base_data: D(250), custo_estimado: 95 });
  const servico = [
    { id: 's1', data: D(760), km: 49500, oficina: 'Oficina Exemplo', mao_de_obra: 120 }, { id: 's2', data: D(505), km: 59800, oficina: 'Oficina Exemplo', mao_de_obra: 120 },
    { id: 's3', data: D(262), km: 69300, oficina: 'Oficina Exemplo', mao_de_obra: 150 }, { id: 's4', data: D(140), km: 74000, oficina: 'Freios Exemplo', mao_de_obra: 180 }];
  const servico_item = [['s1', 'Óleo', 'Marca A', 310], ['s2', 'Óleo', 'Marca B', 345], ['s2', 'Filtro de cabine', 'Marca A', 60], ['s3', 'Óleo', 'Marca B', 360], ['s3', 'Filtro de cabine', 'Marca A', 68], ['s4', 'Pastilhas', 'Marca C', 290]]
    .map(([servico_id, n, marca, custo], i) => ({ id: 'p' + i, servico_id, item_id: id(n), nome: item.find((x) => x.id === id(n)).nome, marca, custo, garantia_ate: i === 5 ? somaDias(hoje, 21) : null }));
  const abastecimento = Array.from({ length: 14 }, (_, i) => {
    const et = [3, 4, 9].includes(i), antes = [3, 4, 9].includes(i + 1), kml = (antes ? 8.3 : 11.9) + [0.3, -0.4, 0.1, 0.5, -0.2, 0.2, -0.6][i % 7], km = 79000 - i * 440 - 90;
    const litros = Math.round((440 / kml) * 100) / 100;
    return { id: 'a' + i, data: D(3 + i * 11), km, litros, total: Math.round(litros * (et ? 4.19 : 6.09) * 100) / 100, combustivel: et ? 'etanol' : 'gasolina', tanque_cheio: true, posto: 'Posto Exemplo' };
  });
  return {
    veiculo: { modelo: 'VW Polo Highline 200 TSI', ano: 2021, final_placa: 5, tanque_litros: 52, valor_mercado: 82000, km_mes_estimado: 1200, aviso_push: true, aviso_email: true },
    km: [{ id: 'k0', data: hoje, km: 79000 }], item, servico, servico_item, abastecimento,
    falha: [
      { id: 'f1', data: D(18), km: 78200, titulo: 'Estalo na dianteira ao passar em lombada', descricao: 'Só com o carro frio, lado direito.', gravidade: 'media', situacao: 'observando' },
      { id: 'f2', data: D(150), km: 73800, titulo: 'Luz de injeção acesa', codigo_obd: 'P0302', gravidade: 'alta', situacao: 'resolvida', resolvida_em: D(146), solucao: 'Bobina do cilindro 2 trocada.' }],
    vencimento: [...vencimentosMG(5, 82000, false), { tipo: 'seguro', descricao: 'Renovação do seguro', vence_em: somaDias(hoje, 24), valor: 2350, repete_meses: 12, aviso_dias: 30 }, { tipo: 'seguro', descricao: 'Seguro, ano anterior', vence_em: D(341), valor: 2180, pago_em: D(342), valor_pago: 2180, aviso_dias: 30 }].map((v, i) => ({ ...v, id: 'v' + i })),
    gasto: [{ id: 'g1', data: D(9), categoria: 'Lavagem', descricao: 'Lavagem completa', valor: 70 }, { id: 'g2', data: D(40), categoria: 'Pedágio', descricao: 'Viagem', valor: 58.4 }, { id: 'g3', data: D(95), categoria: 'Acessórios', descricao: 'Jogo de tapetes', valor: 189 }],
    arquivo: [{ id: 'q1', nome: 'Nota das pastilhas', categoria: 'Nota fiscal', data: D(140), tamanho: 210000, tipo_mime: 'application/pdf' }],
  };
}
