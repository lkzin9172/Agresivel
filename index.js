import 'dotenv/config';
import {Client,GatewayIntentBits,Events} from 'discord.js';
import {pool} from './src/db.js';
import {hasActiveLicense} from './src/licenses.js';
import {isOwner} from './src/security.js';
import {handleCommand,handleButton,handleSelect,handleModal} from './src/commands.js';
import {startWebhookServer} from './src/web.js';
import {releaseExpiredOrders} from './src/cleanup.js';

const client=new Client({intents:[GatewayIntentBits.Guilds]});
const server=startWebhookServer(client);
let cleanupTimer=null;

client.once(Events.ClientReady,c=>console.log('Bot online: '+c.user.tag));
client.on(Events.InteractionCreate,async i=>{
 try{
  if(i.isChatInputCommand()){
   if(i.commandName!=='resgatar-key'&&i.commandName!=='dono'&&!(await hasActiveLicense(i.user.id)))return i.reply({content:'🔒 Licença necessária. Use /resgatar-key.',ephemeral:true});
   const adminCommands=['criar-produto','editar-estoque','excluir-produto','painel','configurar','configurar-suporte','configurar-categoria','configurar-cargo','configurar-pagamento','anunciar','pedidos','vendas'];
   if(adminCommands.includes(i.commandName)&&!i.memberPermissions?.has('ManageGuild'))return i.reply({content:'É necessário ter Gerenciar servidor.',ephemeral:true});
   return await handleCommand(i);
  }
  if(i.isButton()||i.isStringSelectMenu()||i.isModalSubmit()){
   const id=i.customId||'';
   if(id.startsWith('owner:')&&!isOwner(i.user.id))return i.reply({content:'Acesso negado.',ephemeral:true});
   if(!id.startsWith('license:')&&!id.startsWith('owner:')&&!(await hasActiveLicense(i.user.id)))return i.reply({content:'🔒 Licença necessária.',ephemeral:true});
   if(i.isButton())return await handleButton(i);
   if(i.isStringSelectMenu())return await handleSelect(i);
   if(i.isModalSubmit())return await handleModal(i);
  }
 }catch(e){
  console.error('Falha ao processar interação:',e);
  const p={content:'Erro ao processar: '+String(e.message||e).slice(0,300),ephemeral:true};
  if(i.deferred||i.replied)await i.followUp(p).catch(()=>{});else await i.reply(p).catch(()=>{});
 }
});

if(process.env.DISCORD_TOKEN){
 if(!process.env.DATABASE_URL)console.error('DATABASE_URL ausente: o bot não pode validar licenças nem acessar a loja.');
 else client.login(process.env.DISCORD_TOKEN).catch(e=>{console.error('Falha no login Discord:',e.message);process.exitCode=1;});
}else console.error('DISCORD_TOKEN ausente. Healthcheck/webhook HTTP iniciado; configure o token para conectar o bot.');

if(pool)cleanupTimer=setInterval(()=>releaseExpiredOrders().then(n=>{if(n)console.log('Pedidos expirados liberados:',n);}).catch(console.error),60000);

async function shutdown(){
 if(cleanupTimer)clearInterval(cleanupTimer);
 server.close();
 client.destroy();
 if(pool)await pool.end();
}
process.once('SIGTERM',()=>shutdown().finally(()=>process.exit(0)));
process.once('SIGINT',()=>shutdown().finally(()=>process.exit(0)));
