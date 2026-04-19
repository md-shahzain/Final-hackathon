const HIGH_KEYWORDS = [
  /\burgent\b/i,
  /\basap\b/i,
  /\bbroken\b/i,
  /\bcritical\b/i,
  /\bemergency\b/i,
  /\bdemo day\b/i,
  /\bdeadline\b/i,
  /\bimmediately\b/i,
  /\bproduction\b.*\b(down|outage)\b/i,
]

const MEDIUM_KEYWORDS = [
  /\bsoon\b/i,
  /\bblocked\b/i,
  /\bissue\b/i,
  /\bbug\b/i,
  /\bhelp\b/i,
  /\bstruggling\b/i,
  /\bstuck\b/i,
]

const CATEGORY_TAG_MAP = {
  'Web Development': ['React', 'HTML/CSS', 'JavaScript', 'Responsive', 'APIs'],
  Design: ['Figma', 'UI/UX', 'Branding', 'Layout', 'Typography'],
  Career: ['Resume', 'Interview', 'Networking', 'Portfolio', 'LinkedIn'],
  Data: ['SQL', 'Python', 'Analytics', 'Visualization', 'Spreadsheets'],
  General: ['Community', 'Guidance', 'Planning', 'Feedback'],
}

/**
 * @param {string} text
 * @returns {'High' | 'Medium' | 'Low'}
 */
export function detectUrgency(text) {
  const s = text?.trim() ?? ''
  if (!s) return 'Low'
  if (HIGH_KEYWORDS.some((re) => re.test(s))) return 'High'
  if (MEDIUM_KEYWORDS.some((re) => re.test(s))) return 'Medium'
  return 'Low'
}

/**
 * @param {string} category
 * @param {string} [description]
 * @returns {string[]}
 */
export function suggestTags(category, description = '') {
  const base = CATEGORY_TAG_MAP[category] ?? CATEGORY_TAG_MAP.General
  const lower = description.toLowerCase()
  const extra = []
  if (/portfolio|responsive|css|layout/.test(lower)) extra.push('Layout polish')
  if (/interview|job|career/.test(lower)) extra.push('Career prep')
  if (/figma|design|ui/.test(lower)) extra.push('Product design')
  const merged = [...new Set([...base.slice(0, 3), ...extra])]
  return merged.slice(0, 5)
}

/**
 * @param {string} title
 * @param {string} category
 * @param {'High'|'Medium'|'Low'} urgency
 */
export function summarizeRequest(title, category, urgency) {
  const t = title?.trim() || 'Untitled request'
  return `Summary: ${category} request with ${urgency.toLowerCase()} urgency — "${t.slice(0, 80)}${t.length > 80 ? '…' : ''}"`
}
