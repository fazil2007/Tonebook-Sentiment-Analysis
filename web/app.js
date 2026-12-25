import { groups, groupCSV } from './groups.js'
import { app, $, $$, html as h, icon, notice, csv, empty } from './ui.js'
import { parseCSV } from './csv.js'
import { keyTerms, select, columnText } from './insights.js'
import { analyse, labels } from './analysis.js'
let table,
  visible = [],
  report,
  batch = false,
  filter = 'All'
const demo = [
  'I absolutely loved the new keyboard!',
  'The delivery arrived at noon.',
  'Terrible packaging. The screen was broken.',
  'The app is not good.',
  'Very helpful support, thank you!',
]
app.innerHTML = `<div class="top"><div><h1>Read the tone</h1><p>Analyse English reviews, comments and short messages.</p></div><button id="export" disabled class="outline">${icon('download')} Export CSV</button></div>
<details class="panel section3" id="compare"><summary>Compare review groups</summary><div class="stack"><p>Choose a CSV column to compare teams, products or months. Rows with no review are skipped.</p><div class="row"><label class="btn outline mini">Load comparison CSV<input hidden type="file" accept=".csv" id="gFile"></label><button id="gDemo" class="soft mini">Try team example</button></div><div class="grid" id="gFields" hidden><label>Review text<select id="gText"></select></label><label>Group by<select id="gName"></select></label></div><div id="gResults" class="stack"></div></div></details><div class="grid"><form class="panel stack"><div class="row"><button class="soft" id="one" type="button">Single text</button><button class="quiet" id="many" type="button">Batch</button></div><label id="csvbox" hidden>Review column<select id="column"></select><span id="source" class="muted"></span></label><label><span id="prompt">Your message</span><textarea id="text" rows="7" required maxlength="3500" placeholder="Paste a review here…"></textarea></label><div class="row between"><button class="quiet mini" id="sample" type="button">Try sample</button><label class="btn quiet mini">${icon('upload')} Load TXT or CSV<input type="file" id="file" accept=".txt,.csv" hidden></label><button>Analyse</button></div></form>
<div class="panel stack" aria-live="polite" id="summary"></div></div><section class="panel stack" id="items" hidden><div class="row between"><h2>Results</h2><select aria-label="Filter by tone" id="filter">${['All', ...labels].map((l) => `<option>${l}</option>`).join('')}</select></div><div class="grid"><input type="search" id="search" placeholder="Search results" aria-label="Search results"><select id="sort" aria-label="Sort results"><option value="original">Original order</option><option value="low">Most negative first</option><option value="high">Most positive first</option></select></div><div class="row between"><strong id="count"></strong><button class="outline mini" id="subset">Export filtered CSV</button></div><div id="terms" class="row"></div><div id="rows" class="list"></div></section>
<p class="small foot">VADER uses English words, punctuation and context. Scores run from −1 to +1. They measure polarity, not certainty. Sarcasm and mixed languages can be misread.</p>`
function clear() {
  report = null
  $('#export').disabled = true
  $('#items').hidden = true
  $('#summary').innerHTML = empty(
    'Ready for text',
    'Select Batch to compare up to 500 lines at once.',
    'messages-square',
  )
}
function setMode(x) {
  batch = x
  $('#one').className = x ? 'quiet' : 'soft'
  $('#many').className = x ? 'soft' : 'quiet'
  $('#prompt').textContent = x ? 'One review per line' : 'Your message'
  $('#text').maxLength = x ? 150000 : 3500
  clear()
}
function paint() {
  const { counts, results, mean } = report
  const single = results[0]
  $('#summary').innerHTML =
    `<span class="eyebrow">${batch ? results.length + ' messages · mean polarity' : 'Overall polarity'}</span><div class="row"><b class="number">${mean > 0 ? '+' : ''}${mean.toFixed(3)}</b>${batch ? '' : `<span class="tag ${single.label}">${single.label}</span>`}</div><div class="line"></div>${labels
      .map((l, i) => {
        const v = batch
          ? counts[i] / results.length
          : single[['pos', 'neu', 'neg'][i]]
        return `<div class="${l}"><div class="row between"><b>${icon(['smile', 'meh', 'frown'][i])} ${l}</b><span>${batch ? counts[i] + ' · ' : ''}${(v * 100).toFixed(1)}%</span></div><progress value="${v}" max="1"></progress></div>`
      })
      .join(
        '',
      )}<small>${batch ? 'Share of messages in each class' : 'Share of sentiment weight in this message'}</small>`
  $('#export').disabled = false
  $('#items').hidden = !batch
  visible = select(results, filter, $('#search').value, $('#sort').value)
  $('#count').textContent =
    visible.length + ' of ' + results.length + ' reviews'
  $('#subset').disabled = !visible.length
  $('#terms').innerHTML = visible.length
    ? '<span class="muted">Words by review count</span>' +
      keyTerms(visible)
        .map(
          ([word, count]) =>
            `<button class="soft mini" data-term="${word}">${word} · ${count}</button>`,
        )
        .join('')
    : ''
  $('#rows').innerHTML =
    visible
      .map(
        (r) =>
          `<div class="row"><div class="grow wrap">${h(r.text)}</div><span class="tag ${r.label}">${r.label}</span><b>${r.compound.toFixed(3)}</b></div>`,
      )
      .join('') || '<p>No matching messages.</p>'
}
$('#one').onclick = () => {
  $('#csvbox').hidden = true
  setMode(false)
}
$('#many').onclick = () => setMode(true)
$('#text').oninput = clear
$('#filter').onchange = (e) => {
  filter = e.target.value
  paint()
}
$('#sample').onclick = () => {
  $('#csvbox').hidden = true
  $('#text').value = batch ? demo.join('\n') : demo[0]
  $('form').requestSubmit()
}
$('#file').onchange = async (e) => {
  const f = e.target.files[0]
  if (!f) return
  if (f.size > 150000) return notice('Use a file under 150 KB.')
  e.target.value = ''
  const t = await f.text()
  if (f.name.toLowerCase().endsWith('.csv')) {
    const parsed = parseCSV(t)
    table = parsed
    setMode(true)
    $('#csvbox').hidden = false
    $('#column').innerHTML = table.head
      .map((c, i) => `<option value="${i}">${h(c)}</option>`)
      .join('')
    $('#column').value = String(
      Math.max(
        0,
        table.head.findIndex((c) =>
          /^(text|comment|message|review|feedback)$/i.test(c),
        ),
      ),
    )
    $('#source').textContent = f.name + ' · ' + table.data.length + ' rows'
    $('#column').onchange()
  } else {
    $('#csvbox').hidden = true
    setMode(t.trim().includes('\n'))
    $('#text').value = t
  }
}
$('#column').onchange = () => {
  $('#text').value = columnText(table, Number($('#column').value))
  clear()
}
$('#search').oninput = $('#sort').onchange = () => {
  if (report) paint()
}
$('#terms').onclick = (e) => {
  if (e.target.dataset.term) {
    $('#search').value = e.target.dataset.term
    paint()
  }
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  try {
    report = analyse($('#text').value, batch)
    filter = $('#filter').value = 'All'
    $('#search').value = ''
    $('#sort').value = 'original'
    paint()
  } catch (e) {
    clear()
    notice(e.message)
  }
}
function exportRows(rows, name) {
  csv(name, [
    ['Text', 'Class', 'Compound', 'Positive', 'Neutral', 'Negative'],
    ...rows.map((r) => [r.text, r.label, r.compound, r.pos, r.neu, r.neg]),
  ])
}
$('#export').onclick = () => exportRows(report.results, 'Tonebook.csv')
$('#subset').onclick = () => exportRows(visible, 'Filtered-reviews.csv')
clear()

let comparison
function drawGroups() {
  const el = $('#gResults')
  el.innerHTML = ''
  try {
    const { list, ignored } = groups(
      comparison,
      +$('#gText').value,
      +$('#gName').value,
    )
    el.innerHTML = `<div class="row between"><b>${list.length} groups · ${ignored} skipped</b><button class="mini outline" id="gExport">Export comparison</button></div><small>Sorted by mean polarity, highest first. Expand a group for the individual reviews.</small><div class="list groups">${list.map((g) => `<details><summary class="break3">${h(g.name)} · ${g.items.length} reviews · mean ${g.mean.toFixed(3)}</summary><div class="list">${g.items.map((x) => `<div class="row"><span class="wrap grow">${h(x.text)}</span><span class="tag ${x.label}">${x.label}</span></div>`).join('')}</div></details><div class="meter3">${g.counts.map((n, i) => `<span style="width:${(100 * n) / g.items.length}%;background:${['#168063', '#8895ac', '#cf4756'][i]}"></span>`).join('')}</div><small>${labels.map((l, i) => g.counts[i] + ' ' + l.toLowerCase()).join(' · ')}</small>`).join('')}</div>`
    $('#gExport').onclick = () => csv('Tonebook-comparison.csv', groupCSV(list))
  } catch (e) {
    el.textContent = e.message
  }
}
function loadGroups(parsed) {
  if (parsed.head.length < 2) throw Error('Use a CSV with two or more columns.')
  comparison = parsed
  $('#compare').open = true
  $('#gFields').hidden = false
  $('#gText').innerHTML = $('#gName').innerHTML = parsed.head
    .map((x, i) => `<option value="${i}">${h(x)}</option>`)
    .join('')
  const i = parsed.head.findIndex((x) =>
    /review|comment|message|text|feedback/i.test(x),
  )
  $('#gText').value = String(i < 0 ? 1 : i)
  $('#gName').value = i === 0 ? '1' : '0'
  drawGroups()
}
$('#gText').onchange = $('#gName').onchange = drawGroups
$('#gDemo').onclick = () =>
  loadGroups(
    parseCSV(
      'Team,Review\nOrders,The delivery was late and terrible.\nOrders,The parcel arrived on Monday.\nSupport,Great help and friendly service!\nSupport,The reply was helpful.\nSupport,The team replied.',
    ),
  )
$('#gFile').onchange = async (e) => {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  try {
    if (f.size > 150000) throw Error('Use a file up to 150 KB.')
    loadGroups(parseCSV(await f.text()))
  } catch (x) {
    notice(x.message)
  }
}
