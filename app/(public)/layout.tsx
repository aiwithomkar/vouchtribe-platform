import { Navbar } from '@/components/Navbar'
import Link from 'next/link'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="bg-atlas-warm atlas-grain py-12 md:py-20 border-t border-emerald-100/40">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 md:gap-8 mb-8 md:mb-12">
            <div>
              <p className="font-serif-display text-2xl text-stone-900 mb-2">VouchTribe</p>
              <p className="text-xs text-stone-500 mb-4 italic">Made by creators who got tired of going in blind.</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-[0.15em] mb-4">Platform</h4>
              <div className="space-y-2.5">
                <Link href="/about" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">About</Link>
                <Link href="/how-it-works" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">How It Works</Link>
                <Link href="/brands" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Brand Directory</Link>
                <Link href="/founding-members" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Founding Members</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-[0.15em] mb-4">Legal</h4>
              <div className="space-y-2.5">
                <Link href="/terms" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Terms</Link>
                <Link href="/privacy" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Privacy</Link>
                <Link href="/guidelines" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Guidelines</Link>
                <Link href="/grievance" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Grievance</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-[0.15em] mb-4">For Creators</h4>
              <div className="space-y-2.5">
                <Link href="/apply" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Apply to Join</Link>
                <Link href="/for-brands" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">For Brands</Link>
                <Link href="/claim-brand" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Claim Your Brand</Link>
                <Link href="/login" className="block text-sm text-stone-700 hover:text-[#1F4F35] transition-colors duration-150">Log In</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-emerald-100/40 pt-6 text-center text-xs text-stone-500">
            <p>&copy; {new Date().getFullYear()} VouchTribe. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
