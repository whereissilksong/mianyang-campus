import {chromium} from 'playwright-core'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
export async function open(w=1440,h=900){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-first-run']})
 const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'})
 page.on('pageerror',e=>console.error(e));page.on('console',e=>console.log(e.text().slice(0,420)))
 await page.goto(pathToFileURL(path.resolve('index.html')).href,{timeout:60000})
 await page.waitForFunction(()=>window.ready,null,{timeout:30000})
 return {page,browser}
}
if(process.argv[1]===path.resolve('checks/render.mjs')){
 const {page,browser}=await open()
 try{
 for(const id of process.argv.slice(2)){
  if(id!=='overview'){await page.goto(pathToFileURL(path.resolve('index.html')).href+'#'+id);await page.reload();await page.waitForFunction(()=>window.ready)}
  await page.waitForTimeout(600)
  await page.screenshot({path:'checks/'+id+'.png',timeout:60000})
  console.log('Saved '+id)
 }
 }finally{await browser.close()}
}
