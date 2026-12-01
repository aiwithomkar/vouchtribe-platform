import type { Metadata } from 'next'
import { loadLegalContent } from '@/lib/content-loader'

export const metadata: Metadata = {
  title: { absolute: 'Privacy Policy - VouchTribe' },
  description: 'How VouchTribe protects your identity and data. Our commitment to creator anonymity and DPDP Act compliance.',
  alternates: { canonical: 'https://vouchtribe.example.invalid/privacy' },
}

export default async function PrivacyPage() {
  const legal = await loadLegalContent()
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground mb-4">Privacy Policy</h1>

      <div className="rounded-xl border border-border bg-card p-8 space-y-6 text-sm text-foreground-body">
        <p className="text-muted-foreground">Effective date: 1 May 2026</p>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">1. What we collect</h2>
          <p className="mb-2">When you apply and use VouchTribe, we collect:</p>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>Account information:</strong> Full name, email address, Instagram/YouTube handle, city, niche, follower count</li>
            <li><strong>Review content:</strong> Your written reviews, ratings, collab details, and any evidence you upload</li>
            <li><strong>Usage data:</strong> Pages you visit, features you use, and how you interact with the platform</li>
            <li><strong>Device information:</strong> Browser type, IP address (not stored long-term), and device type</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">2. How we protect your anonymity</h2>
          <p>Your identity is the most important thing we protect. Here&apos;s how:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Reviews display only your follower band and niche (e.g., &ldquo;Verified Creator &middot; 10K-50K &middot; Beauty&rdquo;)</li>
            <li>Your name, handle, email, and city are <strong>never</strong> shown on reviews</li>
            <li>Your identity is stored securely and accessible only to the admin team for verification and dispute resolution</li>
            <li>We will not voluntarily share your identity with brands, agencies, or third parties</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">3. How we use your data</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>To verify your identity as a creator</li>
            <li>To display anonymous reviews on brand pages</li>
            <li>To calculate aggregate brand scores and rate benchmarks</li>
            <li>To send transactional emails (application status, dispute updates)</li>
            <li>To improve the platform and fix bugs</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">4. What we don&apos;t do</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>We don&apos;t sell your data to anyone</li>
            <li>We don&apos;t share your identity with brands</li>
            <li>We don&apos;t use your data for advertising</li>
            <li>We don&apos;t track you across other websites</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">5. Third-party services</h2>
          <p>We use the following services to run the platform:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li><strong>Supabase:</strong> Database and authentication (Mumbai region)</li>
            <li><strong>Resend:</strong> Transactional emails only</li>
            <li><strong>Cloudflare:</strong> Spam protection on the application form</li>
            <li><strong>OpenAI:</strong> AI-powered review moderation (review text only - no personal data sent)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">6. Data retention</h2>
          <p>Your account data is retained as long as your account is active. If you delete your account, your profile is deactivated and personal information is anonymized. Your reviews remain on the platform as anonymous content - they are not linked to your identity.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">7. Your rights</h2>
          <p>Under applicable Indian law (including the Digital Personal Data Protection Act), you have the right to:</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Delete your account and personal data</li>
            <li>Withdraw consent for data processing</li>
          </ul>
          <p className="mt-2">To exercise these rights, contact us at hello@vouchtribe.example.invalid or use the account deletion feature in Settings.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">8. Cookies</h2>
          <p>We use only essential cookies for authentication (session management). We do not use tracking cookies, analytics cookies, or advertising cookies.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">9. Changes to this policy</h2>
          <p>We may update this policy from time to time. We&apos;ll notify you via email when significant changes are made.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">10. Contact</h2>
          <p>For privacy-related questions: hello@vouchtribe.example.invalid</p>
          <p>Grievance Officer: See our <a href="/grievance" className="text-primary hover:underline">Grievance page</a></p>
        </section>
      </div>
    </div>
  )
}
