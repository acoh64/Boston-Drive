import {numbered,reverse,street,target} from './common.js'
import {course} from '../course.js'
import {dice} from '../architectural.js'
import {saverNames} from './savers.js'
import * as T from 'three'
import {vehicle} from '../traffic.js'
import {stance} from '../relief.js'

const {hypot,abs,round}=Math
export const space={length:7.9,width:2.89}
function smoothLoop(points){
 // Round each block corner with a ten-metre quadratic. Leave a straight
 // through the join so the first and last tangents also agree.
 const route=[]
 for(const [i,[x,z]]of points.entries()){
  const run=([a,b])=>{
   const l=10.7/hypot(a-x,b-z)
   return [x+(a-x)*l,z+(b-z)*l]
  }
  const [a,b]=run(points.at(i-1)),[u,v]=run(points[(i+1)%points.length])
  for(let j=0;j<=9;j++){
   const q=j/9,t=1-q
   route.push([a*t*t+2*q*t*x+q*q*u,b*t*t+2*q*t*z+q*q*v])
  }
 }
 return course([...route,route[0]])
}

export function snowGrid(g,seed){
 const rand=dice(seed+34561),pick=a=>a[Math.floor(a.length*rand())]
 const north=numbered(g,14100,14101,14102,14103,14104,14105,14106)
 const edges=[[13865],[13907],[13922],[13923,13924,13925],[13975],[13974],[13934],[13935,13936]]
 const streets=['Fourth','Fifth','Sixth','Seventh']
 const banks=[],bays=[],savers=[],cars=[]
 const answer=(seed>>>5)%4
 const lanes=[smoothLoop([[3267,2229],[3265,2137],[3094,2139],[3100,2418],[3270,2413]]),
  smoothLoop([[3267,2229],[3265,2137],[3430,2133],[3436,2410],[3270,2413]])]
 for(const [i,ids]of edges.entries()){
  const road=numbered(g,...ids),k=i>>1
  const path=road.points[0].x<road.points.at(-1).x?road:course(road.points.slice().reverse())
  const served=(seed>>k&1)===(i&1),dir=k<2?1:-1
  const streetName='East '+streets[k]+' Street'
  const d=round(path.length*.49)+pick([-17,0,16])
  const q=path.sample(d,dir*2.487,4),pos=dir>0?q:reverse(q)
  const spot={...pos,d,path,dir,street:streetName,short:'E '+streets[k],index:k,empty:served&&k===answer,visible:false,west:!(i%2)}
  if(served){
   spot.target=target(street(g,pos.x,pos.z,streetName),'Check '+spot.short)
   bays.push(spot)
  }
  function save(at,type){
   savers.push({...at,type,halfWidth:.5,halfLength:.476,age:0})
  }
  const type=k===1?0:(k+1+(seed>>6)%7)%8
  if(!spot.empty)save(pos,served?type:pick([1,4,7,3]))
  spot.item=saverNames[type]
  banks.push({path})
  // Keep the plow lane clear. At 6.7 m pitch the two bumpers leave
  // a little more space than the 7.9 m painted box.
  for(let j=-13;j<=13;j++){
   if(!j)continue
   const at=d+6.73*j
   if(at<14.7||at>path.length-14.7)continue
   const p=path.sample(at,dir*2.558,3)
   const a=dir<0?reverse(p):p
   if(abs(j)>1&&rand()<.158)save(a,pick([0,1,2,3,4,5,6,7]))
   else cars.push({...a,halfWidth:.934,halfLength:2.36,wagon:rand()>.479})
  }
 }
 for(const j of [14100,14101,14102,14105,14106]){
  banks.push({path:numbered(g,j),w:6.742,from:12})
 }
 const start=north.sample(17,1.993,4)
 return {start,banks,bays,cars,savers,lanes,answer,north}
}


// Cars buried along eight blocks in two batches. Let a little of the
// powder collect on the tops of mirrors, window sills and hoods.
export function buried(g,root,cars){
 const rnd=dice(1337)
 const paint=[0x374a63,0x8b2924,0xacb2b1,0xece7d9,0x283140,0x292829,0x304f44,0x707d88]
 for(const k of [0,1]){
  const geo=vehicle(k)
  const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.091,roughness:.485,side:T.DoubleSide})
  const rows=cars.filter(c=>c.wagon===!!k)
  const mesh=new T.InstancedMesh(geo,mat,rows.length),d=new T.Object3D()
  const tint=[]
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec3 winterPaint;\n'+shader.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    float flakes = sin(position.x*110.+position.y*2.)*cos(position.z*182.);
    vec3 paint = mix(color.rgb,winterPaint,step(.5,color.a));
    float snow = smoothstep(.34,.73,normal.y + flakes*.27) * smoothstep(.52,1.17,position.y);
    vColor=vec4(mix(paint,vec3(.812,.849,.902)*(.944+.075*flakes),snow),1.);
   `)
  }
  for(const [i,c]of rows.entries()){
   const pose=stance(g.height,c.x,c.z,c.yaw)
   d.position.set(c.x,pose.y+.021,c.z);d.rotation.set(pose.pitch,c.yaw,pose.bank,'YXZ');d.updateMatrix()
   mesh.setMatrixAt(i,d.matrix)
   tint.push(...new T.Color(paint[Math.floor(rnd()*paint.length)]).toArray())
  }
  geo.setAttribute('winterPaint',new T.InstancedBufferAttribute(new Float32Array(tint),3))
  mesh.name='Southie · curbside parking';mesh.receiveShadow=true
  root.add(mesh)
 }
}
