// One local plan for the draw calls, first-person contacts, curb entrance,
// camera and automated walks. a is to the right when facing the storefront,
// d goes in from the street. Fixture limits include shoulder clearance.
const {cos,sin,min,max,hypot,atan2}=Math
export function floorPlan(spec){
 const {x,z,yaw,limits:[l,r,t,b],fixtures=[],start,exit,stations}=spec
 const c=cos(yaw),s=sin(yaw)
 function world(a,d){return {x:x+a*c-d*s,z:z-a*s-d*c}}
 function local(X,Z){return {a:(X-x)*c-(Z-z)*s,d:-(X-x)*s-(Z-z)*c}}
 const entrance=world(...spec.outside)
 const spawn=world(...start)
 const heading=start.length>2?atan2(start[0]-start[2],start[3]-start[1])+yaw:yaw
 function free(a,d,eye=false){
  if(a<l||a>r||d<t||d>b)return false
  for(const [L,R,T,B,low] of fixtures){
   if(eye&&low)continue
   if(a>L&&a<R&&d>T&&d<B)return false
  }
  return true
 }
 function segment(p,q){
  const {a,d}=p,x=q.a-a,z=q.d-d
  for(const [L,R,T,B]of fixtures){
   if(max(a,q.a)<=L||min(a,q.a)>=R||max(d,q.d)<=T||min(d,q.d)>=B)continue
   if(!x||!z)return false
   const x1=(L-a)/x,x2=(R-a)/x,z1=(T-d)/z,z2=(B-d)/z
   if(max(0,min(x1,x2),min(z1,z2))<min(1,max(x1,x2),max(z1,z2)))return false
  }
  return true
 }
 const menu=[...stations,['door',spec.leave||'Go outside',...exit]].map(([id,name,a,d,A,D,icon])=>
  ({id,name,...world(a,d),a,d,face:world(A??a,D??d-1),icon}))
 // Two adjoining obstacles may block each other's corner. Expose only
 // feasible waypoints. Use a small offset so float error cannot stop a walk.
 const via=[]
 for(const [L,R,T,B]of fixtures)for(const a of [L-.086,R+.086])for(const d of [T-.086,B+.086]){
  if(free(a,d))via.push({a,d})
 }
 for(const [a,d]of spec.via||[])if(free(a,d))via.push({a,d})
 let edges
 const dist=(p,q)=>hypot(p.a-q.a,p.d-q.d)
 function route(from,to){
  const p=local(from.x,from.z),q=local(to.x,to.z)
  if(!free(p.a,p.d)||!free(q.a,q.d))return []
  if(segment(p,q))return [to]
  if(!edges)edges=via.map(u=>via.map(v=>segment(u,v)?dist(u,v):Infinity))
  const costs=via.map(v=>segment(p,v)?dist(p,v):Infinity)
  const parent=[],done=new Set()
  let finish=Infinity,last=-1
  for(;;){
   let i=-1
   for(let k=0;k<via.length;k++)if(!done.has(k)&&(i<0||costs[k]<costs[i]))i=k
   if(i<0||costs[i]>=finish)break
   done.add(i)
   const total=costs[i]+dist(via[i],q)
   if(total<finish&&segment(via[i],q)){finish=total;last=i}
   for(let j=0;j<via.length;j++){
    const d=costs[i]+edges[i][j]
    if(d<costs[j]){costs[j]=d;parent[j]=i}
   }
  }
  if(last<0)return []
  const path=[to]
  for(let i=last;i!=null;i=parent[i])path.unshift(world(via[i].a,via[i].d))
  return path
 }
 return {...spec,entrance,spawn,heading,menu,local,world,free,route,segment,door:menu.at(-1)}
}
export function stepOutPlan(room,accept,door){
 const [x,d]=door?.outside||room.outside
 for(const offset of [0,.32,.68,1,1.32,1.86,2.1,2.64]){
  for(const side of [0,-.47,.47,.79,-.79,-1.27,1.27]){
   const at=room.world(x+side,d+offset*(door?.exit?1:-1))
   if(accept(at))return at
  }
 }
 return null
}
export function lens(cam,plan,eye,aim,fov,near=.028){
 const p=plan.world(eye[0],eye[2]),q=plan.world(aim[0],aim[2])
 cam.position.set(p.x,plan.y+eye[1],p.z)
 cam.lookAt(q.x,plan.y+aim[1],q.z)
 cam.fov=fov;cam.near=near;cam.updateProjectionMatrix()
}
