import Link from 'next/link'
import { Logo } from '@/components/Logo'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30 px-4">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <Logo size={32} />
        <span className="text-xl font-bold text-foreground">VouchTribe</span>
      </Link>
      {children}
    </div>
  )
}
