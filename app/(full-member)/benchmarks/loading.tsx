import { Skeleton } from '@/components/Skeleton'

export default function BenchmarksLoading() {
  return (
    <div>
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-8 w-72 mb-2" />
      <Skeleton className="h-4 w-56 mb-8" />
      <div className="space-y-4">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
      </div>
    </div>
  )
}
