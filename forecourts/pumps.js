import * as T from 'three'
import {batch} from '../architectural.js'
import {staticGeometry} from '../staticBuffers.js'
import {palette} from './art.js'

const ink=0x1e2225,chrome=0xa9b1b4,white=0xf4f3ed,graphite=0x4c565a
const {sin,cos,PI}=Math
// Local Z follows the lane. The two faces on each dispenser are readable
// independently. A dry-break coupling at the top carries the hanging hose.
function hose(f,side){
 const points=[
  [.25,1.976,.68],[.26,1.945,.806],[.27,1.805,.901],[.283,1.411,.961],
  [.315,.873,.986],[.339,.487,.933],[.362,.335,.798],[.425,.326,.639],
  [.491,.445,.534],[.508,.688,.467],[.512,.978,.45]
 ].map(([a,y,d])=>new T.Vector3(a*side,y,d*side))
 const samples=new T.CatmullRomCurve3(points).getPoints(22)
 for(let j=1;j<samples.length;j++)f.beam(samples[j-1].toArray(),samples[j].toArray(),.021,j<4?graphite:0x18191b,6)
 f.beam([.25*side,1.98,.68*side],[.26*side,1.94,.805*side],.036,chrome,7)
}
function equipment(B,S,art){
 const f=B.frame(0,0)
 f.block(0,.143,0,.708,.101,1.334,graphite)
 f.block(0,.765,0,.722,.056,1.288,chrome)
 f.block(0,1.73,0,.753,.045,1.34,chrome)
 for(const side of [-1,1]){
  f.block(0,.817,.612*side,.664,.93,.122,chrome)
  f.block(0,.858,.681*side,.405,.741,.045,ink)
  for(let i=0;i<5;i++)f.block(0,1.388+.037*i,.71*side,.357,.017,.022,graphite)
  hose(f,side)
  const q=B.frame(0,0,0,-side)
  q.block(0,.8,.352,1.12,.93,.064,graphite)
  q.block(.015,.971,.394,.673,.762,.053,ink)
  art.put(S,'screen',q,.015,1.003,.424,.625,.697)
  q.block(.033,.774,.436,.713,.219,.085,chrome)
  art.put(S,'grade',q,.033,.797,.481,.673,.183)
  q.block(-.45,1.016,.387,.198,.511,.058,ink)
  q.block(-.45,1.088,.42,.142,.294,.041,0x0f1115)
  // Handle, trigger, silver spout and nozzle holster.
  q.beam([-.45,.975,.512],[-.45,1.184,.547],.037,ink,7)
  q.beam([-.45,1.179,.547],[-.45,1.387,.466],.059,0x302c2a,8)
  q.beam([-.45,1.393,.466],[-.45,1.445,.414],.022,chrome,6)
  q.beam([-.45,1.214,.545],[-.45,1.188,.43],.014,0xe8bd37)
  q.beam([-.45,1.037,.526],[-.45,1.057,.435],.014,graphite)
  q.block(.46,1.42,.394,.133,.208,.044,chrome)
  q.panel(.46,1.472,.419,.09,.068,0x6bff74,16)
  // Louvered base, fasteners and compliance sticker.
  for(let i=0;i<4;i++)q.block(.305,.273+i*.026,.356,.363,.012,.011,ink)
  q.block(0,.708,.352,1.26,.021,.014,graphite)
  art.put(S,'warning',q,-.302,.468,.362,.389,.152)
  for(const side of [-1,1])q.block(.574*side,.297,.353,.021,.388,.009,chrome)
 }
}

// The high-detail hardware for all brands uses two shared draw calls.
// Only the transforms change as forecourts enter and leave the near set.
export function equipmentPool(scene,mat,art){
 const B=batch(T,mat),S=batch(T,art.material)
 equipment(B,S,art)
 const body=B.mesh('Hoses · keypads · handles'), decals=S.mesh('Card readers · grades')
 let meshes=[],capacity=0
 function allocate(n){
  for(const mesh of meshes){scene.remove(mesh);mesh.dispose()}
  capacity=Math.max(32,n*2)
  meshes=[body,decals].map(src=>{
   const m=new T.InstancedMesh(staticGeometry(src.geometry),src.material,capacity)
   m.name='Fuel | '+src.name
   m.castShadow=m.receiveShadow=src===body
   m.userData.sunCaster=src===body?1:0
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.matrixAutoUpdate=false
   scene.add(m)
   return m
  })
 }
 const matrix=new T.Matrix4()
 return sites=>{
  let n=0
  for(const s of sites)n+=s.equipment.length
  if(n>capacity)allocate(n)
  for(const mesh of meshes){
   let j=0
   for(const site of sites)for(const p of site.equipment){
    matrix.makeRotationY(-p.a).setPosition(p.x,p.y,p.z)
    mesh.setMatrixAt(j++,matrix)
   }
   mesh.visible=n>0;mesh.count=n
   if(!n)continue
   mesh.instanceMatrix.needsUpdate=true
   mesh.computeBoundingSphere()
  }
 }
}

// The Main Street site drops 44 cm over one long island. Follow the
// grade under each pump while keeping dispensers and bollards upright.
function base(B,f,p,g,datum){
 const r=.671,end=p.length*.5-r
 const y=z=>{
  const [X,,Z]=f.p(0,0,z)
  return g.height(X,Z)-datum
 }
 const top=0xb9b7ad,edge=0xa49f93
 const P=(a,z,h=.16)=>f.p(a,h+y(z),z)
 function side(a,z,b,d){
  for(const [lo,hi,tone]of [[-.12,.079,edge],[.079,.124,0xf9c842],[.124,.16,edge]]){
   B.poly([P(a,z,lo),P(b,d,lo),P(b,d,hi),P(a,z,hi)],tone)
  }
 }
 for(const s of [-1,1]){
  const z=s*end
  const tip=k=>[r*sin(k*PI/6),z+s*r*cos(k*PI/6)]
  for(let k=-3;k<3;k++){
   const A=tip(k),D=tip(k+1)
   B.poly([P(0,z),P(...A),P(...D)],top)
   side(...A,...D)
  }
  for(let k=0;k<2;k++){
   const a=z*k*.5,b=a+z*.5
   B.poly([P(-r,a),P(r,a),P(r,b),P(-r,b)],top)
   for(const u of [-r,r])side(u,a,u,b)
  }
 }
}

export function island(ctx,p,i,number){
 const {B,S,g,art,padHeight,site,detail}=ctx
 const {u,v}=p
 const [x,z]=p.at(i,0)
 const datum=g.height(x,z),f=B.frame(x,z,u,v,datum)
 const [paint,trim,band,lower,ratio]=palette[site.lot.brand]
 const pillar=p.pumps.length===1?.77:0
 if(!detail){
  base(B,f,p,g,datum)
  if(p.roof){
   const h=padHeight-datum
   f.block(0,.14,pillar,.487,h-.136,.482,0xeae9e1)
   f.block(0,.13,pillar,.553,.668,.536,lower)
   f.block(0,.816,pillar,.504,.059,.505,band)
   f.block(0,h-.193,pillar,.717,.194,.694,0xc3c1ba)
  }
 }
 for(const side of [-1,1]){
  const end=side*(p.length*.5-.347)
  const at=p.at(i,end)
  const post=B.frame(...at,u,v,g.height(...at))
  if(!detail){
   post.lathe(0,0,[[.101,.135],[.092,.853],[.091,.94,0x2d302d],[.091,1.041],[.054,1.08],[.002,1.094]],0xf0bc25,8)
   if(p.roof){
    const face=B.frame(x,z,side*u,side*v,datum)
    face.block(0,2.903,pillar*side+.281,.593,.519,.073,lower)
    art.put(S,'bay'+(side<0?number+1:number),face,0,2.94,pillar*side+.324,.458,.426)
   }
  }else{
   post.lathe(0,0,[[.14,.127],[.14,.183],[.084,.191]],graphite,8)
   if(p.roof){
    const q=B.frame(x,z,side*v,-side*u,datum)
    const center=-side*pillar
    q.block(center,2.2,.253,.351,.297,.045,graphite)
    art.put(S,'warning',q,center,2.233,.279,.312,.193)
    q.block(center,2.52,.253,.142,.141,.055,0xe3bd2e)
    q.block(center,2.548,.294,.076,.08,.048,0xbc222c)
   }
  }
 }
 if(detail&&p.pumps.length===2){
  // Stainless waste can, squeegee bucket and a dry chemical extinguisher.
  f.lathe(.424,.221,[[.176,.153],[.194,.716],[.202,.764,graphite],[.14,.856],[.077,.855,ink]],0x606364,9)
  f.block(.428,.839,.22,.144,.013,.142,ink)
  f.block(-.42,.407,-.234,.334,.334,.49,graphite)
  f.block(-.42,.734,-.234,.345,.048,.505,ink)
  f.beam([-.401,.702,-.252],[-.422,1.128,-.201],.022,0xd4b751)
  f.block(-.422,1.117,-.201,.044,.047,.293,ink)
  f.lathe(-.337,.045,[[.071,1.065],[.079,1.099],[.079,1.501],[.033,1.551],[.023,1.626,chrome]],0xc9222a,9)
  f.block(-.337,1.586,.067,.056,.041,.161,ink)
  f.block(-.414,1.212,.045,.012,.185,.103,white)
 }
 if(detail)return
 for(const j of p.pumps){
  const [X,Z]=p.at(i,j)
  const y=g.height(X,Z),pump=B.frame(X,Z,u,v,y)
  site.equipment.push({x:X,y,z:Z,a:p.a})
  pump.block(0,.078,0,.698,.695,1.286,lower)
  pump.block(0,.773,0,.703,.97,1.287,0x43494c)
  pump.block(0,1.744,0,.758,.321,1.444,paint)
  pump.block(0,2.066,0,.781,.05,1.47,trim)
  pump.block(0,2.116,0,.707,.073,1.335,0x777975)
  for(const side of [-1,1]){
   const face=B.frame(X,Z,v*side,-u*side,y)
   face.panel(0,1.774,.383,1.409,.039,band,32)
   art.put(S,site.lot.brand,face,0,1.821,.387,.232*ratio,.232)
  }
 }
}
