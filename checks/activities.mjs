import assert from 'node:assert/strict'
import {startRevision,letters,stamps,notebook} from '../src/challenges.js'
import {books} from '../src/exercises.js'

const originals=books.flatMap(b=>b.questions)
function run(correct){
 const q=startRevision(50)
 assert.equal(q.status(50).seconds,90)
 assert.equal(new Set(q.book.questions.map(x=>x[0])).size,8)
 for(let i=0;i<8;i++){
  const [prompt,opts,key]=q.book.questions[i]
  const source=originals.find(item=>item[0]===prompt)
  assert.equal(source[1][source[2]],opts[key])
  q.next(50);assert.equal(q.page,i)
  q.answer(4,50);assert.equal(q.pick,null)
  q.answer(i<correct?key:(key+1)%4,100)
  q.answer(key,150)
  assert.equal(q.status(170).won,Math.min(correct,i+1))
  q.next(500)
 }
 const result=q.status(1000)
 assert.equal(result.success,correct>=6)
 assert(result.done)
 assert.equal(result.longest,correct)
 return result
}
const time=startRevision(10)
time.answer(1,90010)
assert.equal(time.pick,null)
assert(time.status(90020).done)
const failed=run(5),passed=run(6),perfect=run(8)
assert.equal(perfect.score,1020)
let serialized='invalid'
const storage={getItem:()=>serialized,setItem:(_,s)=>{serialized=s}}
const awards=[]
let j=notebook(storage,([id])=>awards.push(id))
j.finish('quiz',failed)
assert.equal(j.earned.size,0)
j.finish('quiz',passed)
assert(j.earned.has('study')&&!j.earned.has('perfect'))
j.finish('quiz',perfect);j.finish('quiz',failed)
j.finish('meal',{success:true,score:920,seconds:100})
for(const id of ['first','flip','friends','hello'])j.unlock(id)
for(const letter of letters){j.take(letter);j.take(letter)}
j.podium('stand1');j.podium('stand1');assert(!j.earned.has('speaker'))
j.podium('stand2')
assert.equal(awards.length,stamps.length)
j=notebook(storage)
assert.equal(j.found.size,5)
assert.deepEqual(j.earned,new Set(stamps.map(s=>s[0])))
assert.deepEqual(j.scores,{meal:920,quiz:1020})
const blocked=notebook({getItem(){throw Error()},setItem(){throw Error()}})
blocked.unlock('flip')
assert(!blocked.saved&&blocked.earned.has('flip'))
console.log('PASS: shuffled answers, single grading, deadline, threshold, streaks, 12 achievements and persistence')

