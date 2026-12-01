import { loadFreemiumSettings, canBrandAccess } from '@/lib/freemium-settings'
import { UpgradeGate } from '@/components/UpgradeGate'
import { AnalyticsClient } from './AnalyticsClient'

export default async function BrandAnalyticsPage() {
  const settings = await loadFreemiumSettings()
  const locked = !canBrandAccess('analytics', settings)

  if (locked) {
    return (
      <div className="py-12">
        <UpgradeGate locked message={settings.brand_upgrade_message} ctaText={settings.brand_upgrade_cta} ctaUrl={settings.brand_upgrade_url}>
          <div />
        </UpgradeGate>
      </div>
    )
  }

  return <AnalyticsClient />
}
