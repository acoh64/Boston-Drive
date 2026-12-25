import {hotelCommonwealth} from './commonwealth.js'
import {transitBuildings} from './pavilions.js'
import {landmarkCenter} from './park401.js'
import {harvardAvenue} from './allstonDetails.js'
import {ballSquare} from './ballSquare.js'
import {museum} from './museum.js'
import {builder} from './builder.js'
import {agganis} from './agganis.js'
import {fineArts,westSide,campusShops} from './arts.js'
import {fitRec,college,studentVillage} from './fitrec.js'
import {pierce} from './pierce.js'
import {marquee,booksmith} from './marquee.js'

export function greenLandmarks(scene,g,data,mat){
 // Keep mature trees outside the footprint of projecting marquees.
 const old=g.skipTree
 const boxes=['Paradise Rock Club','Coolidge Corner Theatre','Inbound Pizza & Restaurant','The Avenue','Pavement Coffeehouse'].map(name=>g.outlets.find(q=>q.name===name&&q.opt.railStreet))
 g.skipTree=p=>old?.(p)||boxes.some(q=>{
  if(!q||Math.abs(q.x-p.x)>12||Math.abs(q.z-p.z)>12)return false
  const a=p.x-q.x,b=p.z-q.z,d=q.u*b-q.v*a
  return d<5.53&&d>-.5&&Math.abs(q.u*a+q.v*b)<5.83
 })
 transitBuildings(scene,g,data,mat)
 const hotel=builder(scene,g,data,mat,'Hotel Commonwealth',-1698,597,322)
 hotelCommonwealth(hotel);hotel.finish()
 const corner=builder(scene,g,data,mat,'Coolidge Corner',-3860,1279,349)
 pierce(corner)
 marquee(corner)
 booksmith(corner)
 corner.finish()
 const west=builder(scene,g,data,mat,'Agganis and West Campus',-3567,281,313)
 agganis(west);fitRec(west);westSide(west);west.finish()
 const arts=builder(scene,g,data,mat,'BU Arts',-3248,332,291)
 fineArts(arts);college(arts);studentVillage(arts);campusShops(arts);arts.finish()
 const mfa=builder(scene,g,data,mat,'Museum of Fine Arts',-1552,1675,376)
 museum(mfa);mfa.finish()
 const park=builder(scene,g,data,mat,'Landmark Center',-2311,1075,344)
 landmarkCenter(park,mat);park.finish()
 const allston=builder(scene,g,data,mat,'Harvard Avenue',-4621,418,288)
 harvardAvenue(allston);allston.finish()
 const ball=builder(scene,g,data,mat,'Ball Square',-3070,-5100,274)
 ballSquare(ball);ball.finish()
}

// Street photographs use the same interactive camera as the existing
// shop tours. Moving immediately hands control back to the Highlander.
export const alongLine=[
 ['agganis','Agganis Arena','babck'],
 ['fitrec','FitRec','babck'],
 ['paradise','Paradise Rock Club','babck'],
 ['gallery','College of Fine Arts','amory'],
 ['inbound','Inbound Pizza','harvd'],
 ['avenue','The Avenue','harvd'],
 ['pavement','Pavement Coffeehouse','harvd'],
 ['cantina','Taco Bell Cantina','harvd'],
 ['coolidge','Coolidge Corner Theatre','cool'],
 ['pierce','S.S. Pierce Building','cool'],
 ['booksmith','Brookline Booksmith','cool'],
 ['market401','Time Out Market','fenwy'],
 ['mfa','Museum of Fine Arts','mfa'],
 ['museum','Huntington Avenue gardens','mfa'],
 ['kellys','Kelly’s Diner','balsq'],
 ['breakfast','Ball Square cafés','balsq'],
 ['lyndells','Lyndell’s Bakery','balsq'],
 ['grounds','True Grounds','balsq'],
 ['parkstreet','Park Street entrances','pktrm'],
 ['govcenter','City Hall Plaza','gover'],
 ['kenmore','Kenmore busway','kencl'],
 ['commonwealth','Hotel Commonwealth','kencl']
]
const shots={
 parkstreet:['Tremont Street',1044.721,-284.44,1035.327,-270.939,2.647,2.134,63],
 govcenter:['Cambridge Street',1249.216,-614.184,1285.588,-630.714,5.328,2.211,51],
 kenmore:['Commonwealth Avenue',-1680.368,532.5,-1705.746,574.319,8.736,4.551,54],
 commonwealth:['Commonwealth Avenue',-1656.211,570.406,-1666.584,592.381,10.026,2.258,59],
 market401:['Park Drive',-2298.41,1138.732,-2282.094,1106.312,6.3,6.25,58],
 inbound:['Commonwealth Avenue',-4629.477,442.457,-4624.58,455.832,3.773,2.155,56],
 avenue:['Commonwealth Avenue',-4693.113,440.04,-4697.6,430.9,2.893,1.903,49],
 pavement:['Commonwealth Avenue',-4665.55,426.77,-4674.183,415.968,3.307,2.143,55],
 cantina:['Harvard Avenue',-4585.76,417.23,-4578.49,428.89,5.23,2.03,58],
 kellys:['Broadway',-3003.09,-5075.86,-3010.71,-5065.11,2.537,2.096,57],
 breakfast:['Broadway',-3072.57,-5115.51,-3081.48,-5100.3,2.33,2.191,54],
 lyndells:['Broadway',-3119.433,-5132.62,-3122.46,-5118.31,2.624,2.23,53],
 grounds:['Broadway',-3088.265,-5110.165,-3082.49,-5127.5,2.974,2.179,59],
 mfa:['Huntington Avenue',-1536.32,1712.83,-1553.19,1665.3,8.27,2.969,47],
 museum:['Huntington Avenue',-1508.2,1715.39,-1554,1664,8.13,3.99,47],
 agganis:['Commonwealth Avenue',-3552.4,301.72,-3531,263.6,7.63,3.38,58],
 fitrec:['Commonwealth Avenue',-3467.34,291.21,-3455,274.51,6.73,2.04,60],
 paradise:['Commonwealth Avenue',-3655.28,261.5,-3665.11,243.61,4,2.52,55],
 gallery:['Commonwealth Avenue',-3231,353.28,-3202.3,318.7,10.84,3.15,55],
 pierce:['Beacon Street',-3812.5,1306.8,-3844,1302,12.9,3.4,57],
 coolidge:['Harvard Street',-3893.9,1233.94,-3896.6,1251.2,8.51,2.59,66],
 booksmith:['Harvard Street',-3858.25,1271.7,-3845.85,1262.55,2.833,2.68,72]
}
export function cornerView(g,id){
 if(!g.desktop||!Object.hasOwn(shots,id))return
 const [street,x,z,a,b,object,eye,fov]=shots[id]
 const start=g.nearest(x,z,s=>s.road.n===street&&!s.tube&&s.len>5,true)
 if(!start)return
 const yaw=Math.atan2(x-a,z-b)
 const pitch=Math.atan2(g.height(a,b)+object-g.height(x,z)-eye,Math.hypot(x-a,z-b))
 return {start,view:{x,z,yaw,pitch,fov,eye,greenShot:id}}
}
