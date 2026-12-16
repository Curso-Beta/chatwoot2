// Linhas de entrada/saída dos grupos de WhatsApp espelhados (menu Grupos): "+5521999998888 entrou no grupo".
// Viram uma linha pequena e discreta: só o número e o que aconteceu (Breno, 15/12).
const LINE =
  /^(\+\d{8,15}|Participante) (entrou|saiu|virou admin|deixou de ser admin)(?: (?:no|do) grupo)?$/;

const SIGNS = {
  entrou: '+',
  saiu: '−',
  'virou admin': '★',
  'deixou de ser admin': '☆',
};

export const formatGroupPhone = phone => {
  const br = phone.match(/^\+55(\d{2})(\d{4,5})(\d{4})$/);
  return br ? `+55 ${br[1]} ${br[2]}-${br[3]}` : phone;
};

// Devolve as linhas já separadas, ou null se o conteúdo não for (só) entrada/saída de grupo.
export const parseGroupParticipation = content => {
  if (!content || typeof content !== 'string') return null;
  const lines = content.split('\n').map(line => line.trim());
  const parsed = lines.map(line => line.match(LINE));
  if (parsed.some(match => !match)) return null;
  return parsed.map(([, who, action]) => ({
    who: formatGroupPhone(who),
    action,
    sign: SIGNS[action],
  }));
};
