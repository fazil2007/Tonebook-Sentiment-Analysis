export function parseCSV(input, max = 500) {
  const text = input.replace(/^\uFEFF/, '')
  const rows = []
  let quoted = false,
    end = false,
    row = [],
    cell = ''
  const push = () => {
    row.push(cell)
    cell = ''
    end = false
  }
  const finish = () => {
    push()
    if (row.some((c) => c.trim().length)) rows.push(row)
    row = []
    if (rows.length > max + 1) throw Error('Use at most ' + max + ' data rows.')
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c !== '"') cell += c
      else if (text[i + 1] === '"') {
        cell += '"'
        i++
      } else {
        quoted = false
        end = true
      }
    } else if (c === ',') push()
    else if (c === '\r' || c === '\n') {
      if (c === '\r' && text[i + 1] === '\n') i++
      finish()
    } else if (end) {
      if (c !== ' ' && c !== '\t')
        throw Error('Unexpected text after a quoted value.')
    } else if (c === '"') {
      if (cell) throw Error('Quote the full field and double embedded quotes.')
      quoted = true
    } else cell += c
  }
  if (quoted) throw Error('A quoted field is missing its closing quote.')
  finish()
  if (rows.length < 2) throw Error('Use a header and at least one data row.')
  const [head, ...data] = rows
  if (head.length > 80 || data.some((r) => r.length !== head.length))
    throw Error('Use matching column counts and at most 80 columns.')
  return { head: head.map((v, i) => v.trim() || 'Column ' + (i + 1)), data }
}
