// Yaw, elevation angle, facade yaw, then optional closer framing [u,v,width,height above base,pitch].
import {fromCourt} from './residence-layout.js'
export const angles={
 stand1:[-77,42,-103,[636.15,1739.43,11.2,5.05,9]],stand2:[-14,39,14,[425.07,85.03,11.2,5.05,9]],hillparking:[-36,61],mianzhou:[-23,52],
 yiqing:[-74,36],yiyuan:[-76,38],yixin:[-74,44],
 zhonghua:[-39,62],zhuoli:[131,57],shijie:[155,63],
 yuanzhi:[-115,25,-118,[756,1703,132,13,13]],
 ming:[-73,31,-62,[675,1154,54,10.6,12]],
 hui:[-88,27,-67,[685.76,1416.32,40,-1.35,26]],
 yifu:[-111,26,-100],fountain:[-16,44,17,[396,953,121,8,29]],
 ship:[57,28,77],pool:[58,27,77],
 gate:[-33,21,-14,[252,1736,77,6.8,14]],guard:[-44,22,-19,[306,1739,25,2.4,12]],
 northgate:[-51,22,-64,[117,738,35,2.2,10]],northguard:[-39,21,-65,[128,750,19,2,10]],
 art:[68,26,94],pavilion:[-10,8,-10,[529,1209,15,3.4,5]],gardensteps:[22,29,0],
 clinic:[-62,53,-26,[555.67,1043.76,34,4,40]],
 dorm1:[-53,35,-67,[...fromCourt(9,44.1),22.7,7.18,8]],dorm2:[89,36,101,[...fromCourt(-9,44.1),22.7,7.18,8]],dorm3:[89,37,105,[339.86,954.24,32,9.1,21]],dorm4:[-55,40,-74,[429.26,926.91,32,9.1,21]],dorm5:[133,46,107,[346,828,29,6.5,12]],dorm6:[83,44,49,[240,753,28.5,10.45,11]],
 passage:[98,50,104,[265,772,47,2.6,29]],
 service:[47,46,17],xiang:[-40,24,-40,[465,455,71,11.6,12]],gym:[16,37,-13,[208,592,45,1.9,20]],
 northres:[-70,39,-101],staff:[-51,34,-62],canteen:[105,28,116],hillshop:[-78,39,-99,[635.64,509.98,47,2.1,18]],annex:[-75,39,-108],south:[169,31,169],
 tracklink:[6,64,-103,[682.1,1598.3,46,2.4,38]],
 fieldstairs:[-77,51,-117,[448,1540,38,.9,31]],
 gymentry:[85,61,-12,[208,592,35,1.67,22]],
 gymroad:[129,51,154,[235,522,37,1.35,34]],
 track1:[-65,37,-103],track2:[18,36,14],courts:[-92,52,-91.5],northcourt:[20,47,14],
 relief:[-132,30,-106,[446.7,1597,12.5,1.78,12]],steps:[27,39],slope:[27,39,129,[493,610,136,2,52]],shortcut:[66,45,35,[581,607.5,45,1.6,34]],artsteps:[-6,28],road:[-13,32],parking:[24,43]
}
const yard=['OJeKBx5JKekLXl4M','球场航拍'],field=['sssL5X8yDVd7SXc0','第一运动场航拍'],dorm=['458XlZb9sP7QLwU3','风华苑航拍'],upper=['xzLtU8RXEW9g7guz','高三园区航拍']
const entry=['jRseqSGz5LY74iNf','正门实景'],back=['CNb8MTfP408MDU0I','后校门实景'],gateAir=['CbhoF2wFugfSTL5i','正门航拍']
const house=['PqC9nERi0vQBtNiU','风华苑内院'],stone=['1xHkRVq4QZr7Q1qH','风华苑入口'],six=['rBzs6SRJRtxVvuG5','六艺苑']
const aviation=['3Svcw9iYI1t8SUjV','航空班宿舍'],qixin=['PHEZa7BLcRTudl9c','憩心园']
export const photos={
 stand1:[field,['HFQs3kxOsnEHEPza','运动场观礼台']],stand2:[upper],hillparking:[upper],
 yiqing:[upper],yiyuan:[upper],yixin:[upper],zhonghua:[upper],zhuoli:[upper],shijie:[upper],
 mianzhou:[['DYeES6RfvttcW9EY','子云亭'],yard],
 gymentry:[['EjcPXYnN7BdMqD4Z','体育馆']],tracklink:[yard,field],fieldstairs:[field],gymroad:[['EjcPXYnN7BdMqD4Z','体育馆'],upper],
 yuanzhi:[field,yard],ming:[['ibAugSRtxeV8w2XA','铭志楼入口'],yard],hui:[['fAsKMo1rhmyDM0kf','通慧楼正面'],yard],yifu:[yard,field],
 gate:[entry,gateAir],guard:[entry],northgate:[back],northguard:[back],parking:[gateAir],south:[gateAir],
 ship:[['blL1ahHq4zDxsAea','远航楼航拍'],['kdXmr4gHu8HD7elk','远航楼门前实景']],pool:[gateAir],road:[yard],
 art:[six,yard],artsteps:[six],pavilion:[['DYeES6RfvttcW9EY','子云亭']],
 clinic:[dorm,yard],fountain:[dorm,house],dorm1:[stone,house],dorm2:[stone,house],dorm3:[dorm,house],dorm4:[dorm,house],
 dorm5:[aviation,dorm],dorm6:[qixin,dorm],passage:[qixin,aviation],service:[dorm],
 xiang:[['XjLk5GeQbY6VC5ns','远翔楼正面'],upper],gym:[['EjcPXYnN7BdMqD4Z','体育馆']],
 hillshop:[upper],staff:[upper],northres:[upper],canteen:[['ZdrEUTUVSviRvpyy','第二运动场'],upper],
 track1:[['Ti1voNfYAfRhyUhs','第一运动场'],['HFQs3kxOsnEHEPza','运动场观礼台']],courts:[yard],
 track2:[['ZdrEUTUVSviRvpyy','第二运动场'],upper],northcourt:[upper]
}
