import { createClient } from '@/lib/supabase/server'
import { loadFreemiumSettings, canCreatorAccess } from '@/lib/freemium-settings'
import { UpgradeGate } from '@/components/UpgradeGate'
import { CollabDiscoveryClient } from './CollapDiscoveryClient'

export default async function CollabDiscoveryPage() {
  const supabase = await createClient()
  const settings = await loadFreemiumSettings()
  const { data: { user } } = await supabase.auth.getUser()

  let isFoundingMember = false
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('is_founding_member').eq('id', user.id).single()
    isFoundingMember = profile?.is_founding_member ?? false
  }

  const locked = !canCreatorAccess('collab_discovery', settings, isFoundingMember)

  if (locked) {
    return (
      <div className="mx-auto max-w-3xl py-12">
        <UpgradeGate locked message={settings.creator_upgrade_message} ctaText={settings.creator_upgrade_cta} ctaUrl={settings.creator_upgrade_url}>
          <div />
        </UpgradeGate>
      </div>
    )
  }

  return <CollabDiscoveryClient />
}
