import {books} from './exercises.js'

const pool=books.flatMap(b=>b.questions)
const count=8
function shuffled(items,random){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
// Each question and each choice can only score once per round. The board
// uses the regular held paper, with its own immutable selection order.
export function startRevision(now,random=Math.random){
 const questions=shuffled(pool,random).slice(0,count).map(([q,opts,key,why])=>{
  const order=shuffled([0,1,2,3],random)
  return [q,order.map(i=>opts[i]),order.indexOf(key),why]
 })
 const book={...books[0],title:'高三冲刺卷',questions,tag:'限时复习'}
 let page=0,pick=null,streak=0,longest=0,won=0,score=0,done=false
 const deadline=now+90000
 function status(at){
  const seconds=Math.max(0,Math.ceil((deadline-at)/1000))
  if(!seconds)done=true
  const answered=page+Number(pick!=null)
  return {title:'内卷模拟器',seconds,score,progress:answered,total:count,done,
   success:answered===count&&won>=6,won,longest,detail:'答对 '+won+' 题　连对 '+streak+' 题',
   action:answered===count?'交卷':'下一题',canAct:pick!=null}
 }
 return {
  book,get page(){return page},get pick(){return pick},status,
  answer(index,at){
   if(status(at).done||pick!=null||!Number.isInteger(index)||index<0||index>3)return
   pick=index
   if(index===questions[page][2]){
    won++;streak++;longest=Math.max(longest,streak)
    score+=100+Math.min(4,streak-1)*10
   }else streak=0
  },
  next(at){
   if(status(at).done||pick==null)return
   if(page===count-1){done=true;return}
   page++;pick=null
  }
 }
}

export const letters=[
 {start:'gate',at:[-41.04,.95,305.58],place:'毓才路',hint:'从校门进来，沿着上坡的路找一找。',name:'第一次进校',text:'把今天的自己折进一架飞机，寄给三年后的你。'},
 {start:'pavilion',at:[44.62,9.42,84.62],place:'子云亭',hint:'穿过树影，去亭子里歇一会儿。',name:'树梢的风',text:'课间只有十分钟，风却从山顶一路吹到了这里。'},
 {start:'fountain',at:[-20.07,10.46,-33.1],place:'风华苑',hint:'在寝室围着的院子里，听听水声。',name:'晚自习之后',text:'喷泉旁还亮着灯。等一等，你的室友正在系鞋带。'},
 {start:'steps',at:[-58.23,18.77,-181.63],place:'登山长阶',hint:'从长阶起点上山，留意半山之前的阶面。',name:'山路同行',text:'走得快的人到了平台，总会回头看看还有谁没跟上。'},
 {start:'track2',at:[-1.15,47.14,-391.16],place:'第二运动场',hint:'山上有片草地，从第二运动场起点往中圈走。',name:'最后一圈',text:'毕业那天，再和我跑一圈吧。这一次不计时。'}
]
export const stamps=[
 ['first','新生报到','第一次自由行走','Footprints'],
 ['flip','空中转体','跳起后再按一次空格','RotateCcw'],
 ['hungry','开饭啦','完成一局干饭','Soup'],
 ['swift','食堂飞人','干饭结束还剩 100 秒','Timer'],
 ['study','冲刺班','累计答对 6 道不同的题','BookOpen'],
 ['perfect','满分答卷','累计答对 8 道不同的题','GraduationCap'],
 ['fold','拾起一封信','收集第一架纸飞机','Send'],
 ['all','风从山顶来','集齐 5 架纸飞机','Trophy'],
 ['speaker','两场演讲','到过两个运动场的演讲位','Mic'],
 ['friends','同窗','和另一名同学同时在线','Users'],
 ['hello','嗨，同学','联机时向同学挥手','Hand'],
 ['both','文武双全','完成干饭并获得冲刺班成就','Medal']
]
const key='my-campus.activity.v1'
export function notebook(storage,announce=()=>{}){
 let record={}
 try{record=JSON.parse(storage?.getItem(key)||'{}')||{}}catch{}
 const valid=(a,ids)=>new Set(Array.isArray(a)?a.filter(id=>ids.includes(id)):[])
 const found=valid(record.found,letters.map(l=>l.start))
 const earned=valid(record.earned,stamps.map(s=>s[0]))
 const stages=valid(record.stages,['stand1','stand2'])
 const scores={meal:0,quiz:0}
 for(const k of Object.keys(scores))if(Number.isInteger(record.scores?.[k])&&record.scores[k]>=0&&record.scores[k]<=10000)scores[k]=record.scores[k]
 let saved=!!storage
 function save(){
  try{storage?.setItem(key,JSON.stringify({found:[...found],earned:[...earned],stages:[...stages],scores}))}catch{saved=false}
 }
 function unlock(id){
  if(earned.has(id))return
  const stamp=stamps.find(s=>s[0]===id)
  if(!stamp)return
  earned.add(id);save();announce(stamp)
 }
 return {found,earned,scores,unlock,get saved(){return saved},
  take(l){
   if(found.has(l.start))return
   found.add(l.start);save();unlock('fold')
   if(found.size===letters.length)unlock('all')
  },
  podium(id){
   if(stages.has(id))return
   stages.add(id);save()
   if(stages.size===2)unlock('speaker')
  },
  finish(kind,result){
   const better=result.score>scores[kind]
   if(better){scores[kind]=result.score;save()}
   if(result.success){
    if(kind==='meal'){unlock('hungry');if(result.seconds>=100)unlock('swift')}
    else{unlock('study');if(result.won===count)unlock('perfect')}
    if(earned.has('study')&&earned.has('hungry'))unlock('both')
   }
   return better
  }
 }
}

