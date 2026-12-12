import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits } from 'discord.js';
import { redeemKey, createKeys } from './licenses.js';
export const commands = [
  new SlashCommandBuilder().setName('resgatar-key').setDescription('Ative sua licenca.'),
  new SlashCommandBuilder().setName('dono').setDescription('Painel exclusivo do proprietario.')
];
export async function handleCommand(interaction) {
  if (interaction.commandName === 'resgatar-key') {
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('license:redeem').setLabel('Resgatar KEY').setStyle(ButtonStyle.Success));
    return interaction.reply({ ephemeral: true, embeds: [new EmbedBuilder().setColor(0x5865F2).setTitle('🔑 Ativacao de licenca').setDescription('Clique abaixo para informar sua chave de acesso.')], components: [row] });
  }
  if (interaction.commandName === 'dono') {
    if (interaction.user.id !== process.env.OWNER_DISCORD_ID) return interaction.reply({ content: 'Este comando nao pode ser utilizado. Apenas o proprietario oficial possui autorizacao.', ephemeral: true });
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('owner:generate').setLabel('Gerar KEY').setStyle(ButtonStyle.Success));
    return interaction.reply({ ephemeral: true, embeds: [new EmbedBuilder().setColor(0xD4AF37).setTitle('Painel do proprietario').setDescription('Gerenciamento inicial de licencas.')], components: [row] });
  }
}
export async function handleButton(interaction) {
  if (interaction.customId === 'license:redeem') {
    const modal = new ModalBuilder().setCustomId('license:modal').setTitle('Resgatar licenca');
    modal.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('key').setLabel('Sua KEY').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(64)));
    return interaction.showModal(modal);
  }
  if (interaction.customId === 'owner:generate') {
    if (interaction.user.id !== process.env.OWNER_DISCORD_ID) return interaction.reply({ content: 'Acesso negado.', ephemeral: true });
    const keys = await createKeys(interaction.user.id, 30 * 86400, 1);
    return interaction.reply({ content: 'KEY gerada (30 dias):\n' + keys[0], ephemeral: true });
  }
}
export async function handleModal(interaction) {
  if (interaction.customId !== 'license:modal') return;
  try {
    const result = await redeemKey(interaction.user.id, interaction.fields.getTextInputValue('key'));
    return interaction.reply({ content: result.expiresAt ? 'Licenca ativada! Valida ate ' + result.expiresAt.toLocaleString('pt-BR') : 'Licenca permanente ativada!', ephemeral: true });
  } catch (e) {
    const messages = { KEY_INVALIDA_OU_INDISPONIVEL: 'KEY invalida, utilizada ou indisponivel.', USUARIO_JA_POSSUI_LICENCA: 'Sua conta ja possui uma licenca ativa.' };
    return interaction.reply({ content: messages[e.message] || 'Nao foi possivel ativar a KEY.', ephemeral: true });
  }
}
