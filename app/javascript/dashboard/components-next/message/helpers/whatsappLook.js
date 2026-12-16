import wallpaperUrl from 'dashboard/assets/images/whatsapp-wallpaper.jpg';

// Visual de WhatsApp nas conversas que vêm do WhatsApp (Breno, 15/12): fundo, balão verde para o que saiu,
// balão branco para o que chegou e, nos grupos, o nome de quem falou em cor no topo do balão.

export const isWhatsappGroupInbox = inbox =>
  inbox?.additional_attributes?.kind === 'whatsapp_groups';

// Canal oficial do WhatsApp, grupos espelhados e as caixas de API que espelham números de WhatsApp
export const hasWhatsappLook = inbox =>
  isWhatsappGroupInbox(inbox) ||
  inbox?.channel_type === 'Channel::Whatsapp' ||
  (inbox?.channel_type === 'Channel::Api' &&
    /^WhatsApp\b/i.test(inbox?.name || ''));

// Fundo claro com o papel de parede do WhatsApp (imagem enviada pelo Breno, 15/12); no tema escuro, só a cor.
export const WHATSAPP_BACKGROUND =
  'bg-[#f5f1ea] bg-[image:var(--wa-wallpaper)] bg-repeat dark:bg-[#0b141a] dark:bg-none';

export const WHATSAPP_WALLPAPER = {
  '--wa-wallpaper': `url("${wallpaperUrl}")`,
  backgroundSize: '420px auto',
  backgroundAttachment: 'local',
};

// Cores dos nomes, como no WhatsApp: a mesma pessoa fica sempre com a mesma cor
const AUTHOR_COLORS = [
  'text-[#06cf9c] dark:text-[#06cf9c]',
  'text-[#007bfc] dark:text-[#53bdeb]',
  'text-[#d4396e] dark:text-[#f15c8d]',
  'text-[#a15ee0] dark:text-[#c89bff]',
  'text-[#d47c0f] dark:text-[#ffb74a]',
  'text-[#0f9b8e] dark:text-[#42c7b8]',
  'text-[#c4532d] dark:text-[#ff8a65]',
  'text-[#5f66cd] dark:text-[#8f96ff]',
];

const colorFor = key => {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 2147483647;
  }
  return AUTHOR_COLORS[hash % AUTHOR_COLORS.length];
};

const formatPhone = phone => {
  const br = phone.match(/^\+55(\d{2})(\d{4,5})(\d{4})$/);
  return br ? `+55 ${br[1]} ${br[2]}-${br[3]}` : phone;
};

// O espelho grava a mensagem recebida do grupo como "**Nome (+telefone)**: texto".
// Devolve { name, phone, text, colorClass } ou null se o conteúdo não tiver esse formato.
export const parseGroupAuthor = content => {
  if (!content || typeof content !== 'string') return null;
  const match = content.match(/^\*\*([^*\n]+)\*\*(?::[ \t]?([\s\S]*))?$/);
  if (!match) return null;
  const [, who, text = ''] = match;
  const withPhone = who.match(/^(.*?)\s*\((\+\d{8,15})\)$/);
  let name = withPhone ? withPhone[1] : who;
  let phone = withPhone ? formatPhone(withPhone[2]) : '';
  if (/^\+\d{8,15}$/.test(name)) {
    phone = '';
    name = formatPhone(name);
  } else if (/@lid$/.test(name)) {
    name = 'Participante';
  }
  return { name, phone, text, colorClass: colorFor(who) };
};
