// Footprints in the guide's pixel coordinates. These are visual estimates from
// the panoramas, including the partly occluded roofs and the far residential row.
export const entranceLayout={
 art:{
   u:389,v:1220,size:112,height:21.8,
   northInset:5,parts:[[389.38,1225.42,137.13,59,-94,5,'arts']],
   desc:'沿台阶从子云亭一侧入内。一层靠正校门是校史馆，另一侧是排练室。二层为画室和书法室，三层为配有三角钢琴的音乐教室，四层为科技馆。风华苑一侧的山墙外设乒乓球台。'
 },
 gate:{
   u:268,v:1727,base:0,size:104,height:14,
   desc:'正门广场中央的飞机朝向校外，前方是红石校名墙，右侧是玻璃门厅与荣誉墙。沿毓才路入校可到达第一运动场和远航楼。'
 },
 northgate:{
   u:117,v:738,size:45,height:5.5,
   desc:'高三校区入口位于憩心园一侧。左侧为红砖门柱，右侧为玻璃雨棚和低矮的红石门牌，门内道路向山上延伸。'
 },
 pavilion:{u:529,v:1209,
   height:8.3,size:20,
   desc:'子云亭位于六艺苑与铭志楼之间。六根朱红色立柱托起灰瓦攒尖顶，檐下可见木格花窗，亭边三组假山之间有曲径，南侧台阶通往低处的球场。'
 },
 south:{
   u:287,v:1960,size:218,height:24.8,
   parts:[[238,1931,156,48,-169,7,'dorm'],[216,1998,155,44,-169,7,'dorm'],
     [440,2016,170,37,8,1,'annex'],...[0,1,2].map(i=>[427+45*i,1946,78,26,107,1,'annex'])],
   desc:'正门广场对面是浅色多层楼房，运动场一侧另有成排坡屋顶低房。远排建筑及背面按手绘图和临近立面补全，用途未核实。'
 }
}
