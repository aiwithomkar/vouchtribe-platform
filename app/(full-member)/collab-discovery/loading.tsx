import { Skeleton, CardSkeleton } from '@/components/Skeleton'

export default function CollabDiscoveryLoading() {
  return (
    <div>
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-8 w-96 mb-2" />
      <Skeleton className="h-4 w-48 mb-6" />
      <div className="flex gap-3 mb-6">
        {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-36 rounded" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map(i => <CardSkeleton key={i} />)}
      </div>
    </div>
  )
}
