class AsyncDispatcher < BaseDispatcher
  def dispatch(event_name, timestamp, data)
    EventDispatcherJob.perform_later(event_name, timestamp, data)
  end

  def publish_event(event_name, timestamp, data)
    event_object = Events::Base.new(event_name, timestamp, data)
    return publish_group_event(event_object) if whatsapp_group_event?(data)

    publish(event_object.method_name, event_object)
  end

  # Grupos de WhatsApp espelhados (Breno, 11/12): ficam só no menu Grupos. Nada de automação,
  # SLA, CSAT, notificação, relatório, webhook de conta ou agente de IA; só o contador de não lidas
  # e o aviso da resposta escrita pelo time.
  def publish_group_event(event_object)
    listener = Conversations::UnreadCounts::Listener.instance
    method_name = event_object.method_name
    listener.public_send(method_name, event_object) if listener.respond_to?(method_name)
    deliver_group_reply(event_object.data[:message]) if method_name.to_s == 'message_created'
  end

  # Resposta escrita na conversa do grupo (Breno, 14/12): vai para o webhook da própria caixa, que a
  # manda ao WhatsApp. Mensagem copiada do WhatsApp tem source_id e não volta para lá.
  def deliver_group_reply(message)
    return unless message&.outgoing? && !message.private? && message.source_id.blank? && message.sender.is_a?(User)

    channel = message.inbox.channel
    return if channel.webhook_url.blank?

    WebhookJob.perform_later(channel.webhook_url, message.webhook_data.merge(event: 'message_created'), :api_inbox_webhook,
                             secret: channel.secret, delivery_id: SecureRandom.uuid)
  end

  def whatsapp_group_event?(data)
    record = data[:conversation] || data[:message]
    inbox_id = record.try(:inbox_id)
    inbox_id.present? && Inbox.whatsapp_group_ids.include?(inbox_id)
  rescue StandardError
    false
  end

  def listeners
    [
      AutomationRuleListener.instance,
      CampaignListener.instance,
      CsatSurveyListener.instance,
      HookListener.instance,
      InstallationWebhookListener.instance,
      NotificationListener.instance,
      ParticipationListener.instance,
      Conversations::UnreadCounts::Listener.instance,
      ReportingEventListener.instance,
      WebhookListener.instance
    ]
  end
end

AsyncDispatcher.prepend_mod_with('AsyncDispatcher')
