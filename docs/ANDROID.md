# Configuração pelo Android
1. Abra o repositório no GitHub e conecte-o ao Railway.
2. Adicione PostgreSQL ao projeto Railway.
3. Nas variáveis privadas do serviço do bot, configure DISCORD_TOKEN, DISCORD_CLIENT_ID, OWNER_DISCORD_ID e DATABASE_URL (referência do PostgreSQL).
4. Adicione GEMINI_API_KEY apenas se usar a função de prévia por IA.
5. Execute npm run migrate e npm run register após instalar dependências.
6. Confira os logs do serviço. O bot só conecta com token válido e permissões corretas no Discord.
