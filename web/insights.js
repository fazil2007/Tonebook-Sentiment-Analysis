const common = new Set(
  'this that with they there what just have really very after would could about into your than from were will also when more some much been only their these them then which like'.split(
    ' ',
  ),
)
export function keyTerms(items) {
  const map = new Map()
  for (const { text } of items) {
    const unique = new Set(text.toLowerCase().match(/[a-z]{4,}/g))
    for (const word of unique)
      if (!common.has(word)) map.set(word, (map.get(word) || 0) + 1)
  }
  return [...map]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
}
export function select(items, tone, term, sort) {
  const rows = items.filter(
    (x) =>
      (tone === 'All' || x.label === tone) &&
      x.text.toLowerCase().includes(term.trim().toLowerCase()),
  )
  if (sort !== 'original')
    rows.sort((a, b) =>
      sort === 'high' ? b.compound - a.compound : a.compound - b.compound,
    )
  return rows
}
export function columnText(table, i) {
  if (!Number.isInteger(i) || i < 0 || i >= table.head.length)
    throw Error('Choose a column.')
  return table.data
    .map((r) => r[i].replace(/[\n\r]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}
