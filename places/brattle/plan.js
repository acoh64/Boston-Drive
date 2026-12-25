import {floorPlan} from '../space.js'
import {site} from './site.js'
import {plan as shop} from './room/plan.js'
import {finds,left,right,obstacles} from './lot/layout.js'

const {abs,atan2,min,max}=Math
const door=-1.56,landing=-1.28
const visit={a:8.99,d:.53,A:9.23,D:10}
const yard=floorPlan({...site,start:[visit.a,visit.d,visit.A,visit.D],
 limits:[-2.42,12.595,-2.297,18.121],
 fixtures:[
  [-2.51,5.89,-.454,20],[5.9,6.4,14.6,20],
  ...obstacles.map(([l,r,f,b])=>[l-.294,r+.294,f-.294,b+.294])
 ],
 via:[[door,landing],[6.25,landing],[9,.08],[9.07,4],[9.15,8.6],[9.39,15.08]],
 stations:finds.map(({id,a,d,A,D,price})=>[id,'$'+price+' cart',a,d,A,D,'book']),
 exit:[9.04,-.47,9.04,-2.47],leave:'West St'
})
const carts=yard.menu.slice(0,-1)
for(const p of carts){p.level=0;p.reach=1.72;p.prompt='Browse '+p.name}
// An open-air visit and a walk inside use the same coordinates. Cross the
// sidewalk in front of the windows, never a shortcut through the brick.
const lot={...carts[0],name:'Outdoor carts',id:'lot',icon:'cart'}
const exitLot={...yard.door,exit:true,level:0,outside:[9.04,-1.69],outYaw:site.yaw+Math.PI}
const street={...shop.world(door,landing),level:0}
const sill={...shop.world(door,.799),level:0}
function area(p){
 const {a,d}=shop.local(p.x,p.z)
 return p.level||d>.768&&a<5.43?1:d<-.455||a>5.43?-1:0
}
function free(a,d,eye=false,level=0){
 if(level||a<5.43&&d>=.769)return shop.free(a,d,eye,level)
 if(a<5.43&&d>-.454)return abs(a-door)<.432
 if(d>=0&&(a<left(d)+.273||a>right(d)-.274))return false
 return yard.free(a,d,eye)
}
function route(from,to){
 const src=area(from),dest=area(to)
 if(src===1&&dest===1)return shop.route(from,to)
 if(src===-1&&dest===-1)return yard.route(from,to)
 if(!src&&!dest)return [to]
 const path=[]
 // An interrupted walk can also restart anywhere in the doorway.
 if(src){
  const first=src>0?shop.route(from,sill):yard.route(from,street)
  if(!first.length)return []
  path.push(...first)
 }
 if(dest){
  const gate=dest>0?sill:street
  const last=dest>0?shop.route(gate,to):yard.route(gate,to)
  if(!last.length)return []
  path.push(gate,...last)
 }else path.push(to)
 return path
}
function floor(x,z,i=0){
 const {a,d}=shop.local(x,z)
 if(i||d>.779&&a<5.43)return shop.floor(x,z,i)
 // The pavement falls slightly towards the yard. Ease down at the
 // threshold and rise again through the short approach to the carts.
 const t=min(1,max(0,-d/1.34))
 return site.y+(a>5.43?.026:0)-(.053+.009*max(0,a))*t
}
function gate(pt,link,sign,r,station){
 const {a,d,A,D}=pt
 const spawn=shop.world(a,d)
 return {link,sign,station,label:station?'Browse '+sign:'Explore sale lot',entrance:spawn,spawn,r,
  heading:site.yaw+atan2(a-A,D-d),pitch:station?-.29:-.075}
}
const extraDoors=[gate(visit,'yard','Sale lot',2.055),
 ...finds.map(({id,price,...p})=>gate(p,id,'$'+price+' cart',1.39,id==='five'?'lot':id))]
export const plan={...shop,free,route,floor,extraDoors,
 menu:[...shop.menu.slice(0,-1),lot,shop.door],nearby:[...carts.slice(1),exitLot],
 outdoorAt:p=>area(p)<0,
 locationAt:p=>area(p)<0?'Brattle · Sale lot':p.level===2?'Brattle · Rare Book Room':
  p.level===1?'Brattle · Second floor':'Brattle Book Shop',
 // Always use the door corresponding to the current half of the shop.
 exitFor:p=>area(p)<0?exitLot:shop.door,
 streetLens:[...site.streetLens,[5.1,6.14,-19.46,0,-.43,11.7],
 [12.54,13.52,-19.52,0,-.43,21.98],[5.9,13.5,-19.47,-18.58,0,6.41],
 ...obstacles.map(([l,r,f,b])=>[l,r,-b,-f,0,b-f>3?2.37:1.53])]
}
