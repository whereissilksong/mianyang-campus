import {fromCourt} from './residence-layout.js'
// One reference frame for the courts and the teaching ridge. +Z faces 毓才路.
// Dimensions are visual estimates, in metres, tied to the supplied guide.
const r=Math.PI/180,scale=.46
export function offset([u,v,a],x,z=0) {
 return [u+(x*Math.cos(a*r)-z*Math.sin(a*r))/scale,v+(x*Math.sin(a*r)+z*Math.cos(a*r))/scale]
}
export const office=[735,1425,100]
// Common datum for the library, the administration and the entire science
// courtyard. Both the paving and the placed wings use this same benchmark.
export const ridgeBase=10.4, ridgePaving=ridgeBase+.12
// Library and administration forecourt are aligned to the building grid.
// The court apron turns 8.5 degrees at the foot of the double staircase.
export const huiStair={head:16,foot:35,half:9.75,steps:34,inner:1.72,outer:7.56,doorZ:19.8}
export const portal=[675,1154,62]
export const elbow=[762,1736,117]
const block=([u,v,a],w,d,n=6,style='school')=>[u,v,w/scale,d/scale,a,n,style]
const segment=(start,end,d=14,n=6,type='school')=>{
 const [x,y]=start,[u,v]=end
 return block([(x+u)/2,(y+v)/2,Math.atan2(v-y,u-x)/r],Math.hypot(u-x,v-y)*scale,d,n,type)
}
const o=(x,z)=>offset(office,x,z),m=x=>offset(portal,x)
const mid=[732,1271],yhinge=o(51,4)
// The shop's dorm-facing gable sets the alignment for the crossing, the
// ridge of the low roof and the north end of 铭志楼 (风华苑 aerial).
export const clinicGable=[...fromCourt(56.4,40.6),46], clinicLength=22, clinicDepth=7.6
const center=offset(clinicGable,clinicLength/2)
const join=offset(clinicGable,clinicLength),end=offset(clinicGable,clinicLength+22.5)
const drumStart=[791,1565]
export const academicLayout={
 clinic:{u:center[0],v:center[1],height:8.95,size:53,base:10.4,
  parts:[segment(clinicGable,join,clinicDepth,2,'clinic')],
  desc:'风华苑1号楼旁的横路对面，红瓦坡顶沿铭志楼延伸。一楼是小卖部，二楼是校医院。位置与朝向参考风华苑航拍，门窗和招牌为示意。'},
 ming:{u:685,v:1185,height:24.6,size:165,base:10.4,
  parts:[block(portal,21,19),segment(end,m(-10)),segment(join,end),segment(m(10),mid),segment(mid,o(-39,0)),block([...mid,77],7,20)],
  desc:'铭志楼的两翼在庭园两侧转折。入口两片竖墙间是一面带圆洞的红砖墙，洞后可以看到蓝色栏杆。玻璃雨棚、双柱和宽台阶朝向子云亭。'},
 hui:{u:office[0],v:office[1],height:23.5,size:100,base:ridgeBase,
  parts:[block(office,39,14,5,'office'),segment(o(-34,0),o(-19.5,0),13,5),segment(o(19.5,0),o(30,0),13,5),
   segment(o(-33,0),o(-33,-17),9,4),segment(o(-34,-17),o(28,-24),10,4),segment(o(24,0),o(24,-24),9,4)],
  desc:'通慧楼的入口与球场中轴相对。两座砖红色楼梯间夹着成排方窗，门厅上方有连续的玻璃采光顶。楼前两列长阶之间种有绿篱，台阶下方左右各有一间带卷帘门的杂物间。'},
 yifu:{u:yhinge[0],v:yhinge[1],height:19.6,size:83,base:ridgeBase,
  parts:[block([...yhinge,100],15,19,4,'library'),segment(o(30.02,3),o(43.5,3),15,4,'library'),segment(o(58.7,2.88),o(75,0),15,4,'library'),
   segment(o(30,-23.5),[789,1559.8],10,4)],
  desc:'逸夫楼位于通慧楼与第一运动场看台之间。玻璃中庭两侧有向内抬高的斜顶砖墙，低翼沿球场略向后转。背后连廊的进深按航拍估计。'},
 yuanzhi:{u:760,v:1680,height:30,size:148,base:ridgeBase,
  parts:[segment(drumStart,[763,1730],14),segment([757.4,1739.8],[697,1790],14),block(elbow,10,17)],
  desc:'远志楼位于第一运动场看台后方，庭院与逸夫楼前的步道平齐。长短两翼在观测穹顶下方转折，教室外是逐层挑出的红砖外廊。短翼尽端的金色楼名朝向运动场。沿转角塔楼的折返楼梯可登上天文台，用望远镜观星。'}
 }
