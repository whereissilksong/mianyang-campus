import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {networkInterfaces} from 'node:os'
import {pathToFileURL} from 'node:url'
import {attachCampus} from './net.mjs'

export function createCampusServer(){
 const server=http.createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  if(path==='/api/social')return social(req,res)
  const gallery=path==='/gallery'||path==='/'+encodeURIComponent('校园模型核对.html')
  if(!gallery&&!['/','/index.html'].includes(path)){res.writeHead(404);res.end();return}
  if(req.method!=='GET'&&req.method!=='HEAD'){
   res.writeHead(405,{Allow:'GET, HEAD'});res.end();return
  }
  try{
   const content=await readFile(new URL(gallery?'./校园模型核对.html':'./index.html',import.meta.url))
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
   res.end(content)
  }catch{res.writeHead(500);res.end('Run npm run build first.')}
 })
 const social=attachCampus(server)
 return server
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||4173),lan=process.argv.includes('--lan')
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid PORT')
 const server=createCampusServer()
 server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  const {port}=server.address()
  console.log('Local campus: http://127.0.0.1:'+port)
  if(!lan)return
  console.log('局域网联机已开启，最多 100 人。限可信网络使用，按 Ctrl+C 停止。')
  for(const nic of Object.values(networkInterfaces()).flat()){
   if(nic.family==='IPv4'&&!nic.internal)console.log('LAN: http://'+nic.address+':'+port)
  }
 })
}
