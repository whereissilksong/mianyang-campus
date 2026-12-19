import http from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.env.PORT||4173)
http.createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(!['/','/index.html'].includes(path)){res.writeHead(404);res.end();return}
 try{
 const content=await readFile(new URL('./index.html',import.meta.url))
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(content)
 }catch{res.writeHead(500);res.end('Run npm run build first.')}
}).listen(port,'127.0.0.1',()=>console.log('Local campus: http://127.0.0.1:'+port))
