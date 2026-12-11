# Grupos de WhatsApp espelhados: guarda as mensagens por 90 dias (Breno, 11/12).
# Roda uma vez por dia e apaga em lotes; GROUP_MESSAGES_RETENTION_DAYS muda o prazo.
class Internal::RemoveOldGroupMessagesJob < ApplicationJob
  queue_as :purgable

  BATCH_SIZE = 1000

  def perform
    inbox_ids = Inbox.whatsapp_groups.pluck(:id)
    return if inbox_ids.empty?

    cutoff = ENV.fetch('GROUP_MESSAGES_RETENTION_DAYS', 90).to_i.days.ago
    scope = Message.unscoped.where(inbox_id: inbox_ids).where(created_at: ...cutoff)
    removed = 0
    scope.in_batches(of: BATCH_SIZE) do |batch|
      ids = batch.pluck(:id)
      # anexos têm arquivo no storage: esses passam pelo destroy; o resto sai em um DELETE só
      with_files = Attachment.where(message_id: ids).distinct.pluck(:message_id)
      Message.unscoped.where(id: with_files).find_each(&:destroy)
      removed += with_files.size + Message.unscoped.where(id: ids - with_files).delete_all
    end
    Rails.logger.info("[Grupos] limpeza de 90 dias: #{removed} mensagens removidas")
  end
end
