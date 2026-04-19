/** @param {unknown} v */
function toDate(v) {
  if (!v) return null
  if (v instanceof Date) return v
  if (typeof v === 'object' && v !== null && 'toDate' in v && typeof v.toDate === 'function') {
    try {
      return v.toDate()
    } catch {
      return null
    }
  }
  if (typeof v === 'string' || typeof v === 'number') {
    const d = new Date(v)
    return Number.isNaN(d.getTime()) ? null : d
  }
  return null
}

/** @param {Record<string, unknown> & { id?: string }} row */
export function normalizeRequestRow(row) {
  return {
    id: String(row.id ?? ''),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    category: String(row.category ?? 'General'),
    urgency: String(row.urgency ?? 'Low'),
    authorId: String(row.authorId ?? ''),
    authorName: String(row.authorName ?? 'Member'),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    solved: Boolean(row.solved),
    replyCount: typeof row.replyCount === 'number' ? row.replyCount : 0,
    createdAt: toDate(row.createdAt),
  }
}

function startOfWeekUtc(d) {
  const x = new Date(d)
  x.setUTCDate(x.getUTCDate() - 7)
  return x
}

/**
 * @param {Array<Record<string, unknown> & { id?: string }>} rawRows
 */
export function computeDashboardStats(rawRows) {
  const rows = rawRows.map(normalizeRequestRow)
  const now = new Date()
  const weekAgo = startOfWeekUtc(now)

  const active = rows.length
  const newThisWeek = rows.filter((r) => r.createdAt && r.createdAt >= weekAgo).length
  const highUrgency = rows.filter((r) => r.urgency === 'High').length

  return {
    active,
    newThisWeek,
    highUrgency,
  }
}

/**
 * @param {Array<Record<string, unknown>>} rawRows
 */
export function topCategoryFromRequests(rawRows) {
  const rows = rawRows.map(normalizeRequestRow).filter((r) => r.category)
  if (!rows.length) {
    return { category: '—', count: 0, note: 'Publish requests to unlock trend signals.' }
  }
  const counts = new Map()
  for (const r of rows) {
    counts.set(r.category, (counts.get(r.category) ?? 0) + 1)
  }
  let best = rows[0].category
  let n = 0
  for (const [cat, c] of counts) {
    if (c > n) {
      best = cat
      n = c
    }
  }
  return {
    category: best,
    count: n,
    note: `Most active lane with ${n} open ${n === 1 ? 'thread' : 'threads'} in your workspace.`,
  }
}

const URGENCY_ORDER = { High: 0, Medium: 1, Low: 2 }

/**
 * @param {Array<Record<string, unknown>>} rawRows
 * @param {number} [limit]
 */
export function requestsNeedingAttention(rawRows, limit = 12) {
  const rows = rawRows.map(normalizeRequestRow)
  return [...rows]
    .sort((a, b) => {
      const ua = URGENCY_ORDER[a.urgency] ?? 3
      const ub = URGENCY_ORDER[b.urgency] ?? 3
      if (ua !== ub) return ua - ub
      const ta = a.createdAt?.getTime() ?? 0
      const tb = b.createdAt?.getTime() ?? 0
      return tb - ta
    })
    .slice(0, limit)
}

/**
 * @param {Array<Record<string, unknown>>} userRows from Firestore
 */
export function mentorPoolCount(userRows) {
  return userRows.filter((u) => {
    const c = typeof u.contributions === 'number' ? u.contributions : 0
    const score = typeof u.trustScore === 'number' ? u.trustScore : 0
    return c >= 1 || score >= 85
  }).length
}
