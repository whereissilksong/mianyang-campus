import {gymAngle} from './gym-route.js'
import {lowerLevel} from './gym-access.js'
// Map coordinates. The central entrance faces the upper end of the hill walk.
// Widths, course heights and bends are visual estimates, not survey data.
const lobby=[465,455,51,40,40,6,'school']
function teachingWing(side){
 const [u,v,,,angle]=lobby, r=Math.PI/180
 const a=angle-side*23, length=110, offset=20
 return [
   u+side*(offset*Math.cos(angle*r)+length/2*Math.cos(a*r)),
   v+side*(offset*Math.sin(angle*r)+length/2*Math.sin(a*r)),
   length,34,a,5,'school'
 ]
}
export const upperLayout={
 xiang:{
  u:465,v:455,size:148,height:28.7,
  parts:[lobby,teachingWing(-1),teachingWing(1)],
  desc:'登山长阶正对远翔楼。门厅内向左或向右下四级小阶可到高三教室，沿走廊走到各翼中部可上楼，三至五层有中央走廊。直走上 24 级台阶可到第二运动场。内部连通方式和房间数量按楼体估算。'
 },
 gym:{
  u:207,v:554,size:91,base:lowerLevel,height:22.6,parts:[[207,554,92,68,gymAngle,3,'gym']],
  desc:'体育馆依坡设上下两个入口。从长阶下端的公路拐点直行到达底层入口。从半山斑马线沿直路可到靠山一侧的高层入口。'
 },
 northres:{
  u:610,v:324,size:180,height:22,
  parts:[[630,228,88,37,101,6,'res'],[610,324,91,37,101,6,'res'],[590,420,89,37,102,6,'res']],
  desc:'三栋红砖生活用房顺着第二田径场东侧排列，楼顶可见突出屋面的楼梯间。靠近远翔楼的一栋与教学楼侧翼相邻。'
 },
 staff:{
  u:224,v:365,size:196,height:22.2,zone:'校外区域',
  parts:[[133,318],[187,296],[242,277],[186,408],[242,381],[293,362],[345,342]].map(([x,y],i)=>[x-(i<3?4:19),y+(i<3?9:18),81,35,62,6,'house']),
  desc:'家属区在校界外，低于第二运动场。场边的蓝色栏杆沿挡墙转折，下方是两排错列的教职工公寓。高差根据现场描述估计。'
 },
 canteen:{
  u:193,v:168,size:83,height:15.2,parts:[[193,168,87,62,76,3,'res']],
  desc:'高三食堂靠近第二田径场一端，面向球场的底层入口向内退让，上方两层的窗列间饰以浅色竖带。'
 },
 hillshop:{
  u:648,v:514,size:73,height:5.18,
  parts:[[648,514,96,26,108,1,'shop']],
  desc:'高三园区三排低楼中靠近远翔楼的一排。红砖、浅色横带与教学楼相呼应，朝教学楼一侧设卷帘门。开间数量按现有楼长估计。'
 },
 annex:{
  u:710,v:537.5,size:108,height:5.6,
  parts:[[690,531,79,26,108,1,'annex'],[730,544,79,26,108,1,'annex']],
  desc:'高三小卖部东侧的两排低层教室。屋面和尺寸主要参照手绘图估计。'
 }
}
