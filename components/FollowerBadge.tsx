import { Badge } from '@/components/ui/Badge'
import { FOLLOWER_BAND_LABELS, type FollowerBand } from '@/types/database'

interface FollowerBadgeProps {
  followerBand: FollowerBand
  niche?: string[]
}

export function FollowerBadge({ followerBand, niche }: FollowerBadgeProps) {
  const label = FOLLOWER_BAND_LABELS[followerBand]
  const nicheText = niche?.length ? niche.slice(0, 2).join(', ') : null

  return (
    <Badge variant="outline">
      {label}{nicheText ? ` \u00B7 ${nicheText}` : ''}
    </Badge>
  )
}
