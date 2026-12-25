import {lots} from './lots.js'
import {nearby} from '../nearby.js'
import {bounds} from '../roads.js'
import {supports} from './spectacular.js'
import {pavement} from './aprons.js'
import {prepareShop,shopHeight} from './buildings.js'

const {PI,cos,sin,abs,min,max}=Math
const turn=PI/180
const boylston='n7711828654'
function rectangle([x,z,a,w,d]){
 const u=cos(a*turn),v=sin(a*turn)
 return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*w*u/2-j*d*v/2,z+i*w*v/2+j*d*u/2])
}

// Run before graph() so 3D roofs are not treated as solid buildings. Keep
// map indices and original shop keys, including the rear wall at Nouria.
export function reserveForecourts(data,blocks){
 if(!blocks?.length)return
 const replace=new Set()
 for(const lot of lots){
  const {roofs,store}=lot
  for(const id of roofs){
   const b=data.buildings[id]
   b.handBuilt=true
   b.footprints=store?.box?[rectangle(store.box)]:[]
   if(store?.box)b.h=shopHeight(lot)
   replace.add(id)
  }
  if(store?.box&&!roofs.length)(data.portals??=[]).push(rectangle(store.box))
  if(store?.id){
   data.buildings[store.id].handBuilt=true
   data.buildings[store.id].h=shopHeight(lot)
   replace.add(store.id)
  }
 }
 for(const block of blocks){
  if(!block.rows.some(r=>replace.has(r.id)))continue
  block.rows=block.rows.filter(r=>{
   if(!replace.has(r.id))return true
   block.facets-=r.nf
   block.nv-=r.nv
   return false
  })
 }
}

function pad([x,z,degrees,w,d,count,n=d>8.41?2:1],existing){
 const a=degrees*turn,u=cos(a),v=sin(a),b=abs(count)
 const at=(i,j)=>[x+i*u-j*v,z+i*v+j*u]
 const pitch=existing?8.51:b===1?0:min(9.66,(w-3.51)/(b-1))
 const spread=existing?2.391:min(2.63,d*.234)
 const pumps=n===1?[-.48]:[-spread,spread]
 const length=n===1?3.69:2*spread+2.47
 const islands=Array.from({length:b},(_,j)=>pitch*(j-(b-1)/2))
 const roof=count>0
 return {x,z,u,v,a,w,d,at,islands,pumps,length,roof,existing}
}

// A two-sided price pole reads along the street. Choose the side of the
// driveway with room for both the cabinet and the approach to every aisle.
function roadside(g,pads){
 let best,score=Infinity
 for(const {x,z,w,d} of pads){
  const h=g.nearest(x,z,s=>!s.bridge&&s.road.n&&s.road.t!=='service'&&!s.road.t.includes('motorway'),true)
  if(!h)continue
  const {dx,dz}=h.s
  const side=(z-h.z)*dx-(x-h.x)*dz>0?1:-1
  const u=-dz*side,v=dx*side
  for(const dir of [-1,1]){
   for(const offset of [.59*max(w,d)+1,7,11,15,19,4]){
    for(const back of [3.4,5.1,7.1]){
     const X=h.x+dir*dx*offset+u*(h.s.w+back)
     const Z=h.z+dir*dz*offset+v*(h.s.w+back)
     const merit=abs(back-3.4)+.84*abs(offset-max(w,d)*.59-1)+.15*h.d
     if(merit>=score||!g.inBounds(X,Z)||g.surfaceRoad(X,Z,2.2)||g.collides(X,Z,1.93,null))continue
     if(pads.some(p=>{
      const A=(X-p.x)*p.u+(Z-p.z)*p.v,D=(Z-p.z)*p.u-(X-p.x)*p.v
      return abs(A)<p.w/2+1.92&&abs(D)<p.d/2+1.92
     }))continue
     if(Array.isArray(g.corners?.poles)&&g.corners.poles.some(p=>(X-p.x)**2+(Z-p.z)**2<2.5))continue
     score=merit
     best={x:X,z:Z,u,v}
    }
   }
  }
 }
 return best
}

function inside(p,x,z){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[u,v]=p[j]
  if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
 }
 return hit
}

function clearances(g,{pads,apron}){
 const bays=[]
 for(const p of pads){
  const {at,islands,pumps,a}=p
  for(const A of islands){
   for(const side of [-1,1]){
    const i=A+side*2.61
    for(const nozzle of pumps){
     // Keep a full Highlander on the pavement, with room around the
     // bumpers. At a tight curb cut shift a single-dispenser stop a
     // little farther along the island, still within reach of the hose.
     let j=nozzle
     const dry=()=>[-1.4,1.4].every(w=>[-3.1,3.1].every(d=>inside(apron,...at(i+w,j+d))))
     if(!dry()){
      j=.237
      if(pumps.length!==1||!dry())continue
     }
     const [x,z]=at(i,j)
     if(!g.inBounds(x,z)||g.surfaceRoad(x,z,.58))continue
     const free=d=>{
      const [u,v]=at(i,j+d)
      return g.inBounds(u,v)&&!g.collides(u,v,1.17,null)
     }
     // Test both axles plus the approach on either end of the lane.
     if(!free(0)||!free(-1.52)||!free(1.52))continue
     function extent(dir){
      let t=2.46
      while(t<=11.7&&free(t*dir))t+=.83
      return t
     }
     const plus=extent(1),minus=extent(-1)
     if(max(plus,minus)<5.1)continue
     const target=g.nearest(x,z)
     const roadEnd=target?((target.z-z)*p.u-(target.x-x)*p.v):0
     const heading=plus===minus?roadEnd>0:plus>minus
     // Face into the station from the unobstructed street end.
     const yaw=heading?-a:(a<0?-PI:PI)-a
     const rank=4*min(plus,minus)+max(plus,minus)-.085*(target?.d??35)
     const [pumpX,pumpZ]=at(A,nozzle)
     bays.push({x,z,yaw,rank,pumpX,pumpZ})
    }
   }
  }
 }
 return bays.sort((a,b)=>b.rank-a.rank)
}

function keepClear(g,sites,detail){
 // The park renderer has a separate blade field. Cut it back using
 // exactly the same outlines as the visible paving.
 const paved=g.pavedPlazas??=[],cells=new Map()
 const key=(x,z)=>Math.floor(x/32)*10000+Math.floor(z/32)
 for(const {apron,pole}of sites){
  paved.push(apron)
  const area=bounds(apron)
  const test=(x,z)=>pole&&(x-pole.x)**2+(z-pole.z)**2<2.25||
   x>=area.l&&x<=area.r&&z>=area.t&&z<=area.b&&inside(apron,x,z)
  const {l,r,t,b}=area
  for(let i=Math.floor((l-3)/32);i<=Math.floor((r+3)/32);i++){
   for(let j=Math.floor((t-3)/32);j<=Math.floor((b+3)/32);j++){
    const k=i*10000+j
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(test)
   }
  }
 }
 const prior=g.clearFixture
 g.clearFixture=(x,z)=>{
  const tests=cells.get(key(x,z))
  if(tests)for(const test of tests)if(test(x,z))return true
  return !!prior?.(x,z)
 }
 // At Magazine Beach the old boundary line runs through the illuminated
 // sign and the driveway. Retain the return along the shop's back wall.
 const line=detail?.fences?.find(p=>p[1]===-3252&&p[2]===-304.8&&p[3]===-3236.6)
 if(line){line[1]=-3240.1;line[2]=-319.25}
}

export function layout(scene,g,data,detail){
 const stations=[],sites=[],obstacles=[]
 const lights=scene.userData.shopLights??=[]
 const obstacle=(x,z,r,exists=false)=>{
  if(!exists)g.addPost(x,z,r)
  obstacles.push({x,z,r})
 }
 for(const lot of lots){
  const {id,store}=lot,existing=id===boylston
  const pads=lot.pads.map(row=>pad(row,existing))
  // The car wash in Allston sits at the end of a private driveway.
  // Mark the entrance to that driveway, well west of the retail block.
  const pole=existing?null:id==='n9826872460'?
   {x:-4928.9,z:-75.36,u:.5044,v:.86347}:roadside(g,pads)
  const price=existing?3.19:(319+10*(Number(id.slice(-5))%6))/100
  const shop=store&&{...store,p:store.box?rectangle(store.box):data.buildings[store.id].p}
  const service=shop?.service||lot.brand==='Titan'?'FULL SERVICE':'SELF SERVICE'
  const site={lot,pads,pole,shop,price,service,apron:pavement(lot),x:pads[0].x,z:pads[0].z}
  sites.push(site)
  if(pole){
   obstacle(pole.x,pole.z,.39)
   lights.push({x:pole.x,z:pole.z,color:0xffcf9a,power:.52})
  }
  for(const p of pads){
   for(const i of p.islands){
    // The collision string follows the rounded island ends. The existing
    // Sunoco already registers a centre footprint and side posts.
    const half=.5*p.length-.55,N=Math.ceil(2*half/.56)
    for(let k=0;k<=N;k++)obstacle(...p.at(i,half*(2*k/N-1)),.66,existing)
    for(const j of p.pumps){
     const [x,z]=p.at(i,j)
     lights.push({x,z,color:0xe9f5ff,power:p.roof?1.14:.47})
    }
   }
  }
  if(id==='w29902309'){
   // West side of the Magazine Street lot, OSM heritage node 567771918.
   supports(obstacle)
  }
  if(existing)obstacle(-1689.964,996.646,.256)
 }
 for(const site of sites){
  prepareShop(site,g,obstacle)
  if(site.shop){
   const {x,z,u,v}=site.shop.face
   lights.push({x:x-.82*v,z:z+.82*u,color:0xffd9ab,power:.72})
  }
 }
 for(const site of sites){
  const bays=clearances(g,site)
  if(!bays.length)continue
  const {id,name,address,brand}=site.lot
  const {x,z,yaw}=bays[0]
  stations.push({id,x,z,yaw,name,address,brand,price:site.price,bays})
 }

 keepClear(g,sites,detail)
 const posts=nearby(obstacles,24)
 const all=stations.flatMap(s=>s.bays.map(({x,z})=>({x,z,s})))
 const points=nearby(all,72)
 function near(x,z,r=6){
  if(g.under||g.over||r<0)return null
  let best=null,d=r*r
  for(const p of r>242?all:points.within(x,z,r)){
   const dist=(x-p.x)**2+(z-p.z)**2
   if(dist<=d){best=p.s;d=dist}
  }
  return best
 }
 function blocks(x,z,r=.91){
  for(const p of posts.within(x,z,r+.66))if((x-p.x)**2+(z-p.z)**2<(r+p.r)**2)return true
  return false
 }
 return {sites,stations,near,blocks}
}
