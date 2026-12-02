const fs = require('fs')
const data = JSON.parse(fs.readFileSync('data/chants/gregobase.json','utf8'))
const multi = data.chants.filter(c=>c.gabc.trim().startsWith('['))
for (const c of multi) {
  let parts
  try { parts = JSON.parse(c.gabc) } catch { console.log('BAD JSON', c.id); continue }
  const kinds = parts.map(p=>p[0])
  const gabcCount = kinds.filter(k=>k==='gabc').length
  console.log(c.id, 'parts', parts.length, 'gabc', gabcCount, 'kinds', [...new Set(kinds)].join(','), 'first', JSON.stringify(parts[0][1]).slice(0,60))
}
