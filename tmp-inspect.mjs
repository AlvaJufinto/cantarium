import fs from 'fs'
import { ChantContext, Gabc } from '@vagdur/exsurge'
const data = JSON.parse(fs.readFileSync('data/chants/gregobase.json','utf8'))
const chant = data.chants.find(c=>c.id===7631)
const ctxt = new ChantContext()
ctxt.setFont('serif', 18)
ctxt.setStaffHeight(48)
try {
  const score = Gabc.createScoreFromSource(ctxt, chant.gabc, false)
  console.log('raw parsed ok', typeof score)
  const notes = score.notes?.length
  console.log('notes', notes)
} catch (e) {
  console.error('raw parse fail', String(e))
}
