'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Download, Loader2 } from 'lucide-react'
import { RATE_BAND_LABELS, FOLLOWER_BAND_LABELS } from '@/types/database'

interface BenchmarkRow {
  niche: string
  follower_band: string
  deliverable: string
  rate_band: string
  count: number
}

interface BenchmarkPdfExportProps {
  rows: BenchmarkRow[]
}

export function BenchmarkPdfExport({ rows }: BenchmarkPdfExportProps) {
  const [loading, setLoading] = useState(false)

  async function generatePdf() {
    setLoading(true)

    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    const now = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })

    // Header
    doc.setFontSize(20)
    doc.setTextColor(225, 29, 72) // hot pink
    doc.text('VouchTribe', 20, 25)

    doc.setFontSize(14)
    doc.setTextColor(28, 25, 23) // foreground
    doc.text('Rate Benchmark Report', 20, 35)

    doc.setFontSize(9)
    doc.setTextColor(120, 113, 108) // muted
    doc.text(`Generated ${now}`, 20, 42)

    // Table header
    let y = 55
    doc.setFontSize(9)
    doc.setTextColor(120, 113, 108)
    doc.text('Niche', 20, y)
    doc.text('Followers', 60, y)
    doc.text('Deliverable', 95, y)
    doc.text('Typical Rate', 140, y)
    doc.text('Data Points', 175, y)

    // Line
    y += 3
    doc.setDrawColor(214, 211, 209)
    doc.line(20, y, 195, y)
    y += 7

    // Rows
    doc.setTextColor(68, 64, 60)
    for (const row of rows) {
      if (y > 270) {
        doc.addPage()
        y = 25
      }

      doc.text(row.niche, 20, y)
      doc.text(FOLLOWER_BAND_LABELS[row.follower_band as keyof typeof FOLLOWER_BAND_LABELS] ?? row.follower_band, 60, y)
      doc.text(row.deliverable, 95, y)
      doc.setTextColor(225, 29, 72)
      doc.text(RATE_BAND_LABELS[row.rate_band as keyof typeof RATE_BAND_LABELS] ?? row.rate_band, 140, y)
      doc.setTextColor(120, 113, 108)
      doc.text(String(row.count), 175, y)
      doc.setTextColor(68, 64, 60)
      y += 7
    }

    // Footer
    y = 285
    doc.setFontSize(8)
    doc.setTextColor(120, 113, 108)
    doc.text(`Generated from VouchTribe \u00B7 ${now} \u00B7 Based on ${rows.reduce((s, r) => s + r.count, 0)} data points from paid collabs`, 20, y)

    doc.save(`creator-reviews-benchmarks-${new Date().toISOString().slice(0, 10)}.pdf`)
    setLoading(false)
  }

  if (rows.length === 0) return null

  return (
    <Button variant="outline" size="sm" onClick={generatePdf} disabled={loading}>
      {loading ? (
        <><Loader2 size={14} className="mr-1 animate-spin" /> Generating...</>
      ) : (
        <><Download size={14} className="mr-1" /> Export PDF</>
      )}
    </Button>
  )
}
