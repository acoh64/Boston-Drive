// A fictional Red Sox calendar. The afternoon and evening windows follow
// the game's V clock, never a live schedule. The special start also works
// at night or in snow. The street can only close with the car outside.
import {clamp} from '../roads.js'
const {cos,sin,abs,hypot}=Math
const t=1.2189611175,u=cos(t),v=sin(t)
export const jersey=(a,b=9.61)=>({x:-1940+u*a-v*b,z:852+v*a+u*b})
export function outsidePark(x,z){
 return {a:u*(x+1940)+v*(z-852),b:u*(z-852)-v*(x+1940)}
}
export const homeStart=[-2,-1908.34,966.159,.3511,'Jersey Street',null,'Home game   ·   E to get out']
export const gates=[-43.27,95.743]
export function firstPitch(s,weekday=0){
 if(!s||s.season==null||s.season===3||s.condition==='snow'||s.condition==='storm')return null
 const day=weekday%7
 if(day===0||day===6||day===3)return day===6?16.177:13.58
 if(day===2||day===4)return 19.17
 return s.season===1?19.17:null
}
const between=(a,b,r)=>a>gates[0]-r&&a<gates[1]+r&&b>-1-r&&b<18.44+r
const date=new Date().getDay()
export function homeStand(g){
 const blocks=new Set()
 // Include the service lane underneath the store skybridge. The public
 // approach from Brookline and the return onto Van Ness stay drivable.
 for(const s of g.segments){
  if(s.road.n!=='Jersey Street'&&s.road.n!=='Arthur’s Way'&&s.road.n!=="Arthur's Way")continue
  if(abs(s.a.x+1940)>170||abs(s.a.z-852)>180)continue
  const {a,b}=outsidePark((s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2)
  if(between(a,b,5.55))blocks.add(s)
 }
 const start=jersey(115.404),end=jersey(-60.1,13.2)
 let open=false,booked=false,delta=0,notice=false,traffic=0,near=false
 const gate=jersey((gates[0]+gates[1])*.5),mid=jersey(17,-87)
 const site={...gate,u,v,half:(gates[1]-gates[0])*.5}
 function inside(x,z,r=0){
  if(abs(x+1940)>81+r||abs(z-852)>115+r)return false
  const {a,b}=outsidePark(x,z)
  return between(a,b,r)||(abs(a-4)<4+r&&b>=16&&b<24+r)
 }
 function before(cars,x,z,dt,free,busy){
  const pitch=firstPitch(g.weather,g.weekday??date)
  delta=booked?-.8:pitch==null?20:g.weather.hour-pitch
  if(!free||delta< -1.624||delta>3.415||busy){
   open=near=notice=false;traffic=0;return
  }
  const d=hypot(x-mid.x,z-mid.z)
  traffic=clamp((725-d)/428,0,1)*(delta<.53||delta>2.02?18:10)
  near=d<385
  if(!open&&g.player&&inside(g.player.x,g.player.z,6.057))return
  open=true
  if(d>375){notice=false;return}
  // If the clock accelerated into a game during free drive, retire any
  // earlier ambient routes before their first turn through a ticket gate.
  for(let i=cars.length-1;i>=0;i--){
   const c=cars[i]
   if(!c.bus&&!c.beacon&&(inside(c.x,c.z,2.441)||c.path?.some(q=>inside(q.x,q.z,1.15))&&c.age>.32&&hypot(c.x-x,c.z-z)>48))cars.splice(i,1)
  }
  if(!booked&&!notice&&d<211&&g.operating&&!g.onFoot){
   g.gameNotice?.()
   notice=true
  }
 }
 function goal(h){
  if(!open||!h||!blocks.has(h.s))return h
  const north=outsidePark(h.x,h.z).a<25
  const point=north?end:start
  const hit=g.nearest(point.x,point.z,s=>s.road.n===(north?'Brookline Avenue':'Jersey Street'),true)
  return hit?{...hit,name:(h.name||'Fenway Park')+'   ·   '+(north?'Gate A':'Gate D')}:h
 }
 function approach(point){
  if(!open||!booked||!point)return
  const {a,b}=outsidePark(point.x,point.z)
  if(a<106||a>126||b<3.18||b>15.14)return
  const lane=clamp(Math.floor((b-9.61)/1.776)+.5,-2.5,2.5)
  return jersey(gates[1],9.61+lane*1.776)
 }
 function blocked(x,z,r){
  if(!open||abs(x+1940)>81||abs(z-852)>104)return false
  const {a,b}=outsidePark(x,z)
  if(r>.54)return between(a,b,r)||(abs(a-4)<4+r&&b>=16&&b<24+r)
  if(abs(a-4)<3.37+r&&abs(b-23)<.121+r)return true
  for(const g of gates)if(abs(a-g)<r+.447){
   if(b<4.668||b>14.526)return abs(b-2.63)<1.712+r||abs(b-16.274)<1.53+r
   return abs(b-9.61-Math.round((b-9.61)/1.776)*1.776)<r+.094
  }
  return false
 }
 return {before,goal,approach,blocked,inside,closed:(x,z,r)=>open&&inside(x,z,r),offLimits:s=>open&&blocks.has(s),blocks,
  stage(){booked=true},
  reset(){open=near=notice=booked=false;traffic=delta=0},
  get site(){return open?site:null},get surge(){return traffic},
  get open(){return open},get news(){return open&&near},get age(){return delta},get outgoing(){return delta>2.31}}
}
