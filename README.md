# BOT DE VENDAS DISCORD PRO

Projeto Node.js 20+, discord.js 14, PostgreSQL, Mercado Pago PIX e Gemini opcional. Preparado para deploy manual em Railway, Render ou VPS. **Nenhum deploy é feito por este repositório.**

## Estrutura
- `src/`: comandos Discord, banco, licenças, segurança, catálogo/pedidos, pagamentos, webhook e IA.
- `migrations/`: schema versionado aplicado em ordem.
- `scripts/`: migração e registro de slash commands.
- `tests/`: testes unitários.
- `.env.example`: variáveis necessárias.

## Preparação manual
1. Use Node.js 20 ou superior.
2. Crie um PostgreSQL e configure `DATABASE_URL`.
3. Copie as variáveis de `.env.example` para o ambiente privado do host.
4. Configure `DISCORD_TOKEN`, `DISCORD_CLIENT_ID` e `OWNER_DISCORD_ID`. Nunca envie tokens no chat ou comite no Git.
5. Instale dependências: `npm install`.
6. Rode uma vez: `npm run migrate`.
7. Registre os comandos: `npm run register`. Para atualização imediata, informe `DISCORD_GUILD_ID`.
8. Inicie: `npm start`.

## Licenças
As keys são geradas com aleatoriedade criptográfica e armazenadas como SHA-256. A licença é vinculada ao ID Discord do usuário, não ao servidor. `/resgatar-key` é liberado sem licença e `/dono` é exclusivo do `OWNER_DISCORD_ID`. Comandos normais exigem licença ativa, inclusive para o proprietário.

## Loja e pagamentos
O catálogo aceita produto/opção, preço, estoque e texto de entrega. A seleção cria pedido e reserva estoque. O PIX é criado pela API oficial Mercado Pago. O endpoint `POST /webhooks/mercadopago` valida HMAC em `x-signature`, consulta o pagamento na API e confere valor e pedido antes de marcar como pago. O bot tenta enviar a entrega por DM.

Configure `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` e um endpoint público HTTPS. Configure no painel do Mercado Pago a URL `https://SEU_HOST/webhooks/mercadopago`. O `PAYMENT_PAYER_EMAIL` é um email de pagador válido que você deve configurar conforme o fluxo da sua conta. Teste primeiro com credenciais de teste.

## Comandos
Inclui 22 slash commands: `/resgatar-key`, `/dono`, `/configurar`, `/painel`, `/criar-produto`, `/listar-produtos`, `/ia-loja`, `/editar-estoque`, `/excluir-produto`, `/pedidos`, `/cancelar-pedido`, `/vendas`, `/comprar`, `/meus-pedidos`, `/ajuda-loja`, `/status-loja`, `/configurar-suporte`, `/configurar-categoria`, `/configurar-cargo`, `/configurar-pagamento`, `/licenca-info`, `/anunciar`.

## Verificação local
`npm test` e `npm run migrate` (com banco disponível). `GET /health` verifica o processo HTTP. Não use em produção sem primeiro testar fluxo Discord e pagamentos com uma loja/conta de teste.

## Segurança e limitações conhecidas
- Não comite `.env`, tokens, credenciais ou chaves.
- Configure cargos/permissões Discord com privilégio mínimo.
- A confirmação de pagamento só ocorre pelo webhook assinado e após consulta à API.
- Os atalhos de configuração de suporte/categoria/cargo ainda não possuem wizard interativo; exibem orientação. O cancelamento de pedido pelo comprador é para pedidos pendentes. Estornos e cartão não estão implementados nesta versão.
- A entrega automática ocorre por DM; se o usuário bloquear mensagens, o pedido permanece pago e exige atendimento manual.
- Testes unitários não substituem homologação real com Discord, PostgreSQL e Mercado Pago.
