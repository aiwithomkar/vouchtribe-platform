import { Skeleton } from '@/components/Skeleton'

export default function BrandDetailLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Skeleton className="h-4 w-32 mb-4" />
      <Skeleton className="h-10 w-64 mb-2" />
      <div className="flex gap-2 mb-8">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-32 rounded-full" />
      </div>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
      <Skeleton className="h-48 rounded-xl mb-8" />
    </div>
  )
}
