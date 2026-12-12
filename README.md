# BOT-VENDAS-PRO
Bot Discord em Node.js 20+, discord.js 14 e PostgreSQL.

## Recursos nesta primeira entrega técnica
- Licenças vinculadas ao usuário Discord; keys aleatórias armazenadas como SHA-256; resgate transacional e expiração.
- /dono restrito a OWNER_DISCORD_ID, estatísticas e geração de keys de 1 dia, 30 dias e permanente.
- Cadastro básico de produto, vitrine, seleção de opção, pedido e reserva de estoque.
- Prévia de configuração com Gemini, sem executar alterações automaticamente.
- Migração PostgreSQL, registro de comandos e configuração Railway.

## Configurar
1. Copie .env.example para .env.
2. Preencha DISCORD_TOKEN, DISCORD_CLIENT_ID, OWNER_DISCORD_ID e DATABASE_URL.
3. Execute npm install, npm run migrate, npm run register e npm start.
4. No Railway, conecte este repositório, associe PostgreSQL e configure as variáveis como segredos.

## Estado e limitações
Este código NÃO deve ser anunciado como sistema comercial completo ainda. Não estão concluídos: todos os comandos originalmente solicitados, edição/exclusão completa de produtos, gestão de estoque pelo painel, checkout de cartão, webhook Mercado Pago com validação de assinatura, entrega automática, painel visual completo, relatórios detalhados e wizard de configuração por etapas. Gemini gera somente uma proposta textual. Pagamentos reais não devem ser considerados confirmados sem webhook verificado. Teste em servidor privado antes de uso comercial.

Nunca publique tokens. O bot só ficará online após receber token Discord válido. OWNER_DISCORD_ID não substitui a licença para comandos normais.
