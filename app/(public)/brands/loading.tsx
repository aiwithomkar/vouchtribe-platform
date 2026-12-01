import { BrandCardSkeleton } from '@/components/Skeleton'

export default function BrandsLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="animate-pulse mb-8">
        <div className="h-8 w-48 bg-muted rounded-lg mb-2" />
        <div className="h-4 w-72 bg-muted rounded-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <BrandCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}
