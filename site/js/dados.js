import { SUPABASE_URL, SUPABASE_CHAVE } from './config.js';
export const TABELAS = ['km', 'item', 'servico', 'servico_item', 'falha', 'vencimento', 'abastecimento', 'gasto', 'arquivo'];
const COPIA = 'painel-polo:copia';

export function criarNuvem() {
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_CHAVE, { auth: { storageKey: 'painel-polo:sessao' } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  const uid = async () => { const { data } = await sb.auth.getSession(); if (!data.session) throw new Error('Sessão encerrada. Entre de novo.'); return data.session.user.id; };
  async function tudo(t) {
    const linhas = [];
    for (let i = 0; ; i += 1000) {
      const p = ok(await sb.from('carro_' + t).select('*').order('id').range(i, i + 999));
      linhas.push(...p);
      if (p.length < 1000) return linhas;
    }
  }
  async function chama(nome, body, padrao) {
    const { data, error } = await sb.functions.invoke(nome, { body });
    if (error) { let m; try { m = (await error.context.json()).erro; } catch { /* sem detalhe */ } throw new Error(m || padrao); }
    return data;
  }
  return {
    async sessao() { return (await sb.auth.getSession()).data.session; },
    async entrar(email, password) { ok(await sb.auth.signInWithPassword({ email, password })); },
    async sair() { localStorage.removeItem(COPIA); await sb.auth.signOut({ scope: 'local' }); },
    async carregar() {
      const [v, ...r] = await Promise.all([sb.from('carro_veiculo').select('*').maybeSingle().then(ok), ...TABELAS.map(tudo)]);
      const d = { veiculo: v, ...Object.fromEntries(TABELAS.map((t, i) => [t, r[i]])) };
      try { localStorage.setItem(COPIA, JSON.stringify({ em: new Date().toISOString(), d })); } catch { /* copia offline e opcional */ }
      return d;
    },
    copiaLocal() { try { return JSON.parse(localStorage.getItem(COPIA)); } catch { return null; } },
    async salvar(t, o) {
      const q = sb.from('carro_' + t);
      if (t === 'veiculo') return ok(await q.upsert({ ...o, user_id: await uid() }).select().single());
      if (t === 'push') return ok(await q.upsert(o));
      if (o.id) { const { id, ...resto } = o; return ok(await q.update(resto).eq('id', id).select().single()); }
      return ok(await q.insert(o).select().single());
    },
    async salvarVarios(t, l) { return ok(await sb.from('carro_' + t).insert(l).select()); },
    async apagar(t, id) { ok(await sb.from('carro_' + t).delete().eq(t === 'push' ? 'endpoint' : 'id', id)); },
    async salvarServico(s, itens) { return ok(await sb.rpc('carro_salvar_servico', { p_servico: s, p_itens: itens })); },
    async enviarArquivo(file, info) {
      const ext = (file.name.match(/\.[a-z0-9]{1,5}$/i) || [''])[0].toLowerCase();
      const caminho = `${await uid()}/${crypto.randomUUID()}${ext}`;
      ok(await sb.storage.from('carro').upload(caminho, file, { contentType: file.type }));
      try { return await this.salvar('arquivo', { ...info, caminho, tamanho: file.size, tipo_mime: file.type }); }
      catch (e) { await sb.storage.from('carro').remove([caminho]); throw e; }
    },
    async linkArquivo(a) { return ok(await sb.storage.from('carro').createSignedUrl(a.caminho, 300)).signedUrl; },
    async apagarArquivo(a) { ok(await sb.storage.from('carro').remove([a.caminho])); await this.apagar('arquivo', a.id); },
    funcao: (body) => chama('carro-avisos', body, 'O servidor de avisos não respondeu.'),
    lerNota: (arquivos) => chama('carro-nota', { arquivos }, 'A leitura não respondeu. Confira a internet e tente de novo.'),
  };
}

// Modo de exemplo: tudo em memoria, nada vai para a internet.
export function criarDemo(d) {
  const novo = () => crypto.randomUUID();
  return {
    demo: true, async sessao() { return { user: { email: 'exemplo' } }; }, async entrar() {}, async sair() {}, copiaLocal: () => null,
    async carregar() { return structuredClone(d); },
    async salvar(t, o) {
      if (t === 'veiculo') return (d.veiculo = { ...d.veiculo, ...o });
      if (t === 'push') return o;
      const i = d[t].findIndex((x) => x.id === o.id);
      if (o.id && i >= 0) return (d[t][i] = { ...d[t][i], ...o });
      const n = { ...o, id: novo() }; d[t].push(n); return n;
    },
    async salvarVarios(t, l) { return Promise.all(l.map((o) => this.salvar(t, o))); },
    async apagar(t, id) { d[t] = d[t].filter((x) => x.id !== id); if (t === 'servico') d.servico_item = d.servico_item.filter((x) => x.servico_id !== id); },
    async salvarServico(s, itens) {
      const r = await this.salvar('servico', s);
      d.servico_item = d.servico_item.filter((x) => x.servico_id !== r.id);
      itens.forEach((i) => d.servico_item.push({ ...i, id: novo(), servico_id: r.id })); return r.id;
    },
    async enviarArquivo(f, info) { return this.salvar('arquivo', { ...info, url: URL.createObjectURL(f), tamanho: f.size, tipo_mime: f.type }); },
    async linkArquivo(a) { if (!a.url) throw new Error('Este comprovante é só um exemplo.'); return a.url; },
    async apagarArquivo(a) { return this.apagar('arquivo', a.id); },
    async lerNota() {
      await new Promise((r) => setTimeout(r, 900));
      const it = (n) => d.item.find((x) => x.nome.startsWith(n)), p = (n, marca, custo, garantia_meses = null) => ({ item_id: it(n)?.id ?? null, nome: n, marca, custo, garantia_meses });
      const r = { tipo: 'servico', km: null, estabelecimento: 'Oficina Exemplo', total: 0, mao_de_obra: 0, pecas: [], litros: null, combustivel: 'gasolina', categoria: 'Outros', descricao: null };
      return { observacoes: ['Resultado de exemplo: no modo de demonstração nenhuma nota é lida.'], registros: [{ ...r, data: '2026-10-05', total: 530, mao_de_obra: 120, pecas: [p('Óleo e filtro', 'Castrol 5W40 508 88', 330), p('Filtro de cabine', 'Mann', 80, 3)] }, { ...r, tipo: 'abastecimento', data: '2026-10-06', estabelecimento: 'Posto Exemplo', total: 244.8, litros: 40 }, { ...r, tipo: 'gasto', data: null, total: 60, categoria: 'Lavagem', descricao: 'Lavagem completa' }] };
    },
    async funcao() { throw new Error('Notificações e e-mail só funcionam depois de entrar na sua conta.'); },
  };
}
