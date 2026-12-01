import { PenSquare, Search } from 'lucide-react'

function scoreDot(score: number) {
  if (score >= 4) return 'bg-green-500'
  if (score >= 3) return 'bg-amber-400'
  return 'bg-red-500'
}

function scoreText(score: number) {
  if (score >= 4) return 'text-green-600'
  if (score >= 3) return 'text-amber-500'
  return 'text-red-500'
}

export function PhoneMockup() {
  return (
    <div
      className="buffer-phone-perspective"
    >
      <div
        className="buffer-phone-shell"
      >
        {/* Notch */}
        <div className="buffer-phone-notch" />

        {/* Content */}
        <div className="buffer-phone-body">
          {/* Greeting */}
          <div>
            <p className="text-[11px] font-bold text-[#213130]">Hey, @demo_creator</p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="buffer-phone-badge">Founding Member</span>
            </div>
          </div>

          {/* Write a Review card - Atlas green primary action */}
          <div className="buffer-phone-action buffer-phone-action-green">
            <div>
              <PenSquare size={12} />
            </div>
            <div>
              <p>Write a Review</p>
              <span>Share your experience</span>
            </div>
          </div>

          {/* Browse brands card - baby blue */}
          <div className="buffer-phone-action buffer-phone-action-blue">
            <div>
              <Search size={12} />
            </div>
            <div>
              <p>Browse Brands</p>
              <span>Search &amp; filter</span>
            </div>
          </div>

          {/* Active brands - color-coded scores */}
          <div>
            <p className="buffer-phone-section-label">Active in Beauty</p>
            <div className="buffer-phone-list">
              {[
                // Fictional brands - names like real Indian D2C but invented.
                // Real brand reviews live in the /brands directory once
                // verified-creator submissions exist; mockups stay fictional.
                { name: 'Demo Studio', score: 4.2 },
                { name: 'Demo Audio', score: 2.1 },
                { name: 'Demo Colour', score: 5.0 },
              ].map(({ name, score }) => (
                <div key={name}>
                  <div>
                    {name.slice(0, 2).toUpperCase()}
                  </div>
                  <p>{name}</p>
                  <div className={`w-1.5 h-1.5 rounded-full ${scoreDot(score)}`} />
                  <span className={`text-[8px] font-bold ${scoreText(score)}`}>{score.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
