import { NextResponse } from 'next/server'

export interface ModerationFlag {
  type: string
  detail: string
  severity: 'high' | 'medium' | 'low'
}

export interface ModerationResult {
  flagged: boolean
  flags: ModerationFlag[]
}

/**
 * AI-powered review moderation using OpenAI GPT.
 * Scans review text for guideline violations before publishing.
 * Returns flags with severity levels - never auto-removes.
 */
export async function POST(request: Request) {
  const { experience_summary, brand_name } = await request.json()

  if (!experience_summary) {
    return NextResponse.json({ error: 'Review text is required' }, { status: 400 })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    // If OpenAI is not configured, let reviews through without AI moderation
    return NextResponse.json({ flagged: false, flags: [] } satisfies ModerationResult)
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are a content moderator for a platform where influencers review brand collaborations. Analyze the review text and flag violations of these guidelines:

1. PERSONAL NAMES: The review mentions specific individual names (not brand names). Flag as "personal_name" with severity "high".
2. EXACT AMOUNTS: The review mentions exact payment amounts (like "₹14,500" or "$500"). Rate ranges like "₹10K-25K" are acceptable. Flag as "exact_amount" with severity "medium".
3. AGGRESSIVE LANGUAGE: Excessive caps, accusatory language like "scammer", "fraud", "thief", threats, or defamatory statements. Flag as "aggressive_language" with severity "high".
4. POTENTIAL DEFAMATION: Legal risk statements that accuse a brand of illegal activity without evidence. Flag as "potential_defamation" with severity "high".
5. LOW SUBSTANCE: Review is extremely vague or generic with no specific details (e.g., "Great brand 10/10"). Could be a planted review. Flag as "low_substance" with severity "low".
6. CONFIDENTIAL INFO: Sharing specific contract terms, NDA details, or internal communications. Flag as "confidential_info" with severity "medium".

Respond with a JSON object: { "flags": [{ "type": string, "detail": string, "severity": "high"|"medium"|"low" }] }
If no violations are found, return { "flags": [] }.`,
          },
          {
            role: 'user',
            content: `Brand: ${brand_name}\n\nReview text: ${experience_summary}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      // If OpenAI call fails, let review through without moderation
      return NextResponse.json({ flagged: false, flags: [] } satisfies ModerationResult)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      return NextResponse.json({ flagged: false, flags: [] } satisfies ModerationResult)
    }

    const parsed = JSON.parse(content) as { flags: ModerationFlag[] }
    const flags = parsed.flags ?? []

    return NextResponse.json({
      flagged: flags.length > 0,
      flags,
    } satisfies ModerationResult)
  } catch {
    // Fail open - let reviews through if moderation errors
    return NextResponse.json({ flagged: false, flags: [] } satisfies ModerationResult)
  }
}
