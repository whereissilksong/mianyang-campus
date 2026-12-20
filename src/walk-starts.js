import {towerEntry,towerTop} from './observatory-tower.js'
import {fromCourt} from './residence-layout.js'
import {UPPER_LEVEL} from './hill.js'
import {ridgePaving} from './academic-layout.js'
// u,v use the campus guide. y is the supporting surface in world metres,
// before adding eye height. Yaw and pitch follow the YXZ walk camera in degrees.
const entrance=(x,z)=>{const [u,v]=fromCourt(x,z);return {u,v}}
export const walkStarts=[
 {id:'gate',name:'正门内 · 毓才路',u:307,v:1714,y:.514,yaw:-55.39,pitch:2},
 {id:'track1',name:'第一运动场',u:462.292,v:1690.367,y:5.9,yaw:-103,pitch:2},
 {id:'yuanzhi',name:'远志楼前',u:734.909,v:1641.163,y:ridgePaving,yaw:-164.06,pitch:13},
 towerEntry,towerTop,
 {id:'ship',name:'远航楼正门',u:435.5,v:1440,y:4.834,yaw:76.72,pitch:11},
 {id:'hui',name:'通慧楼 · 双梯',u:641.243,v:1418.402,y:5.94,yaw:-100,pitch:14},
 {id:'courts',name:'综合球场 · 林荫道',u:523,v:1411.4,y:5.94,yaw:-93.67,pitch:5},
 {id:'pavilion',name:'子云亭南侧',u:523,v:1241,y:8.9,yaw:-10.62,pitch:10},
 {id:'ming',name:'铭志楼前',u:636.3,v:1174.59,y:9.013,yaw:-61.99,pitch:18},
 {id:'clinic',name:'小卖部 · 校医院',u:538,v:1057,y:10.495,yaw:-53,pitch:9},
 {id:'dorm1',name:'风华苑1号楼 · 静以修身',...entrance(-3.4,45),y:10.46,yaw:-73,pitch:21},
 {id:'dorm2',name:'风华苑2号楼 · 俭以养德',...entrance(3.4,45),y:10.46,yaw:107,pitch:21},
 {id:'fountain',name:'风华苑 · 中庭喷泉',u:380.746,v:928.106,y:10.46,yaw:-163,pitch:2},
 {id:'dorm5',name:'航空班宿舍入口',u:365.976,v:821.801,y:10.495,yaw:107,pitch:17},
 {id:'passage',name:'憩心园连廊 · 主梯下',u:286.114,v:814.05,y:10.495,yaw:38,pitch:4},
 {id:'northgate',name:'后校门内',u:127.77,v:730.328,y:5.25,yaw:-64,pitch:9},
 // Start in the right-hand lane, clear of the central handrail.
 {id:'steps',name:'登山长阶起点',u:266.236,v:682.285,y:10.67,yaw:-36.925,pitch:-4},
 {id:'slope',name:'山脚 · 折返坡道',u:363,v:698.5,y:15.1,yaw:-92.17,pitch:1},
 {id:'shortcut',name:'回头弯 · 窄梯入口',u:586.85,v:704.5,y:18.9,yaw:3.45,pitch:-3},
 {id:'gym',name:'体育馆底层入口',u:214.631,v:624.857,y:13.302,yaw:32.68,pitch:14},
 {id:'gymroad',name:'半山 · 体育馆上山公路',u:332,v:566.699,y:26.959,yaw:61.18,pitch:4},
 {id:'xiang',name:'高三园区 · 远翔楼前',u:420.284,v:508.29,y:42.4,yaw:-40,pitch:15},
 {id:'hillshop',name:'高三小卖部 · 店前',u:623.19,v:505.939,y:42.493,yaw:-108,pitch:6},
 {id:'track2',name:'第二运动场',u:442.644,v:227.394,y:UPPER_LEVEL+.14,yaw:14,pitch:3},
 // The garage and the track overlap in plan. Use the lower aisle level.
 {id:'garage',name:'第一运动场地下车库',u:524.159,v:1801.703,y:-.8,yaw:-13,pitch:-1}
]
