import vader from './vendor/vader.js'
export const labels = ['Positive', 'Neutral', 'Negative']
export function classify(text) {
  const s = vader.polarity_scores(text.trim())
  return {
    text,
    label:
      s.compound >= 0.05
        ? 'Positive'
        : s.compound <= -0.05
          ? 'Negative'
          : 'Neutral',
    ...s,
  }
}
export function analyse(raw, batch) {
  const lines = (batch ? raw.split(/\r?\n/) : [raw])
    .map((t) => t.trim())
    .filter(Boolean)
  if (!lines.length) throw Error('Enter some text first.')
  if (
    lines.length > 500 ||
    lines.some((x) => x.length > 3500) ||
    raw.length > 150000
  )
    throw Error(
      'Use at most 500 items, 3,500 characters each and 150,000 total.',
    )
  const results = lines.map(classify)
  return {
    results,
    mean: results.reduce((s, c) => s + c.compound, 0) / results.length,
    counts: labels.map((l) => results.filter((r) => r.label === l).length),
  }
}
