import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../site/js/calculo.js';
import { vencimentosMG, PLANO } from '../site/js/plano.js';
const H = '2026-12-27';
const base = (x = {}) => ({ veiculo: { km_mes_estimado: 1000 }, km: [{ data: H, km: 79000 }], item: [], servico: [], servico_item: [], falha: [], vencimento: [], abastecimento: [], gasto: [], ...x });
const item = (x) => ({ id: 'i', nome: 'X', acao: 'trocar', intervalo_km: 10000, intervalo_meses: 12, aviso_km: 1000, aviso_dias: 30, ativo: true, ...x });

test('fim de mes nao transborda', () => { assert.equal(c.somaMeses('2026-01-31', 1), '2026-02-28'); assert.equal(c.somaMeses('2026-03-31', -1), '2026-02-28'); });
test('sem historico nao inventa vencimento', () => { const d = base({ item: [item()] }); assert.equal(c.situacoes(d, H)[0].estado, 'sem'); assert.equal(c.avisos(d, H).length, 0); });
test('correia vence por tempo antes do km', () => {
  const s = c.situacoes(base({ item: [item({ intervalo_km: 120000, intervalo_meses: 54, base_km: 0, base_data: '2021-03-01' })] }), H)[0];
  assert.equal(s.estado, 'vencido'); assert.equal(s.motivo, 'tempo'); assert.equal(s.proxData, '2025-09-01');
});
test('proximo, ok e vencido por km', () => {
  const f = (km) => c.situacoes(base({ item: [item({ base_km: km, base_data: '2026-10-01' })] }), H)[0].estado;
  assert.deepEqual([f(69000), f(69900), f(75000)], ['vencido', 'proximo', 'ok']);
});
test('servico registrado zera a contagem e guarda a duracao', () => {
  const it = item({ base_km: 60000, base_data: '2025-10-01' });
  const d = base({ item: [it], servico: [{ id: 's', data: '2026-12-01', km: 78500 }], servico_item: [{ id: 'z', servico_id: 's', item_id: 'i', custo: 300 }] });
  assert.equal(c.situacoes(d, H)[0].proxKm, 88500);
  assert.deepEqual(c.durabilidade(d, it).map((x) => x.km), [18500]);
});
test('ritmo medido e informado', () => {
  assert.equal(c.uso(base(), H).estimado, true);
  const u = c.uso(base({ km: [{ data: '2026-11-27', km: 77500 }, { data: H, km: 79000 }] }), H);
  assert.equal(u.kmDia, 50); assert.equal(u.estimado, false);
});
test('consumo soma parciais entre tanques cheios', () => {
  const a = (km, litros, tanque_cheio, combustivel = 'gasolina') => ({ id: km, data: H, km, litros, total: litros * 6, tanque_cheio, combustivel });
  const r = c.consumo([a(1000, 40, true), a(1200, 10, false), a(1500, 30, true), a(1800, 40, true, 'etanol')]);
  assert.equal(r.trechos[0].kml, 12.5); assert.equal(r.trechos.length, 2);
  assert.equal(r.trechos[1].combustivel, 'gasolina', 'o trecho usa o combustivel que ja estava no tanque');
});
test('etanol compensa ate o limite', () => { assert.equal(c.comparaCombustivel(4, 6, null).melhor, 'etanol'); assert.equal(c.comparaCombustivel(4.5, 6, null).melhor, 'gasolina'); });
test('previsao repete anual e separa sem custo', () => {
  const p = c.previsao(base({ item: [item({ base_km: 78000, base_data: '2026-12-01' })], vencimento: [{ id: 'v', descricao: 'IPVA', vence_em: '2027-02-15', valor: 1000, repete_meses: 12 }] }), H);
  assert.equal(p.meses[2].documentos, 1000); assert.equal(p.total, 1000); assert.deepEqual(p.semCusto, ['X']); assert.equal(p.meses.length, 12);
});
test('vencido sem pagar avisa, pago nao', () => {
  const v = { id: 'v', descricao: 'Seguro', vence_em: '2026-12-20', aviso_dias: 30 };
  assert.equal(c.avisos(base({ vencimento: [v] }), H)[0].nivel, 'vencido');
  assert.equal(c.avisos(base({ vencimento: [{ ...v, pago_em: H }] }), H).length, 0);
});
test('calendario MG por final de placa', () => {
  assert.deepEqual([1, 2, 3, 6, 8, 9, 0].map((f) => vencimentosMG(f, 80000, false)[0].vence_em.slice(8)), ['15', '15', '16', '17', '18', '19', '19']);
  assert.equal(vencimentosMG(0, 80000, false)[0].valor, 3104); assert.equal(vencimentosMG(1, null, true).length, 4);
  assert.ok(PLANO.every((p) => p.intervalo_km || p.intervalo_meses));
});
