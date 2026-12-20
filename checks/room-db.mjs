// Local, ephemeral D1-compatible test harness. Uses Node's built-in SQLite
// when available, otherwise Python's sqlite3 module for Node 18 / 20.
import {webcrypto} from 'node:crypto'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {readFile} from 'node:fs/promises'

globalThis.crypto??=webcrypto
const migration=(await Promise.all(['0000_room','0001_profiles'].map(name=>readFile(new URL('../schema/'+name+'.sql',import.meta.url),'utf8')))).join('\n')
function localSqlite(DatabaseSync){
 const db=new DatabaseSync(':memory:')
 db.exec(migration)
 return {
  async batch(items){
   db.exec('BEGIN IMMEDIATE')
   try{
    const output=items.map(({sql,values})=>({
     results:db.prepare(sql).all(...values.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v))
    }))
    db.exec('COMMIT')
    return output
   }catch(e){db.exec('ROLLBACK');throw e}
  },
  close(){db.close()}
 }
}

function pythonSqlite(){
 const program=`
import sys,sqlite3,json
db=sqlite3.connect(':memory:')
db.row_factory=sqlite3.Row
db.executescript(json.loads(sys.stdin.readline()))
for line in sys.stdin:
 try:
  results=[]
  with db:
   db.execute('BEGIN IMMEDIATE')
   for item in json.loads(line):
    params=[bytes(v) if isinstance(v,list) else v for v in item['values']]
    rows=db.execute(item['sql'],params).fetchall()
    results.append({'results':[dict(row) for row in rows]})
  print(json.dumps(results,default=list),flush=True)
 except Exception as err:
  print(json.dumps({'error':str(err)}),flush=True)
`
 const cmd=process.env.PYTHON||(process.platform==='win32'?'python':'python3')
 const processSql=spawn(cmd,['-X','utf8','-c',program],{stdio:['pipe','pipe','inherit'],windowsHide:true})
 const pending=[]
 processSql.stdin.write(JSON.stringify(migration)+'\n')
 const lines=createInterface({input:processSql.stdout})
 lines.on('line',line=>{
  const result=JSON.parse(line),{resolve,reject}=pending.shift()
  if(result.error)reject(Error(result.error))
  else resolve(result)
 })
 function abort(e){for(const task of pending.splice(0))task.reject(e)}
 processSql.on('error',abort)
 processSql.on('exit',()=>abort(Error('Python SQLite helper exited')))
 return {
  batch(items){
   return new Promise((resolve,reject)=>{
    pending.push({resolve,reject})
    processSql.stdin.write(JSON.stringify(items,(_,v)=>v instanceof ArrayBuffer?[...new Uint8Array(v)]:v)+'\n')
   })
  },
  close(){processSql.stdin.end()}
 }
}

const {DatabaseSync}=await import('node:sqlite').catch(()=>({}))
const store=DatabaseSync?localSqlite(DatabaseSync):pythonSqlite()
const db={
 prepare(sql){
  return {sql,values:[],bind(...values){this.values=values;return this},
   async first(){return (await db.batch([this]))[0].results[0]??null}}
 },
 batch:items=>store.batch(items)
}
export {db,store}
