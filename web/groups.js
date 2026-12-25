import { classify, labels } from './analysis.js'
export function groups(table, textIndex, groupIndex) {
  if (
    textIndex === groupIndex ||
    ![textIndex, groupIndex].every(
      (i) => Number.isInteger(i) && i >= 0 && i < table.head.length,
    )
  )
    throw Error('Choose different text and group columns.')
  const map = new Map()
  let ignored = 0
  for (const row of table.data) {
    const text = row[textIndex].trim(),
      key = row[groupIndex].trim() || '(Unlabelled)'
    if (!text) {
      ignored++
      continue
    }
    if (text.length > 3500)
      throw Error('Each review must have 3,500 characters or fewer.')
    if (!map.has(key))
      map.set(key, { name: key, counts: [0, 0, 0], items: [], mean: 0 })
    const g = map.get(key),
      result = classify(text.replace(/\s+/g, ' '))
    g.items.push(result)
    g.mean += result.compound
    g.counts[labels.indexOf(result.label)]++
  }
  const list = [...map.values()]
  if (!list.length) throw Error('That column has no reviews.')
  for (const g of list) g.mean /= g.items.length
  return {
    ignored,
    list: list.sort((a, b) => b.mean - a.mean || a.name.localeCompare(b.name)),
  }
}
export function groupCSV(list) {
  return [
    ['Group', 'Messages', ...labels, 'Average polarity'],
    ...list.map((g) => [
      g.name,
      g.items.length,
      ...g.counts,
      +g.mean.toFixed(4),
    ]),
  ]
}
