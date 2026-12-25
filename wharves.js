import {objects} from './riverSurvey.js'
import {site} from './publicWorks.js'
import {bounds,clamp} from './roads.js'
import {nearby} from './nearby.js'

const {abs,sin,cos,hypot,min,max}=Math
export const stations={
 community:[163,-632.4,Math.atan2(-.955,.295)],
 wood:[-1050,-495.9,Math.atan2(-21.1,46)],
 union:[149.8,-406.4,Math.atan2(-18.9,5.3)],
 harvard:[-652.7,-670.2,Math.atan2(-8.7,19.2)],
 resch:[-1805.3,-123.4,Math.atan2(-14.8,33.1)]
}
const point=(k,x,z)=>site(null,null,...stations[k]).world(x,z)
const mi=site(null,null,...stations.wood),re=site(null,null,...stations.resch)
export function clubLots(data,blocks){
 const b=data.buildings
 if(b[1901]?.p[0][0]!==146.7)return
 b[1901].handBuilt=b[16299].handBuilt=true
 b[1901].h=7.432;b[16299].h=7.262
 // Two tiny storage sheds sit on the floating docks. The other three
 // objects are high survey outliers along the shore and at the rail.
 const drop=new Set([71286,71240,71335,71353,71282,83774,74743,72393])
 for(const block of blocks){
  block.rows=block.rows.filter(r=>{
   if(!drop.has(r.id))return true
   b[r.id].retired=true
   block.facets-=r.nf;block.nv-=r.nv
   return false
  })
 }
 for(const id of [86618,86619])if(b[id]?.p[0][0]<-1020&&b[id].p[0][1]<-482)b[id].retired=true
 function club(k,h,points){b.push({handBuilt:true,h,p:points.map(q=>point(k,...q))})}
 club('wood',6.84,[[-20.42,-9.98],[-3.53,-9.98],[-3.53,-11.28],[2.67,-11.28],[2.67,-9.98],[30.481,-9.98],[30.481,.412],[2.67,.412],[2.67,1.464],[-3.53,1.464],[-3.53,.412],[-20.42,.412]])
 club('resch',10.393,[[0,0],[36.1,0],[36.1,-33.687],[0,-33.687]])
 club('harvard',7.426,[[0,0],[21.046,0],[21.046,-11.943],[0,-11.943]])
}
const ease=t=>clamp(t,0,1)**2*(3-2*clamp(t,0,1))
export const curbHeight=(x,row=false)=>row?.451+3.333*ease(min(x+147,208-x)/100):.521+3.103*ease(min(x+212,548-x)/84)
export const topEdge=(x,row=false)=>row?-38.981-x*.00366:-10.827+min(x+28,0)*.00485+max(0,x-33)*.00552
function siteOf(x,z){
 if(z>-46||z< -902||x< -1995||x> -401)return
 const row=x< -1495
 const [a,d]=(row?re:mi).local(x,z)
 if(row?a< -147||a>208:a< -212||a>548)return
 return {a,d,edge:topEdge(a,row),row}
}
// At MIT the boathouse opens one whole storey below the road. Keep the
// pavement on top of the granite wall and the water below its base.
export function memorialBank(g){
 const ground=g.height
 function height(x,z){
  const y=ground(x,z)
  const q=siteOf(x,z)
  if(!q||q.d>q.edge||q.d<q.edge-59.186)return y
  const h=curbHeight(q.a,q.row)
  return y+ease((q.d-q.edge+59.186)/25.73)*max(0,h-y)
 }
 height.level=ground.level
 // The coarse lawn grid should end under the quay. If a single vertex
 // rises with the road it can grow a green wedge over the water.
 height.underlay=(x,z)=>{
  const q=siteOf(x,z)
  return q&&q.d>q.edge-7.876?ground(x,z):height(x,z)
 }
 g.height=height
}
const separate=new Map([
 [813542635,[[-1068.5,-488.4],[-1077.1,-484.6],[-1076.6,-483.4],[-1118.4,-464.4],[-1113.8,-454.1],[-968.5,-520.3],[-973.1,-530.4],[-1016.9,-510.6],[-1019.8,-511.5],[-1021.7,-515.6],[-1024.7,-514.3],[-1022.5,-509.5],[-1047.5,-498.1],[-1047.1,-497.2],[-1050,-495.9],[-1052.7,-494.6],[-1053.1,-495.4]]],
 [821142164,[[-1806.2,-125.3],[-1805.3,-123.4],[-1772.2,-138.2],[-1785.9,-169],[-1797.7,-163.7],[-1800.1,-162.6],[-1802.4,-161.6],[-1819,-154.2],[-1818.6,-153.3],[-1847.6,-140.4],[-1846.3,-137.5],[-1831.1,-143.7],[-1826.9,-134.8],[-1842.3,-128.7],[-1840.8,-125.2],[-1825.4,-131.3],[-1821.6,-122.4],[-1836.5,-115.5],[-1835.1,-112.5]]],
 [827906313,[[-634.6,-681.5],[-638.2,-689.9],[-635.1,-691.2],[-631.2,-682.8],[-582.5,-704.8],[-578.7,-696.5],[-617.8,-678.2],[-620.6,-684.3],[-630,-680],[-642.3,-674.2],[-641.7,-672.9],[-649.8,-669.1],[-650.5,-670.5],[-652.4,-669.6],[-652.7,-670.2],[-633.5,-678.9],[-634.1,-680.2]]]
])
const publicDocks=[813505791,813542633,813542634,813553968,813553970,815116156,806673681,832417229,850753342]
const steps=[31.947,-10.791,1.446,6.61]
export const stairY=z=>.587+(3.651-.587)*clamp(1-(z-steps[1])/steps[3],0,1)
function insideDock(x,z,{l,t,r,b,p},padding=0){
 if(x<l-padding||x>r+padding||z<t-padding||z>b+padding)return false
 let inside=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,c]=p[i],[u,v]=p[j]
  if(c>z!==v>z&&x<a+(u-a)*(z-c)/(v-c))inside=!inside
  if(padding>0){
   const d=u-a,e=v-c,k=clamp(((x-a)*d+(z-c)*e)/(d*d+e*e||1),0,1)
   if((x-a-k*d)**2+(z-c-k*e)**2<padding*padding)return true
  }
 }
 return inside
}
export function landings(g){
 const mapped=new Map(objects),pontoons=[],boats=nearby([],10)
 function add(id,p,h,gangway=false){
  const b=bounds(p),x=(b.l+b.r)*.5,z=(b.t+b.b)*.5
  const d={id,x,z,p,h,gangway,...b}
  if(gangway){
   const i=[813505791,813542633].includes(id)?2:3
   d.apron=i
   const [A,C,D,F]=p.slice(i)
   const X=(C[0]+D[0])*.5,Z=(C[1]+D[1])*.5
   const u=(A[0]+F[0])*.5-X,v=(A[1]+F[1])*.5-Z,n=hypot(u,v)
   const rise=h-min(h,g.height(X,Z)+.046)
   d.rise=(x,z)=>h-rise*clamp(1-((x-X)*u+(z-Z)*v)/(n*n),0,1)
  }
  pontoons.push(d)
 }
 add(813542635,separate.get(813542635),.586)
 add(821142164,separate.get(821142164),.587)
 add(827906313,separate.get(827906313),.54)
 add(825626937,mapped.get(825626937),.504)
 add(825626938,mapped.get(825626938),.373)
 // Steel stairs beside the pavilion, on the east end of the terrace.
 add('steps',[[30.464,-11.03],[33.378,-11.03],[33.378,-3.697],[30.464,-3.697]].map(p=>mi.world(...p)),.586)
 for(const id of publicDocks){
  const y=id===815116156?.963:id===813553968?.36:.437
  const p=mapped.get(id).map(u=>u.slice())
  if(id===813553968){
   p[4]=[-56.53,-304.97];p[5]=[-59.68,-301.125]
  }
  add(id,p,y,p.length===8)
 }
 const base=g.deckWall,oldY=g.walkY,oldClear=g.clearFixture
 function dock(x,z,r=0){
  if(x<-3010||x>225||z<-759||z>355)return null
  for(const d of pontoons)if(insideDock(x,z,d,r))return d
  return null
 }
 function moored(x,z,r=0){
  for(const a of boats.within(x,z,4+r)){
   const v=x-a.x,w=z-a.z
   if(((v*a.c-w*a.s)/(a.w+r))**2+((v*a.s+w*a.c)/(a.l+r))**2<1)return true
  }
  return false
 }
 function berth(x,z,yaw,l=2.258,w=.827){boats.add({x,z,c:cos(yaw),s:sin(yaw),w,l})}
 function hit(x,z,r=0){return !!dock(x,z,r)||moored(x,z,r)}
 g.skipPierFence=(x,z)=>{
  if(dock(x,z,2))return true
  const q=siteOf(x,z)
  return !!q&&q.d>q.edge-3.01&&q.d<q.edge+9.18
 }
 g.clearFixture=(x,z)=>oldClear?.(x,z)||!!dock(x,z,1)
 g.deckWall=(x,z,r,b)=>{
  if(b||g.under)return base(x,z,r,b)
  const q=siteOf(x,z)
  if(q){
   const {a,d,edge,row}=q
   if(d>edge-.157-r&&d<edge+.346+r){
    if(!row&&r<.44&&abs(a-steps[0])<steps[2]-r-.08)return false
    return true
   }
   if(!row&&a>30&&a<34&&d>-10.646&&d<-4.231&&abs(a-steps[0])>steps[2]-r-.079)return true
  }
  if(r<.44&&dock(x,z,.027)){
   return g.solids.contains(x,z)||moored(x,z,r*.76)
  }
  return base(x,z,r,b)
 }
 g.walkY=p=>{
  if(p.deck)return oldY(p)
  const {x,z}=p,d=dock(x,z,.07)
  if(!d)return oldY(p)
  if(d.id==='steps'||d.id===813542635){
   const [a,l]=mi.local(x,z)
   if(abs(a-steps[0])<1.45&&l<-4.181)return stairY(l)
  }
  return max(g.height(x,z),d.rise?d.rise(x,z):d.h)
 }
 return g.moorings={pontoons,dock,hit,berth}
}
