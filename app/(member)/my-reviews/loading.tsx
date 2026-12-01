import { ReviewCardSkeleton, Skeleton } from '@/components/Skeleton'

export default function MyReviewsLoading() {
  return (
    <div>
      <Skeleton className="h-4 w-32 mb-4" />
      <div className="flex justify-between mb-8">
        <div>
          <Skeleton className="h-8 w-40 mb-2" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>
      <div className="space-y-4">
        {[1,2,3].map(i => <ReviewCardSkeleton key={i} />)}
      </div>
    </div>
  )
}
