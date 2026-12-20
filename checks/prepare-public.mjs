import {readFileSync,writeFileSync,copyFileSync,mkdirSync,existsSync} from 'node:fs'
import {build as bundle} from 'esbuild'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const dir=fileURLToPath(new URL('../public-campus/',import.meta.url))
const target=name=>new URL('../public-campus/'+name,import.meta.url)
for(const d of ['drizzle','.openai'])mkdirSync(target(d),{recursive:true})
for(const [from,to] of [['index.html','campus.html'],['schema/0001_profiles.sql','drizzle/0001_profiles.sql'],['schema/0000_room.sql','drizzle/0000_room.sql']]){
 copyFileSync(new URL('../'+from,import.meta.url),target(to))
}
await bundle({entryPoints:[fileURLToPath(new URL('../online-room.mjs',import.meta.url))],bundle:true,platform:'browser',target:'es2022',format:'esm',outfile:dir+'/room.mjs'})
const manifest=target('.openai/hosting.json')
// Local reproduction needs only the name of the D1 binding. A deployment
// uses the hosting provider's own project registration and access policy.
if(!existsSync(manifest))writeFileSync(manifest,JSON.stringify({d1:'DB'},null,2)+'\n')
if(JSON.parse(readFileSync(manifest,'utf8')).d1!=='DB')throw Error('Expected a D1 binding named DB')
const build=spawnSync(process.execPath,['build.mjs'],{cwd:dir,stdio:'inherit'})
if(build.status!==0)process.exit(build.status||1)

