import {
  hasWhatsappLook,
  isWhatsappGroupInbox,
  parseGroupAuthor,
} from '../whatsappLook';

describe('whatsappLook', () => {
  it('applies to whatsapp channels, mirrored groups and mirrored whatsapp numbers only', () => {
    const group = {
      channel_type: 'Channel::Api',
      additional_attributes: { kind: 'whatsapp_groups' },
    };
    expect(isWhatsappGroupInbox(group)).toBe(true);
    expect(hasWhatsappLook(group)).toBe(true);
    expect(hasWhatsappLook({ channel_type: 'Channel::Whatsapp' })).toBe(true);
    expect(
      hasWhatsappLook({ channel_type: 'Channel::Api', name: 'WhatsApp Joana' })
    ).toBe(true);
    expect(
      hasWhatsappLook({ channel_type: 'Channel::Api', name: 'Outra API' })
    ).toBe(false);
    expect(hasWhatsappLook({ channel_type: 'Channel::WebWidget' })).toBe(false);
    expect(hasWhatsappLook(undefined)).toBe(false);
  });

  it('splits the author from the mirrored group message', () => {
    const author = parseGroupAuthor(
      '**Maria Teste (+5521999990001)**: bom dia\nsegunda linha'
    );
    expect(author).toMatchObject({
      name: 'Maria Teste',
      phone: '+55 21 99999-0001',
      text: 'bom dia\nsegunda linha',
    });
    expect(parseGroupAuthor('**+5541999001122**: oi').name).toBe(
      '+55 41 99900-1122'
    );
    expect(parseGroupAuthor('**234321369678058@lid**: oi').name).toBe(
      'Participante'
    );
    expect(parseGroupAuthor('**Ana Foto (+5521999990003)**').text).toBe('');
  });

  it('keeps the same color for the same person and ignores other content', () => {
    const a = parseGroupAuthor('**Maria (+5521999990001)**: um');
    const b = parseGroupAuthor('**Maria (+5521999990001)**: dois');
    expect(a.colorClass).toBe(b.colorClass);
    expect(parseGroupAuthor('texto com **negrito** no meio')).toBeNull();
    expect(parseGroupAuthor('disparo do número')).toBeNull();
    expect(parseGroupAuthor(null)).toBeNull();
  });
});
