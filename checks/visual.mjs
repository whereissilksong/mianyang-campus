import {open} from './render.mjs'
const {page,browser}=await open()
try{
 for(const id of process.argv.slice(2)){
  const sel=['shipfront','shiproof','garage'].includes(id)?'#'+id:['road','ship'].includes(id)?'#search':'[data-view="'+id+'"]'
  if(id==='road'||id==='ship') {
   await page.fill(sel,id==='road'?'毓才路':'远航楼')
   await page.keyboard.press('Enter')
  }else await page.locator(sel).first().click()
  await page.waitForTimeout(670)
  await page.screenshot({path:'checks/'+id+'.png',timeout:60000})
  console.log(id)
 }
}finally{await browser.close()}
