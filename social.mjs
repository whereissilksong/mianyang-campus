import {books} from './src/exercises.js'
import {studyZone} from './src/study-zones.js'

export const isDevice=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
export function nickname(bytes){
 const first=['青山','清风','夏日','星空','月下','春日','向阳','山间','林间','云中','微雨','晚霞','晨曦','北辰','秋日','南风']
 const last=['竹','燕','鹿','鹤','栗','松','竹笋','桔梗','海棠','星','白鹭','飞鸟','银杏','橘子','松鼠','锦鲤']
 return first[bytes[0]%16]+last[bytes[1]%16]+String(1000+(bytes[2]*256+bytes[3])%9000)
}
export const nameFor=async(key,crypto)=>nickname(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))))
export const newRecord=()=>({quiz:null,meal:null,day:0,attempts:0,lastChat:0,race:null})
export const chatTTL=30*60000
const day=t=>Math.floor((t+28800000)/86400000)
const valid=n=>Number.isInteger(n)&&n>=0&&n<=3
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export function unpackPose(data){
 if(!data)return null
 const v=new DataView(new Uint8Array(data).buffer)
 return {x:v.getInt16(0,true)/32,y:v.getInt16(2,true)/32,z:v.getInt16(4,true)/32,air:!!(v.getUint8(8)&4)}
}
// Both transports run the same scoring and validation. Neither accepts a
// nickname or a score sent by a client. Beijing midnight renews the question set.
export function change(record,action,actual,now){
 const {op}=action
 if(op==='chat'){
  if(typeof action.text!=='string'||action.text.length>160)return {error:'每次最多发送 80 个字'}
  const message=action.text.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim()
  if(!message||[...message].length>80)return {error:'请填写 1 至 80 个字'}
  if(now-record.lastChat<1500)return {error:'发得太快了，请稍候'}
  record.lastChat=now
  return {message}
 }
 if(op==='study'){
  const {book,page,pick,point}=action
  const q=valid(book)&&Number.isInteger(page)&&books[book]?.questions[page]
  if(!q||!valid(pick)||!point||![point.x,point.y,point.z].every(Number.isFinite))return {error:'题号或地点无效'}
  if(!actual||actual.air||distance(point,actual)>.35)return {error:'请站稳后再答题'}
  if(record.day!==day(now)){record.day=day(now);record.attempts=0}
  const bit=1<<(book*6+page)
  if(record.attempts&bit)return {error:'这道题今天已作答'}
  const zone=studyZone(actual)
  const delta=pick===q[2]?Math.round(zone.multiplier*100):0
  record.attempts|=bit
  record.quiz=(record.quiz??0)+delta
  return {delta,zone:zone.name}
 }
 if(op==='start'){
  if(!/^[a-f0-9]{16}$/.test(action.run))return {error:'本局无效'}
  record.race={run:action.run,at:now,step:0}
  return {}
 }
 const race=record.race
 if(!race||!actual||action.run!==race.run||now-race.at>165000)return {error:'本局未在联机状态下开始或已过期'}
 if(op==='checkpoint'){
  const {x,y,z}=actual
  const pass=[
   Math.abs(x-142)<14&&Math.abs(z-133)<16&&Math.abs(y-14)<2,
   x>-7&&x<128&&z>120&&z<250&&y<9,
   x>-83&&x<-23&&z>148&&z<210&&Math.abs(y-6.2)<1.2
  ]
  if(pass[race.step])race.step++
  return {step:race.step}
 }
 const elapsed=action.elapsedMs
 if(op!=='finish'||race.step!==3||distance(actual,{x:-45,y:6.2,z:179})>38||
    !Number.isInteger(elapsed)||elapsed<16000||elapsed>150000||Math.abs(now-race.at-elapsed)>5000)
  return {error:'未通过路线或计时校验，本局未入榜'}
 const score=1000+Math.floor((150000-elapsed)/20)
 record.meal=Math.max(record.meal||0,score)
 record.race=null
 return {score}
}
export function publicStats(record,now){
 return {quiz:record.quiz,meal:record.meal,attempts:record.day===day(now)?record.attempts:0,day:day(now)}
}
