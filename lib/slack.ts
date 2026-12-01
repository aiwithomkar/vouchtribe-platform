// Slack incoming-webhook notifications for key platform events.
//
// Webhook URL lives in SLACK_WEBHOOK_URL env var - never hardcoded.
// Fails silently on error so notification failures never break user flows.
//
// Block-kit payload shape:
//   - Section with mrkdwn header text
//   - Optional fields section (2-column key/value pairs)
//   - Trailing divider for visual separation between events

const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL

export async function sendSlackNotification(
  message: string,
  fields?: Record<string, string>,
): Promise<void> {
  if (!SLACK_WEBHOOK_URL) {
    console.warn('[Slack] SLACK_WEBHOOK_URL not set - skipping notification')
    return
  }

  const blocks: unknown[] = [
    {
      type: 'section',
      text: { type: 'mrkdwn', text: message },
    },
  ]

  if (fields && Object.keys(fields).length > 0) {
    blocks.push({
      type: 'section',
      fields: Object.entries(fields).map(([key, value]) => ({
        type: 'mrkdwn',
        text: `*${key}*\n${value}`,
      })),
    })
  }

  blocks.push({ type: 'divider' })

  try {
    const res = await fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks }),
    })

    if (!res.ok) {
      console.error('[Slack] Webhook failed:', res.status, await res.text())
    }
  } catch (err) {
    // Silent fail - notification errors must never break user-facing flows.
    // We log so failures surface in server logs but don't propagate.
    console.error('[Slack] Notification error:', err)
  }
}
