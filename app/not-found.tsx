import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Shield } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <Shield size={48} className="text-muted-foreground mb-4" />
      <h1 className="text-4xl font-bold text-foreground mb-2">404</h1>
      <p className="text-muted-foreground mb-6">This page doesn&apos;t exist. Maybe it was removed, or you followed a bad link.</p>
      <div className="flex gap-3">
        <Link href="/">
          <Button>Go Home</Button>
        </Link>
        <Link href="/brands">
          <Button variant="outline">Browse Brands</Button>
        </Link>
      </div>
    </div>
  )
}
