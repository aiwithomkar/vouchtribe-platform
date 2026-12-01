'use client'

import { useState } from 'react'
import type { EmailTemplate } from '@/types/email-templates'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Mail, ChevronDown, ChevronUp } from 'lucide-react'

interface Props {
  templates: EmailTemplate[]
  adminEmail: string
}

export function EmailTemplatesClient({ templates: initial, adminEmail }: Props) {
  const [templates, setTemplates] = useState(initial)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [editing, setEditing] = useState<Record<string, Partial<EmailTemplate>>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [testing, setTesting] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<Record<string, 'sent' | 'error'>>({})

  function getEdited(template: EmailTemplate): EmailTemplate {
    return { ...template, ...(editing[template.key] ?? {}) }
  }

  function updateField(key: string, field: keyof EmailTemplate, value: unknown) {
    setEditing(prev => ({
      ...prev,
      [key]: { ...(prev[key] ?? {}), [field]: value },
    }))
  }

  function hasChanges(template: EmailTemplate) {
    const e = editing[template.key]
    return !!e && Object.keys(e).length > 0
  }

  function resetChanges(key: string) {
    setEditing(prev => { const n = { ...prev }; delete n[key]; return n })
  }

  async function patchTemplate(key: string, patch: Record<string, unknown>) {
    return fetch(`/api/admin/email-templates/${key}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
  }

  async function handleSave(template: EmailTemplate) {
    setSaving(template.key)
    const updated = getEdited(template)
    const res = await patchTemplate(template.key, {
      subject: updated.subject,
      body_html: updated.body_html,
      is_enabled: updated.is_enabled,
    })
    if (res.ok) {
      setTemplates(prev => prev.map(t => t.key === template.key ? { ...t, ...updated } : t))
      resetChanges(template.key)
    }
    setSaving(null)
  }

  async function handleToggle(template: EmailTemplate) {
    const newEnabled = !getEdited(template).is_enabled
    setTemplates(prev => prev.map(t => t.key === template.key ? { ...t, is_enabled: newEnabled } : t))
    resetChanges(template.key)
    await patchTemplate(template.key, { is_enabled: newEnabled })
  }

  async function handleTest(template: EmailTemplate) {
    setTesting(template.key)
    const res = await fetch('/api/admin/email-templates/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: template.key, to: adminEmail }),
    })
    setTestResult(prev => ({ ...prev, [template.key]: res.ok ? 'sent' : 'error' }))
    setTesting(null)
    setTimeout(() => setTestResult(prev => { const n = { ...prev }; delete n[template.key]; return n }), 3000)
  }

  return (
    <div className="max-w-5xl space-y-3">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Email Templates</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Edit subject lines and body copy, toggle emails on/off. Changes are live immediately - no deploy needed.
          Test emails go to <span className="font-medium">{adminEmail}</span>.
        </p>
      </div>

      {templates.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm font-medium text-foreground mb-1">No templates found</p>
          <p className="text-xs text-muted-foreground">
            The <code className="bg-stone-100 px-1 rounded font-mono">email_templates</code> table is empty or missing.
            Run the migration seed SQL in the Supabase SQL Editor, then refresh this page.
          </p>
        </div>
      )}

      {templates.map((template) => {
        const edited = getEdited(template)
        const isExpanded = expanded === template.key
        const changed = hasChanges(template)
        const result = testResult[template.key]
        const vars = template.available_variables ?? []

        return (
          <div
            key={template.key}
            className={`rounded-xl border bg-card transition-opacity ${!edited.is_enabled ? 'opacity-60' : ''}`}
          >
            {/* Header row - unchanged */}
            <div className="flex items-center gap-3 p-4">
              <button
                onClick={() => handleToggle(template)}
                className={`relative inline-flex w-10 h-6 rounded-full transition-colors shrink-0 cursor-pointer items-center px-1 ${edited.is_enabled ? 'bg-primary' : 'bg-stone-200'}`}
                title={edited.is_enabled ? 'Disable this email' : 'Enable this email'}
                aria-label={edited.is_enabled ? 'Disable' : 'Enable'}
              >
                <span className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${edited.is_enabled ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-foreground text-sm">{template.name}</p>
                  {!edited.is_enabled && <Badge variant="default">Disabled</Badge>}
                  {changed && <Badge variant="warning">Unsaved changes</Badge>}
                </div>
                {template.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{template.description}</p>
                )}
                <p className="text-xs text-stone-400 mt-0.5 font-mono truncate">{edited.subject}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTest(template)}
                  disabled={testing === template.key}
                  className="gap-1.5"
                >
                  <Mail size={13} />
                  {testing === template.key ? 'Sending...'
                    : result === 'sent' ? '✓ Sent'
                    : result === 'error' ? '✗ Failed'
                    : 'Test'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpanded(isExpanded ? null : template.key)}
                  className="h-8 w-8 p-0"
                >
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </Button>
              </div>
            </div>

            {/* Expanded editor - split panel */}
            {isExpanded && (
              <div className="border-t border-border p-4 space-y-4">
                {/* Subject */}
                <div>
                  <label className="text-xs font-medium text-foreground mb-1.5 block">Subject line</label>
                  <Input
                    value={edited.subject}
                    onChange={(e) => updateField(template.key, 'subject', e.target.value)}
                    placeholder="Email subject..."
                    className="font-mono text-sm"
                  />
                  {vars.some(v => edited.subject.includes(`{{${v.name}}`)) && (
                    <p className="text-xs text-primary mt-1">Subject contains variables - substituted at send time.</p>
                  )}
                </div>

                {/* Split panel: editor left, preview right */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-foreground">
                      Body HTML
                      <span className="text-muted-foreground font-normal ml-1">(inline styles)</span>
                    </label>
                    <span className="text-xs text-muted-foreground">Preview updates as you type</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Left: textarea + variable chips */}
                    <div className="flex flex-col gap-2">
                      <textarea
                        value={edited.body_html}
                        onChange={(e) => updateField(template.key, 'body_html', e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs font-mono text-stone-900 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all duration-200 resize-none min-h-[300px]"
                        placeholder="Email HTML body..."
                        spellCheck={false}
                      />

                      {/* Variable chips with tooltips */}
                      {vars.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className="text-xs text-muted-foreground">Insert:</span>
                          {vars.map((v) => (
                            <div key={v.name} className="relative group">
                              <button
                                type="button"
                                onClick={() => updateField(
                                  template.key,
                                  'body_html',
                                  edited.body_html + `{{${v.name}}}`
                                )}
                                className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded font-mono hover:bg-primary/20 transition-colors cursor-pointer"
                              >
                                {`{{${v.name}}}`}
                              </button>
                              {/* Tooltip */}
                              <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-20 w-56 pointer-events-none">
                                <div className="bg-stone-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg">
                                  <p className="font-mono font-medium mb-0.5">{`{{${v.name}}}`}</p>
                                  <p className="text-stone-300 leading-snug">{v.description}</p>
                                  {v.example && (
                                    <p className="text-stone-400 mt-1.5 font-mono text-[10px] truncate border-t border-stone-700 pt-1.5">
                                      e.g. {v.example}
                                    </p>
                                  )}
                                </div>
                                <div className="w-2 h-2 bg-stone-900 rotate-45 ml-3 -mt-1" />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right: live iframe preview */}
                    <div className="flex flex-col">
                      <div className="flex-1 rounded-xl border border-stone-200 overflow-hidden bg-white">
                        {/* Fake browser chrome */}
                        <div className="bg-stone-50 border-b border-stone-200 px-3 py-1.5 flex items-center gap-2">
                          <div className="flex gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                            <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                            <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                          </div>
                          <span className="text-xs text-muted-foreground flex-1 text-center">Preview</span>
                        </div>
                        <iframe
                          srcDoc={edited.body_html || '<p style="color:#aaa;font-family:sans-serif;padding:20px;font-size:13px;">Start typing to see preview…</p>'}
                          className="w-full min-h-[300px]"
                          sandbox="allow-same-origin"
                          title="Email preview"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Collapsible variable reference table */}
                {vars.length > 0 && (
                  <details className="group">
                    <summary className="text-xs font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors list-none flex items-center gap-1.5 select-none">
                      <span className="transition-transform group-open:rotate-90 inline-block">▶</span>
                      Variable reference ({vars.length} available)
                    </summary>
                    <div className="mt-2 rounded-xl border border-stone-200 overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200">
                            <th className="text-left px-3 py-2 font-medium text-stone-600">Variable</th>
                            <th className="text-left px-3 py-2 font-medium text-stone-600">Description</th>
                            <th className="text-left px-3 py-2 font-medium text-stone-600">Example value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vars.map((v, i) => (
                            <tr key={v.name} className={i % 2 === 0 ? 'bg-white' : 'bg-stone-50/50'}>
                              <td className="px-3 py-2 font-mono text-primary">{`{{${v.name}}}`}</td>
                              <td className="px-3 py-2 text-stone-600">{v.description}</td>
                              <td className="px-3 py-2 text-stone-400 font-mono text-[10px] truncate max-w-[200px]">{v.example ?? '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}

                {/* Warning */}
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <span className="text-amber-500 mt-0.5 shrink-0">⚠️</span>
                  <p className="text-xs text-amber-700">
                    Editing raw HTML. Use{' '}
                    <code className="bg-amber-100 px-1 rounded font-mono">{'{{variable_name}}'}</code>{' '}
                    placeholders for dynamic values. Invalid HTML will break email layout - check the preview before saving.
                  </p>
                </div>

                {/* Save / Reset */}
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <button
                    onClick={() => resetChanges(template.key)}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                    disabled={!changed}
                  >
                    Reset changes
                  </button>
                  <Button
                    onClick={() => handleSave(template)}
                    disabled={!changed || saving === template.key}
                    size="sm"
                  >
                    {saving === template.key ? 'Saving...' : 'Save changes'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
