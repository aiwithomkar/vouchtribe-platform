import { Skeleton } from '@/components/Skeleton'

/**
 * Mirrors the redesigned dashboard silhouette (identity hero → impact stat band
 * → action row → content card → 2×2 grid) so the loaded page lands without shift.
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      {/* Identity hero */}
      <div className="rounded-2xl border border-primary/10 bg-atlas-warm p-6">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="h-4 w-72 mt-3" />
      </div>

      {/* Impact stat band */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <Skeleton className="h-4 w-24 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-4" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
      </div>

      {/* Primary action row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>

      {/* Content card (community reviews) */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>

      {/* 2×2 secondary grid */}
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-4 space-y-2">
            <Skeleton className="h-5 w-5" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    </div>
  )
}
