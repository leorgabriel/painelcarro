// Le a foto ou o PDF de uma nota e devolve os lancamentos para o dono conferir. Nada e gravado aqui.
import { createClient } from 'npm:@supabase/supabase-js@2';
import Anthropic from 'npm:@anthropic-ai/sdk@1.25.0';
import { ESQUEMA, pedido, confere } from './nota.js';

const adm = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const resp = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const LIMITE = 14_000_000; // soma dos arquivos em base64, perto de 10 MB

type Arquivo = { tipo: string; dados: string };
const bloco = (a: Arquivo): Anthropic.Beta.BetaContentBlockParam => a.tipo === 'application/pdf'
  ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: a.dados } }
  : { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: a.dados } };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return resp({ erro: 'Método não aceito' }, 405);
  try {
    const { data } = await adm.auth.getUser((req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''));
    if (!data?.user) return resp({ erro: 'Entre na sua conta para ler notas.' }, 401);
    const uid = data.user.id;
    // so quem tem carro cadastrado usa: a leitura e paga
    const v = await adm.from('carro_veiculo').select('user_id').eq('user_id', uid).maybeSingle();
    if (v.error) throw v.error;
    if (!v.data) return resp({ erro: 'Configure o carro antes de ler notas.' }, 403);
    const chave = Deno.env.get('ANTHROPIC_API_KEY');
    if (!chave) return resp({ erro: 'A leitura de notas ainda não foi ligada: falta a chave ANTHROPIC_API_KEY no Supabase.' }, 503);

    if (Number(req.headers.get('content-length') || 0) > LIMITE + 10_000) return resp({ erro: 'Os arquivos passam de 10 MB no total.' }, 413);
    const { arquivos } = await req.json().catch(() => ({}));
    if (!Array.isArray(arquivos) || !arquivos.length || arquivos.length > 8 || arquivos.some((a: Arquivo) => !['image/jpeg', 'application/pdf'].includes(a?.tipo) || typeof a.dados !== 'string' || !a.dados)) return resp({ erro: 'Envie de 1 a 8 fotos ou PDFs.' }, 400);
    if (arquivos.reduce((t: number, a: Arquivo) => t + a.dados.length, 0) > LIMITE) return resp({ erro: 'Os arquivos passam de 10 MB no total.' }, 413);

    const q = await adm.from('carro_item').select('id,nome,acao').eq('user_id', uid).eq('ativo', true).order('nome');
    if (q.error) throw q.error;
    const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
    const ia = new Anthropic({ apiKey: chave, timeout: 130_000, maxRetries: 0 });
    const r = await ia.beta.messages.create({
      model: 'claude-opus-5-6', max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: ESQUEMA } },
      messages: [{ role: 'user', content: [...arquivos.map(bloco), { type: 'text', text: pedido(q.data, hoje) }] }],
    });
    if (r.stop_reason === 'max_tokens') return resp({ erro: 'O documento é longo demais para uma leitura só. Envie menos páginas por vez.' }, 422);
    const t = r.content.filter((b) => b.type === 'text').pop();
    if (r.stop_reason !== 'end_turn' || !t) { console.error('leitura sem resultado', r.stop_reason); return resp({ erro: 'Não foi possível ler este documento. Tente uma foto mais nítida.' }, 422); }
    return resp(confere(JSON.parse(t.text), q.data, hoje));
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) { console.error('chave recusada', e.status); return resp({ erro: 'A chave da Anthropic foi recusada. Confira o ANTHROPIC_API_KEY no Supabase.' }, 502); }
    if (e instanceof Anthropic.RateLimitError) return resp({ erro: 'Muitas leituras seguidas. Espere um minuto e tente de novo.' }, 429);
    if (e instanceof Anthropic.BadRequestError) { console.error('pedido recusado', e.message); return resp({ erro: /credit balance/i.test(e.message) ? 'Acabaram os créditos da conta Anthropic.' : 'O arquivo não foi aceito. Tente outra foto ou outro PDF.' }, 422); }
    if (e instanceof Anthropic.APIConnectionTimeoutError) return resp({ erro: 'A leitura demorou demais. Envie menos páginas por vez.' }, 504);
    console.error(e); return resp({ erro: 'Erro no servidor ao ler a nota.' }, 500);
  }
});
