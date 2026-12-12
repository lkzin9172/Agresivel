import {query} from './db.js';
export async function getGuildSettings(guildId){const r=await query('SELECT settings FROM guild_settings WHERE guild_id=$1',[guildId]);return r.rows[0]?.settings||{};}
export async function setGuildSetting(guildId,key,value){await query("INSERT INTO guild_settings(guild_id,settings) VALUES($1,jsonb_build_object($2,$3)) ON CONFLICT(guild_id) DO UPDATE SET settings=guild_settings.settings || EXCLUDED.settings,updated_at=NOW()",[guildId,key,String(value)]);}
