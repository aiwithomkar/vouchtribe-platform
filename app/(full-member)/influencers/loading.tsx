import { CardSkeleton } from '@/components/Skeleton'

export default function InfluencersLoading() {
  return (
    <div>
      <div className="animate-pulse mb-6">
        <div className="h-8 w-48 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-72 bg-muted rounded-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1,2,3,4,5,6].map(i => <CardSkeleton key={i} />)}
      </div>
    </div>
  )
}
