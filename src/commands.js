import {SlashCommandBuilder,EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle,ModalBuilder,TextInputBuilder,TextInputStyle,StringSelectMenuBuilder} from 'discord.js';
import {redeemKey,createKeys,licenseStats} from './licenses.js';
import {createProduct,listProducts,createOrder,setStock,deactivateProduct,orderStats,cancelOrder} from './store.js';
import {createPix} from './payments.js';
import {suggestStoreConfig} from './ai.js';
import {isOwner} from './security.js';
const make=(name,description)=>{
 const b=new SlashCommandBuilder().setName(name).setDescription(description);
 if(name==='cancelar-pedido')b.addIntegerOption(o=>o.setName('id').setDescription('ID do pedido').setRequired(true));
 if(name==='anunciar')b.addStringOption(o=>o.setName('mensagem').setDescription('Texto do aviso').setRequired(true).setMaxLength(1800));
 return b;
};
const specs=[
['resgatar-key','Resgatar licença'],['dono','Painel do proprietário'],['configurar','Ver configuração da loja'],['painel','Publicar vitrine'],['criar-produto','Cadastrar produto'],['listar-produtos','Listar produtos'],['ia-loja','Planejar loja com Gemini'],['editar-estoque','Atualizar estoque'],['excluir-produto','Desativar produto'],['pedidos','Consultar pedidos'],['cancelar-pedido','Cancelar seu pedido pendente'],['vendas','Relatório de vendas'],['comprar','Abrir vitrine de compras'],['meus-pedidos','Consultar seus pedidos'],['ajuda-loja','Ajuda da loja'],['status-loja','Status da loja'],['configurar-suporte','Definir canal de suporte'],['configurar-categoria','Definir categoria de tickets'],['configurar-cargo','Definir cargo de equipe'],['configurar-pagamento','Instruções de pagamento'],['licenca-info','Consultar sua licença'],['anunciar','Publicar aviso da loja']
];
export const commands=specs.map(([n,d])=>make(n,d));
const eph={ephemeral:true};
const input=(id,label,style=TextInputStyle.Short,required=true,max=4000)=>new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setRequired(required).setMaxLength(max);
const admin=i=>i.memberPermissions?.has('ManageGuild');
const owner=i=>isOwner(i.user.id);
function productModal(){const m=new ModalBuilder().setCustomId('product:create').setTitle('Novo produto');m.addComponents(new ActionRowBuilder().addComponents(input('name','Nome')),new ActionRowBuilder().addComponents(input('description','Descrição',TextInputStyle.Paragraph,false)),new ActionRowBuilder().addComponents(input('variant','Opção | preço | estoque | entrega (opcional)',TextInputStyle.Paragraph,true,1000)));return m;}
export async function handleCommand(i){
 const name=i.commandName;
 if(name==='resgatar-key')return i.reply({...eph,content:'Clique para informar sua KEY.',components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('license:redeem').setLabel('Resgatar KEY').setStyle(ButtonStyle.Success))]});
 if(name==='dono'){if(!owner(i))return i.reply({...eph,content:'Acesso negado.'});const s=await licenseStats();return i.reply({...eph,embeds:[new EmbedBuilder().setTitle('Painel do proprietário').addFields({name:'Keys disponíveis',value:String(s.available),inline:true},{name:'Resgatadas',value:String(s.redeemed),inline:true},{name:'Desativadas',value:String(s.disabled),inline:true},{name:'Licenças ativas',value:String(s.active),inline:true})],components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('owner:key:60').setLabel('1 minuto').setStyle(ButtonStyle.Secondary),new ButtonBuilder().setCustomId('owner:key:86400').setLabel('1 dia').setStyle(ButtonStyle.Primary),new ButtonBuilder().setCustomId('owner:key:2592000').setLabel('30 dias').setStyle(ButtonStyle.Success),new ButtonBuilder().setCustomId('owner:key:-1').setLabel('Permanente').setStyle(ButtonStyle.Secondary))]});}
 if(name==='criar-produto')return i.showModal(productModal());
 if(name==='ia-loja'){const m=new ModalBuilder().setCustomId('ai:prompt').setTitle('Planejar loja com IA');m.addComponents(new ActionRowBuilder().addComponents(input('prompt','Descreva sua loja',TextInputStyle.Paragraph,true,4000)));return i.showModal(m);}
 if(name==='configurar')return i.reply({...eph,content:'Configure as variáveis no ambiente, cadastre produtos em /criar-produto e publique em /painel. Pagamentos PIX exigem credenciais Mercado Pago e webhook público HTTPS.'});
 if(name==='ajuda-loja')return i.reply({...eph,content:'Use /comprar para ver produtos, /meus-pedidos para pedidos e /resgatar-key para ativar sua licença.'});
 if(name==='licenca-info'){const r=await (await import('./db.js')).query('SELECT expires_at FROM licenses WHERE discord_user_id=$1 AND revoked_at IS NULL',[i.user.id]);const exp=r.rows[0]?.expires_at;return i.reply({...eph,content:exp?'Licença ativa até '+new Date(exp).toLocaleString('pt-BR')+'.':'Licença permanente ativa.'});}
 if(name==='listar-produtos'||name==='painel'||name==='comprar'){const p=await listProducts(i.guildId);if(!p.length)return i.reply({...eph,content:'Nenhum produto disponível.'});const opts=p.slice(0,25).map(x=>({label:x.name.slice(0,100),value:String(x.id),description:(x.description||'Ver opções').slice(0,100)}));return i.reply({...(name==='listar-produtos'?eph:{}),embeds:[new EmbedBuilder().setColor(0x5865F2).setTitle('Vitrine').setDescription(p.map(x=>'**'+x.name+'** — '+x.variants.map(v=>v.name+' R$ '+(v.price_cents/100).toFixed(2)+' (estoque '+v.stock+')').join(', ')).join('\n').slice(0,4000))],components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('store:product').setPlaceholder('Escolha um produto').addOptions(opts))]});}
 if(name==='editar-estoque'){const m=new ModalBuilder().setCustomId('stock:set').setTitle('Atualizar estoque');m.addComponents(new ActionRowBuilder().addComponents(input('variant_id','ID da opção')),new ActionRowBuilder().addComponents(input('stock','Novo estoque')));return i.showModal(m);}
 if(name==='excluir-produto'){const m=new ModalBuilder().setCustomId('product:delete').setTitle('Desativar produto');m.addComponents(new ActionRowBuilder().addComponents(input('product_id','ID do produto')));return i.showModal(m);}
 if(name==='cancelar-pedido'){await cancelOrder(i.options.getInteger('id',true),i.user.id);return i.reply({...eph,content:'Pedido cancelado e estoque devolvido.'});}
 if(name==='pedidos'||name==='meus-pedidos'){const r=await (await import('./db.js')).query('SELECT id,buyer_id,amount_cents,status,created_at FROM orders WHERE guild_id=$1 '+(name==='meus-pedidos'?'AND buyer_id=$2 ':'')+'ORDER BY id DESC LIMIT 15',name==='meus-pedidos'?[i.guildId,i.user.id]:[i.guildId]);return i.reply({...eph,content:r.rows.map(o=>'#'+o.id+' <@'+o.buyer_id+'> — R$ '+(o.amount_cents/100).toFixed(2)+' — '+o.status).join('\n')||'Nenhum pedido.'});}
 if(name==='vendas'){const s=await orderStats(i.guildId);return i.reply({...eph,content:'Pedidos: '+s.total+' | Pagos: '+s.paid+' | Faturamento: R$ '+(Number(s.revenue)/100).toFixed(2)});}
 if(name==='status-loja')return i.reply({...eph,content:'Loja conectada. Use /painel para consultar os produtos.'});
 if(name==='configurar-suporte'||name==='configurar-categoria'||name==='configurar-cargo')return i.reply({...eph,content:'Este comando ainda não possui seletor interativo nesta versão. Configure os IDs manualmente em guild_settings.'});
 if(name==='configurar-pagamento')return i.reply({...eph,content:'PIX: configure MERCADOPAGO_ACCESS_TOKEN, MERCADOPAGO_WEBHOOK_SECRET, PAYMENT_PAYER_EMAIL e webhook público HTTPS.'});
 if(name==='anunciar')return i.reply({content:i.options.getString('mensagem',true),allowedMentions:{parse:[]}});
 return i.reply({...eph,content:'Comando não implementado.'});
}
export async function handleButton(i){
 if(i.customId==='license:redeem'){const m=new ModalBuilder().setCustomId('license:modal').setTitle('Resgatar licença');m.addComponents(new ActionRowBuilder().addComponents(input('key','Sua KEY',TextInputStyle.Short,true,64)));return i.showModal(m);}
 if(i.customId.startsWith('owner:key:')){if(!owner(i))return i.reply({...eph,content:'Acesso negado.'});const keys=await createKeys(i.user.id,Number(i.customId.split(':').at(-1)),1);return i.reply({...eph,content:'KEY gerada (copie agora): `'+keys[0]+'`'});}
}
export async function handleSelect(i){
 if(i.customId==='store:product'){const p=(await listProducts(i.guildId)).find(x=>String(x.id)===i.values[0]);if(!p)return i.reply({...eph,content:'Produto indisponível.'});const opts=p.variants.filter(v=>v.stock>0).slice(0,25).map(v=>({label:v.name.slice(0,100),value:String(v.id),description:'R$ '+(v.price_cents/100).toFixed(2)}));if(!opts.length)return i.reply({...eph,content:'Sem estoque.'});return i.reply({...eph,content:p.name+' — '+p.description,components:[new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('store:variant').setPlaceholder('Escolha a opção').addOptions(opts))]});}
 if(i.customId==='store:variant'){const o=await createOrder(i.guildId,i.user.id,Number(i.values[0]));try{const pix=await createPix(o);return i.reply({...eph,content:'Pedido #'+o.id+' criado. PIX copia e cola:\n```\n'+pix.qrCode.slice(0,1800)+'\n```\nA confirmação ocorre após webhook validado.'});}catch(e){console.error(e);return i.reply({...eph,content:'Pedido #'+o.id+' criado, mas PIX indisponível: '+e.message+'. Cancele com /cancelar-pedido e ID '+o.id});}}
}
export async function handleModal(i){
 if(i.customId==='license:modal'){try{const r=await redeemKey(i.user.id,i.fields.getTextInputValue('key'));return i.reply({...eph,content:r.expiresAt?'Licença ativa até '+r.expiresAt.toLocaleString('pt-BR')+'.':'Licença permanente ativada.'});}catch(e){return i.reply({...eph,content:e.message==='KEY_INVALIDA_OU_INDISPONIVEL'?'KEY inválida ou indisponível.':e.message==='USUARIO_JA_POSSUI_LICENCA'?'Você já possui licença ativa.':'Falha ao resgatar.'});}}
 if(i.customId==='product:create'){if(!admin(i))return i.reply({...eph,content:'Permissão insuficiente.'});const p=i.fields.getTextInputValue('variant').split('|').map(x=>x.trim());const price=Number(p[1]),stock=Number(p[2]||0);if(!p[0]||!Number.isFinite(price)||price<0||!Number.isInteger(stock)||stock<0)return i.reply({...eph,content:'Formato: Nome | preço | estoque | entrega opcional'});await createProduct(i.guildId,{name:i.fields.getTextInputValue('name'),description:i.fields.getTextInputValue('description'),variants:[{name:p[0],price,stock,deliveryContent:p.slice(3).join('|')}]});return i.reply({...eph,content:'Produto criado com sucesso.'});}
 if(i.customId==='stock:set'){if(!admin(i))return i.reply({...eph,content:'Permissão insuficiente.'});await setStock(i.guildId,Number(i.fields.getTextInputValue('variant_id')),Number(i.fields.getTextInputValue('stock')));return i.reply({...eph,content:'Estoque atualizado.'});}
 if(i.customId==='product:delete'){if(!admin(i))return i.reply({...eph,content:'Permissão insuficiente.'});await deactivateProduct(i.guildId,Number(i.fields.getTextInputValue('product_id')));return i.reply({...eph,content:'Produto desativado.'});}
 if(i.customId==='ai:prompt'){const result=await suggestStoreConfig(i.fields.getTextInputValue('prompt'));return i.reply({...eph,content:'Sugestão Gemini (não aplicada automaticamente):\n'+result.slice(0,1800)});}
}
