import type { Metadata } from 'next'
import { loadLegalContent } from '@/lib/content-loader'

export const metadata: Metadata = {
  title: { absolute: 'Terms of Service - VouchTribe' },
  description: "VouchTribe Terms of Service. The legal agreement for using India's creator brand review platform.",
  alternates: { canonical: 'https://vouchtribe.example.invalid/terms' },
}

export default async function TermsPage() {
  const legal = await loadLegalContent()
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold text-foreground mb-4">Terms of Service</h1>

      <div className="rounded-xl border border-border bg-card p-8 space-y-6 text-sm text-foreground-body">
        <p className="text-muted-foreground">Effective date: 1 May 2026</p>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">1. Who can use VouchTribe</h2>
          <p>VouchTribe is open to India-based content creators with 5,000+ followers on Instagram or YouTube. By creating an account, you confirm you meet this requirement and that the information you provide is accurate.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">2. Your account</h2>
          <p>Your account is personal and non-transferable. You&apos;re responsible for keeping your login credentials secure. We verify your identity via Instagram or YouTube DM - do not share your verification code with anyone.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">3. Reviews you submit</h2>
          <p>By submitting a review, you confirm it reflects your genuine, personal experience with the brand. Reviews must follow our Community Guidelines. We reserve the right to remove reviews that violate guidelines, contain defamatory content, or are found to be fraudulent. Reviews are your opinions - not statements of fact.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">4. Anonymity</h2>
          <p>Your identity is never shown publicly on reviews. We store your identity internally for verification and dispute resolution only. We will not voluntarily disclose your identity to brands except as required by law or court order.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">5. Disputes</h2>
          <p>Brands may dispute reviews they believe are inaccurate. If your review is disputed, we may ask you to provide private evidence. Your identity remains anonymous throughout the dispute process. We resolve disputes within 7 business days.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">6. Intellectual property</h2>
          <p>You retain ownership of your review content. By posting, you grant VouchTribe a non-exclusive, worldwide license to display your review on the platform. You may delete your reviews at any time.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">7. What we don&apos;t allow</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Fake or fabricated reviews</li>
            <li>Reviews for brands you haven&apos;t worked with</li>
            <li>Sharing exact payment amounts (use rate ranges instead)</li>
            <li>Naming individual employees</li>
            <li>Abusive, threatening, or defamatory language</li>
            <li>Reviews submitted under coercion from brands or agencies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">8. Account termination</h2>
          <p>We may suspend or terminate accounts that repeatedly violate guidelines, submit fake reviews, or engage in abusive behaviour. You may delete your account at any time from Settings. Your reviews will remain on the platform (anonymously) after deletion.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">9. Limitation of liability</h2>
          <p>VouchTribe is an intermediary platform under India&apos;s IT Act. We provide a platform for user-generated opinions and do not guarantee the accuracy of any review. We are not liable for decisions you make based on information found on this platform.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground mb-2">10. Changes to these terms</h2>
          <p>We may update these terms from time to time. We&apos;ll notify you via email or in-app notification when significant changes are made. Continued use of the platform after changes constitutes acceptance.</p>
        </section>

        <p className="text-muted-foreground pt-4 border-t border-border">
          Questions? Contact us at <a href="mailto:hello@vouchtribe.example.invalid" className="underline hover:text-[#1F4F35]">hello@vouchtribe.example.invalid</a>
        </p>
        <p className="text-sm text-stone-600 mt-4">
          For legal notices including DMCA takedowns, court orders, or trademark concerns,
          email <a href="mailto:legal@vouchtribe.example.invalid" className="underline hover:text-[#1F4F35]">legal@vouchtribe.example.invalid</a>.
          For other concerns, see our <a href="/grievance" className="underline hover:text-[#1F4F35]">grievance officer</a>.
        </p>
      </div>
    </div>
  )
}
