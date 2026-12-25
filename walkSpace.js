// Metres to the right of the left jamb, metres back from Charles Street.
// The same survey frame is used for the historical shell and the player.
const {sin,cos,hypot,atan2,abs,min,max}=Math
const L=hypot(2.2,46.3),u=2.2/L,v=46.3/L
export const inward=atan2(-v,u)
export function world(a,d){return {x:352.8+a*u+d*v,z:-717.9+a*v-d*u}}
export function local(x,z){return {a:(x-352.8)*u+(z+717.9)*v,d:(x-352.8)*v-(z+717.9)*u}}
export const entrance=world(6.096,-.64)
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const gaze=(a,b)=>atan2(a.x-b.x,a.z-b.z)
export const stationList=[
 // interaction point, facing point, and the action shown to the player
 ['darts','Darts',7.56,4.59,6.52,4.58],
 ['hoops','Hoops',7.44,5.91,7.21,8.76],
 ['golf','Arcade golf',9.97,4.81,10.21,5.89],
 ['foosball','Foosball',8.36,3.22,9.44,3.26],
 ['punch','Punch bag',9.25,7.17,10.12,7.17],
 ['karaoke','Karaoke',8.67,9.02,8.58,11],
 ['door','Exit pub',6.096,1.7,6.096,.74]
].map(([id,name,a,d,A,D])=>({id,name,...world(a,d),face:world(A,D)}))

// The narrow part of the bar fits one person between the wall tables and the
// chair backs. These are centre limits with shoulder clearance already added.
const fixtures=[
 [4.73,7.45,2.046,2.72], // vestibule
 [5.52,6.68,2.56,12],    // division between rooms
 [1,2.69,2.42,8.44],     // ledge and tables
 [2.95,5.81,3.46,12],    // stools
 [3.6,5.81,2.928,3.67],  // curved bar
 [4.38,5.81,2.69,3.1],   // no person fits between the bar and vestibule
 [1,6,8.03,12],          // back of the bar room
 [8.69,10.23,2.207,4.313],
 [9.503,10.77,5.085,7.82], // golf cabinet and punching bag
 [9.42,10.77,7.801,9.16],
 [6.32,8.13,6.303,9.24]
]
export function pubFree(a,d){
 if(a<1.87||a>10.36||d<1.31||d>9.15)return false
 return !fixtures.some(([l,r,t,b])=>a>l&&a<r&&d>t&&d<b)
}
export function cameraFree(a,d){
 if(a<1.64||a>10.54||d<.61||d>10.9)return false
 if(d>2.15&&d<2.57&&a>4.73&&a<7.45)return false
 if(d>2.28&&a>5.61&&a<6.56)return false
 if(a<3&&d>8.19||a>5.05&&a<7.1&&d<1.23)return false
 if(a>6.42&&a<8.062&&d>6.359&&d<9.2)return false
 if(a>9.54&&d>5.2&&d<9.12)return false
 return true
}
// Clip the full segment against each open rectangle. Testing only selected
// points along a route can miss a corner that catches the next walking step.
function clearLine(p,q){
 const {a,d}=local(p.x,p.z),end=local(q.x,q.z)
 const x=end.a-a,z=end.d-d
 for(const [l,r,t,b] of fixtures){
  if(max(a,end.a)<=l||min(a,end.a)>=r||max(d,end.d)<=t||min(d,end.d)>=b)continue
  if(!x||!z)return false
  const x0=(l-a)/x,x1=(r-a)/x,z0=(t-d)/z,z1=(b-d)/z
  if(max(0,min(x0,x1),min(z0,z1))<min(1,max(x0,x1),max(z0,z1)))return false
 }
 return true
}
// A small visibility graph lets a visitor select any machine and actually walk
// there, including around both ends of the vestibule. Manual input cancels it.
const via=[[2.81,2.16],[2.81,1.72],[4.3,1.73],[6.095,1.73],[7.948,1.68],
 [7.948,2.91],[10.31,2.05],[10.31,4.49],[8.41,4.7],[8.35,5.96],[9.05,4.69],[9.17,6],[8.62,6.1],[8.68,8.94]].map(t=>world(...t))
export function pubPath(start,end){
 for(const q of [start,end]){
  const {a,d}=local(q.x,q.z)
  if(!pubFree(a,d))return []
 }
 const p=[start,...via,end],cost=p.map(()=>Infinity),parent=[],visited=new Set()
 cost[0]=0
 while(visited.size<p.length){
  let i=-1
  for(let j=0;j<p.length;j++)if(!visited.has(j)&&(i<0||cost[j]<cost[i]))i=j
  if(!Number.isFinite(cost[i]))return []
  if(i===p.length-1){
   const steps=[]
   while(i){steps.unshift(p[i]);i=parent[i]}
   return steps
  }
  visited.add(i)
  for(let j=1;j<p.length;j++){
   const c=cost[i]+distance(p[i],p[j])
   if(!visited.has(j)&&cost[j]>c&&clearLine(p[i],p[j])){cost[j]=c;parent[j]=i}
  }
 }
 return []
}
export function atCar(x,z,car,r=.285){
 const dx=x-car.x,dz=z-car.z,s=sin(car.yaw),c=cos(car.yaw)
 return abs(dx*s+dz*c)<2.332+r&&abs(dx*c-dz*s)<.969+r
}
export function pavement(g,car,x,z){
 if(g.exterior?.blocking?.(x,z))return false
 const deck=g.onFoot?g.onFoot.deck:g.over
 if(!deck&&!g.under&&g.streetProps?.blocks(x,z,.247))return false
 if(!g.inBounds(x,z)||g.collides(x,z,.282,deck))return false
 if(atCar(x,z,car)&&(!g.onFoot||!g.walkY||abs(g.walkY(g.onFoot)-g.driveHeight(x,z))<2.25))return false
 if(g.trafficNear?.(x,z,.249,0,deck))return false
 if(abs(x-entrance.x)<2&&abs(z-entrance.z)<8){
  const {a,d}=local(x,z)
  if(a>1.53&&a<10.64&&(a<5||a>7.18)&&d>-.958)return false
 }
 return true
}
export function stepOut(g,car){
 const c=cos(car.yaw),s=sin(car.yaw)
 const exits=[-1.687,1.687,-1.36,1.36,-2.4,2.4,0,-3.4,3.4]
 if(g.exterior)exits.unshift(-2.053,2.053)
 for(const lateral of exits){
  for(const f of [.57,0,-1.2,2.87,-2.87]){
   const x=car.x+c*lateral-s*f,z=car.z-s*lateral-c*f
   if(pavement(g,car,x,z)&&!g.walkerOccupied?.(x,z,0,.19,.19)&&!g.trafficNear?.(x,z,.27,.23,g.over))return {x,z}
  }
 }
 return null
}
