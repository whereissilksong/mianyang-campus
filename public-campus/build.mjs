import fs from 'node:fs'
import assert from 'node:assert/strict'
const app=fs.readFileSync('campus.html','utf8')
assert(app.includes('<meta charset="utf-8">')&&app.includes('HiMianYangZhongXue'))
const html=app.replace('<head>','<head><meta name="campus-room" content="public">')
const room=fs.readFileSync('room.mjs','utf8')
const worker=fs.readFileSync('worker.mjs','utf8')
assert(fs.existsSync('drizzle/0000_room.sql'))
assert.equal(JSON.parse(fs.readFileSync('.openai/hosting.json','utf8')).d1,'DB')
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js','const html='+JSON.stringify(html)+';\n'+room.replace(/export\s*\{\s*room\s*\};?\s*$/, '')+'\n'+worker)
console.log('Built campus Worker, bytes:',fs.statSync('dist/server/index.js').size)
