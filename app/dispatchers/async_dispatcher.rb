class AsyncDispatcher < BaseDispatcher
  def dispatch(event_name, timestamp, data)
    EventDispatcherJob.perform_later(event_name, timestamp, data)
  end

  def publish_event(event_name, timestamp, data)
    event_object = Events::Base.new(event_name, timestamp, data)
    return publish_group_event(event_object) if whatsapp_group_event?(data)

    publish(event_object.method_name, event_object)
  end

  # Grupos de WhatsApp espelhados (Breno, 11/12): só leitura no menu Grupos. Nada de automação,
  # SLA, CSAT, notificação, relatório, webhook ou agente de IA; só o contador de não lidas.
  def publish_group_event(event_object)
    listener = Conversations::UnreadCounts::Listener.instance
    method_name = event_object.method_name
    listener.public_send(method_name, event_object) if listener.respond_to?(method_name)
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
