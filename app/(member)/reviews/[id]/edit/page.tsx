import { loadPlatformSettings } from '@/lib/platform-settings'

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const platformSettings = await loadPlatformSettings()

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-foreground mb-2">Edit Review</h1>
      <p className="text-muted-foreground mb-8">Edit your review (within {platformSettings.review_edit_window_days} days of submission).</p>

      <div className="rounded-xl border border-border bg-white p-8 text-center">
        <p className="text-muted-foreground">Review edit form - coming soon.</p>
        <p className="text-xs text-muted-foreground mt-2">Review ID: {id}</p>
      </div>
    </div>
  )
}
