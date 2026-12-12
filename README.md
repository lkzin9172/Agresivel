# BOT-VENDAS-PRO

Projeto Node.js / discord.js com PostgreSQL, licencas por usuario e base para loja.

## Estado atual
Este primeiro commit implementa a fundacao: comandos /resgatar-key e /dono, resgate transacional de keys, hash SHA-256, licencas persistentes e migracao PostgreSQL. **Ainda nao representa a entrega completa** do sistema comercial solicitado: fluxo de compra, estoque completo, Mercado Pago/webhooks, painel administrativo completo, configurador guiado e Gemini ainda precisam ser implementados e testados.

## Requisitos
Node.js 20+, PostgreSQL e aplicacao Discord criada no Developer Portal.

## Configuracao
1. Copie .env.example para .env.
2. Preencha DISCORD_TOKEN, DISCORD_CLIENT_ID, OWNER_DISCORD_ID e DATABASE_URL.
3. Execute `npm install`, `npm run migrate`, `npm run register` e `npm start`.
4. No Railway, conecte este repositorio, adicione PostgreSQL e configure as variaveis privadas.

Nunca publique tokens ou credenciais. O bot nao consegue ficar online sem DISCORD_TOKEN valido.

## Variaveis
Veja [.env.example](.env.example). Mercado Pago e Gemini sao opcionais nesta base e ainda nao estao integrados ao fluxo.

## Testes
`npm test` (testes automatizados serao ampliados junto com os modulos).
