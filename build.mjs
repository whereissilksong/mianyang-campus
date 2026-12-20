import {build} from 'esbuild'
import fs from 'node:fs'
const result=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,minify:true,legalComments:'inline',target:'es2018',loader:{'.png':'dataurl','.jpg':'dataurl','.webp':'dataurl'}})
const script=result.outputFiles[0].text.replaceAll('</script','<\\/script')
const html=fs.readFileSync('src/template.html','utf8').replace('/* STYLE */',()=>['style','theme','activities','sky-atlas','observatory'].map(name=>fs.readFileSync('src/'+name+'.css','utf8')).join('\n')).replace('/* JS */',()=>script)
const licenses=['three','lucide'].map(name=>fs.readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n')
fs.writeFileSync('index.html',html+'\n<!--\n'+licenses+'\n-->')
console.log('index.html',Math.round(Buffer.byteLength(html)/1024),'KiB')
