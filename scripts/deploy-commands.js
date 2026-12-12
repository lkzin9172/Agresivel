import 'dotenv/config';
import {REST,Routes} from 'discord.js';
import {commands} from '../src/commands.js';
if(!process.env.DISCORD_TOKEN||!process.env.DISCORD_CLIENT_ID)throw Error('Configure DISCORD_TOKEN e DISCORD_CLIENT_ID.');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const route=process.env.DISCORD_GUILD_ID?Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID,process.env.DISCORD_GUILD_ID):Routes.applicationCommands(process.env.DISCORD_CLIENT_ID);
await rest.put(route,{body:commands.map(c=>c.toJSON())});
console.log(commands.length+' comandos registrados.');
