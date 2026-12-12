# BOT DE VENDAS DISCORD PRO

Projeto Node.js 20+, discord.js 14, PostgreSQL, Mercado Pago PIX/cartão e Gemini opcional. Preparado para deploy manual. **Nenhum deploy é feito por este repositório.**

## Pastas
- `src/`: comandos Discord, banco, licenças, segurança, catálogo, pedidos, pagamentos, webhook, tickets, configurações e limpeza de pedidos.
- `migrations/`: schema SQL versionado.
- `scripts/`: migração e registro de slash commands.
- `tests/`: testes unitários.
- `.github/workflows/`: validação automatizada de sintaxe e testes.
- `.env.example`: variáveis necessárias.

## Deploy manual
1. Node.js 20+ e PostgreSQL.
2. Configure `DATABASE_URL`, `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `OWNER_DISCORD_ID`.
3. Para PIX/cartão: configure `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`, `PAYMENT_PAYER_EMAIL` e `PUBLIC_BASE_URL` HTTPS.
4. Para IA, configure `GEMINI_API_KEY` (opcional).
5. Rode `npm install`, `npm run migrate`, `npm run register` e `npm start`.

## Funcionalidades
- 22 slash commands, incluindo catálogo, gestão de produto/estoque, vendas, pedidos, licenças, suporte e configurações.
- Licenças por usuário Discord, keys armazenadas em hash e painel de proprietário com geração de KEY de 1 minuto, 1 dia, 30 dias ou permanente, além de revogação.
- Catálogo com variantes, estoque, entrega, reserva de estoque e liberação automática após expiração.
- Checkout PIX e cartão via Mercado Pago. Webhook com assinatura HMAC, consulta à API e conferência do valor antes de marcar como pago.
- Tickets privados com permissões por usuário e equipe.
- Configuração de canal/categoria/cargo de suporte.
- Health endpoint `GET /health`.

## Observações de segurança
Não comite tokens. O endpoint `POST /webhooks/mercadopago` deve ser configurado no painel do provedor e acessível por HTTPS. Homologue com credenciais de teste antes de receber pagamentos reais. Estornos não estão implementados. A entrega automática é por DM; se o usuário bloquear mensagens, será necessário atendimento manual. Testes automatizados não substituem homologação real com Discord, PostgreSQL e Mercado Pago.
