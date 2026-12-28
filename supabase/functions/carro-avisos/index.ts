// Avisos do Painel do Polo: notificacao no aparelho e e-mail.
// Chamadas: usuario logado ({acao:'chave'|'teste'}) ou agendador (cabecalho x-carro-token).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
import { avisos } from './regras.js';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const adm = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const resp = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const ok = ({ data, error }: any) => { if (error) throw error; return data; };
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
type Aviso = { nivel: string; titulo: string; detalhe: string; chave: string };

async function segredo(chave: string): Promise<string | null> {
  return ok(await adm.from('carro_segredo').select('valor').eq('chave', chave).maybeSingle())?.valor ?? null;
}
// As chaves de push nascem aqui no primeiro uso e nunca saem do banco.
async function vapid() {
  let v = await segredo('vapid');
  if (!v) {
    ok(await adm.from('carro_segredo').upsert({ chave: 'vapid', valor: JSON.stringify(webpush.generateVAPIDKeys()) }, { onConflict: 'chave', ignoreDuplicates: true }));
    v = await segredo('vapid');
  }
  return JSON.parse(v!) as { publicKey: string; privateKey: string };
}

async function mandaPush(uid: string, m: { titulo: string; texto: string; marca: string }) {
  const subs = ok(await adm.from('carro_push').select('*').eq('user_id', uid));
  if (!subs.length) return 0;
  const k = await vapid();
  let n = 0;
  for (const s of subs) {
    try {
      const d = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(m), { vapidDetails: { subject: URL_, publicKey: k.publicKey, privateKey: k.privateKey }, TTL: 86400 });
      const r = await fetch(d.endpoint, { method: 'POST', headers: d.headers as Record<string, string>, body: d.body });
      await r.body?.cancel();
      if (r.ok) n++;
      else if (r.status === 404 || r.status === 410) await adm.from('carro_push').delete().eq('endpoint', s.endpoint);
      else console.error('push recusado', r.status);
    } catch (e) { console.error('push falhou', (e as Error).message); }
  }
  return n;
}

async function mandaEmail(para: string, assunto: string, l: Aviso[], intro: string) {
  const chave = Deno.env.get('RESEND_API_KEY');
  if (!chave) return false;
  const linhas = l.map((a) => `<tr><td style="padding:12px 0;border-top:1px solid #d5d9dc"><b>${esc(a.titulo)}</b><br><span style="color:#59626a">${a.nivel === 'vencido' ? 'Vencido. ' : ''}${esc(a.detalhe)}</span></td></tr>`).join('');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: Deno.env.get('CARRO_REMETENTE') || 'Painel do Polo <onboarding@resend.dev>', to: [para], subject: assunto,
      html: `<div style="font:16px/1.5 Arial,sans-serif;color:#22262a;max-width:520px"><p style="font-size:20px;font-weight:bold">Painel do Polo</p><p>${esc(intro)}</p><table width="100%" cellspacing="0">${linhas}</table></div>`,
      text: `${intro}\n\n${l.map((a) => `- ${a.titulo}: ${a.detalhe}`).join('\n')}` }),
  });
  if (!r.ok) console.error('email recusado', r.status, (await r.text()).slice(0, 300)); else await r.body?.cancel();
  return r.ok;
}

async function tudo(t: string, uid: string) {
  const l: any[] = [];
  for (let i = 0; ; i += 1000) {
    const p = ok(await adm.from('carro_' + t).select('*').eq('user_id', uid).order('id').range(i, i + 999));
    l.push(...p); if (p.length < 1000) return l;
  }
}

async function rotina() {
  const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const T = ['km', 'item', 'servico', 'servico_item', 'falha', 'vencimento', 'abastecimento'];
  const saida = { avisos: 0, push: 0, email: 0 };
  for (const v of ok(await adm.from('carro_veiculo').select('*'))) {
    const r = await Promise.all(T.map((t) => tudo(t, v.user_id)));
    const l = avisos({ veiculo: v, ...Object.fromEntries(T.map((t, i) => [t, r[i]])) }, hoje) as Aviso[];
    saida.avisos += l.length;
    const ja = new Set(ok(await adm.from('carro_aviso_enviado').select('canal,chave').eq('user_id', v.user_id)).map((x: any) => `${x.canal}|${x.chave}`));
    const novos = (c: string) => l.filter((a) => !ja.has(`${c}|${a.chave}`));
    // so marca como enviado o que realmente saiu; o resto tenta de novo amanha
    const marca = async (c: string, x: Aviso[]) => ok(await adm.from('carro_aviso_enviado').upsert(x.map((a) => ({ user_id: v.user_id, canal: c, chave: a.chave }))));
    const p = v.aviso_push ? novos('push') : [];
    if (p.length) {
      const m = p.length === 1 ? { titulo: p[0].titulo, texto: p[0].detalhe } : { titulo: `${p.length} avisos do seu Polo`, texto: p.slice(0, 4).map((a) => a.titulo).join('\n') };
      if (await mandaPush(v.user_id, { ...m, marca: 'diario' })) { await marca('push', p); saida.push += p.length; }
    }
    const e = v.aviso_email ? novos('email') : [];
    if (e.length) {
      const { data } = await adm.auth.admin.getUserById(v.user_id);
      if (data.user?.email && await mandaEmail(data.user.email, e.length === 1 ? `Polo: ${e[0].titulo}` : `Polo: ${e.length} avisos`, e, 'Estes itens precisam da sua atenção.')) { await marca('email', e); saida.email += e.length; }
    }
  }
  return saida;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return resp({ erro: 'Método não aceito' }, 405);
  try {
    const token = req.headers.get('x-carro-token');
    if (token) return token === await segredo('token_agendador') ? resp(await rotina()) : resp({ erro: 'Não autorizado' }, 401);
    const { data } = await adm.auth.getUser((req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''));
    if (!data?.user) return resp({ erro: 'Entre na sua conta para usar os avisos.' }, 401);
    const uid = data.user.id;
    const v = ok(await adm.from('carro_veiculo').select('*').eq('user_id', uid).maybeSingle());
    if (!v) return resp({ erro: 'Configure o carro antes de ligar os avisos.' }, 403);
    const { acao } = await req.json().catch(() => ({}));
    if (acao === 'chave') return resp({ chave: (await vapid()).publicKey });
    if (acao === 'teste') {
      const p = await mandaPush(uid, { titulo: 'Painel do Polo', texto: 'As notificações estão funcionando.', marca: 'teste' });
      const temChave = !!Deno.env.get('RESEND_API_KEY');
      const e = v.aviso_email && temChave && await mandaEmail(data.user.email!, 'Polo: teste de aviso', [], 'Os avisos por e-mail estão funcionando.');
      const mail = !v.aviso_email ? 'E-mail desligado.' : e ? 'E-mail enviado.' : temChave ? 'O e-mail foi recusado pelo serviço de envio.' : 'O e-mail ainda não foi configurado no servidor.';
      return resp({ enviado: p > 0 || !!e, mensagem: `${p ? `Notificação enviada a ${p} aparelho${p > 1 ? 's' : ''}.` : 'Nenhum aparelho com notificação ligada.'} ${mail}` });
    }
    return resp({ erro: 'Pedido desconhecido' }, 400);
  } catch (e) { console.error(e); return resp({ erro: 'Erro no servidor de avisos.' }, 500); }
});
