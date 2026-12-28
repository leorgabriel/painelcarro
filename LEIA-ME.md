# Painel do Polo

App para celular e PC. Os dados ficam no Supabase `financas-pessoais`, em tabelas com prefixo `carro_`.

## Abrir no computador

`npm run dev` e depois http://localhost:5178

- `/?exemplo` mostra o painel com dados inventados
- `/` pede o e-mail e a senha do app de finanças

## Publicar no GitHub Pages

Cada envio para a branch `main` publica a pasta `site` sozinho (`.github/workflows/publicar.yml`). Na primeira vez:

1. No repositório, Settings, General, Danger Zone, mude a visibilidade para público. No plano gratuito, o Pages só funciona em repositório público. O código não contém dados do carro nem senhas: eles ficam no Supabase, atrás do login.
2. Em Settings, Pages, Source, escolha GitHub Actions.
3. Em Actions, abra "Publicar o painel" e clique em Run workflow.
4. Abra https://leorgabriel.github.io/painelcarro/ no celular e instale:
   - iPhone: Safari, Compartilhar, Adicionar à Tela de Início. A notificação só funciona abrindo por esse ícone.
   - Android: Chrome, menu, Instalar app.
5. No painel, vá em Ajustes e ative a notificação em cada aparelho.

## Ligar o e-mail

1. Crie uma conta em https://resend.com com o mesmo e-mail do login. Sem domínio próprio, o Resend só entrega para o e-mail da conta.
2. Crie uma chave de API com permissão de envio.
3. No Supabase, em Edge Functions, Secrets, crie `RESEND_API_KEY` com a chave. Não coloque a chave em nenhum arquivo.
4. No painel, Ajustes, Enviar teste.

Os avisos saem todo dia às 8h. Cada um é enviado uma vez por etapa (próximo, reta final, vencido).

## Para quem for mexer no código

- `site/js/regras.js`: prazos e avisos, usado no app e no servidor. Ao mudar, rode `npm run regras` e publique a função `carro-avisos` de novo.
- `site/js/plano.js`: plano inicial de manutenção e calendário de Minas Gerais.
- `npm test` roda os testes dos cálculos.
- `supabase/migrations`: já aplicadas no banco.

## Ligar a leitura de notas com IA

1. Em https://platform.claude.com, crie uma conta, coloque crédito em Billing, defina um limite mensal de gasto e crie uma chave de API. A cobrança é separada da assinatura do Claude.
2. No Supabase, em Edge Functions, Secrets, crie `ANTHROPIC_API_KEY` com a chave. Não coloque a chave em nenhum arquivo.
3. No painel, Lançar, Ler nota com IA.

A função `carro-nota` usa o modelo Claude Opus 5.6, que exige retenção dos dados por 30 dias na Anthropic. Ela só lê: nada é gravado antes de você conferir e salvar.

## Créditos

A carroceria do carro (`site/img/polo.webp`) é adaptada de [2019 Volkswagen Polo SEL TSI, Side](https://commons.wikimedia.org/wiki/File:2019_Volkswagen_Polo_SEL_TSI_-_999cc_1.0_(115PS)_Petrol_-_Flash_Red_-_03-2024,_Side.jpg), de Harvey Bold, sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0). Foi recortada, pintada de cinza, teve os vidros escurecidos e as rodas trocadas por um desenho.
