import * as T from 'three'
import {staticGeometry,drapedGeometry} from '../staticBuffers.js'
import {weatherPaving} from '../streetscape.js'
import {paintIntervals} from '../streets/rim.js'
import {section,signature} from '../traffic/sections.js'
import {bikeEdge,unmarked,here} from './bands.js'
import {mainPosts,mainPaint} from './main.js'
import {flexPosts} from './wands.js'

const {min,max,abs,hypot,floor,ceil,round,sin,cos,PI}=Math
const white=0,green=1,apple=2,bus=3,yellow=4,stencil=5
const colors=[0xe8e5d6,0x419671,0x92c855,0xac5146,0xf4bd46,0xf3efda].map(x=>new T.Color(x))
const lift=[.018,.006,.006,.007,.015,.022]

function clearIntervals(s,q,side){
 const a=s.paint
 const start=a?a[2]*.01:s.a.cut,end=s.len-(a?a[5]*.01:s.b.cut)
 const cross=a?.gaps||[],corners=(side>0?a?.right:a?.left)||[]
 const omitted=q.gaps||[]
 let exclusions=[...cross,...corners]
 for(let i=0;i<omitted.length;i+=2)exclusions.push([omitted[i]*.1,omitted[i+1]*.1])
 exclusions.sort((a,b)=>a[0]-b[0])
 const ranges=[]
 paintIntervals(exclusions,start,end,(l,r)=>{if(r-l>.68)ranges.push([l,r])})
 return ranges
}

export function routes(g){
 const runs=[],posts=[],size=133,tiles=new Map()
 for(const s of g.segments){
  if(!s.cycle||s.road.lobbyLane||s.bridge||s.road.b)continue
  for(const side of [-1,1]){
   const q=here(s,side)
   if(!q)continue
   const ranges=clearIntervals(s,q,side)
   if(!ranges.length)continue
   const sig=signature(s),seed=Math.abs(Math.sin(sig*1.18+side))
   const x=s.a.x+s.dx*s.len*.5,z=s.a.z+s.dz*s.len*.5
   const i=floor(x/size),j=floor(z/size),key=i*10000+j
   let tile=tiles.get(key)
   if(!tile){
    tile={x:(i+.5)*size,z:(j+.5)*size,r:94,parts:[],mesh:null}
    tiles.set(key,tile)
   }
   const dir=s.road.o?q.against?-1:1:side
   const run={s,q,side,dir,seed,x,z,ranges}
   runs.push(run);tile.parts.push(run)
   tile.r=max(tile.r,hypot(x-tile.x,z-tile.z)+s.len/2+9)
   if(!q.separated)continue
   if(s.main){
    mainPosts(s,side,(d,x,z,v)=>posts.push({x,z,y:g.height(x,z)+.01,yaw:Math.atan2(s.dx,s.dz),seed:d,
     side,v,s,d,age:0,flex:0}))
    continue
   }
   for(const [a,b] of ranges){
    const space=q.parking?9.56:6.394
    const n=max(1,round((b-a-2.42)/space))
    if(b-a<3.46)continue
    for(let k=0;k<=n;k++){
     if(k>0&&q.parking&&k<n)continue
     const d=a+1.338+(b-a-2.676)*k/n
     const p=bikeEdge(s,d,side)
     if(p.buffer<.346||p.width<1.021||unmarked(q,d,.44))continue
     const v=side*(p.lip+p.inner)*.5
     const x=s.a.x+s.dx*d-s.dz*v,z=s.a.z+s.dz*d+s.dx*v
     if(g.water.contains(x,z)||g.collides(x,z,.294))continue
     if(s.road.n==='Massachusetts Avenue'&&hypot(x+1540,z+585)<76)continue
     const wear=seed*45.458+d*9.885
     posts.push({x,z,y:g.height(x,z)+.012,yaw:Math.atan2(s.dx,s.dz),seed:wear,
      curb:q.kind===5,side,v,s,d,bend:0,age:0,flex:0})
    }
   }
  }
 }
 return {tiles,runs,posts}
}

// Each stripe is split on the exact triangles of the driving surface.
// Heights at a shared vertex are identical on sloped and level sections.
export function markings(run,draw){
 const {s,q,dir,side,seed}=run
 const pt=(t,v)=>[s.a.x+s.dx*t-s.dz*side*v,s.a.z+s.dz*t+s.dx*side*v]
 const quad=(a,b,c,d,k=white)=>{
  draw(...a,...b,...c,k)
  draw(...a,...c,...d,k)
 }
 function stripe(t,b,v,u,w,col=white){
  const half=w*.5
  quad(pt(t,v-half),pt(b,u-half),pt(b,u+half),pt(t,v+half),col)
 }
 const paired=q.kind===8,buffer=q.separated||q.kind===3
 const color=green
 const painted=q.line
 const lane=d=>bikeEdge(s,d,side)
 const brand=(d,offset=0,against=false)=>{
  const a=lane(d)
  let mid=0,scale=1
  if(a){
   mid=a.mid+offset
   scale=min(1,a.width*(paired?.38:.784))
  }else{
   const p=section(s,1,d)
   const curb=side<0?-p.curbL:p.curbR
   mid=curb-min(curb*.484,q.kind===7?1.773:3.026)
   if(curb<2.096)return
  }
  const sign=against?-dir:dir
  const point=(x,y)=>pt(d+y*sign,mid+side*sign*x*scale)
  const line=(x,y,X,Y,w)=>{
   const dist=hypot(X-x,Y-y)
   const m=(Y-y)*w*.5/dist,n=(x-X)*w*.5/dist
   quad(point(x-m,y-n),point(X-m,Y-n),point(X+m,Y+n),point(x+m,y+n),stencil)
  }
  for(const x of [-.267,.267]){
   const wheel=(i,r)=>point(x+cos(i*PI*.125)*r,-.685+sin(i*PI*.125)*1.578*r)
   for(let i=0;i<16;i++)quad(wheel(i,.179),wheel(i,.237),wheel(i+1,.237),wheel(i+1,.179),stencil)
  }
  line(-.267,-.685,-.113,-.1,.062)
  line(-.267,-.685,.036,-.685,.062)
  line(-.12,-.224,.036,-.685,.06)
  line(-.159,-.29,.152,-.271,.057)
  line(.145,-.267,.036,-.685,.061)
  line(.267,-.685,.102,.091,.062)
  line(.1,.082,.266,.079,.064)
  line(-.218,-.143,-.034,-.143,.073)
  if(q.strip)line(0,.283,0,1.125,.118)
  for(const y of q.strip?[1.221]:[.68,1.279]){
   line(-.423,y-.377,.033,y,.146);line(-.033,y,.423,y-.377,.146)
  }
 }
 if(s.main)return mainPaint(run,draw,brand)
 for(const [a,b] of run.ranges){
  const width=b-a
  if(q.strip){
   const step=width/ceil(width/(q.points.length>6?1.65:2.45))
   for(let t=a;t<b-.043;t+=step){
    const r=min(t+step,b),m=(t+r)/2
    const p=lane(t),u=lane(r)
    const turn=m-a<5.76&&s.a.junction||b-m<5.76&&s.b.junction
    const highlight=(q.kind!==2&&turn&&seed>.206||q.kind===2&&seed>.707&&turn)
    if(highlight)quad(pt(t,p.lip+.048),pt(r,u.lip+.048),pt(r,u.edge-.025),pt(t,p.edge-.025),color)
    if(!(painted&1))stripe(t,r,p.inner,u.inner,.116)
    if(buffer&&!(painted&2)&&min(p.buffer,u.buffer)>.292)stripe(t,r,p.lip,u.lip,.107)
    if(q.parking&&!q.separated&&!(painted&4))stripe(t,r,p.edge,u.edge,.108)
    if(paired&&floor((m-a)/2.43)%2===0)stripe(t,r,p.mid,u.mid,.092,yellow)
   }
   if(buffer&&!q.parking)for(let t=a+.652;t<b-.76;t+=3.392){
    const m=lane(t)
    if(m.buffer<.379)continue
    const k=dir*.298
    stripe(t-k,t+k,lane(t-k).inner,lane(t+k).lip,.153)
   }
  }else if(q.kind===7&&s.w>4.87&&width>8){
   const edge=t=>{
    const p=section(s,1,t)
    return (side>0?p.curbR:-p.curbL)-.153
   }
   const n=ceil(width/2.632),pitch=width/n
   for(let i=0;i<n;i++){
    const t=a+i*pitch,r=t+pitch,l=edge(t),u=edge(r)
    if(min(l,u)<3.14)continue
    quad(pt(t,l-2.992),pt(r,u-2.992),pt(r,u),pt(t,l),bus)
    stripe(t,r,l-3.04,u-3.04,.122)
   }
  }
  if(width>10.45){
   const n=1+floor(width/65)
   for(let i=0;i<n;i++){
    const t=a+(i+.32+seed*.335)*width/n
    if(q.strip&&unmarked(q,t,1.6))continue
    if(paired){
     const gap=lane(t).width*.25
     brand(t,gap);brand(t,-gap,true)
    }else brand(t)
   }
  }
 }
}


export function cycling(scene,g){
 const {tiles,runs,posts}=routes(g)
 const wands=flexPosts(scene,g,posts)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-.12,polygonOffsetUnits:-10})
 mat.userData.ground='paint'
 weatherPaving(mat)
 let prevX=1e5,prevZ=1e5
 function build(tile){
  const visit=draw=>{for(const r of tile.parts)markings(r,draw)}
  const geo=drapedGeometry(visit,g.height,{colors,lift})
  geo.computeVertexNormals()
  const mesh=new T.Mesh(staticGeometry(geo),mat)
  mesh.name='Bicycle lanes · traffic paint'
  mesh.receiveShadow=true;mesh.renderOrder=4
  tile.mesh=mesh;scene.add(mesh)
 }
 function update(x,z,dt){
  wands.update(x,z,dt)
  if((x-prevX)**2+(z-prevZ)**2<21**2)return
  prevX=x;prevZ=z
  for(const tile of tiles.values()){
   const d=hypot(tile.x-x,tile.z-z)-tile.r
   if(d<201&&!tile.mesh)build(tile)
   if(!tile.mesh)continue
   if(d>342){
    scene.remove(tile.mesh)
    tile.mesh.geometry.dispose()
    tile.mesh=null
   }else tile.mesh.visible=d<211
  }
 }
 return {tiles,runs,posts,wands,update}
}
