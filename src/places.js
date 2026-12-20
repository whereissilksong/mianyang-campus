import {UPPER_LEVEL} from './hill.js'
import {academicLayout} from './academic-layout.js'
import {upperLayout} from './upper-layout.js'
import {residenceLayout} from './residence-layout.js'
import {entranceLayout} from './entrance-layout.js'
// Site coordinates are pixels in the supplied 864 × 2050 guide, not survey coordinates.
export const unit=.46, X=u=>(u-432)*unit, Z=v=>(v-1025)*unit, rad=Math.PI/180
export const categories={
  study:['教学科研','#2869e8','graduation-cap'],life:['生活服务','#ec8831','coffee'],
  sport:['运动场馆','#0a9f79','volleyball'],garden:['校园景观','#9161d8','trees'],
  gate:['出入口','#3069c8','landmark']
}
export const references=[
 ['方志四川 · 绵阳中学校园里的人物雕像','https://m.thepaper.cn/newsDetail_forward_24479046','建校年份、园区划分与校园景观'],
 ['四川文明网 · 绵阳中学校园环境','https://www.scwmw.cn/yw/gn/202111/t20211115_1215791.htm','毓才路、风华苑喷泉与行政楼'],
 ['四川在线 · 绵中校园开放日','https://sichuan.scol.com.cn/ggxw/202103/58082290.html','本部地址、远航楼礼堂与远志楼'],
 ['四川在线 · 绵阳校园春景','https://sichuan.scol.com.cn/xwtg/202404/82504371.html','通慧楼与绣球花'],
 ['绵中入学礼盒报道 · 搜狐转载','https://www.sohu.com/a/473083360_203061','校门飞机、子云亭和教学楼名称'],
 ['四川文明网 · 绵阳文明校园','https://www.scwmw.cn/zbsc/my/202305/t20230525_1271796.htm','校园文化与空间格局']
]
// Main building blocks [map-x, map-y, facade length, depth, clockwise angle, storeys, style].
const list=[]
function add(id,name,type,u,v,size,desc,parts=[],source=-1){
  list.push({id,name,type,u,v,x:X(u),z:Z(v),size,desc,parts,source,zone:v<740?'高三园区':'主园区',height:Math.max(0,...parts.map(b=>b[5]*4.25))+3})
}
modeled('gate','正大门','gate',4)
add('guard','正门门卫室','gate',306.25,1739.08,38,'正门右侧的玻璃门卫室。可以沿荣誉墙看到相邻的车库出入口。',[[306.25,1739.08,19.6,26.1,14,1,'guard']])
add('track1','第一运动场','sport',526,1714,214,'北弯道与综合球场共用一片平台。靠远航楼一侧可下台阶到毓才路，教学楼一侧为看台和主席台。')
function modeled(id,name,type,source=-1){
 const layout={...academicLayout,...upperLayout,...residenceLayout,...entranceLayout}[id]
 const {u,v,size,parts=[],desc}=layout
 add(id,name,type,u,v,size,desc,parts,source)
 Object.assign(list.at(-1),layout)
}
modeled('yuanzhi','远志楼','study',2)
modeled('yifu','逸夫图书楼','study')
modeled('hui','通慧楼','study',3)
modeled('ming','铭志楼','study',4)
add('pool','恒温游泳馆','sport',321,1574,119,'毗邻校门飞机展区和远航楼，模型以大跨度采光顶和圆柱形玻璃体表现。',[[321,1574,83,90,-77,3,'pool']])
add('ship','远航楼','life',356,1421,144,'远航楼面向毓才路，银白色拱顶的四角各有一座红砖方塔。两翼对称布置侧门、圆角平台和斜顶玻璃筒，靠正校门一侧与恒温游泳馆相接。一层食堂的中厅与两侧餐区由宽台阶相连，成排的长桌沿柱列朝入口摆放。',[[361.17,1422.19,115,107,-77,4,'ship'],[338.11,1502.65,55,94,-77,2,'wing'],[375.71,1339.77,55,94,-77,2,'wing']],2)
add('courts','综合球场','sport',575,1413,157,'通慧楼前的林荫步道将球场分为两组。靠铭志楼一侧有四片羽毛球场，靠第一运动场一侧有横向布置的篮球场。')
add('tracklink','运动场与球场连通处','sport',566,1558,141,'从综合球场可平走到第一运动场北弯道。看台北端与逸夫楼之间有两段直梯，沿着蓝色扶手上行，经休息平台可走到远志楼庭院。')
add('fieldstairs','远航楼旁下行台阶','garden',448,1540,70,'从第一运动场靠远航楼一侧下行，经中间平台到达毓才路。浮雕墙在梯口靠正门的一侧。台阶宽度和级数根据模型高差估计。')
add('garage','地下停车场','life',343,1768,200,'第一运动场下方设置地下停车场，出入口在正大门旁。车库形状、柱网、车辆、车道和开口朝向为建模示意。')
add('gardensteps','子云亭台阶','garden',531,1301,59,'从综合球场上宽台阶到子云亭，沿上方园路可到六艺苑和铭志楼。台阶两侧为挡土墙和绿化。')
add('artsteps','六艺楼前台阶','garden',462,1306,104,'沿毓才路从正门缓慢上行，至六艺苑前的台阶继续登高。路面坡度及踏步数按地形示意设计。')
add('relief','毓才路名人浮雕墙','garden',431.893,1661.618,128,'进正校门后沿毓才路右侧，浮雕墙紧贴第一运动场外沿，延伸至远航楼旁。人物造型、数量与顺序为示意。',[],1)
Object.assign(list.find(p=>p.id==='relief'),{base:1.6})
add('road','毓才路','garden',438,1500,210,'从正门缓缓爬升到六艺苑前的林荫路。沿途设置文化长廊，串联运动、餐饮和教学空间。',[],1)
modeled('art','六艺苑','study')
modeled('pavilion','子云亭','garden',4)
modeled('fountain','风华苑 · 中庭喷泉','garden',1)
for(let i=1;i<=6;i++)modeled('dorm'+i,(i===5?'航空班宿舍':i===6?'憩心园':'风华苑'+i+'号楼'),'life')
modeled('clinic','小卖部 · 校医院','life')
modeled('service','校服服务中心','life')
add('passage','憩心园露天连廊','garden',274,757,97,'从航空班宿舍后方上楼梯，沿蓝色栏杆转到憩心园正面。在连廊末端再上两组短阶，接入拐点前的上山公路。踏步数和高差为估算。')
Object.assign(list.at(-1),{base:13.895,height:1.5})
modeled('northgate','后校门','gate')
add('northguard','后校门门卫室','gate',127.97,749.58,34,'后校门处的值班空间和挑棚，朝向校外道路。棚后墙面和进深按可见轮廓推估。',[[127.97,749.58,11.74,13.04,64,1,'guard']])
add('steps','登山长阶','garden',324,592,184,'从风华苑附近出发，经多段台阶和休息平台直达山上的高三园区。高差和踏步数量按示意地形设计。')
add('slope','折返坡道','garden',502,661,186,'从山脚沿公路上行，在校界附近折返后直达体育馆。步行可从回头弯转入窄梯，穿过林坡，登上远翔楼下方的道路。')
add('shortcut','折返路窄梯','garden',581,612,105,'这条窄台阶从靠校界的下方回头弯起步。经过半坡的休息平台后，再沿山坡登上远翔楼下方的道路。位置按标注确定，踏步和宽度为估算。')
add('gymentry','体育馆底层入口','gate',218,625,90,'从登山长阶下端、通往后校门的公路拐点出发，沿直路上行即到体育馆底层门厅。高层入口在建筑另一侧。')
add('gymroad','体育馆上山公路','garden',283,505,156,'从下方回头弯沿直路上行，经过长阶斑马线，到达体育馆高层入口。经过门前平台后转弯，沿家属区一侧继续上行至远翔楼。弯线和坡度按地形推定。')
modeled('gym','体育馆','sport')
modeled('xiang','远翔楼','study',4)
modeled('annex','备用教室','study')
modeled('hillshop','高三小卖部','life')
modeled('northres','高三生活区','life')
modeled('staff','校外家属区','life')
modeled('canteen','菜根鲜','life')
add('track2','第二运动场','sport',449,181,200,'高三操场位于山顶平台。场边蓝色栏杆下方是校外家属区，高差为模型估算。')
add('northcourt','高三球场','sport',495,308,87,'第二运动场与教学楼之间的露天运动区域。')
add('parking','停车场','life',251,1836,92,'正门外侧的停车区域。车位数量和车辆分布为示意。')
modeled('south','校门外建筑群','life')
Object.assign(list.find(p=>p.id==='tracklink'),{base:5.8,height:1.2})
Object.assign(list.find(p=>p.id==='fieldstairs'),{base:4.65,height:1.2})
Object.assign(list.find(p=>p.id==='gymentry'),{base:14.5,height:2.1})
Object.assign(list.find(p=>p.id==='gymroad'),{base:30.87,height:8.3})
// Independent points of interest do not duplicate the dormitory meshes or
// split the existing northres monitoring channel in imported data.
function landmark(id,name,type,u,v,size,height,pick,desc,base){
 add(id,name,type,u,v,size,desc)
 Object.assign(list.at(-1),{height,pick,base})
}
for(const [i,name] of ['逸清楼','逸远楼','逸馨楼'].entries()){
 const [x,y,w,d,a]=upperLayout.northres.parts[i]
 landmark(['yiqing','yiyuan','yixin'][i],name,'life',x,y,88,22,[w,d,a],
   ['沿第二田径场东侧向远翔楼走的第一栋高三宿舍，毗邻操场弯道。','位于逸清楼与逸馨楼之间的高三宿舍，西侧是中华苑和球场。','靠远翔楼的高三宿舍，朝向卓立苑和世界苑。'][i],UPPER_LEVEL)
}
landmark('stand1','第一田径场看台','sport',636.15,1739.43,134,12.8,[29,218,13],'从远志楼庭院经三组双向楼梯可上看台。跑道侧有四趟楼梯。看台中央两侧各有八级短梯通往主席台，演讲桌面向第一运动场。',5.8)
landmark('stand2','第二田径场看台','sport',425.07,85.03,126,12.4,[28,188,-104],'高三看台两端楼梯通向前廊。沿中央短梯走上主席台，能从演讲桌后俯瞰第二运动场。',UPPER_LEVEL)
landmark('hillparking','高三停车场','life',123.5,144.7,65,2,[64,23,-14],'高三园区沿围墙、菜根鲜旁的停车区域。车位布局按手绘图和模型空间估计。',UPPER_LEVEL)
landmark('zhonghua','中华苑','garden',546.2,293.8,49,4,[28,26,11],'第二田径场与远翔楼之间，紧邻高三球场的小园。园界和植物按航拍与手绘图估计。',UPPER_LEVEL)
landmark('zhuoli','卓立苑','garden',521.9,390.6,51,4,[28,23,11],'远翔楼与高三宿舍之间的庭苑，沿园路向教学楼方向可到世界苑。园界按手绘图估计。',UPPER_LEVEL)
landmark('shijie','世界苑','garden',527.9,427.2,46,3,[26,22,11],'毗邻远翔楼、位于卓立苑南侧的庭苑。园界按手绘图估计。',UPPER_LEVEL)
landmark('mianzhou','绵州苑','garden',516,1169,91,3,[54,54,-15],'六艺苑和铭志楼之间的花园。子云亭、假山与园中小路相连，向南可沿台阶到综合球场。')
export const places=list, byId=Object.fromEntries(list.map(p=>[p.id,p]))
export const priority=['track1','xiang','fountain','track2','ship','ming','gate','staff','yuanzhi','gym','pavilion','yiqing','yiyuan','yixin','hui','pool','courts','art','yifu','steps','passage','shortcut','gymroad','gymentry','fieldstairs','tracklink','canteen','northgate','road',...list.map(p=>p.id)].filter((v,i,a)=>a.indexOf(v)===i)
