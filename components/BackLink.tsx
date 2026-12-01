import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

interface BackLinkProps {
  href: string
  label: string
}

export function BackLink({ href, label }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm text-[#1F4F35] hover:text-[#163827] transition-colors mb-4 min-h-[44px] min-w-[44px]"
    >
      <ArrowLeft size={16} />
      {label}
    </Link>
  )
}
