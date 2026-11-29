/**
 * Pure, dependency-free core for dsh-plugin-benchmark (Task Benchmark).
 * Reads only metadata from session events; never prompts, tool bodies or file contents.
 */

const SECRET_RE = /((?:token|key|secret|password|authorization|bearer)[^\s:=]{0,24}[:=]\s*)[^\s&]+/gi
const QUERY_RE = /([?&](?:token|key|secret|password|auth)=)[^&#\s]+/gi
/** Strip credential-looking substrings before anything is printed. */
export function redact(value: unknown): string {
  const text = value instanceof Error ? value.stack || value.message : String(value)
  return text.replace(SECRET_RE, '$1[redacted]').replace(QUERY_RE, '$1[redacted]')
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function analyze(events: readonly unknown[]): any {
  const list = Array.isArray(events) ? events : []
  const versions = new Map<any, any>()
  for (const e of list) {
    if (!isRecord(e) || !isRecord(e.data)) continue
    const v = typeof e.data.version === 'string' ? e.data.version : 'default'
    const row = versions.get(v) || { version: v, tokens: 0, errors: 0, steps: 0 }
    row.steps++
    if (typeof e.data.tokens === 'number') row.tokens += e.data.tokens
    const t = typeof e.type === 'string' ? e.type : ''
    if (t.includes('error') || t.includes('fail')) row.errors++
    versions.set(v, row)
  }
  const rows = [...versions.values()].sort((a, b) => a.tokens - b.tokens)
  return { sampledEvents: list.length, versions: rows, count: rows.length, cheapest: rows.length ? rows[0].version : '(none)' }
}

export function formatReport(a: any, opts: { json?: boolean } = {}): string {
  if (opts.json) return JSON.stringify(a, null, 2)
  const head = '[bench] ' + a.count + ' version(s) · cheapest=' + redact(a.cheapest)
  if (a.versions.length === 0) return head + '\n  no version-tagged runs observed'
  return [head, ...a.versions.slice(0, 12).map(r =>
    '  ' + redact(r.version) + '  ~' + r.tokens + ' tokens  ' + r.errors + ' error(s)  ' + r.steps + ' step(s)')].join('\n')
}
