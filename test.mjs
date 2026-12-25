import { makeServer } from './server.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('server serves the application and rejects private paths', async (t) => {
  const server = makeServer()
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port
  for (const f of ['/', '/app.js', '/ui.js', '/base.css', '/icons.svg']) {
    const r = await fetch(url + f)
    assert.equal(r.status, 200, f)
    assert.ok((await r.text()).length > 80)
  }
  assert.equal((await fetch(url + '/server.mjs')).status, 404)
  assert.equal((await fetch(url + '/.data/store.db')).status, 404)
  assert.equal(
    (await fetch(url + '/', { headers: { Origin: 'https://example.org' } }))
      .status,
    403,
  )
})

import { analyse, classify } from './web/analysis.js'
test('polarity and negation', () => {
  assert.equal(classify('This is good').label, 'Positive')
  assert.equal(classify('This is not good').label, 'Negative')
  assert.equal(classify('Today is Monday').label, 'Neutral')
})
test('batch ignores empty lines', () =>
  assert.deepEqual(
    analyse('I love this!\n\nToday is Monday\nI hate these delays', true)
      .counts,
    [1, 1, 1],
  ))
test('batch limits', () => {
  assert.throws(() => analyse('   ', false))
  assert.throws(() => analyse('x\n'.repeat(501), true))
})

import { parseCSV } from './web/csv.js'
import { columnText, select, keyTerms } from './web/insights.js'
test('CSV supports commas, BOM, doubled quotes and newlines', () => {
  const t = parseCSV(
    '\ufeffid,review\r\n1,"Wow, ""great"" today"\r\n2,"slow\nservice"',
  )
  assert.equal(columnText(t, 1), 'Wow, "great" today\nslow service')
})
test('rejects malformed imports', () => {
  assert.throws(() => parseCSV('a,b\n"hi'))
  assert.throws(() => parseCSV('a,b\n1'))
  assert.throws(() => parseCSV('a\n1\n2', 1))
})
test('words count distinct messages and filtered sorting preserves source order', () => {
  const a = analyse(
    'Amazing service service!\nTerrible service\nA box arrived.',
    true,
  )
  assert.deepEqual(keyTerms(a.results)[0], ['service', 2])
  assert.equal(select(a.results, 'All', 'SERVICE', 'low')[0].label, 'Negative')
  assert.equal(a.results[0].label, 'Positive')
})

import { readFileSync as readTheme } from 'node:fs'
test('version 3 theme controls and assets are included', () => {
  assert.match(readTheme('web/index.html', 'utf8'), /id="appearance"/)
  for (const name of ['sun', 'moon'])
    assert.ok(readTheme('web/icons.svg', 'utf8').includes('id="' + name + '"'))
  assert.match(readTheme('web/theme.css', 'utf8'), /html.night/)
})

import { groups, groupCSV } from './web/groups.js'
test('group comparison preserves row alignment and blank labels', () => {
  const x = groups(parseCSV('team,text\nA,Great!\nB,\n,Terrible!'), 1, 0)
  assert.equal(x.ignored, 1)
  assert.equal(x.list.length, 2)
  assert.deepEqual(x.list[0].counts, [1, 0, 0])
  assert.equal(x.list[1].name, '(Unlabelled)')
})
test('group export excludes individual comments', () => {
  const x = groups(
    parseCSV('name,text\nA,Secret test data\nA,Fantastic!'),
    1,
    0,
  )
  assert.equal(x.list[0].items.length, 2)
  assert.ok(!JSON.stringify(groupCSV(x.list)).includes('Secret'))
})
test('invalid group columns rejected', () => {
  const t = parseCSV('a,b\n1,2')
  assert.throws(() => groups(t, 0, 0))
  assert.throws(() => groups(t, -1, 1))
})
