import Link from 'next/link'

export default function LocalSetupPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <h1 className="text-3xl font-semibold">Connect your local database</h1>
      <p className="mt-4">The directory, creator accounts and moderation queue use Supabase. Start the local stack and add its settings to your checkout to open these features.</p>
      <div className="mt-7 flex flex-wrap gap-5 underline">
        <a href="https://github.com/aiwithomkar/vouchtribe-platform#run-database-backed-features-locally">Database setup</a>
        <Link href="/how-it-works">See how reviews work</Link>
      </div>
    </main>
  )
}
