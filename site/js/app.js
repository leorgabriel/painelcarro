import * as C from './calculo.js';
import { PLANO, SISTEMAS, vencimentosMG } from './plano.js';
import { criarNuvem, criarDemo } from './dados.js';
import { dadosDemo } from './demo.js';
import { POLO, chega, passeia } from './polo.js';
import { prepara, base64 } from './nota.js';

/* ---------- base ---------- */
const $ = (s, e = document) => e.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
class Pronto { constructor(s) { this.s = s; } toString() { return this.s; } }
const junta = (v) => (Array.isArray(v) ? v.map(junta).join('') : v instanceof Pronto ? v.s : v === false || v == null ? '' : esc(v));
const h = (p, ...v) => new Pronto(p.reduce((t, x, i) => t + x + (i < v.length ? junta(v[i]) : ''), ''));

const hojeLocal = () => new Date().toLocaleDateString('sv-SE');
const km = (n) => Math.round(n).toLocaleString('pt-BR');
const reais = (n) => (n == null ? 'sem valor' : Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
const reaisC = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const dec = (n, c = 1) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const data = (d) => (d ? d.split('-').reverse().join('/') : '');
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mesNome = (m) => `${MESES[+m.slice(5, 7) - 1]}/${m.slice(2, 4)}`;
const ha = (n) => (n <= 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${km(n)} dias`);
const duracao = (dias) => (dias < 60 ? `${dias} dias` : `${Math.round(dias / 30.44)} meses`);

const ICONES = { vencido: '<path d="M8 1.5 15 14H1z"/><path d="M8 6v4"/>', proximo: '<circle cx="8" cy="8" r="6.5"/><path d="M8 4.5V8l2.5 1.5"/>', ok: '<path d="m2 8.5 4 4 8-9"/>', sem: '<path d="M3 8h10"/>' };
// Desenhos do menu, em traco de 24 px
const FIGURAS = {
  Painel: '<path d="M4.5 18a9 9 0 1 1 15 0"/><path d="m12 14 3.5-4.5"/><circle cx="12" cy="14" r="1.2"/>',
  Peças: '<path d="M14.6 6.4a4.3 4.3 0 0 1 5.3-1l-2.7 2.7.3 1.9 1.9.3 1.9-1.9a4.3 4.3 0 0 1-6 4.8L8.6 19.9a2.15 2.15 0 0 1-3-3l6.7-6.7a4.3 4.3 0 0 1 2.3-3.8z"/>',
  Lançar: '<path d="M12 5v14M5 12h14"/>',
  Custos: '<path d="M4 20h16"/><path d="M7 16v-4M12 16V5M17 16V9"/>',
  Mais: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  Combustível: '<path d="M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M3.5 20h12M5 11h9"/><path d="M14 13h1.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
  Documentos: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
  Falhas: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4M12 17h.01"/>',
  Ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  'Ler nota com IA': '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M8.5 9.5h7M8.5 12.5h7M8.5 15.5h4"/>',
  Vencimento: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
  Gasto: '<rect x="3.5" y="6" width="17" height="13" rx="2.5"/><path d="M3.5 10.5h17M7 15h3"/>',
};
FIGURAS.Quilometragem = FIGURAS.Painel; FIGURAS.Abastecimento = FIGURAS.Combustível; FIGURAS.Serviço = FIGURAS.Peças; FIGURAS.Falha = FIGURAS.Falhas; FIGURAS.Arquivo = FIGURAS.Documentos;
const figura = (n) => new Pronto(`<svg class="fig" viewBox="0 0 24 24" aria-hidden="true">${FIGURAS[n]}</svg>`);
const ROTULO = { vencido: 'Vencido', proximo: 'Próximo', ok: 'Em dia', sem: 'Sem registro' };
const icone = (e) => new Pronto(`<svg viewBox="0 0 16 16" aria-hidden="true">${ICONES[e]}</svg>`);
const estado = (e) => h`<span class="estado ${e}">${icone(e)}${ROTULO[e]}</span>`;

const VERSAO = 7;
const E = { api: null, d: null, hoje: hojeLocal(), copia: null, filtro: 'Todas', ano: null };
let tempoRecado;
function recado(t, mal) { const r = $('#recado'); r.textContent = t; r.className = mal ? 'on mal' : 'on'; clearTimeout(tempoRecado); tempoRecado = setTimeout(() => (r.className = ''), mal ? 6500 : 3000); }
function explica(e) {
  const m = String(e?.message || e);
  if (/Invalid login/i.test(m)) return 'E-mail ou senha incorretos.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Sem conexão com a internet. Nada foi salvo.';
  if (/JWT|Sessão/i.test(m)) return 'Sua sessão terminou. Entre de novo.';
  if (/mime|exceeded|size/i.test(m)) return 'O arquivo precisa ser foto ou PDF de até 10 MB.';
  return m;
}

/* ---------- telas ---------- */
const TELAS = { painel: ['Painel', telaPainel], pecas: ['Peças', telaPecas], custos: ['Custos', telaCustos], combustivel: ['Combustível', telaCombustivel], documentos: ['Documentos', telaDocumentos], falhas: ['Falhas', telaFalhas], ajustes: ['Ajustes', telaAjustes] };
const telaAtual = () => { const t = location.hash.slice(2); return TELAS[t] ? t : 'painel'; };
const titulo = (t, p, a) => h`<div class="titulo"><div><h1>${t}</h1>${p && h`<p>${p}</p>`}</div>${a && h`<div class="acoes">${a}</div>`}</div>`;
const bt = (rot, acao, id = '', cls = '') => h`<button type="button" class="bt ${cls}" data-a="${acao}" data-id="${id}">${rot}</button>`;

function desenha(topo) {
  E.hoje = hojeLocal();
  const t = telaAtual();
  const link = ([k, [n]]) => h`<a href="#/${k}" ${k === t ? new Pronto('aria-current="page"') : ''}>${n}</a>`;
  const l = Object.entries(TELAS), cel = (k) => h`<a href="#/${k}" ${k === t ? new Pronto('aria-current="page"') : ''}>${figura(TELAS[k][0])}<span>${TELAS[k][0]}</span></a>`;
  $('#app').innerHTML = h`
    <header class="topo"><span class="marca">Polo TSI</span><nav aria-label="Principal">${l.map(link)}</nav>${bt('Lançar', 'lancar', '', 'cheio')}</header>
    ${E.api.demo && h`<div class="faixa"><span>Dados de exemplo. Nada do que você mudar aqui fica salvo.</span><a class="link" href="./">Usar com os meus dados</a></div>`}
    ${E.copia && h`<div class="faixa"><span>Sem conexão. Mostrando a cópia de ${new Date(E.copia).toLocaleString('pt-BR')}.</span><button class="link" data-a="tentar">Tentar de novo</button></div>`}
    <main id="principal">${TELAS[t][1]()}</main>
    <nav class="barra" aria-label="Principal no celular">${cel('painel')}${cel('pecas')}<button class="mais" data-a="lancar" aria-label="Lançar">${figura('Lançar')}</button>${cel('custos')}<button data-a="mais" ${!['painel', 'pecas', 'custos'].includes(t) ? new Pronto('aria-current="page"') : ''}>${figura('Mais')}<span>Mais</span></button></nav>`.s;
  document.title = `${TELAS[t][0]} · Polo`;
  const r = $('.regua'); if (r) r.scrollLeft = 0;
  // Entra andando ao abrir o painel ou quando o km muda, nao a cada redesenho.
  if (r) { const k = E.d ? C.uso(E.d, E.hoje).km : null; if (k !== E.kmVisto) chega($('.carro')); E.kmVisto = k; }
  if (topo) scrollTo(0, 0);
}

function regua(u, sits) {
  const W = 1080, ini = Math.floor((u.km - 2000) / 1000) * 1000, fim = ini + 18000;
  const x = (k) => ((k - ini) / (fim - ini)) * W, pc = (p) => `${((p / W) * 100).toFixed(3)}%`;
  let pinos = [];
  for (const s of sits) {
    if (s.estado === 'sem') continue;
    const porKm = s.motivo === 'km' && s.proxKm != null;
    const pos = porKm ? s.proxKm : u.km + (s.diasRestantes ?? 0) * u.kmDia;
    if (pos > fim - 300) continue;
    pinos.push({ x: Math.max(x(pos), 18), nome: s.item.nome, sub: porKm ? `${km(s.proxKm)} km` : data(s.proxData), cls: s.estado, a: 'peca', id: s.item.id });
  }
  for (const v of E.d.vencimento) {
    if (v.pago_em) continue;
    const pos = u.km + C.diasEntre(E.hoje, v.vence_em) * u.kmDia;
    if (pos < fim - 300) pinos.push({ x: Math.max(x(pos), 18), nome: v.descricao, sub: data(v.vence_em), cls: v.vence_em < E.hoje ? 'vencido' : C.diasEntre(E.hoje, v.vence_em) <= v.aviso_dias ? 'proximo' : 'ok', a: 'vencimento', id: v.id });
  }
  for (const p of pinos) { p.w = Math.max(p.nome.length * 7.6, 84) + 22; p.esq = p.x; }
  let fora = pinos.length;
  pinos = pinos.filter((p) => p.x + p.w <= W).sort((a, b) => a.x - b.x);
  // Escada: quem vem antes desce mais. Assim nenhuma haste corta o nome de outra peça.
  const degraus = () => { for (let i = pinos.length - 1; i >= 0; i--) { const p = pinos[i]; p.t = 0; for (let j = i + 1; j < pinos.length; j++) if (pinos[j].x < p.x + p.w) p.t = Math.max(p.t, pinos[j].t + 1); } return Math.max(-1, ...pinos.map((p) => p.t)); };
  let fundo = degraus();
  while (fundo > 4) {
    // sai da régua o item em dia que mais disputa espaço; vencidos e próximos ficam sempre
    const disputa = (p) => pinos.filter((q) => q !== p && q.x < p.x + p.w && p.x < q.x + q.w).length;
    const c = pinos.filter((p) => p.cls === 'ok' && disputa(p)).sort((a, b) => disputa(b) - disputa(a))[0];
    if (!c) break;
    pinos = pinos.filter((p) => p !== c); fundo = degraus();
  }
  fora -= pinos.length;
  const alt = (fundo + 1) * 50 + 20, risca = [];
  for (let k = ini; k <= fim; k += 250) if (k > ini && k < fim) risca.push(h`<i class="t ${k % 1000 === 0 ? 'g' : ''}" style="left:${pc(x(k))}">${k % 2000 === 0 && (k < u.km - 700 || k > u.km + 2100) && h`<span>${km(k)}</span>`}</i>`);
  return h`<div class="regua" tabindex="0" role="group" aria-label="Próximas trocas na escala de quilometragem">
    <div class="pista"><button type="button" class="carro" data-a="passeio" aria-label="Dar uma volta com o Polo" style="left:max(8px, calc(${pc(x(u.km))} - 158px))">${new Pronto(POLO)}</button></div>
    <div class="fita" style="height:${74 + alt}px">
      <div class="metal">${risca}<div class="hoje" style="left:${pc(x(u.km))}"><b>Hoje, ${km(u.km)} km</b></div></div>
      ${pinos.map((p) => h`<i class="haste ${p.cls}" style="left:${pc(p.x)};height:${p.t * 50 + 54}px"></i>`)}
      ${pinos.map((p) => h`<button class="pino ${p.cls}" data-a="${p.a}" data-id="${p.id}" style="left:${pc(p.esq)};margin-top:${p.t * 50 + 12}px;padding-left:9px;background:var(--fundo);margin-left:1px"><strong>${p.nome}</strong><span>${p.sub}</span></button>`)}
    </div></div>
    <p class="legenda" style="margin-top:10px"><span class="vencido"><i></i>Vencido</span><span class="proximo"><i></i>Próximo</span><span class="ok"><i></i>Em dia</span><span>Prazos por data entram na posição estimada pelo seu ritmo de uso.</span>${fora > 0 && h`<a href="#/pecas">Mais ${fora} em dia nesta faixa</a>`}</p>`;
}

function telaPainel() {
  const d = E.d, u = C.uso(d, E.hoje), sits = C.situacoes(d, E.hoje), av = C.avisos(d, E.hoje), r = C.resumo12m(d, E.hoje);
  const sem = sits.filter((s) => s.estado === 'sem').length, prev = C.previsao(d, E.hoje), abertas = d.falha.filter((f) => f.situacao !== 'resolvida');
  const botao = { item: ['Registrar', 'servico-item'], vencimento: ['Pagar', 'pagar'], falha: ['Abrir', 'falha'], garantia: ['Abrir', 'servico'] };
  const prox = prev.meses.slice(0, 3);
  return h`
  <div class="odometro">
    <div><h1 class="km">${km(u.km)}<small>km</small></h1>
      <p class="lido"><span>Leitura ${u.data === E.hoje ? 'de hoje' : `de ${data(u.data)}, ${ha(u.dias)}`}${u.dias > 6 && `. Hoje deve estar perto de ${km(u.kmHoje)} km`}</span>${bt('Atualizar km', 'novo-km')}</p></div>
    <dl class="medidas">
      <div><dt>Ritmo ${u.estimado ? 'informado' : 'medido'}</dt><dd>${km(u.kmDia * 30.44)} km/mês</dd></div>
      <div><dt>Últimos 12 meses</dt><dd>${reaisC(r.total)}</dd></div>
      <div><dt>Custo por km</dt><dd>${r.porKm == null ? 'sem dados' : reais(r.porKm)}</dd></div>
    </dl>
  </div>
  ${regua(u, sits)}
  ${sem > 0 && h`<section><h2>${sem === 1 ? '1 item sem registro' : `${sem} itens sem registro`}</h2><p class="suave" style="margin:6px 0 14px;max-width:66ch">Sem saber quando foi a última troca, o painel não tem como calcular a próxima. Um valor aproximado já ajuda.</p>${bt('Preencher histórico', 'historico', '', 'cheio')}</section>`}
  <div class="dupla">
    <section><header><h2>Precisa de atenção</h2>${av.length > 0 && h`<span class="mini">${av.length} ${av.length === 1 ? 'aviso' : 'avisos'}</span>`}</header>
      ${av.length ? h`<ul class="lista l-aviso">${av.map((a) => h`<li><span class="marcador ${a.nivel}" title="${ROTULO[a.nivel]}">${icone(a.nivel)}</span><div class="txt"><strong>${a.titulo}</strong><p>${a.detalhe}${a.valor != null && `, ${reais(a.valor)}`}</p></div>${bt(botao[a.tipo][0], botao[a.tipo][1], a.id)}</li>`)}</ul>`
        : h`<p class="vazio">Nada vencido nem perto de vencer entre os itens com registro.</p>`}
    </section>
    <div>
      <section><header><h2>Próximos meses</h2><a class="mini" href="#/custos">Ver 12 meses</a></header>
        <ul class="lista l-par">${prox.map((m) => h`<li><div class="txt"><strong>${mesNome(m.mes)}</strong><p>${m.eventos.length ? m.eventos.slice(0, 3).map((e) => e.nome).join(', ') + (m.eventos.length > 3 ? ` e mais ${m.eventos.length - 3}` : '') : 'Nada previsto'}</p></div><span class="num">${reaisC(m.total)}</span></li>`)}</ul></section>
      <section><header><h2>Falhas abertas</h2>${bt('Anotar falha', 'nova-falha')}</header>
        ${abertas.length ? h`<ul class="lista l-par">${abertas.map(linhaFalha)}</ul>` : h`<p class="vazio">Nenhuma falha aberta.</p>`}</section>
    </div>
  </div>`;
}

function linhaPeca(s) {
  const p = s.uso == null ? 0 : Math.min(100, Math.round(s.uso * 100));
  return h`<li><div class="txt"><button class="abre" data-a="peca" data-id="${s.item.id}">${s.item.nome}</button><p>${s.ultima.km != null || s.ultima.data ? `Última: ${[s.ultima.data && data(s.ultima.data), s.ultima.km != null && `${km(s.ultima.km)} km`].filter(Boolean).join(', ')}` : s.item.acao === 'verificar' ? 'Item de verificação' : 'Item de troca'}</p></div>
    <div class="desgaste ${s.estado}" role="img" aria-label="${s.uso == null ? 'Sem registro' : `${Math.round(s.uso * 100)}% do intervalo usado`}"><i style="width:${p}%"></i></div>
    <div class="prazo">${estado(s.estado)}<p class="mini">${s.estado === 'sem' ? 'Informe a última vez' : C.textoPrazoItem(s)}</p></div>${bt('Registrar', 'servico-item', s.item.id)}</li>`;
}
function telaPecas() {
  const s = C.situacoes(E.d, E.hoje), sem = s.filter((x) => x.estado === 'sem').length;
  const l = E.filtro === 'Todas' ? s : s.filter((x) => x.item.sistema === E.filtro);
  const serv = [...E.d.servico].sort((a, b) => b.data.localeCompare(a.data)), inativos = E.d.item.filter((i) => !i.ativo);
  const dur = E.d.item.map((i) => ({ i, l: C.durabilidade(E.d, i) })).filter((x) => x.l.length);
  return h`${titulo('Peças e manutenção', 'A barra mostra quanto do intervalo já foi usado, por km ou por tempo, o que chegar primeiro.', [bt('Novo item', 'novo-item'), bt('Ler nota', 'ler-nota'), bt('Registrar serviço', 'novo-servico', '', 'cheio')])}
  ${sem > 0 && h`<div class="faixa" style="margin:0 0 24px"><span>${sem} ${sem === 1 ? 'item ainda não tem' : 'itens ainda não têm'} registro da última vez.</span><button class="link" data-a="historico">Preencher histórico</button></div>`}
  <div class="filtros" style="margin-bottom:18px">${['Todas', ...SISTEMAS.filter((x) => s.some((y) => y.item.sistema === x))].map((f) => h`<button data-a="filtro" data-id="${f}" aria-pressed="${f === E.filtro}">${f}</button>`)}</div>
  <ul class="lista l-peca">${l.map(linhaPeca)}</ul>
  ${inativos.length > 0 && h`<details><summary>Itens desativados (${inativos.length})</summary><ul class="lista l-par">${inativos.map((i) => h`<li><span>${i.nome}</span>${bt('Editar', 'editar-item', i.id)}</li>`)}</ul></details>`}
  <div class="dupla"><section><header><h2>Serviços feitos</h2></header>
    ${serv.length ? h`<ul class="lista l-par">${serv.map((x) => { const it = E.d.servico_item.filter((i) => i.servico_id === x.id); const t = Number(x.mao_de_obra) + it.reduce((a, i) => a + Number(i.custo), 0); return h`<li><div class="txt"><button class="abre" data-a="servico" data-id="${x.id}">${it.map((i) => i.nome).join(', ') || 'Serviço sem peças'}</button><p>${data(x.data)}, ${km(x.km)} km${x.oficina && `, ${x.oficina}`}</p></div><span class="num">${reais(t)}</span></li>`; })}</ul>`
      : h`<p class="vazio">Nenhum serviço registrado. Ao registrar uma troca, a contagem da peça recomeça sozinha.</p>`}</section>
  <section><header><h2>Quanto cada peça durou</h2></header>
    ${dur.length ? h`<ul class="lista l-par">${dur.flatMap(({ i, l }) => l.map((x) => h`<li><div class="txt"><strong>${i.nome}</strong><p>${x.marca || 'Marca não informada'}, até ${data(x.ate)}</p></div><div class="dir num">${km(x.km)} km<p class="mini">${duracao(x.dias)}</p></div></li>`))}</ul>`
      : h`<p class="vazio">Aparece a partir da segunda troca da mesma peça, com a marca usada para você comparar.</p>`}</section></div>`;
}

const SERIES = [['combustivel', 'Combustível'], ['manutencao', 'Manutenção'], ['documentos', 'Documentos']];
function passoBonito(max) { const b = 10 ** Math.floor(Math.log10(max || 1)); return [0.25, 0.5, 1, 2, 2.5, 5].map((f) => f * b).find((p) => max / p <= 4.2) || b * 5; }
function grafPrevisao(p) {
  const W = 960, H = 280, x0 = 62, y0 = 236, max = Math.max(...p.meses.map((m) => m.total), 100), passo = passoBonito(max), topo = Math.ceil(max / passo) * passo, y = (v) => y0 - (v / topo) * 206, lar = (W - x0) / 12;
  const g = []; for (let v = 0; v <= topo + 1e-6; v += passo) g.push(`<line class="grade" x1="${x0}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${x0 - 10}" y="${y(v) + 4}" text-anchor="end">${km(v)}</text>`);
  const maior = p.meses.reduce((a, m) => (m.total > a.total ? m : a));
  const b = p.meses.map((m, i) => {
    const cx = x0 + lar * (i + 0.5); let base = 0; const at = SERIES.filter(([k]) => m[k] > 0);
    const seg = at.map(([k], j) => { const a = y(base), t = y(base + m[k]); base += m[k]; const fim = j === at.length - 1, alt = Math.max(1, a - t - (j ? 2 : 0)), r = fim ? Math.min(4, alt) : 0; return `<path fill="var(--g-${k})" d="M${cx - 12} ${t + alt}V${t + r}q0-${r} ${r}-${r}h${24 - 2 * r}q${r} 0 ${r} ${r}V${t + alt}z"/>`; }).join('');
    const txt = `${mesNome(m.mes)}: ${reais(m.total)}\n` + SERIES.map(([k, n]) => `${n}: ${reais(m[k])}`).join('\n') + (m.eventos.length ? '\n\n' + m.eventos.map((e) => e.nome).join(', ') : '');
    return `${seg}${m === maior && m.total ? `<text x="${cx}" y="${y(m.total) - 8}" text-anchor="middle" style="fill:var(--texto)">${km(m.total)}</text>` : ''}<text x="${cx}" y="${y0 + 24}" text-anchor="middle">${mesNome(m.mes)}</text><rect class="alvo" tabindex="0" role="img" aria-label="${esc(txt)}" data-dica="${esc(txt)}" x="${cx - lar / 2}" y="10" width="${lar}" height="${y0 + 26}"/>`;
  });
  return new Pronto(`<div class="graf"><svg viewBox="0 0 ${W} ${H}">${g.join('')}${b.join('')}</svg></div>`);
}
function telaCustos() {
  const p = C.previsao(E.d, E.hoje), r = C.resumo12m(E.d, E.hoje), tudo = C.gastos(E.d), anos = [...new Set(tudo.map((g) => g.data.slice(0, 4)))];
  if (!anos.includes(E.ano)) E.ano = anos[0];
  const l = tudo.filter((g) => g.data.startsWith(E.ano)), grupos = {}; r.lista.forEach((g) => (grupos[g.grupo] = (grupos[g.grupo] || 0) + g.valor));
  const gs = Object.entries(grupos).sort((a, b) => b[1] - a[1]), mx = gs[0]?.[1] || 1;
  return h`${titulo('Custos', null, [bt('Adicionar gasto', 'novo-gasto', '', 'cheio')])}
  <dl class="numeros"><div><dt>Gasto nos últimos 12 meses</dt><dd>${reaisC(r.total)}</dd></div><div><dt>Custo por km rodado</dt><dd>${r.porKm == null ? h`<small>precisa de 300 km registrados</small>` : reais(r.porKm)}</dd></div><div><dt>Previsto para 12 meses</dt><dd>${reaisC(p.total)}</dd></div></dl>
  <section><header><h2>Previsão mês a mês, em reais</h2><p class="legenda">${SERIES.map(([k, n]) => h`<span style="--cor:var(--g-${k})"><i></i>${n}</span>`)}</p></header>
    ${grafPrevisao(p)}
    <p class="mini" style="margin-top:12px;max-width:80ch">Itens vencidos entram no mês atual. ${p.combustivelMes == null ? 'O combustível entra quando houver uns 20 dias de abastecimentos. ' : ''}${p.semCusto.length > 0 ? `Ainda sem valor, e fora da soma: ${p.semCusto.join(', ')}.` : ''}</p>
    <details><summary>Ver em tabela</summary><div class="rolar"><table><thead><tr><th>Mês</th>${SERIES.map(([, n]) => h`<th class="n">${n}</th>`)}<th class="n">Total</th><th>O que entra</th></tr></thead><tbody>${p.meses.map((m) => h`<tr><td>${mesNome(m.mes)}</td>${SERIES.map(([k]) => h`<td class="n">${reais(m[k])}</td>`)}<td class="n">${reais(m.total)}</td><td>${m.eventos.map((e) => e.nome).join(', ')}</td></tr>`)}</tbody></table></div></details></section>
  <div class="dupla"><section><header><h2>Lançamentos</h2>${anos.length > 1 && h`<div class="filtros">${anos.map((a) => h`<button data-a="ano" data-id="${a}" aria-pressed="${a === E.ano}">${a}</button>`)}</div>`}</header>
    ${l.length ? h`<ul class="lista l-par">${l.map((g) => h`<li><div class="txt"><button class="abre" data-a="${{ servico: 'servico', abastecimento: 'abastecimento', vencimento: 'vencimento', gasto: 'gasto' }[g.tabela]}" data-id="${g.id}">${g.descricao}</button><p>${data(g.data)}, ${g.grupo}</p></div><span class="num">${reais(g.valor)}</span></li>`)}</ul>` : h`<p class="vazio">Nenhum gasto ainda. Abastecimentos, serviços e contas pagas aparecem aqui automaticamente.</p>`}</section>
  <section><header><h2>Para onde foi, em 12 meses</h2></header>${gs.length ? h`<div class="barras">${gs.map(([n, v]) => h`<div><span>${n}</span><span class="num">${reais(v)}</span><i style="--w:${((v / mx) * 100).toFixed(1)}%"></i></div>`)}</div>` : h`<p class="vazio">Sem gastos no período.</p>`}</section></div>`;
}

function grafConsumo(t) {
  const W = 960, H = 250, x0 = 46, y0 = 206, v = t.map((x) => x.kml), lo = Math.max(0, Math.floor(Math.min(...v)) - 1), hi = Math.ceil(Math.max(...v)) + 1, y = (k) => y0 - ((k - lo) / (hi - lo)) * 180, x = (i) => x0 + 24 + i * ((W - x0 - 80) / Math.max(1, t.length - 1));
  const passo = hi - lo > 6 ? 2 : 1, g = []; for (let k = lo; k <= hi; k += passo) g.push(`<line class="grade" x1="${x0}" x2="${W}" y1="${y(k)}" y2="${y(k)}"/><text x="${x0 - 10}" y="${y(k) + 4}" text-anchor="end">${k}</text>`);
  const cada = Math.ceil(t.length / 10), lar = t.length > 1 ? x(1) - x(0) : 80;
  const pts = t.map((p, i) => { const txt = `${data(p.data)}: ${dec(p.kml)} km/l\n${km(p.km)} km com ${dec(p.litros)} l\n${{ gasolina: 'Gasolina', etanol: 'Etanol', mistura: 'Mistura' }[p.combustivel]}`; const et = p.combustivel === 'etanol'; return `<circle cx="${x(i)}" cy="${y(p.kml)}" r="5" fill="${et ? 'var(--fundo)' : 'var(--g-combustivel)'}" stroke="${et ? 'var(--g-combustivel)' : 'var(--fundo)'}" stroke-width="2"/>${i % cada === 0 ? `<text x="${x(i)}" y="${y0 + 24}" text-anchor="middle">${data(p.data).slice(0, 5)}</text>` : ''}<rect class="alvo" tabindex="0" role="img" aria-label="${txt}" data-dica="${txt}" x="${x(i) - lar / 2}" y="10" width="${lar}" height="${y0 + 20}"/>`; });
  return new Pronto(`<div class="graf"><svg viewBox="0 0 ${W} ${H}">${g.join('')}<polyline fill="none" stroke="var(--g-combustivel)" stroke-width="2" stroke-linejoin="round" points="${t.map((p, i) => `${x(i)},${y(p.kml)}`).join(' ')}"/>${pts.join('')}</svg></div>`);
}
function telaCombustivel() {
  const c = C.consumo(E.d.abastecimento), t = c.trechos.slice(-24), l = [...E.d.abastecimento].sort((a, b) => b.km - a.km), por = new Map(c.trechos.map((x) => [x.id, x]));
  const ult = l[0], aut = c.media && E.d.veiculo.tanque_litros ? c.media * E.d.veiculo.tanque_litros : null;
  return h`${titulo('Combustível', null, [bt('Registrar abastecimento', 'novo-abastecimento', '', 'cheio')])}
  <dl class="numeros"><div><dt>Média com gasolina</dt><dd>${c.gasolina ? h`${dec(c.gasolina)} <small>km/l</small>` : h`<small>sem dados</small>`}</dd></div><div><dt>Média com etanol</dt><dd>${c.etanol ? h`${dec(c.etanol)} <small>km/l</small>` : h`<small>sem dados</small>`}</dd></div><div><dt>Autonomia com tanque cheio</dt><dd>${aut ? h`${km(aut)} <small>km</small>` : h`<small>sem dados</small>`}</dd></div></dl>
  <section><header><h2>Etanol ou gasolina?</h2></header><div class="compara"><label class="campo">Etanol, R$ por litro<input id="p-e" inputmode="decimal" placeholder="4,19"></label><label class="campo">Gasolina, R$ por litro<input id="p-g" inputmode="decimal" placeholder="6,09"></label><output id="p-r" for="p-e p-g" class="suave">Digite os dois preços do posto.</output></div></section>
  <section><header><h2>Consumo em km/l</h2>${t.length > 1 && h`<p class="legenda">Ponto cheio: gasolina ou mistura. Ponto vazado: etanol.</p>`}</header>
    ${t.length > 1 ? grafConsumo(t) : h`<p class="vazio">O gráfico aparece depois de três tanques cheios. O cálculo usa os litros entre um tanque cheio e o seguinte.</p>`}</section>
  <section><header><h2>Abastecimentos</h2>${ult && h`<span class="mini">Último preço: ${reais(ult.total / ult.litros)} por litro</span>`}</header>
    ${l.length ? h`<ul class="lista l-par">${l.map((a) => h`<li><div class="txt"><button class="abre" data-a="abastecimento" data-id="${a.id}">${data(a.data)}, ${km(a.km)} km</button><p>${dec(a.litros, 2)} l de ${a.combustivel} a ${reais(a.total / a.litros)}${!a.tanque_cheio && ', parcial'}${a.posto && `, ${a.posto}`}</p></div><div class="dir num">${reais(a.total)}<p class="mini">${por.has(a.id) ? `${dec(por.get(a.id).kml)} km/l` : ''}</p></div></li>`)}</ul>` : h`<p class="vazio">Nenhum abastecimento ainda.</p>`}</section>`;
}

const TIPOS_V = { ipva: 'IPVA', licenciamento: 'Licenciamento', seguro: 'Seguro', multa: 'Multa', garantia: 'Garantia', outro: 'Outro' };
const CONSULTAS = [
  ['Senatran', 'Infrações, recall e CRLV, com a conta gov.br', 'https://portalservicos.senatran.serpro.gov.br/'],
  ['Detran MG', 'Situação do veículo, multas e licenciamento', 'https://detran.mg.gov.br/'],
  ['Secretaria da Fazenda de MG', 'Valor e guia do IPVA', 'https://www.fazenda.mg.gov.br/empresas/impostos/ipva/'],
];
function telaDocumentos() {
  const v = [...E.d.vencimento].sort((a, b) => a.vence_em.localeCompare(b.vence_em)), pend = v.filter((x) => !x.pago_em), pagos = v.filter((x) => x.pago_em).reverse(), arq = [...E.d.arquivo].sort((a, b) => b.data.localeCompare(a.data));
  return h`${titulo('Documentos e vencimentos', 'IPVA, licenciamento, seguro, multas e os comprovantes do carro.', [bt('Guardar arquivo', 'novo-arquivo'), bt('Novo vencimento', 'novo-vencimento', '', 'cheio')])}
  <section style="margin-top:0"><header><h2>A pagar</h2></header>${pend.length ? h`<ul class="lista l-aviso">${pend.map((x) => { const n = C.diasEntre(E.hoje, x.vence_em), e = n < 0 ? 'vencido' : n <= x.aviso_dias ? 'proximo' : 'ok'; return h`<li><span class="marcador ${e}" title="${ROTULO[e]}">${icone(e)}</span><div class="txt"><button class="abre" data-a="vencimento" data-id="${x.id}">${x.descricao}</button><p>${data(x.vence_em)}, ${C.textoDias(n)}${x.data_estimada && ' (data estimada)'}. ${x.valor == null ? 'Sem valor informado' : reais(x.valor)}</p></div>${bt('Pagar', 'pagar', x.id)}</li>`; })}</ul>` : h`<p class="vazio">Nada pendente.</p>`}
  <p class="mini" style="margin-top:12px;max-width:76ch">Datas de IPVA e licenciamento de 2027 conforme o calendário de Minas Gerais divulgado em dezembro de 2026. Para os anos seguintes, o painel repete a data como estimativa até você confirmar.</p></section>
  <div class="dupla"><section><header><h2>Arquivos</h2></header>${arq.length ? h`<ul class="lista l-par">${arq.map((a) => h`<li><div class="txt"><button class="abre" data-a="abrir-arquivo" data-id="${a.id}">${a.nome}</button><p>${a.categoria}, ${data(a.data)}</p></div>${bt('Editar', 'arquivo', a.id)}</li>`)}</ul>` : h`<p class="vazio">Guarde aqui fotos de notas fiscais, a apólice do seguro e o CRLV. Só a sua conta consegue abrir.</p>`}</section>
  <section><header><h2>Já pagos</h2></header>${pagos.length ? h`<ul class="lista l-par">${pagos.map((x) => h`<li><div class="txt"><button class="abre" data-a="vencimento" data-id="${x.id}">${x.descricao}</button><p>Pago em ${data(x.pago_em)}</p></div><span class="num">${reais(x.valor_pago ?? x.valor)}</span></li>`)}</ul>` : h`<p class="vazio">Nenhum pagamento registrado.</p>`}</section></div>
  <section><header><h2>Consultas oficiais</h2></header><p class="suave" style="max-width:70ch;margin-bottom:14px">Multas, débitos e recall só aparecem nos sites do governo e da fábrica, com a placa, o Renavam ou o chassi. O painel não envia seus dados a eles.</p><ul class="lista l-par">${CONSULTAS.map(([n, d, u]) => h`<li><div class="txt"><strong>${n}</strong><p>${d}</p></div><a class="bt" href="${u}" target="_blank" rel="noopener noreferrer">Abrir</a></li>`)}</ul></section>`;
}

const GRAV = { baixa: 'Leve', media: 'Média', alta: 'Grave' }, SITF = { aberta: 'Aberta', observando: 'Em observação', resolvida: 'Resolvida' };
const linhaFalha = (f) => h`<li><div class="txt"><button class="abre" data-a="falha" data-id="${f.id}">${f.titulo}</button><p>${GRAV[f.gravidade]}, ${SITF[f.situacao].toLowerCase()}, desde ${data(f.data)}</p></div>${f.codigo_obd && h`<span class="num mini">${f.codigo_obd}</span>`}</li>`;
function telaFalhas() {
  const l = [...E.d.falha].sort((a, b) => b.data.localeCompare(a.data)), ab = l.filter((f) => f.situacao !== 'resolvida'), re = l.filter((f) => f.situacao === 'resolvida');
  return h`${titulo('Falhas e sintomas', 'Anote barulhos, luzes no painel e comportamentos estranhos. A data e o km ajudam o mecânico a achar a causa.', [bt('Anotar falha', 'nova-falha', '', 'cheio')])}
  <section style="margin-top:0"><header><h2>Em aberto</h2></header>${ab.length ? h`<ul class="lista l-par">${ab.map((f) => h`<li><div class="txt"><button class="abre" data-a="falha" data-id="${f.id}">${f.titulo}</button><p>${GRAV[f.gravidade]}, ${SITF[f.situacao].toLowerCase()}. ${data(f.data)}${f.km != null && `, ${km(f.km)} km`}${f.codigo_obd && `, código ${f.codigo_obd}`}</p>${f.descricao && h`<p>${f.descricao}</p>`}</div>${bt('Resolver', 'resolver', f.id)}</li>`)}</ul>` : h`<p class="vazio">Nenhuma falha aberta.</p>`}</section>
  ${re.length > 0 && h`<section><header><h2>Resolvidas</h2></header><ul class="lista l-par">${re.map((f) => h`<li><div class="txt"><button class="abre" data-a="falha" data-id="${f.id}">${f.titulo}</button><p>${f.solucao || 'Solução não informada'}</p></div><span class="num mini">${data(f.resolvida_em)}</span></li>`)}</ul></section>`}`;
}

const podePush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function telaAjustes() {
  const v = E.d.veiculo, ks = [...E.d.km].sort((a, b) => b.data.localeCompare(a.data) || b.km - a.km);
  return h`${titulo('Ajustes')}
  <div class="dupla"><div>
    <section style="margin-top:0"><header><h2>Carro</h2>${bt('Editar', 'carro')}</header><ul class="lista l-par">${[['Modelo', `${v.modelo}, ${v.ano}`], ['Final da placa', v.final_placa ?? 'não informado'], ['Tanque', v.tanque_litros ? `${dec(v.tanque_litros, 0)} litros` : 'não informado'], ['Valor de mercado', v.valor_mercado == null ? 'não informado' : reaisC(v.valor_mercado)], ['Ritmo informado', `${km(v.km_mes_estimado)} km por mês`]].map(([a, b]) => h`<li><span class="suave">${a}</span><span>${b}</span></li>`)}</ul></section>
    <section><header><h2>Avisos</h2></header><ul class="lista l-par">
      <li><div class="txt"><strong>Notificação neste aparelho</strong><p id="push-estado">${podePush() ? 'Verificando…' : 'No iPhone, adicione o painel à Tela de Início e abra por lá.'}</p></div>${podePush() && bt('Ativar', 'push')}</li>
      <li><div class="txt"><strong>E-mail</strong><p>${v.aviso_email ? 'Ligado, para o e-mail da sua conta' : 'Desligado'}</p></div>${bt(v.aviso_email ? 'Desligar' : 'Ligar', 'email')}</li>
      <li><div class="txt"><strong>Testar avisos</strong><p>Envia agora uma mensagem pelos canais ligados.</p></div>${bt('Enviar teste', 'testar')}</li></ul></section>
  </div><div>
    <section style="margin-top:0"><header><h2>Seus dados</h2></header><p class="suave">Baixe uma cópia de tudo que está registrado, menos os arquivos anexados.</p><div class="acoes" style="margin-top:14px">${bt('Baixar cópia', 'exportar')}${!E.api.demo && bt('Sair da conta', 'sair')}</div></section>
    <section><header><h2>Leituras de km</h2>${bt('Nova leitura', 'novo-km')}</header><ul class="lista l-par">${ks.slice(0, 30).map((k) => h`<li><button class="abre num" data-a="km" data-id="${k.id}">${km(k.km)} km</button><span class="mini">${data(k.data)}</span></li>`)}</ul></section>
  </div></div><p class="mini" style="margin-top:48px">Imagem do carro adaptada de <a href="https://commons.wikimedia.org/wiki/File:2019_Volkswagen_Polo_SEL_TSI_-_999cc_1.0_(115PS)_Petrol_-_Flash_Red_-_03-2024,_Side.jpg" target="_blank" rel="noopener noreferrer">foto de Harvey Bold</a>, <a href="https://creativecommons.org/licenses/by/4.0" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.<br>Versão ${VERSAO} do painel.</p>`;
}

/* ---------- formularios ---------- */
const folha = $('#folha');
function abre(tit, corpo, larga) {
  folha.className = larga ? 'larga' : '';
  folha.innerHTML = h`<div class="cab"><h2 id="folha-titulo" tabindex="-1" autofocus>${tit}</h2><button type="button" class="fechar" data-a="fechar" aria-label="Fechar">×</button></div>${corpo}`.s;
  if (!folha.open) folha.showModal();
  folha.scrollTop = 0;
}
const fecha = () => folha.open && folha.close();

function campo(c, v) {
  const val = v?.[c.n] ?? c.v ?? '', id = 'c-' + c.n, a = new Pronto(`id="${id}" name="${c.n}"${c.obr ? ' required' : ''}`);
  if (c.t === 'check') return h`<label class="check campo todo" style="display:flex"><input type="checkbox" ${a} ${val ? new Pronto('checked') : ''}>${c.r}</label>`;
  let i;
  if (c.t === 'sel') i = h`<select ${a}>${(Array.isArray(c.op) ? c.op.map((o) => [o, o]) : Object.entries(c.op)).map(([k, n]) => h`<option value="${k}" ${String(val) === k ? new Pronto('selected') : ''}>${n}</option>`)}</select>`;
  else if (c.t === 'area') i = h`<textarea ${a}>${val}</textarea>`;
  else if (c.t === 'data') i = h`<input type="date" ${a} value="${val}" ${c.passado ? new Pronto(`max="${E.hoje}"`) : ''}>`;
  else if (c.t === 'arq') i = h`<input type="file" ${a} accept="image/jpeg,image/png,image/webp,image/heic,application/pdf">`;
  else if (['int', 'moeda', 'dec'].includes(c.t)) i = h`<input ${a} inputmode="${c.t === 'int' ? 'numeric' : 'decimal'}" autocomplete="off" value="${val === '' ? '' : c.t === 'int' ? (c.puro ? val : km(val)) : c.t === 'moeda' ? dec(val, 2) : String(val).replace('.', ',')}">`;
  else i = h`<input ${a} maxlength="160" autocomplete="off" value="${val}" placeholder="${c.ph ?? ''}">`;
  return h`<div class="campo ${c.todo || c.t === 'area' ? 'todo' : ''}"><label for="${id}">${c.r}${!c.obr && c.t !== 'sel' && h` <span class="suave">(opcional)</span>`}</label>${i}${c.d && h`<small>${c.d}</small>`}</div>`;
}
export function numero(s, tipo) {
  s = String(s).trim().replace(/^R\$\s*/, ''); if (!s) return null;
  if (tipo === 'int') s = s.replace(/[.\s]/g, '');
  else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (tipo === 'moeda' && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d+(\.\d+)?$/.test(s) || (tipo === 'int' && s.includes('.'))) throw new Error(`Não entendi o número "${s}".`);
  return Number(s);
}
function le(form, campos) {
  const o = {};
  for (const c of campos) {
    const el = form.elements[c.n]; if (!el) continue;
    if (c.t === 'check') o[c.n] = el.checked;
    else if (c.t === 'arq') o[c.n] = el.files[0] || null;
    else if (['int', 'moeda', 'dec'].includes(c.t)) o[c.n] = numero(el.value, c.t);
    else o[c.n] = el.value.trim() || null;
    if (c.passado && o[c.n] > E.hoje) throw new Error('A data não pode ser no futuro.');
  }
  return o;
}
function formulario({ tit, campos, v, texto, salvar, rot = 'Salvar', apagar, larga, extra, antes, depois, pular }) {
  abre(tit, h`<form class="corpo">${texto && h`<p class="suave">${texto}</p>`}${antes}<div class="campos">${campos.map((c) => campo(c, v))}</div>${extra}<p class="erro" role="alert" hidden></p>
    <div class="pe">${apagar && h`<button type="button" class="bt perigo esq" data-apagar>Apagar</button>`}${pular ? h`<button type="button" class="bt" data-pular>Pular</button>` : h`<button type="button" class="bt" data-a="fechar">Cancelar</button>`}<button class="bt cheio">${rot}</button></div></form>`, larga);
  if (pular) $('[data-pular]', folha).onclick = () => { fecha(); pular(); };
  const f = $('form', folha), er = $('.erro', f), falha = (e) => { er.textContent = explica(e); er.hidden = false; er.scrollIntoView({ block: 'nearest' }); };
  f.onsubmit = async (ev) => {
    ev.preventDefault(); er.hidden = true; const b = $('.pe .cheio', f); if (b.disabled) return; b.disabled = true;
    try { const msg = await salvar(le(f, campos), f); fecha(); recado(msg || 'Salvo'); await recarrega(); } catch (e) { falha(e); return; } finally { b.disabled = false; }
    if (depois) try { await depois(); } catch (e) { recado(explica(e), true); }
  };
  const ap = $('[data-apagar]', f);
  if (ap) ap.onclick = async () => {
    if (!ap.dataset.certeza) { ap.dataset.certeza = 1; ap.textContent = 'Apagar de vez?'; setTimeout(() => { delete ap.dataset.certeza; ap.textContent = 'Apagar'; }, 4000); return; }
    ap.disabled = true; try { await apagar(); fecha(); recado('Apagado'); await recarrega(); } catch (e) { ap.disabled = false; falha(e); }
  };
  return f;
}

// Um km fora de ordem estragaria ritmo e prazos, entao e barrado aqui.
function confereKm(o, tabela, id) {
  if (o.km == null) return;
  const d = { ...E.d, [tabela]: E.d[tabela].filter((x) => x.id !== id) }, l = C.leituras(d);
  const antes = l.filter((x) => x.data < o.data).pop(), depois = l.find((x) => x.data > o.data);
  if (antes && o.km < antes.km) throw new Error(`Em ${data(antes.data)} o carro já tinha ${km(antes.km)} km. Confira a data e o km.`);
  if (depois && o.km > depois.km) throw new Error(`Em ${data(depois.data)} o carro tinha ${km(depois.km)} km, menos que isso. Confira a data e o km.`);
}
const kmAgora = () => C.uso(E.d, E.hoje).km;
const acha = (t, id) => E.d[t].find((x) => x.id === id);
const cData = { n: 'data', r: 'Data', t: 'data', obr: 1, passado: 1 }, cKm = { n: 'km', r: 'Quilometragem', t: 'int', obr: 1 };

function simples(t, tit, campos, id, extra = {}) {
  const v = id ? acha(t, id) : { data: E.hoje, ...extra.v };
  formulario({ tit: extra.tit || tit, campos, v, texto: extra.texto, antes: extra.antes, depois: extra.depois, pular: extra.pular, salvar: async (o) => { if ('km' in o) confereKm(o, t, id); extra.valida?.(o); await E.api.salvar(t, { ...o, ...(id && { id }) }); return extra.msg; }, apagar: id && (() => E.api.apagar(t, id)) });
}
const fKm = (id) => simples('km', id ? 'Editar leitura' : 'Atualizar quilometragem', [cKm, cData], id, { texto: id ? null : `Última leitura: ${km(kmAgora())} km.` });
const fAbast = (id, ex) => simples('abastecimento', id ? 'Editar abastecimento' : 'Abastecimento', [cKm, cData, { n: 'combustivel', r: 'Combustível', t: 'sel', op: { gasolina: 'Gasolina', etanol: 'Etanol' } }, { n: 'litros', r: 'Litros', t: 'dec', obr: 1 }, { n: 'total', r: 'Total pago (R$)', t: 'moeda', obr: 1 }, { n: 'posto', r: 'Posto' }, { n: 'tanque_cheio', r: 'Enchi o tanque', t: 'check', v: true }], id, { v: { combustivel: [...E.d.abastecimento].sort((a, b) => b.km - a.km)[0]?.combustivel || 'gasolina', ...ex?.v }, tit: ex?.tit, texto: ex?.texto, antes: ex?.antes, depois: ex?.depois, pular: ex?.pular, valida: (o) => { if (!o.litros) throw new Error('Informe quantos litros entraram.'); if (o.litros > 120) throw new Error('Mais de 120 litros não cabe no tanque. Confira os litros.'); } });
const fGasto = (id, ex) => simples('gasto', id ? 'Editar gasto' : 'Novo gasto', [{ n: 'descricao', r: 'Descrição', obr: 1, todo: 1 }, { n: 'valor', r: 'Valor (R$)', t: 'moeda', obr: 1 }, cData, { n: 'categoria', r: 'Categoria', t: 'sel', op: ['Lavagem', 'Estacionamento', 'Pedágio', 'Acessórios', 'Outros'] }], id, { texto: id ? null : 'Para lavagem, pedágio, estacionamento e acessórios. Peças e oficina entram em “Serviço”.', ...ex });
const fFalha = (id) => simples('falha', id ? 'Editar falha' : 'Anotar falha', [{ n: 'titulo', r: 'O que aconteceu', obr: 1, todo: 1, ph: 'Ex.: chiado ao frear' }, cData, { ...cKm, obr: 0, v: id ? undefined : kmAgora() }, { n: 'gravidade', r: 'Gravidade', t: 'sel', op: GRAV, v: 'media', d: 'As graves geram aviso até serem resolvidas.' }, { n: 'situacao', r: 'Situação', t: 'sel', op: SITF, v: 'aberta' }, { n: 'codigo_obd', r: 'Código do scanner', ph: 'Ex.: P0302' }, { n: 'descricao', r: 'Quando acontece', t: 'area' }, ...(id && acha('falha', id).situacao === 'resolvida' ? [{ n: 'resolvida_em', r: 'Resolvida em', t: 'data', passado: 1 }, { n: 'solucao', r: 'Como foi resolvida', t: 'area' }] : [])], id, { valida: (o) => { if (o.situacao === 'resolvida') o.resolvida_em ||= E.hoje; else { o.resolvida_em = null; o.solucao = null; } } });
function fResolver(id) {
  formulario({ tit: 'Resolver falha', texto: acha('falha', id).titulo, v: { resolvida_em: E.hoje }, campos: [{ n: 'resolvida_em', r: 'Resolvida em', t: 'data', obr: 1, passado: 1 }, { n: 'solucao', r: 'Como foi resolvida', t: 'area' }], rot: 'Marcar como resolvida', salvar: (o) => E.api.salvar('falha', { ...o, id, situacao: 'resolvida' }).then(() => 'Falha resolvida') });
}
function fVenc(id) {
  const v = id ? acha('vencimento', id) : { vence_em: null };
  formulario({ tit: id ? 'Editar vencimento' : 'Novo vencimento', v, campos: [{ n: 'descricao', r: 'Descrição', obr: 1, todo: 1 }, { n: 'tipo', r: 'Tipo', t: 'sel', op: TIPOS_V }, { n: 'vence_em', r: 'Vence em', t: 'data', obr: 1 }, { n: 'valor', r: 'Valor (R$)', t: 'moeda' }, { n: 'aviso_dias', r: 'Avisar quantos dias antes', t: 'int', obr: 1, v: 30 }, { n: 'repete_meses', r: 'Repetir a cada (meses)', t: 'int', d: 'Use 12 para contas anuais. Deixe vazio se for única.' }, ...(v.pago_em ? [{ n: 'pago_em', r: 'Pago em', t: 'data', passado: 1, d: 'Apague para voltar a ficar pendente.' }, { n: 'valor_pago', r: 'Valor pago (R$)', t: 'moeda' }] : [])],
    salvar: async (o) => { if (o.repete_meses === 0) o.repete_meses = null; if (o.vence_em !== v.vence_em) o.data_estimada = false; await E.api.salvar('vencimento', { ...o, ...(id && { id }) }); }, apagar: id && (() => E.api.apagar('vencimento', id)) });
}
function fPagar(id) {
  const v = acha('vencimento', id);
  formulario({ tit: 'Registrar pagamento', texto: `${v.descricao}, vencimento em ${data(v.vence_em)}. Isto só anota o pagamento, não paga a conta.`, v: { pago_em: E.hoje, valor_pago: v.valor }, campos: [{ n: 'pago_em', r: 'Pago em', t: 'data', obr: 1, passado: 1 }, { n: 'valor_pago', r: 'Valor pago (R$)', t: 'moeda', obr: 1 }], rot: 'Marcar como pago',
    salvar: async (o) => {
      await E.api.salvar('vencimento', { ...o, id });
      if (!v.repete_meses) return 'Pagamento registrado';
      const { tipo, descricao, repete_meses, aviso_dias } = v, vence_em = C.somaMeses(v.vence_em, repete_meses);
      await E.api.salvar('vencimento', { tipo, descricao, repete_meses, aviso_dias, vence_em, data_estimada: true, valor: o.valor_pago });
      return `Pago. O próximo ficou para ${data(vence_em)}`;
    } });
}
function fItem(id) {
  formulario({ tit: id ? 'Editar item' : 'Novo item', v: id ? acha('item', id) : {}, campos: [{ n: 'nome', r: 'Nome', obr: 1, todo: 1 }, { n: 'sistema', r: 'Sistema', t: 'sel', op: SISTEMAS }, { n: 'acao', r: 'O que fazer', t: 'sel', op: { trocar: 'Trocar', verificar: 'Verificar' } }, { n: 'intervalo_km', r: 'A cada quantos km', t: 'int' }, { n: 'intervalo_meses', r: 'A cada quantos meses', t: 'int', d: 'Com os dois preenchidos, vale o que chegar antes.' }, { n: 'aviso_km', r: 'Avisar faltando (km)', t: 'int', obr: 1, v: 1000 }, { n: 'aviso_dias', r: 'Avisar faltando (dias)', t: 'int', obr: 1, v: 30 }, { n: 'base_km', r: 'Última vez, km', t: 'int', d: 'Usado enquanto não houver serviço registrado.' }, { n: 'base_data', r: 'Última vez, data', t: 'data', passado: 1 }, { n: 'custo_estimado', r: 'Custo esperado (R$)', t: 'moeda', d: 'Sem isso, a previsão usa o último valor pago.' }, { n: 'obs', r: 'Observações', t: 'area' }, { n: 'ativo', r: 'Acompanhar este item', t: 'check', v: true }],
    salvar: async (o) => { o.intervalo_km ||= null; o.intervalo_meses ||= null; if (!o.intervalo_km && !o.intervalo_meses) throw new Error('Informe o intervalo em km, em meses ou nos dois.'); await E.api.salvar('item', { ...o, ...(id && { id }) }); }, apagar: id && (() => E.api.apagar('item', id)) });
}
function verPeca(id) {
  const i = acha('item', id), s = C.situacaoItem(E.d, i, E.hoje), hist = C.historicoItem(E.d, id).reverse(), dur = C.durabilidade(E.d, i);
  const media = dur.length ? dur.reduce((a, x) => a + x.km, 0) / dur.length : null;
  abre(i.nome, h`<div class="corpo"><div>${estado(s.estado)}<p style="margin-top:4px">${C.textoPrazoItem(s)}</p>${s.parcial && h`<p class="mini">Faltam dados da última vez, então só parte do prazo está sendo contada.</p>`}</div>
    <ul class="lista l-par"><li><span class="suave">${i.acao === 'verificar' ? 'Verificar' : 'Trocar'} a cada</span><span>${[i.intervalo_km && `${km(i.intervalo_km)} km`, i.intervalo_meses && `${i.intervalo_meses} meses`].filter(Boolean).join(' ou ')}</span></li>
    ${s.dataLimite && s.estado !== 'vencido' && h`<li><span class="suave">Data provável</span><span>${data(s.dataLimite)}</span></li>`}
    ${media && h`<li><span class="suave">Duração média no seu uso</span><span>${km(media)} km</span></li>`}
    <li><span class="suave">Custo esperado</span><span>${reais(C.custoItem(E.d, i))}</span></li></ul>
    ${i.obs && h`<p class="mini">${i.obs}</p>`}
    ${hist.length > 0 && h`<div><h3>Histórico</h3><ul class="lista l-par" style="margin-top:8px">${hist.map((x) => h`<li><div class="txt"><button class="abre" data-a="servico" data-id="${x.servico_id}">${data(x.data)}, ${km(x.km)} km</button><p>${[x.marca, x.oficina, x.garantia_ate && `garantia até ${data(x.garantia_ate)}`].filter(Boolean).join(', ')}</p></div><span class="num">${reais(x.custo)}</span></li>`)}</ul></div>`}
    <div class="pe">${bt('Editar item', 'editar-item', id, 'esq')}${bt('Registrar', 'servico-item', id, 'cheio')}</div></div>`);
}
function fServico(id, itemId, pre) {
  const s = id ? acha('servico', id) : pre?.v || { data: E.hoje, km: kmAgora() };
  let itens = id ? E.d.servico_item.filter((i) => i.servico_id === id) : pre?.itens || [{ item_id: itemId || '' }];
  const op = E.d.item.filter((i) => i.ativo || itens.some((x) => x.item_id === i.id)).sort((a, b) => a.nome.localeCompare(b.nome));
  const linha = (i) => h`<div class="peca-linha"><label class="campo">Peça ou item<select data-c="item_id"><option value="">Outro (escreva na marca)</option>${op.map((o) => h`<option value="${o.id}" ${o.id === i.item_id ? new Pronto('selected') : ''}>${o.nome}</option>`)}</select></label><label class="campo">Marca ou modelo<input data-c="marca" maxlength="120" value="${i.marca ?? ''}"></label><label class="campo">Valor (R$)<input data-c="custo" inputmode="decimal" value="${i.custo ? dec(i.custo, 2) : ''}"></label><label class="campo">Garantia até<input data-c="garantia_ate" type="date" value="${i.garantia_ate ?? ''}"></label><button type="button" class="fechar" style="margin:0" data-tirar aria-label="Remover peça">×</button></div>`;
  const f = formulario({ tit: pre?.tit || (id ? 'Editar serviço' : 'Registrar serviço'), larga: true, v: s, texto: pre?.texto, depois: pre?.depois, pular: pre?.pular, campos: [cData, cKm, { n: 'oficina', r: 'Oficina' }, { n: 'mao_de_obra', r: 'Mão de obra (R$)', t: 'moeda' }, { n: 'obs', r: 'Observações', t: 'area' }],
    antes: h`${pre?.antes}<div style="display:grid;gap:14px"><div data-linhas style="display:grid;gap:14px">${itens.map(linha)}</div><button type="button" class="link" data-mais style="justify-self:start">Adicionar outra peça</button></div>`,
    salvar: async (o, form) => {
      confereKm(o, 'servico', id);
      const l = [...form.querySelectorAll('.peca-linha')].map((x) => { const g = (n) => $(`[data-c=${n}]`, x).value.trim(), it = E.d.item.find((y) => y.id === g('item_id')); return { item_id: it?.id || null, nome: it?.nome || g('marca'), marca: it ? g('marca') || null : null, custo: numero(g('custo'), 'moeda') ?? 0, garantia_ate: g('garantia_ate') || null }; }).filter((x) => x.nome);
      if (!l.length && !(pre && o.mao_de_obra)) throw new Error('Escolha pelo menos uma peça ou escreva o que foi feito.');
      await E.api.salvarServico({ ...o, mao_de_obra: o.mao_de_obra ?? 0, ...(id && { id }) }, l);
      return 'Serviço registrado';
    }, apagar: id && (() => E.api.apagar('servico', id)) });
  $('[data-mais]', f).onclick = () => $('[data-linhas]', f).insertAdjacentHTML('beforeend', linha({}).s);
  $('[data-linhas]', f).onclick = (e) => { const t = e.target.closest('[data-tirar]'); if (t) t.closest('.peca-linha').remove(); };
}
function fHistorico() {
  const l = C.situacoes(E.d, E.hoje).filter((s) => s.estado === 'sem').map((s) => s.item);
  if (!l.length) return recado('Todos os itens já têm registro');
  formulario({ tit: 'Quando foi a última vez?', larga: true, campos: [], texto: 'Preencha o que lembrar, mesmo aproximado, e deixe o resto em branco. Se a peça ainda é a original de fábrica, use 0 km e a data em que o carro saiu da loja.',
    extra: h`<div class="hist"><b>Item</b><b style="grid-column:auto">Km</b><b style="grid-column:auto">Data</b>${l.map((i) => h`<span>${i.nome}<br><small class="mini">a cada ${[i.intervalo_km && `${km(i.intervalo_km)} km`, i.intervalo_meses && `${i.intervalo_meses} meses`].filter(Boolean).join(' ou ')}</small></span><input inputmode="numeric" data-k="${i.id}" aria-label="Km da última vez: ${i.nome}" placeholder="km"><input type="date" max="${E.hoje}" data-d="${i.id}" aria-label="Data da última vez: ${i.nome}">`)}</div>`,
    salvar: async (_, f) => {
      const agora = kmAgora(), mud = [];
      for (const i of l) { const k = numero($(`[data-k="${i.id}"]`, f).value, 'int'), dt = $(`[data-d="${i.id}"]`, f).value || null; if (k > agora) throw new Error(`${i.nome}: ${km(k)} km é mais do que o carro tem hoje.`); if (dt > E.hoje) throw new Error(`${i.nome}: a data não pode ser no futuro.`); if (k != null || dt) mud.push({ id: i.id, base_km: k, base_data: dt }); }
      if (!mud.length) throw new Error('Preencha pelo menos um item.');
      for (const m of mud) await E.api.salvar('item', m);
      return `${mud.length} ${mud.length === 1 ? 'item atualizado' : 'itens atualizados'}`;
    } });
}
function fArquivo(id) {
  const c = [{ n: 'nome', r: 'Nome', obr: 1, todo: 1, ph: 'Ex.: nota da troca de óleo' }, { n: 'categoria', r: 'Categoria', t: 'sel', op: ['Nota fiscal', 'Garantia', 'Seguro', 'CRLV', 'Multa', 'Foto', 'Outro'] }, { ...cData, passado: 0 }];
  formulario({ tit: id ? 'Editar arquivo' : 'Guardar arquivo', v: id ? acha('arquivo', id) : { data: E.hoje }, campos: id ? c : [{ n: 'arquivo', r: 'Foto ou PDF, até 10 MB', t: 'arq', obr: 1, todo: 1 }, ...c], rot: id ? 'Salvar' : 'Guardar',
    salvar: async ({ arquivo, ...o }) => { if (id) return void (await E.api.salvar('arquivo', { ...o, id })); if (arquivo.size > 10485760) throw new Error('O arquivo passa de 10 MB.'); await E.api.enviarArquivo(arquivo, o); return 'Arquivo guardado'; }, apagar: id && (() => E.api.apagarArquivo(acha('arquivo', id))) });
}

/* ---------- leitura de nota ---------- */
function fNota() {
  abre('Ler nota com IA', h`<form class="corpo"><p class="suave">Fotografe a nota, o recibo, o cupom do posto ou uma lista de revisões antigas. O painel preenche os lançamentos e você confere antes de salvar.</p>
    <div class="campo todo"><label for="c-notas">Fotos ou PDF, até 8 páginas do mesmo documento</label><input type="file" id="c-notas" multiple required accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"></div>
    <label class="check"><input type="checkbox" name="guardar" checked>Guardar também em Documentos</label>
    <p class="mini">Os arquivos vão para a Anthropic, que pode guardá-los por 30 dias. Cada leitura custa alguns centavos de dólar na sua conta da API.</p>
    <p class="erro" role="alert" hidden></p><p class="lendo" role="status" hidden><i></i><span></span></p>
    <div class="pe"><button type="button" class="bt" data-a="fechar">Cancelar</button><button class="bt cheio">Ler nota</button></div></form>`);
  const f = $('form', folha), er = $('.erro', f), st = $('.lendo', f), b = $('.cheio', f);
  f.onsubmit = async (ev) => {
    ev.preventDefault(); const l = [...$('#c-notas').files]; er.hidden = true;
    const diz = (t) => { st.hidden = !t; $('span', st).textContent = t || ''; };
    b.disabled = true;
    try {
      if (l.length > 8) throw new Error('Escolha no máximo 8 arquivos por vez.');
      diz('Preparando os arquivos'); const arq = []; for (const x of l) arq.push(await prepara(x));
      if (arq.reduce((t, x) => t + x.size, 0) > 10e6) throw new Error('Os arquivos passam de 10 MB no total. Envie menos páginas por vez.');
      diz('Lendo a nota. Pode levar até dois minutos.');
      const r = await E.api.lerNota(await Promise.all(arq.map(async (x) => ({ tipo: x.type, dados: await base64(x) }))));
      if (!f.isConnected || !folha.open) return; // fechou enquanto lia
      if (!r.registros.length) throw new Error(r.observacoes.join(' ') || 'Não encontrei nada do carro neste documento.');
      confereNota(r, f.guardar.checked ? arq : []);
    } catch (e) { er.textContent = explica(e); er.hidden = false; } finally { b.disabled = false; diz(); }
  };
}
// Um registro por vez, no mesmo formulario do lancamento manual. O arquivo so e guardado se algo for salvo.
function confereNota({ registros, observacoes }, arq) {
  let i = 0, salvos = 0;
  const guarda = async () => {
    if (!salvos || !arq.length) return;
    const p = registros.find((r) => r.estabelecimento || r.data) || {}, n = ['Nota', p.estabelecimento, registros.length === 1 && p.data && data(p.data)].filter(Boolean).join(', ').slice(0, 150);
    for (const [k, a] of arq.entries()) await E.api.enviarArquivo(a, { nome: arq.length > 1 ? `${n} (${k + 1})` : n, categoria: 'Nota fiscal', data: p.data || E.hoje });
    await recarrega();
  };
  const fim = async () => { await guarda(); recado(salvos ? `${salvos} ${salvos === 1 ? 'lançamento salvo' : 'lançamentos salvos'} da nota` : 'Nada foi salvo'); };
  const mostra = () => {
    if (i >= registros.length) return fim();
    const r = registros[i++], n = registros.length > 1 ? `, ${i} de ${registros.length}` : '', av = [];
    if (i === 1) av.push(...observacoes);
    const est = r.km == null && r.data && r.tipo !== 'gasto' ? C.kmEm(E.d, r.data) : null, k = r.km ?? est;
    if (!r.data) av.push('A data não apareceu na nota. Preencha antes de salvar.');
    if (r.tipo !== 'gasto' && r.km == null) av.push(est != null ? 'A nota não traz o km. Este é estimado pelas suas leituras.' : 'A nota não traz o km. Preencha com o valor aproximado.');
    const soma = r.mao_de_obra + r.pecas.reduce((t, p) => t + p.custo, 0);
    if (r.tipo === 'servico' && r.total != null && Math.abs(soma - r.total) > 0.05) av.push(`Os itens somam ${reais(soma)}, mas a nota mostra ${reais(r.total)}.`);
    const total = r.tipo === 'servico' ? soma : r.total;
    if (total && C.gastos(E.d).some((g) => g.data === r.data && Math.abs(g.valor - total) < 0.01)) av.push('Já existe um lançamento com esta data e este valor. Pode ser repetido.');
    const ex = { antes: av.length > 0 && h`<ul class="conferir">${av.map((a) => h`<li>${a}</li>`)}</ul>`, texto: 'Confira o que foi lido e corrija o que precisar.', depois: () => { salvos++; return mostra(); }, pular: () => Promise.resolve(mostra()).catch((e) => recado(explica(e), true)) };
    if (r.tipo === 'abastecimento') return fAbast(null, { ...ex, tit: 'Abastecimento da nota' + n, v: { data: r.data, km: k, litros: r.litros, total: r.total, combustivel: r.combustivel, posto: r.estabelecimento } });
    if (r.tipo === 'gasto') return fGasto(null, { ...ex, tit: 'Gasto da nota' + n, v: { data: r.data, descricao: r.descricao || r.estabelecimento, valor: r.total, categoria: r.categoria } });
    fServico(null, null, { ...ex, tit: 'Serviço da nota' + n, v: { data: r.data, km: k, oficina: r.estabelecimento, mao_de_obra: r.mao_de_obra || null, obs: r.km == null && est != null ? 'Km estimado.' : null }, itens: r.pecas.map((p) => ({ ...p, garantia_ate: p.garantia_meses && r.data ? C.somaMeses(r.data, p.garantia_meses) : null })) });
  };
  mostra();
}
const FINAIS = { '': 'Escolha', ...Object.fromEntries([...'1234567890'].map((n) => [' ' + n, n])) };
function fCarro() {
  const v = E.d.veiculo;
  formulario({ tit: 'Dados do carro', v: { ...v, final_placa: v.final_placa == null ? '' : ' ' + v.final_placa }, campos: [{ n: 'modelo', r: 'Modelo', obr: 1, todo: 1 }, { n: 'ano', r: 'Ano', t: 'int', puro: 1, obr: 1 }, { n: 'final_placa', r: 'Final da placa', t: 'sel', op: FINAIS }, { n: 'tanque_litros', r: 'Tanque (litros)', t: 'dec' }, { n: 'valor_mercado', r: 'Valor de mercado (R$)', t: 'moeda' }, { n: 'km_mes_estimado', r: 'Km por mês, aproximado', t: 'int', obr: 1, d: 'Usado até haver 14 dias de leituras.' }], salvar: async (o) => void (await E.api.salvar('veiculo', { ...v, ...o, final_placa: o.final_placa == null ? null : +o.final_placa })) });
}

/* ---------- entrada e primeiro uso ---------- */
function telaEntrar() {
  $('#app').innerHTML = h`<div class="entrada"><div class="cima"><p>Manutenção, vencimentos e custos do seu carro em um só lugar.</p></div><div class="pista"><button type="button" class="carro" data-a="passeio" aria-label="Dar uma volta com o Polo">${new Pronto(POLO)}</button></div><div class="metal"><h1 style="font:inherit;letter-spacing:inherit">Polo TSI</h1></div>
    <form><p class="suave">Use o mesmo e-mail e senha do seu app de finanças.</p><label class="campo">E-mail<input name="email" type="email" autocomplete="username" required></label><label class="campo">Senha<input name="senha" type="password" autocomplete="current-password" required></label><p class="erro" role="alert" hidden></p><div class="acoes"><button class="bt cheio">Entrar</button><a class="link" href="?exemplo">Ver com dados de exemplo</a></div></form></div>`.s;
  E.kmVisto = null; chega($('.carro'));
  const f = $('form');
  f.onsubmit = async (e) => { e.preventDefault(); const b = $('.bt', f), er = $('.erro', f); b.disabled = true; er.hidden = true; try { await E.api.entrar(f.email.value.trim(), f.senha.value); await inicia(); } catch (x) { er.textContent = explica(x); er.hidden = false; b.disabled = false; } };
}
function primeiroUso() {
  $('#app').innerHTML = h`<header class="topo"><span class="marca">Polo TSI</span></header><main>${titulo('Vamos configurar o seu Polo', 'Com isso o painel já monta o plano de manutenção e o calendário de Minas Gerais.')}<div style="max-width:620px">${bt('Começar', 'configurar', '', 'cheio')}</div></main>`.s;
  fPrimeiro();
}
function fPrimeiro() {
  formulario({ tit: 'Seu carro', v: {}, rot: 'Montar painel', campos: [{ n: 'km', r: 'Quilometragem hoje', t: 'int', obr: 1, v: 79000 }, { n: 'km_mes', r: 'Km por mês, aproximado', t: 'int', obr: 1, v: 1000 }, { n: 'final', r: 'Final da placa', t: 'sel', op: FINAIS, d: 'Define a data do IPVA.' }, { n: 'valor', r: 'Valor de mercado (R$)', t: 'moeda', d: 'Para estimar o IPVA em 4%.' }, { n: 'forma', r: 'IPVA 2027', t: 'sel', op: { unica: 'Cota única, com 3% de desconto', tres: 'Em 3 parcelas' }, todo: 1 }],
    salvar: async (o) => {
      if (o.final == null) throw new Error('Escolha o final da placa.');
      const final = +o.final;
      // o veiculo e gravado por ultimo: se algo falhar no meio, limpa e recomeca
      for (const t of ['item', 'km', 'vencimento']) for (const x of E.d[t]) await E.api.apagar(t, x.id);
      await E.api.salvar('km', { data: E.hoje, km: o.km });
      await E.api.salvarVarios('item', PLANO);
      await E.api.salvarVarios('vencimento', vencimentosMG(final, o.valor, o.forma === 'tres'));
      await E.api.salvar('veiculo', { final_placa: final, valor_mercado: o.valor, km_mes_estimado: o.km_mes });
      return 'Painel montado';
    } });
}

/* ---------- avisos no aparelho ---------- */
async function assinatura() { const r = await navigator.serviceWorker.getRegistration(); return r ? r.pushManager.getSubscription() : null; }
async function mostraPush() {
  const e = $('#push-estado'), b = $('[data-a=push]'); if (!e || !b) return;
  const s = await assinatura().catch(() => null);
  if (Notification.permission === 'denied') { e.textContent = 'Bloqueada no navegador. Libere nas permissões do site.'; b.disabled = true; return; }
  e.textContent = s ? 'Ligada' : 'Desligada'; b.textContent = s ? 'Desligar' : 'Ativar';
}
async function alternaPush() {
  const s = await assinatura();
  if (s) { await E.api.apagar('push', s.endpoint); await s.unsubscribe(); recado('Notificação desligada neste aparelho'); return mostraPush(); }
  if (E.api.demo) await E.api.funcao();
  if ((await Notification.requestPermission()) !== 'granted') { recado('Permissão não concedida', true); return mostraPush(); }
  const { chave } = await E.api.funcao({ acao: 'chave' }), r = await navigator.serviceWorker.ready;
  const n = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave }), j = n.toJSON();
  try { await E.api.salvar('push', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, aparelho: navigator.userAgent.slice(0, 120) }); } catch (e) { await n.unsubscribe(); throw e; }
  recado('Notificação ligada'); mostraPush();
}

/* ---------- acoes ---------- */
const menu = (l) => h`<div class="corpo"><div class="lancar">${l.map(([a, t, s]) => h`<button type="button" data-a="${a}">${figura(t)}<strong>${t}</strong><span>${s}</span></button>`)}</div></div>`;
const ACOES = {
  passeio: (_, b) => passeia(b), fechar: fecha, tentar: () => inicia(), configurar: fPrimeiro,
  lancar: () => abre('Lançar', menu([['ler-nota', 'Ler nota com IA', 'Foto ou PDF, e o painel preenche'], ['novo-km', 'Quilometragem', 'Só a leitura do painel'], ['novo-abastecimento', 'Abastecimento', 'Litros, preço e km'], ['novo-servico', 'Serviço', 'Troca ou revisão'], ['nova-falha', 'Falha', 'Barulho, luz ou sintoma'], ['novo-gasto', 'Gasto', 'Lavagem, pedágio e outros'], ['novo-vencimento', 'Vencimento', 'Seguro, multa ou imposto'], ['novo-arquivo', 'Arquivo', 'Nota, apólice ou foto']])),
  mais: () => abre('Mais', menu([['ir', 'Combustível', 'Consumo e comparação', 'combustivel'], ['ir', 'Documentos', 'Vencimentos e arquivos'], ['ir', 'Falhas', 'Sintomas anotados'], ['ir', 'Ajustes', 'Carro, avisos e cópia']])),
  ir: (_, b) => { fecha(); location.hash = '#/' + { Combustível: 'combustivel', Documentos: 'documentos', Falhas: 'falhas', Ajustes: 'ajustes' }[$('strong', b).textContent]; },
  'novo-km': () => fKm(), km: fKm, 'novo-abastecimento': () => fAbast(), abastecimento: (id) => fAbast(id), 'ler-nota': fNota, 'novo-gasto': () => fGasto(), gasto: (id) => fGasto(id), 'nova-falha': () => fFalha(), falha: fFalha, resolver: fResolver,
  'novo-vencimento': () => fVenc(), vencimento: fVenc, pagar: fPagar, 'novo-item': () => fItem(), 'editar-item': fItem, peca: verPeca, 'novo-servico': () => fServico(), servico: (id) => fServico(id), 'servico-item': (id) => fServico(null, id), historico: fHistorico,
  'novo-arquivo': () => fArquivo(), arquivo: fArquivo, carro: fCarro,
  'abrir-arquivo': async (id) => { const w = window.open('', '_blank'); try { const u = await E.api.linkArquivo(acha('arquivo', id)); if (w) { w.opener = null; w.location = u; } else location.href = u; } catch (e) { w?.close(); throw e; } },
  filtro: (id) => { E.filtro = id; desenha(); }, ano: (id) => { E.ano = id; desenha(); },
  push: alternaPush, email: async () => { const v = E.d.veiculo; await E.api.salvar('veiculo', { ...v, aviso_email: !v.aviso_email }); await recarrega(); },
  testar: async () => { const r = await E.api.funcao({ acao: 'teste' }); recado(r.mensagem, !r.enviado); },
  exportar: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(E.d, null, 2)], { type: 'application/json' })); a.download = `painel-polo-${E.hoje}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
  sair: async () => { const s = podePush() ? await assinatura().catch(() => null) : null; if (s) { await E.api.apagar('push', s.endpoint).catch(() => {}); await s.unsubscribe(); } await E.api.sair(); location.hash = ''; telaEntrar(); },
};
document.addEventListener('click', async (e) => {
  if (e.target === folha) return fecha();
  const b = e.target.closest('[data-a]'); if (!b) return;
  try { await ACOES[b.dataset.a](b.dataset.id || undefined, b); } catch (x) { recado(explica(x), true); }
});
document.addEventListener('input', (e) => {
  if (e.target.id !== 'p-e' && e.target.id !== 'p-g') return;
  const r = $('#p-r'); let a, g; try { a = numero($('#p-e').value, 'dec'); g = numero($('#p-g').value, 'dec'); } catch { /* ainda digitando */ }
  if (!a || !g) { r.textContent = 'Digite os dois preços do posto.'; return; }
  const c = C.comparaCombustivel(a, g, C.consumo(E.d.abastecimento));
  r.innerHTML = h`<strong style="color:var(--texto)">Vale mais a pena ${c.melhor === 'etanol' ? 'o etanol' : 'a gasolina'}.</strong> O etanol custa ${dec(c.relacao * 100, 0)}% da gasolina, e ${c.proprio ? 'no seu consumo' : 'pela regra geral'} compensa até ${dec(c.limite * 100, 0)}%.`.s;
});
const dica = $('#dica');
function mostraDica(e) { const t = e.target.closest?.('[data-dica]'); if (!t) { dica.hidden = true; return; } dica.textContent = t.dataset.dica; dica.hidden = false; const r = t.getBoundingClientRect(), w = dica.offsetWidth; dica.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; dica.style.top = Math.max(8, r.top - dica.offsetHeight - 6) + 'px'; }
document.addEventListener('pointerover', mostraDica); document.addEventListener('focusin', mostraDica); document.addEventListener('scroll', () => (dica.hidden = true), true);

async function recarrega() { E.d = await E.api.carregar(); E.copia = null; if (!E.d.veiculo) return primeiroUso(); desenha(); if (telaAtual() === 'ajustes' && podePush()) mostraPush(); }
async function inicia() {
  if (!(await E.api.sessao())) return telaEntrar();
  try { await recarrega(); } catch (e) {
    const c = E.api.copiaLocal();
    if (c?.d?.veiculo) { E.d = c.d; E.copia = c.em; desenha(); return; }
    $('#app').innerHTML = h`<div class="carregando"><p>${explica(e)}</p><p style="margin-top:16px">${bt('Tentar de novo', 'tentar')}</p></div>`.s;
  }
}
addEventListener('hashchange', () => { if (!E.d?.veiculo) return; desenha(true); if (telaAtual() === 'ajustes' && podePush()) mostraPush(); });
// Ao voltar para o app aberto ha tempos, os prazos e os dados do outro aparelho precisam estar atuais.
document.addEventListener('visibilitychange', () => { if (!document.hidden && E.d?.veiculo && !folha.open && !E.api.demo) inicia(); });

const exemplo = new URLSearchParams(location.search).get('exemplo');
E.api = exemplo === null ? criarNuvem() : criarDemo(exemplo === 'novo' ? { veiculo: null, km: [], item: [], servico: [], servico_item: [], falha: [], vencimento: [], abastecimento: [], gasto: [], arquivo: [] } : dadosDemo(E.hoje));
// Ao publicar, mude o numero aqui, no index.html e no sw.js (npm test confere).
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  const sw = navigator.serviceWorker; let nova = false;
  // Troca para a versao nova sem interromper quem esta preenchendo algo.
  const troca = () => { if (nova && !folha.open && !document.activeElement?.matches('input, select, textarea')) location.reload(); };
  if (sw.controller) sw.addEventListener('controllerchange', () => { nova = true; troca(); });
  sw.register('sw.js', { updateViaCache: 'none' }).then((r) => document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { troca(); r.update().catch(() => {}); } })).catch(() => {});
}
inicia();
