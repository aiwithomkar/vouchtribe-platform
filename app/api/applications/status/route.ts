import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get('email')

  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 })
  }

  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('applications')
    .select('status')
    .eq('email', email)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'No application found with this email' }, { status: 404 })
  }

  return NextResponse.json({ status: data.status })
}
