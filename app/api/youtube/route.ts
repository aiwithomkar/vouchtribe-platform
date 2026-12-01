import { NextResponse, type NextRequest } from 'next/server'

/**
 * Resolves a YouTube channel and returns subscriber count + follower band.
 *
 * Accepts any of:
 *   - Full URL: youtube.com/@handle, /channel/UCxxx, /c/name, /user/name
 *   - Bare @handle: @demo_channel
 *   - Channel name: mkbhd
 *
 * Resolution priority (highest confidence first):
 *   1. /channel/UC... in input → use channelId directly        → confidence: 'high'
 *   2. @handle or youtube.com/@handle → channels?forHandle=@x  → confidence: 'high'
 *   3. Anything else → search?q= fuzzy match                   → confidence: 'low'
 *
 * confidence: 'high' = exact match, safe for auto-approval
 * confidence: 'low'  = fuzzy name search, display hint only, NOT for auto-approval
 */

type Confidence = 'high' | 'low'

function parseInput(raw: string): { type: 'channelId' | 'handle' | 'name'; value: string } {
  const s = raw.trim()

  // Extract from full YouTube URL
  const urlMatch = s.match(/youtube\.com\/(channel\/(UC[\w-]+)|@([\w.-]+)|c\/([\w.-]+)|user\/([\w.-]+))/i)
  if (urlMatch) {
    if (urlMatch[2]) return { type: 'channelId', value: urlMatch[2] }     // /channel/UCxxx
    if (urlMatch[3]) return { type: 'handle', value: `@${urlMatch[3]}` }  // /@handle
    if (urlMatch[4]) return { type: 'name', value: urlMatch[4] }          // /c/name
    if (urlMatch[5]) return { type: 'name', value: urlMatch[5] }          // /user/name
  }

  // Bare channel ID (UC + 22 base64url chars)
  if (/^UC[\w-]{20,}$/.test(s)) return { type: 'channelId', value: s }

  // Bare @handle
  if (s.startsWith('@')) return { type: 'handle', value: s }

  // Plain name — fuzzy
  return { type: 'name', value: s }
}

async function fetchChannelStats(
  channelId: string,
  apiKey: string
): Promise<{ channelTitle: string; subscriberCount: number } | null> {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${channelId}&key=${apiKey}`
  )
  if (!res.ok) return null
  const data = await res.json()
  const channel = data.items?.[0]
  if (!channel) return null
  return {
    channelTitle: channel.snippet?.title ?? channelId,
    subscriberCount: parseInt(channel.statistics?.subscriberCount ?? '0', 10),
  }
}

function subscriberBand(count: number): string {
  if (count >= 1_000_000) return '1m_plus'
  if (count >= 200_000) return '200k_1m'
  if (count >= 50_000) return '50k_200k'
  if (count >= 10_000) return '10k_50k'
  return '5k_10k'
}

function formatSubscribers(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`
  return String(count)
}

export async function GET(request: NextRequest) {
  const channelInput = request.nextUrl.searchParams.get('channel')
  if (!channelInput) {
    return NextResponse.json({ error: 'Channel is required' }, { status: 400 })
  }

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'YouTube API not configured', subscribers: null }, { status: 200 })
  }

  try {
    const parsed = parseInput(channelInput)
    let channelId: string | null = null
    let confidence: Confidence = 'low'

    if (parsed.type === 'channelId') {
      channelId = parsed.value
      confidence = 'high'
    } else if (parsed.type === 'handle') {
      // Exact handle lookup — YouTube Data API v3 forHandle param
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${encodeURIComponent(parsed.value)}&key=${apiKey}`
      )
      if (res.ok) {
        const data = await res.json()
        const id = data.items?.[0]?.id
        if (id) { channelId = id; confidence = 'high' }
      }
    } else {
      // Fuzzy name search — low confidence, display hint only
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=${encodeURIComponent(parsed.value)}&key=${apiKey}&maxResults=1`
      )
      if (res.ok) {
        const data = await res.json()
        const id = data.items?.[0]?.id?.channelId
        if (id) { channelId = id; confidence = 'low' }
      }
    }

    if (!channelId) {
      return NextResponse.json({ error: 'Channel not found', subscribers: null, confidence: 'low' }, { status: 200 })
    }

    const stats = await fetchChannelStats(channelId, apiKey)
    if (!stats) {
      return NextResponse.json({ error: 'Failed to fetch channel stats', subscribers: null, confidence: 'low' }, { status: 200 })
    }

    return NextResponse.json({
      channelId,
      channelTitle: stats.channelTitle,
      subscribers: stats.subscriberCount,
      subscriberFormatted: formatSubscribers(stats.subscriberCount),
      followerBand: subscriberBand(stats.subscriberCount),
      confidence,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch YouTube data', subscribers: null, confidence: 'low' }, { status: 200 })
  }
}
