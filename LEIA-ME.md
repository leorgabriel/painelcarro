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
