import 'dotenv/config';
import { Client, GatewayIntentBits, Events } from 'discord.js';
import { pool, query } from './src/db.js';
import { hasActiveLicense } from './src/licenses.js';
import { commands, handleCommand, handleButton, handleModal } from './src/commands.js';
const required = ['DISCORD_TOKEN','OWNER_DISCORD_ID','DATABASE_URL'];
const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error('Configuracao pendente:', missing.join(', '));
  if (process.env.RAILWAY_ENVIRONMENT) process.exit(1);
}
if (!process.env.DISCORD_TOKEN) {
  console.log('Projeto pronto para configuracao. Defina DISCORD_TOKEN para conectar o bot.');
} else {
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });
  client.once(Events.ClientReady, c => console.log('Bot conectado como ' + c.user.tag));
  client.on(Events.InteractionCreate, async interaction => {
    try {
      if (interaction.isChatInputCommand()) {
        if (interaction.commandName !== 'resgatar-key' && interaction.commandName !== 'dono') {
          if (interaction.user.id !== process.env.OWNER_DISCORD_ID && !(await hasActiveLicense(interaction.user.id))) {
            return interaction.reply({ content: '🔒 Acesso nao autorizado. Resgate uma KEY para utilizar este sistema.', ephemeral: true });
          }
        }
        return await handleCommand(interaction);
      }
      if (interaction.isButton()) return await handleButton(interaction);
      if (interaction.isModalSubmit()) return await handleModal(interaction);
    } catch (error) {
      console.error(error);
      const payload = { content: 'Ocorreu um erro ao processar sua solicitacao.', ephemeral: true };
      if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(()=>{});
      else await interaction.reply(payload).catch(()=>{});
    }
  });
  client.login(process.env.DISCORD_TOKEN);
}
process.on('SIGTERM', async () => { if (pool) await pool.end(); process.exit(0); });
