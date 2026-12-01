import { Skeleton } from '@/components/Skeleton'

export default function NotificationsLoading() {
  return (
    <div>
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-8 w-40 mb-2" />
      <Skeleton className="h-4 w-56 mb-8" />
      <div className="space-y-2">
        {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
      </div>
    </div>
  )
}
