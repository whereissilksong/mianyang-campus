import {open} from './render.mjs'
import fs from 'node:fs'
const {page,browser}=await open(1032,620)
try{
 for(const id of ['overview','gate','track1','fountain','steps','xiang']){
   if(id!=='overview'){
     if(await page.locator('[data-view]').count())await page.locator('[data-view="'+id+'"]').first().click()
     else{await page.evaluate(id=>location.hash=id,id);await page.reload();await page.waitForFunction(()=>window.ready)}
   }
   const buf=await page.evaluate(async()=>{
    await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)))
    const c=document.createElement('canvas');c.width=360;c.height=208
    const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high'
    ctx.drawImage(document.querySelector('#scene'),0,0,360,208)
    return c.toDataURL('image/webp',.91).split(',')[1]
   })
   fs.writeFileSync('assets/'+id+'.webp',Buffer.from(buf,'base64'))
 }
}finally{await browser.close()}
