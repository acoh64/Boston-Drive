import hillBoundary from './tools/facades/beaconBoundary.json' with {type:'json'}
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), {hypot,sin,cos,atan2,PI,abs}=Math
export const TAU=2*PI
export function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export function bounds(p){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
 for(const [x,z] of p){l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);b=Math.max(b,z)}
 return {l,t,r,b}
}
function inside(x,z,a){
 if(x<a.l||z<a.t||x>a.r||z>a.b)return false
 let odd=false
 for(let p=a.p,i=0,j=p.length-1;i<p.length;j=i++){
  const A=p[i],B=p[j]
  if((A[1]>z)!=(B[1]>z) && x<(B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])odd=!odd
 }
 return odd
}
// Store the edges crossing each horizontal strip once. City, shoreline and
// play-area lookups are frequent, even when moving well away from a border.
function polygon(p){
 const a={p,...bounds(p)}
 if(p.length<40)return a
 a.rows=new Map()
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [x,z]=p[j],[X,Z]=p[i]
  if(z===Z)continue
  const edge={x,z,lo:Math.min(z,Z),hi:Math.max(z,Z),slope:(X-x)/(Z-z)}
  for(let k=Math.floor(edge.lo/32);k<=Math.floor(edge.hi/32);k++){
   if(!a.rows.has(k))a.rows.set(k,[])
   a.rows.get(k).push(edge)
  }
 }
 return a
}
function covers(a,x,z){
 if(!a.rows)return inside(x,z,a)
 if(x<a.l||z<a.t||x>a.r||z>a.b)return false
 let odd=false
 for(const e of a.rows.get(Math.floor(z/32))||[]){
  if(z>=e.lo&&z<e.hi&&x<e.x+(z-e.z)*e.slope)odd=!odd
 }
 return odd
}
const cell=(x,z)=>Math.floor(x/32)*10000+Math.floor(z/32)
class Index{
 map=new Map
 add(obj,margin=0,b=obj.b){
  const {l,t,r}=obj
  for(let x=Math.floor((l-margin)/32);x<=Math.floor((r+margin)/32);x++)
   for(let z=Math.floor((t-margin)/32);z<=Math.floor((b+margin)/32);z++){
    const k=10000*x+z
    if(!this.map.has(k))this.map.set(k,[])
    this.map.get(k).push(obj)
   }
 }
 at(x,z){return this.map.get(cell(x,z))||[]}
 contains(x,z){for(const s of this.at(x,z))if(covers(s,x,z))return true;return false}
 top(x,z){
  let h=0
  for(const s of this.at(x,z))if(s.height>h&&covers(s,x,z))h=s.height
  return h
 }
}
const district=polygon(hillBoundary)
export const beaconHill=(x,z)=>covers(district,x,z)
export function graph(data){
 const posts=new Index, grid=new Index, solids=new Index, water=new Index, parks=new Index, beaches=new Index
 const area=polygon(data.driveArea)
 const districts=data.districts.map(({name,p})=>({name,shape:polygon(p)}))
 const cam=districts.find(s=>s.name==='Cambridge').shape
 const cambridge=(x,z)=>covers(cam,x,z)
 const city=(x,z)=>{
  for(const d of districts)if(covers(d.shape,x,z))return d.name
  return 'Boston'
 }
 const inBounds=(x,z)=>covers(area,x,z)
 const nodes=[],keys=new Map,segments=[],tubes=[],tubeGrid=new Index
 const node=([x,z],deck='')=>{
  const key=deck+x+','+z
  if(keys.has(key))return keys.get(key)
  const v={x,z,deck,edges:[],id:nodes.length,w:0};keys.set(key,v);nodes.push(v);return v
 }
 for(const road of data.roads){
  let offset=0
  // A crossing in plan is never a junction with a road above. Only the
  // ends of the tube attach to the ordinary street graph.
  const deck=road.subway?'u'+tubes.length+'/':''
  const tube=deck?{road,list:[],length:0}:null
  if(tube)tubes.push(tube)
  let a=node(road.p[0],road.connect?deck:'')
  if(road.connect){
   const parent=tubes.find(t=>t.road===road.connect.parent)
   const b=node(road.connect.at,'u'+tubes.indexOf(parent)+'/')
   const len=hypot(a.x-b.x,a.z-b.z)
   const link={a:b,b:a,road,len,dx:(a.x-b.x)/len,dz:(a.z-b.z)/len,w:road.w/2,tube}
   a.edges.push(link);b.edges.push(link)
  }
  for(let i=1;i<road.p.length;i++){
   const b=node(road.p[i],i===road.p.length-1?'':deck),len=hypot(b.x-a.x,b.z-a.z)
   if(len<.05)continue
   const s={a,b,len,road,offset,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,w:road.w/2,
    l:Math.min(a.x,b.x),t:Math.min(a.z,b.z),r:Math.max(a.x,b.x),b2:Math.max(a.z,b.z)}
   if(tube){
    tubeGrid.add(s,18,s.b2);s.tube=tube
    tube.list.push(s);tube.length=offset+len
   }else{
    grid.add(s,30,s.b2);segments.push(s)
   }
   a.edges.push(s);b.edges.push(s)
   a.w=Math.max(a.w,s.w);b.w=Math.max(b.w,s.w)
   offset+=len;a=b
  }
 }
 for(const v of nodes){
  v.junction=v.edges.length>=3;v.cut=v.junction?Math.max(...v.edges.map(s=>s.w))+.8:0
 }
 for(const p of data.water)water.add(polygon(p))
 for(const p of data.parks)parks.add(polygon(p))
 for(const p of data.portals||[])solids.add(polygon(p),3.6)
 for(const p of data.beaches)beaches.add(polygon(p))
 // Some buildings span pedestrian alleys. Keep their complete roof
 // outlines for the map and test the individual ground-floor sections.
 for(const {p,retired,footprints,h} of data.buildings)if(!retired){
  const add=points=>{const body=polygon(points);body.height=h;solids.add(body,3.6)}
  if(footprints)for(const part of footprints)add(part)
  else add(p)
 }
 function closest(set,x,z,filter){
  let d=Infinity,hit=null
  for(const s of set){
   if(filter&&!filter(s))continue
   const t=clamp((x-s.a.x)*s.dx+(z-s.a.z)*s.dz,0,s.len),px=s.a.x+t*s.dx,pz=s.a.z+t*s.dz
   const dist=(px-x)**2+(pz-z)**2
   if(dist<d){d=dist;hit={s,x:px,z:pz,t,d:Math.sqrt(d),yaw:atan2(-s.dx,-s.dz)}}
  }
  return hit
 }
 function underground(x,z,tube=null){
  return closest(tubeGrid.at(x,z),x,z,tube?s=>s.tube===tube:null)
 }
 function nearest(x,z,filter=null,global=false){
  if(g.under&&!filter&&!global)return underground(x,z,g.under)

  // Every segment within 30 m is in the local bucket, including tile seams.
  const selected=!global&&!filter&&g.bridges?
   g.over?s=>s.bridge===g.over:s=>!s.bridge||Math.abs(s.bridge.height(x,z)-g.height(x,z))<1.3:filter
  const bucket=grid.at(x,z)
  const local=closest(bucket,x,z,selected)||selected!==filter&&closest(bucket,x,z,filter)||null
  return global&&(!local||local.d>30)?closest(segments,x,z,filter):local
 }
 // In an outer lane at a junction the closest centreline can be
 // perpendicular. Prefer the road we're driving along while still on it.
 function drivingHit({x,z,yaw}){
  const h=nearest(x,z)
  if(!h||g.under||!Number.isFinite(yaw))return h
  const fx=-sin(yaw),fz=-cos(yaw),alignment=s=>Math.abs(fx*s.dx+fz*s.dz)
  if(alignment(h.s)>.721)return h
  const better=closest(grid.at(x,z),x,z,s=>alignment(s)>.863&&(g.over?s.bridge===g.over:!s.bridge))
  if(!better||better.d>better.s.w+.07||better.d>h.d+5.244)return h
  const u=(x-better.s.a.x)*better.s.dx+(z-better.s.a.z)*better.s.dz
  return u>=-.07&&u<=better.s.len+.07?better:h
 }
 function onRoad(x,z,margin=0,ignore=null){
  if(g.under){
   const h=underground(x,z,g.under)
   return g.under.fits?g.under.fits(h,x,z,margin):!!h&&h.d<h.s.w+margin
  }
  return surfaceRoad(x,z,margin,ignore)
 }
 // Architectural details and obstacles are always tested against
 // the surface network, even while driving through a tunnel below.
 function surfaceRoad(x,z,margin=0,ignore=null){
  for(const s of grid.at(x,z)){
   if(s===ignore)continue
   const px=x-s.a.x,pz=z-s.a.z,t=clamp(px*s.dx+pz*s.dz,0,s.len)
   if(s.pave){
    const q=s.pave,off=q.a+q.k*t,w=q.w+q.m*t+margin
    if(w>0&&(px-t*s.dx+off*s.dz)**2+(pz-t*s.dz-off*s.dx)**2<w*w)return true
   }else if((px-t*s.dx)**2+(pz-t*s.dz)**2<(s.w+margin)**2)return true
  }return false
 }
 const barrier=(x,z)=>!onRoad(x,z,-.78)&&(water.contains(x,z)||solids.contains(x,z))
 function addPost(x,z,r){
  posts.add({x,z,r:x,l:x,t:z,radius:r,b:z},2)
 }
 function collides(x,z,r=.91,deck=g.over){
  if(g.under)return !onRoad(x,z,-r-.21)
  if(g.portalWall?.(x,z,r)||!deck&&(g.holiday?.blocks(x,z,r)||g.marketGreen?.blocks(x,z,r)||g.dispatch?.streets?.blocked?.(x,z,r)||g.dispatch?.day?.blocked(x,z,r)))return true
  const raised=g.deckWall?.(x,z,r,deck)
  if(raised!=null)return raised
  if(!deck&&g.bikeStations?.blocks(x,z,r))return true
  if(onRoad(x,z,-1.35)){
   if(!deck&&g.bridges&&water.contains(x,z)&&g.bridges.some(b=>b.contains(x,z,4.1)))return true
   return false
  }
  for(const o of posts.at(x,z))if((x-o.x)**2+(z-o.z)**2<(r+o.radius)**2)return true
  if(water.contains(x,z)||!deck&&g.houses?.blocks(x,z,r))return true
  // Only inspect the walls of nearby footprints. A separate object for every
  // wall would keep hundreds of thousands of additional records in memory.
  for(const a of solids.at(x,z)){
   if(x<a.l-r||x>a.r+r||z<a.t-r||z>a.b+r)continue
   if(covers(a,x,z))return true
   const p=a.p
   for(let i=0,j=p.length-1;i<p.length;j=i++){
    const px=x-p[j][0],pz=z-p[j][1],dx=p[i][0]-p[j][0],dz=p[i][1]-p[j][1]
    const L=dx*dx+dz*dz
    if(L<.001)continue
    const t=clamp((px*dx+pz*dz)/L,0,1)
    if((px-dx*t)**2+(pz-dz*t)**2<r*r)return true
   }
  }
  return false
 }
 function route(first,last,yaw,allowFallback=true,closure=g.dispatch?.streets?.closure){
  const result=(path,fallback=false)=>{path.fallback=fallback;return path}
  if(!first?.s||!last?.s)return result([])
  const start=first.s,goal=last.s,eps=1e-6
  const fx=Number.isFinite(yaw)?-sin(yaw):0,fz=Number.isFinite(yaw)?-cos(yaw):0
  function cost(s,len,sign,departure,relaxed){
   if(len<=eps)return 0 // An endpoint is accessible from any incident street.
   if(g.dispatch?.day?.offLimits(s))return Infinity
   if(s===closure?.s){
    // Keep both unobstructed stubs reachable from their respective
    // intersections. A route must never cross a closed section.
    const from=s===start&&departure?first.t:s===goal?(sign>0?0:s.len):0
    const to=from+len*sign
    if(Math.min(from,to)<closure.hi&&Math.max(from,to)>closure.lo)return Infinity
   }
   const road=s.road
   let weight=1
   if(sign<0&&road.o){
    if(!relaxed)return Infinity
    weight=6 // Minimize travel against traffic when no directed path exists.
   }
   const minor=road.t==='service'||/\balley\b/i.test(road.n||'')
   const factor=minor?2.8:road.t==='residential'?1.15:road.t==='tertiary'?1.06:1
   const street=factor+(road.n?0:.17)+Math.max(0,4.5-s.w)*.055
   const dot=departure?sign*(fx*s.dx+fz*s.dz):0
   const turn=dot<-.42?360*((-dot-.42)/.58)**2:0
   return len*street*weight+turn
  }
  function search(relaxed){
   // Treat each snapped point as a temporary vertex splitting its segment.
   // Reusing those segments as whole edges could bypass the starting heading.
   const dist=new Float64Array(nodes.length).fill(Infinity),prev=[],q=[]
   function put(v,d,p){
    if(d>=dist[v.id])return
    dist[v.id]=d;prev[v.id]=p
    // A* with a straight-line lower bound. Every road costs at least its length.
    const f=d+Math.sqrt((v.x-last.x)**2+(v.z-last.z)**2)
    let i=q.length;q.push(null)
    while(i>0){const j=(i-1)>>1;if(q[j].f<=f)break;q[i]=q[j];i=j}
    q[i]={v,d,f}
   }
   let best=Infinity,end=null
   if(start===goal){
    const delta=last.t-first.t
    best=cost(start,abs(delta),delta>=0?1:-1,true,relaxed)
    if(best===0)return [first,last]
   }
   put(start.a,cost(start,first.t,-1,true,relaxed),null)
   put(start.b,cost(start,start.len-first.t,1,true,relaxed),null)
   while(q.length){
    const {v,d,f}=q[0],tail=q.pop()
    if(f>=best)break
    if(q.length){
     let i=0
     while(i*2+1<q.length){
      let j=i*2+1;if(q[j+1]?.f<q[j].f)j++
      if(q[j].f>=tail.f)break
      q[i]=q[j];i=j
     }
     q[i]=tail
    }
    if(d>dist[v.id])continue
    const departure=d===0
    if(v===goal.a||v===goal.b){
     const forward=v===goal.a
     const total=d+cost(goal,forward?last.t:goal.len-last.t,forward?1:-1,departure,relaxed)
     if(total<best){best=total;end=v}
    }
    for(const s of v.edges){
     if(s===start||s===goal)continue
     const forward=v===s.a,to=forward?s.b:s.a
     if(d>=dist[to.id])continue
     put(to,d+cost(s,s.len,forward?1:-1,departure,relaxed),v)
    }
   }
   if(best===Infinity)return null
   const path=[last]
   for(let u=end;u;u=prev[u.id])path.push(u)
   path.push(first)
   return path.reverse()
  }
  const path=search(false)
  if(path)return result(path)
  const backup=allowFallback&&search(true)
  return backup?result(backup,true):result([])
 }
 const g={height:()=>0,tubes,under:null,underground,segments,nodes,nearest,drivingHit,onRoad,surfaceRoad,water,parks,beaches,solids,barrier,collides,route,addPost,city,cambridge,inBounds,bounds:data.bounds}
 return g
}
