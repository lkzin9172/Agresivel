import 'dotenv/config';
import {Client,GatewayIntentBits,Events} from 'discord.js';
import {pool} from './src/db.js';
import {hasActiveLicense} from './src/licenses.js';
import {isOwner} from './src/security.js';
import {commands,handleCommand,handleButton,handleSelect,handleModal} from './src/commands.js';
if(!process.env.DISCORD_TOKEN){console.log('Aguardando DISCORD_TOKEN. Configure as variáveis privadas para conectar o bot.')}
else{
 const client=new Client({intents:[GatewayIntentBits.Guilds]});
 client.once(Events.ClientReady,c=>console.log('Bot online: '+c.user.tag));
 client.on(Events.InteractionCreate,async i=>{
  try{
   if(i.isChatInputCommand()){
    if(i.commandName!=='resgatar-key'&&i.commandName!=='dono'&&!(await hasActiveLicense(i.user.id)))return i.reply({content:'🔒 Acesso não autorizado. Resgate uma KEY para utilizar o sistema.',ephemeral:true});
    if(['criar-produto','painel','configurar'].includes(i.commandName)&&!i.memberPermissions?.has('ManageGuild'))return i.reply({content:'É necessário ter Gerenciar servidor.',ephemeral:true});
    return await handleCommand(i);
   }
   if(i.isButton()||i.isStringSelectMenu()||i.isModalSubmit()){
    const id=i.customId||'';
    if(id.startsWith('owner:')&&!isOwner(i.user.id))return i.reply({content:'Acesso negado.',ephemeral:true});
    if(!id.startsWith('license:')&&!id.startsWith('owner:')&&!(await hasActiveLicense(i.user.id)))return i.reply({content:'🔒 Sua licença não está ativa. Resgate uma KEY.',ephemeral:true});
    if(i.isButton())return await handleButton(i);
    if(i.isStringSelectMenu())return await handleSelect(i);
    if(i.isModalSubmit())return await handleModal(i);
   }
  }catch(e){console.error(e);const p={content:'Erro ao processar. Verifique os logs.',ephemeral:true};if(i.deferred||i.replied)await i.followUp(p).catch(()=>{});else await i.reply(p).catch(()=>{})}
 });
 client.login(process.env.DISCORD_TOKEN);
}
process.on('SIGTERM',async()=>{if(pool)await pool.end();process.exit(0)});
