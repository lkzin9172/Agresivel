# Bot de Vendas Discord — projeto Node.js

Projeto em Node.js 20+, discord.js 14, PostgreSQL, Mercado Pago e Gemini opcional. O deploy é manual: este repositório não publica nem inicia serviços em nuvem.

## Estrutura

- `src/`: comandos, banco, licenças, catálogo, pedidos, pagamentos, webhook, tickets, configurações e limpeza.
- `migrations/`: migrações SQL versionadas e aplicadas em ordem.
- `scripts/`: migração do banco e registro dos comandos slash.
- `tests/`: testes automatizados.
- `.github/workflows/`: CI e empacotamento ZIP.
- `.env.example`: modelo das variáveis; nunca coloque segredos no Git.

## Requisitos

- Node.js 20 ou superior.
- PostgreSQL acessível pelo serviço.
- Aplicação Discord criada no Developer Portal, com bot adicionado ao servidor e permissões para gerenciar canais e enviar mensagens.
- Credenciais Mercado Pago para pagamentos.
- Chave Gemini apenas se for usar a sugestão de configuração por IA.

## Configuração e deploy manual

1. Baixe o ZIP ou clone o repositório.
2. Copie `.env.example` para `.env` e preencha as variáveis.
3. Instale dependências com `npm install`.
4. Execute `npm run migrate` para criar/atualizar o schema PostgreSQL.
5. Execute `npm run register` para registrar os 22 comandos slash.
6. Inicie com `npm start`.

Variáveis obrigatórias para o bot: `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `OWNER_DISCORD_ID` e `DATABASE_URL`. Para pagamentos, configure também `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` e `PUBLIC_BASE_URL` HTTPS. Configure no painel Mercado Pago o webhook `/webhooks/mercadopago`.

## Funcionalidades incluídas

- 22 comandos slash para licença, proprietário, loja, produtos, estoque, pedidos, relatórios, suporte e configuração.
- Licenças globais por usuário Discord; keys guardadas em hash; geração de keys de 1 minuto, 1 dia, 30 dias ou permanentes; revogação pelo proprietário.
- Catálogo com variantes, preço e estoque; reserva ao criar pedido e devolução do estoque ao cancelar/expirar.
- Checkout Mercado Pago PIX e cartão, validação HMAC do webhook, consulta do pagamento na API do provedor e conferência de valor/moeda antes de confirmar.
- Tickets privados com permissões do criador e equipe.
- Sugestão textual de organização da loja usando Gemini.
- Endpoint `GET /health`.

## Limites conhecidos — leia antes de vender

- Não há fluxo de estorno/reembolso automático.
- A IA gera uma sugestão textual; ela não aplica configurações no servidor.
- A entrega automática é enviada por DM após confirmação; se o comprador bloquear DMs, será necessário atendimento manual.
- Ainda não há painel web externo, editor completo de produto nem homologação automatizada contra contas reais de Discord/Mercado Pago.
- Testes de CI verificam sintaxe e funções unitárias; não substituem testes de integração, sandbox e homologação com suas credenciais.

## Segurança

Nunca compartilhe ou comite tokens. Use credenciais de teste do Mercado Pago antes de pagamentos reais. Restrinja o acesso às variáveis de ambiente e ao banco. O proprietário é definido exclusivamente por `OWNER_DISCORD_ID`.
