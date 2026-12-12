import {ChannelType,PermissionFlagsBits,ActionRowBuilder,ButtonBuilder,ButtonStyle} from 'discord.js';
import {getGuildSettings} from './settings.js';
import {query} from './db.js';
export async function createTicket(interaction){
 const settings=await getGuildSettings(interaction.guildId);
 const overwrites=[
  {id:interaction.guild.roles.everyone.id,deny:[PermissionFlagsBits.ViewChannel]},
  {id:interaction.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory,PermissionFlagsBits.AttachFiles]},
  {id:interaction.client.user.id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ManageChannels,PermissionFlagsBits.ReadMessageHistory]}
 ];
 if(settings.support_role_id)overwrites.push({id:settings.support_role_id,allow:[PermissionFlagsBits.ViewChannel,PermissionFlagsBits.SendMessages,PermissionFlagsBits.ReadMessageHistory]});
 const channel=await interaction.guild.channels.create({name:'ticket-'+interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,80),type:ChannelType.GuildText,parent:settings.ticket_category_id||undefined,permissionOverwrites:overwrites,topic:'Ticket de suporte — usuário '+interaction.user.id});
 await query('INSERT INTO support_tickets(guild_id,channel_id,user_id,status) VALUES($1,$2,$3,$4)',[interaction.guildId,channel.id,interaction.user.id,'open']);
 const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket:close').setLabel('Fechar ticket').setStyle(ButtonStyle.Danger));
 await channel.send({content:'Olá <@'+interaction.user.id+'>! Descreva sua solicitação. A equipe responderá aqui.',components:[row]});
 if(settings.support_channel_id){const log=await interaction.guild.channels.fetch(settings.support_channel_id).catch(()=>null);if(log?.isTextBased())await log.send({content:'Novo ticket: '+channel+' — criado por <@'+interaction.user.id+'>'+ (settings.support_role_id?' <@&'+settings.support_role_id+'>':'') ,allowedMentions:{parse:[]}}).catch(()=>{});}
 return channel;
}
export async function closeTicket(channelId,userId,canManage){
 const r=await query("SELECT * FROM support_tickets WHERE channel_id=$1 AND status='open'",[channelId]);
 if(!r.rowCount)throw new Error('Ticket já fechado ou não encontrado.');
 if(r.rows[0].user_id!==userId&&!canManage)throw new Error('Somente o criador ou a equipe pode fechar.');
 await query("UPDATE support_tickets SET status='closed',closed_at=NOW() WHERE channel_id=$1",[channelId]);
}
