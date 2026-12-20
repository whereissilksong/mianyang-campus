import {open} from './render.mjs'
import {byId,places} from '../src/places.js'
import {photos} from '../src/viewpoints.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const groups=[
 ['步行与室内','yuanzhi/entry yuanzhi/inside xiang/entry xiang/inside xiang/right dorm2/entry dorm1/inside ship/inside'],
 ['六艺苑','art/entry art/history art/rehearsal art/studio art/ink art/music art/tech art/metal'],
 ['宿舍、连廊与浮雕','dorm6 dorm6/front passage passage/front dorm5 dorm5/front relief relief/front'],
 ['场地与山路','tracklink tracklink/front fieldstairs fieldstairs/front gymentry gymentry/front gymroad gymroad/front slope/front'],
 ['重点楼宇','yuanzhi ming fountain xiang ship'],
 ['登山路线','slope shortcut shortcut/front steps gym'],
 ['校门与毓才路','gate guard garage road pool parking south northgate northguard'],
 ['球场与教学区','track1 stand1 stand1/front stand1/speech courts hui hui/front yifu mianzhou gardensteps pavilion pavilion/front ming/front art artsteps yuanzhi/front'],
 ['风华苑与生活区','dorm1 dorm1/front dorm2 dorm2/front dorm3 dorm3/front dorm4 dorm4/front clinic clinic/front service'],
 ['高三园区与校界','xiang/front track2 stand2 stand2/front stand2/speech hillparking staff northres yiqing yiyuan yixin northcourt zhonghua zhuoli shijie canteen hillshop hillshop/front annex'],
 ['天文台','yuanzhi/tower yuanzhi/dome yuanzhi/stargaze']
]
const labels={
 'yuanzhi/tower':'远志楼 · 天文台入口','yuanzhi/dome':'天文台 · 穹顶观测室','yuanzhi/stargaze':'天文台 · 夜间观星',
 'yuanzhi/entry':'远志楼 · 一层楼梯','dorm2/entry':'风华苑 · 一层入口',
 'art/entry':'六艺苑 · 门厅','art/history':'一层 · 校史馆','art/rehearsal':'一层 · 排练室',
 'art/studio':'二层 · 画室','art/ink':'二层 · 书法室','art/music':'三层 · 音乐教室',
 'art/tech':'四层 · 科技馆','art/metal':'四层 · 金工教室',
 'yuanzhi/inside':'远志楼 · 二层教室','xiang/entry':'远翔楼 · 高三门厅','xiang/inside':'远翔楼 · 左翼高三教室','xiang/right':'远翔楼 · 右翼高三教室',
 'stand1/front':'第一运动场 · 主席台近景','stand1/speech':'第一运动场 · 演讲位',
 'stand2/front':'第二运动场 · 主席台近景','stand2/speech':'第二运动场 · 演讲位',
 'dorm1/inside':'风华苑 · 二层寝室','ship/inside':'远航楼 · 一层大食堂',
 'hui/front':'通慧楼 · 双梯与杂物间','hillshop/front':'高三小卖部 · 临教学楼侧',
 'dorm3/front':'风华苑3号楼 · 弧梯斜柱','dorm4/front':'风华苑4号楼 · 弧梯斜柱',
 'dorm1/front':'风华苑1号楼 · 静以修身','dorm2/front':'风华苑2号楼 · 俭以养德','clinic/front':'小卖部与校医院 · 临街立面',
 passage:'憩心园露天连廊','passage/front':'露天连廊 · 近景',
 'dorm5/front':'航空班宿舍 · 入口','dorm6/front':'憩心园 · 正面',
 'slope/front':'回头弯与林坡','gymentry/front':'体育馆 · 底层门厅',
 'tracklink/front':'逸夫楼 · 侧面台阶','fieldstairs/front':'毓才路 · 下行梯近景',
 'gymroad/front':'体育馆 · 高层入口','relief/front':'毓才路 · 浮雕近景',
 'shortcut/front':'窄梯 · 休息平台','pavilion/front':'子云亭 · 假山近景',
 'ming/front':'铭志楼 · 圆洞门厅','yuanzhi/front':'远志楼 · 外廊','xiang/front':'远翔楼 · 弧形门厅'
}
const views=groups.flatMap(([,ids])=>ids.split(' '))
assert.equal(new Set(views).size,views.length,'核对页中存在重复视角')
const {page,browser}=await open()
const images=new Map(),errors=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 for(const key of views){
  const [id]=key.split('/')
  assert(byId[id],key)
  await page.evaluate(k=>{location.hash=k},key)
  const mode=key.split('/')[1]
  const indoor=isWalk(key)
  const preset=mode==='tower'?'tower':['dome','stargaze'].includes(mode)?'dome':mode==='speech'?'speaker-'+id:mode==='right'?'room-xiang-right':mode==='entry'?'entry-'+id:'room-'+(mode==='inside'?id:mode)
  if(indoor)await page.waitForFunction(value=>document.querySelector('#roamStart').value===value&&!document.querySelector('#roamHud').hidden,preset)
  else await page.waitForFunction(name=>document.querySelector('#side h2')?.innerText===name,byId[id].name)
  const data=await page.evaluate(async indoor=>{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const canvas=document.querySelector('#scene'),c=document.createElement('canvas')
   c.width=864;c.height=528
   const ctx=c.getContext('2d')
   ctx.imageSmoothingQuality='high'
   const w=canvas.width*.75,h=w*c.height/c.width
   ctx.drawImage(canvas,indoor?canvas.width*.125:canvas.width*.245,(canvas.height-h)/2,w,h,0,0,c.width,c.height)
   return c.toDataURL('image/webp',.91)
  },indoor)
  assert(data.length>4500,key)
  images.set(key,data)
  console.log(key,Math.round(data.length/1024)+' KB')
 }
 assert.deepEqual(errors,[])
 for(const p of places)assert(images.has(p.id),p.id)
}finally{await browser.close()}

function isWalk(key){
 return /\/(inside|entry|speech|right|tower|dome|stargaze)$/.test(key)||key.startsWith('art/')
}
function card(key){
 const [id]=key.split('/'),p=byId[id],name=labels[key]||p.name
 const indoor=isWalk(key)
 const desc=['yuanzhi/tower','yuanzhi/dome','yuanzhi/stargaze'].includes(key)?'进门左转，沿六层折返梯登顶。切换夜晚，走近目镜按 T 观星。楼梯级数、仪器和室内按模型空间设计，星空为艺术绘制。':['art','stand1','stand2','xiang'].includes(id)?p.desc:indoor?(id==='ship'?'一层餐厅与毓才路相连，可从三个入口自由出入。':'从走廊与折返楼梯可直接回到校园。陈设参考学生视频，房间尺寸和数量为推定。'):p.desc
 const urls=(indoor?[]:photos[id]||[]).map(([k,t])=>'<a target="_blank" rel="noopener noreferrer" href="https://www.720yun.com/t/5y77eenzogh233wjhw?pano_id='+k+'">'+t+' ↗</a>').join('')
 return '<article><a href="index.html#'+key+'"><img src="'+images.get(key)+'" alt="'+name+'的三维模型"><h3>'+name+' <span>打开三维视角 →</span></h3></a><p>'+desc+'</p><footer>'+urls+'</footer></article>'
}
const body=groups.map(([title,keys],i)=>'<section id="s'+i+'"><h2><small>'+String(i+1).padStart(2,'0')+'</small>'+title+'</h2><main>'+keys.split(' ').map(card).join('')+'</main></section>').join('')
const nav=groups.map(([t],i)=>'<a href="#s'+i+'">'+t+'</a>').join('')
writeFileSync('校园模型核对.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>绵阳中学 · 校园模型核对</title>
<style>
*{box-sizing:border-box}html{scroll-padding-top:56px}body{max-width:1430px;margin:auto;padding:0 4vw 60px;background:#f3f6fa;color:#132d4a;font:15px/1.75 "Microsoft YaHei",sans-serif}header{padding:42px 0 21px}h1{font-size:clamp(24px,3vw,36px);margin:5px 0;letter-spacing:.04em}p{margin:0;color:#506782}nav{display:flex;gap:22px;white-space:nowrap;overflow:auto;background:#f3f6faf5;padding:11px 0;position:sticky;top:0;border-bottom:1px solid #d9e2ec}a{color:#1b5dcc;text-decoration:none}a:hover{text-decoration:underline}h2{font-size:23px;margin:32px 0 14px}small{font:600 17px system-ui;color:#2771cd;margin-right:11px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(355px,100%),1fr));gap:18px}article{background:white;border-radius:14px;overflow:hidden;box-shadow:0 3px 15px #12345a0d;display:flex;flex-direction:column}img{width:100%;aspect-ratio:18/11;display:block;background:#dde7ef}h3{font-size:17px;color:#0d3256;display:flex;justify-content:space-between;align-items:center;gap:6px;margin:13px 18px 7px}span{font-size:12px;font-weight:500;color:#175ecc;white-space:nowrap}article p{font-size:14px;margin:0 18px 13px;flex:1}footer{display:flex;gap:12px;margin:0 18px 16px;font-size:13px}footer:empty{display:none}@media print{article{break-inside:avoid}main{grid-template-columns:1fr 1fr}nav{display:none}}
</style>
<header><a href="index.html">四川省绵阳中学 · 打开三维校园 →</a><h1>校园模型核对</h1><p>以下 ${images.size} 个视角覆盖 ${places.length} 个地点，均由本地模型渲染。点击图片可进入对应位置，带 ↗ 的实景链接会打开 720 云，第三方页面可能播放声音。</p><p>楼体轮廓和坡度依据手绘图、实景与现场描述估算，未作测绘配准。</p></header><nav>${nav}</nav>${body}</html>`)
