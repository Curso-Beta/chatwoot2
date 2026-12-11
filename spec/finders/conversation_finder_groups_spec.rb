require 'rails_helper'

# Grupos de WhatsApp espelhados (caixa API com kind = whatsapp_groups): só no menu Grupos e só para administradores
describe ConversationFinder do
  let!(:account) { create(:account) }
  let!(:admin) { create(:user, account: account, role: :administrator) }
  let!(:agent) { create(:user, account: account, role: :agent) }
  let!(:inbox) { create(:inbox, account: account) }
  let!(:group_inbox) do
    create(:inbox, account: account, channel: create(:channel_api, account: account, additional_attributes: { kind: 'whatsapp_groups' }))
  end
  let!(:normal) { create(:conversation, account: account, inbox: inbox) }
  let!(:group) { create(:conversation, account: account, inbox: group_inbox) }

  before do
    Rails.cache.delete('inboxes/whatsapp_group_ids')
    create(:inbox_member, user: agent, inbox: inbox)
    Current.account = account
  end

  def ids(user, params)
    described_class.new(user, params.merge(status: 'all', assignee_type: 'all')).perform[:conversations].pluck(:id)
  end

  it 'tira os grupos da lista geral, para administrador e atendente' do
    expect(ids(admin, {})).to eq([normal.id])
    expect(ids(agent, {})).to eq([normal.id])
  end

  it 'mostra os grupos no menu Grupos só para administrador' do
    expect(ids(admin, { conversation_type: 'groups' })).to eq([group.id])
    expect(ids(agent, { conversation_type: 'groups' })).to be_empty
  end

  it 'filtra por campanha (caixa) para administrador e nega ao atendente' do
    expect(ids(admin, { conversation_type: 'groups', inbox_id: group_inbox.id })).to eq([group.id])
    expect(ids(agent, { inbox_id: group_inbox.id })).to be_empty
  end

  it 'reconhece a caixa de grupos e barra os eventos dela' do
    dispatcher = Rails.configuration.dispatcher.async_dispatcher
    expect(group_inbox.whatsapp_groups?).to be(true)
    expect(inbox.whatsapp_groups?).to be(false)
    expect(dispatcher.send(:whatsapp_group_event?, { conversation: group })).to be(true)
    expect(dispatcher.send(:whatsapp_group_event?, { conversation: normal })).to be(false)
  end
end
