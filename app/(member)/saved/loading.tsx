import { BrandCardSkeleton, Skeleton } from '@/components/Skeleton'

export default function SavedLoading() {
  return (
    <div>
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-8 w-40 mb-2" />
      <Skeleton className="h-4 w-56 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1,2,3].map(i => <BrandCardSkeleton key={i} />)}
      </div>
    </div>
  )
}
