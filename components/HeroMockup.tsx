import { Star } from 'lucide-react'

export function HeroMockup() {
  return (
    <div
      className="buffer-product-perspective"
    >
      <div className="buffer-product-preview">
        {/* Browser title bar */}
        <div className="buffer-product-bar">
          <div className="flex gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="buffer-product-url">
              vouchtribe.example.invalid/brands/demo-studio
            </div>
          </div>
        </div>

        {/* Content: mini brand detail */}
        <div className="buffer-product-body">
          {/* Brand header */}
          <div className="flex items-center gap-3">
            <div className="buffer-product-avatar">LU</div>
            <div>
              <p className="text-sm font-bold text-[#213130]">Demo Studio</p>
              <p className="text-[10px] text-[#65706b]">Beauty &middot; 12 reviews</p>
            </div>
          </div>

          {/* Score */}
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-green-600">4.2</span>
            <span className="text-sm text-[#65706b]">/5</span>
            <div className="flex ml-2">
              {[1,2,3,4].map(i => <Star key={i} size={12} className="fill-amber-400 text-amber-400" />)}
              <Star size={12} className="fill-none text-gray-300" />
            </div>
          </div>

          {/* Tags - color-coded */}
          <div className="flex gap-1.5">
            <span className="buffer-product-tag">Pays on time</span>
            <span className="buffer-product-tag">Creative freedom</span>
          </div>

          {/* Mini review 1 */}
          <div className="buffer-product-review">
            <p>Verified Creator &middot; 10K-50K &middot; Beauty &middot; 2 months ago</p>
            <div className="flex gap-1">
              {[1,2,3,4].map(i => <Star key={i} size={8} className="fill-amber-400 text-amber-400" />)}
              <Star size={8} className="fill-none text-gray-300" />
            </div>
            <span>Payment came within 7 days. Brief was clear from day one. Would definitely work again.</span>
          </div>

          {/* Mini review 2 */}
          <div className="buffer-product-review">
            <p>Verified Creator &middot; 50K-200K &middot; Lifestyle &middot; 3 weeks ago</p>
            <div className="flex gap-1">
              {[1,2,3].map(i => <Star key={i} size={8} className="fill-amber-400 text-amber-400" />)}
              <Star size={8} className="fill-amber-400/50 text-amber-400/50" />
              <Star size={8} className="fill-none text-gray-300" />
            </div>
            <span>Great creative freedom but communication could be faster. Overall solid experience.</span>
          </div>

          {/* Score bars - color-coded by value */}
          <div className="buffer-product-bars">
            {[
              { l: 'Pay Timeline', w: '90%', color: 'bg-green-500' },
              { l: 'Creative Freedom', w: '85%', color: 'bg-green-500' },
              { l: 'Communication', w: '60%', color: 'bg-amber-400' },
            ].map(({ l, w, color }) => (
              <div key={l}>
                <span>{l}</span>
                <div>
                  <div className={`h-full ${color} rounded-full`} style={{ width: w }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
