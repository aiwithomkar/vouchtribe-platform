import { createAdminClient } from '@/lib/supabase/admin'

export async function logAuditAction(
  adminId: string,
  actionType: string,
  targetTable: string,
  targetId: string,
  details?: Record<string, unknown>
) {
  const supabase = createAdminClient()
  await supabase.from('audit_log').insert({
    admin_id: adminId,
    action_type: actionType,
    target_table: targetTable,
    target_id: targetId,
    details: details ?? null,
  })
}
