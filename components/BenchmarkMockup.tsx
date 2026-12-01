import { TrendingUp } from 'lucide-react'

export function BenchmarkMockup() {
  return (
    <div
      className="hidden md:block max-w-[280px]"
      style={{
        transform: 'rotate(-3deg)',
        animation: 'float 6s ease-in-out infinite 1.5s',
      }}
    >
      <div className="glass-atlas p-5 space-y-2">
        <p className="text-[10px] text-[#1F4F35] font-semibold uppercase tracking-wider">What are creators like you charging?</p>
        <p className="text-xs text-gray-500">Beauty &middot; 10K-50K &middot; Instagram Reel</p>
        <div className="flex items-baseline gap-2">
          <p className="text-2xl font-bold text-[#1F4F35]">₹15,000 – ₹25,000</p>
          <TrendingUp size={16} className="text-green-500" />
        </div>
        <p className="text-[10px] text-gray-400">Based on 47 verified creator reports</p>
      </div>
    </div>
  )
}
