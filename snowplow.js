import * as T from 'three'
import {moving} from './daylight/mobility.js'
import {cab,truckWheel} from './freight.js'
import {batch,dice} from './architectural.js'
import {lightBar} from './rescue.js'
import {panelAtlas,ink,rect} from './panels.js'
import {passenger} from './passengers.js'
import {truckShadow} from './contact.js'
import {stance} from './relief.js'

const {cos,sin,PI}=Math
const black=0x232733,orange=0xe56e20,white=0xf2f4ec,yellow=0xf6aa16,steel=0x9fa5a6,shadow=0x64646b
function blade(B){
 // Concave moldboard with the discharge corner kicked back. Build the two
 // skins around a curled lip and a replaceable steel cutting edge.
 const a=.368,f=B.frame(.027,-6.634,cos(a),sin(a))
 const section=[[.008,-.208],[.134,-.086],[.298,.038],[.484,.107],[.683,.113],[.89,.052],[1.021,-.035],[1.114,-.194]]
 for(let j=1;j<section.length;j++){
  const [y,z]=section[j-1],[Y,Z]=section[j]
  for(let k=0;k<2;k++){
   const u=k*.101,v=1.817
   B.poly([f.p(-v,y,z+u),f.p(v,y,z+u),f.p(v,Y,Z+u),f.p(-v,Y,Z+u)],k?0xd3770b:j===1?shadow:yellow,0,null,k?.89:1)
   for(const s of [-1,1])B.poly([f.p(v*s,y,z),f.p(v*s,y,z+.101),f.p(v*s,Y,Z+.101),f.p(v*s,Y,Z)],yellow)
  }
 }
 f.block(0,1.089,-.131,3.708,.083,.136,black)
 for(let i=-4;i<=4;i++){
  const x=i*.404
  f.block(x,.174,.238,.064,.845,.172,orange)
  f.beam([x,.063,-.165],[x,.061,-.18],.026,black)
  f.block(x,1.098,-.205,.252,.063,.018,i%2?white:0xc7341f)
 }
 for(let i of [-1,1]){
  f.beam([i*1.77,.978,.061],[i*1.813,1.789,.064],.018,orange)
  f.beam([i*1.81,1.622,.063],[i*1.813,1.799,.064],.023,white)
 }
 const u=B.frame(0,0)
 for(const i of [-1,1]){
  u.beam([i*.455,.367,-5.227],[i*.705,.433,-6.21+i*.27],.109,black)
  u.beam([i*.19,1.18,-5.629],[i*.51,.528,-6.27+i*.24],.033,steel)
  u.beam([i*.69,.707,-5.482],[i*.849,1.44,-5.666],.052,black)
  u.block(i*.845,1.382,-5.655,.363,.24,.227,black)
  u.block(i*.845,1.399,-5.772,.294,.193,.034,0xffedba)
 }
 u.block(0,.586,-5.483,1.783,.258,.244,black)
 u.block(0,.565,-5.585,.31,.738,.287,black)
 u.block(0,1.17,-5.666,.338,.178,.309,yellow)
 u.block(0,1.396,-5.674,1.471,.09,.116,black)
}
function hopper(B,art){
 const f=B.frame(0,0),block=f.block
 const logo=art.plate('department',401,150,(c,w,h)=>{
  rect(c,0,0,w,h,'#15344e',9)
  ink(c,'BOSTON',w/2,55,102,379,'#fbfaf0','900')
  ink(c,'P U B L I C   W O R K S',w/2,117,38,373,'#fdce43','700')
 })
 const tail=art.plate('back',322,157,(c,w,h)=>{
  rect(c,0,0,w,h,'#ffbf26')
  rect(c,6,6,w-12,h-12,'#2c2c31')
  rect(c,11,11,w-22,h-22,'#ffbf26')
  ink(c,'STAY BACK',w/2,47,52,280,'#151a1e','900')
  ink(c,'100 FEET',w/2,108,61,280,'#151a1e','900')
 })
 block(0,.377,-.172,1.674,.602,5.384,black)
 block(0,.918,.01,2.343,.146,4.711,shadow)
 for(let s of [-1,1]){
  const side=B.frame(0,0,0,-s)
  block(.944*s,.876,-.962,.454,.136,2.185,orange)
  block(1.062*s,.193,.024,.51,.609,.071,black)
  block(1.062*s,.172,1.923,.51,.641,.087,black)
  for(let i=0;i<12;i++)block(1.187*s,.935,-2.025+i*.37,.025,.065,.34,i%2?white:0xdd1d25)
  block(.921*s,.35,-1.595,.393,.514,1.23,steel)
  for(let z of [-1.91,-1.283])block(.94*s,.338,z,.39,.578,.077,black)
  block(1.016*s,1.061,-.044,.251,1.106,4.578,steel)
  block(1.05*s,2.113,-.037,.299,.133,4.679,orange)
  for(let k=0;k<6;k++)block(1.137*s,1.077,k*.864-2.167,.082,1.093,.068,shadow)
  for(let z of [-2.311,2.214])block(0,1.086,z,2.219,1.144,.104,steel)
  logo(side,3.277*s,.685,1.044,.722,.287)
  logo(side,.411*s,1.375,1.179,.769,.298)
  const u=[.404*s,1.735,-2.481],v=[1.188*s,2.688,-2.481]
  B.poly([u,v,[v[0],v[1],2.288],[u[0],u[1],2.307]],orange)
  block(s*1.163,2.634,0,.136,.114,4.782,yellow)
  for(let k=0;k<6;k++)f.beam([s*.707,2.096,-1.936+.788*k],[s*1.197,2.652,-1.936+.788*k],.039,0x963b15)
  block(s*.926,1.044,2.294,.251,.883,.239,black)
  for(let k=0;k<3;k++)f.beam([s*.929,1.215+.254*k,2.396],[s*.929,1.215+.254*k,2.435],.088,k===2?yellow:0xe12c1b,12)
  block(.874*s,.493,2.342,.56,.146,.847,steel)
  block(s*1.018,.51,2.778,.182,.081,.031,0xce2d25)
 }
 f.block(0,1.291,2.143,1.49,1.383,.272,orange)
 f.block(0,.473,2.478,.502,1.536,.386,black)
 f.block(0,.638,2.572,.719,.991,.282,orange)
 f.block(0,1.55,2.661,1.272,.687,.107,shadow)
 tail(f,0,1.604,2.722,1.191,.559)
 f.lathe(0,2.663,[[.445,.298],[.461,.355],[.13,.398],[.098,.63]],shadow,16)
 for(let i=0;i<9;i++)f.block(.364*sin(i*2*PI/9),.313,2.663+.364*cos(i*2*PI/9),.071,.122,.063,orange)
 for(let i=0;i<7;i++){
  f.lathe(0,-1.843+i*.608,[[.955,2.365],[.828,2.618],[.45,2.79],[.04,2.899]],0xdbd5c6,11)
 }
 passenger(B,f,-.479,1.547,-2.923,35,{size:.887,coat:0xf6a926,cap:0x223246,shorts:false})
}
export function plowModel(){
 const model=new T.Group(),shell=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.194,roughness:.47})
 const B=batch(T,shell),G=batch(T,new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.323,depthWrite:false,side:T.DoubleSide}))
 const art=panelAtlas(512,{lit:true})
 cab(B,G,orange);blade(B);hopper(B,art)
 model.add(B.mesh('Public Works · salt spreader and plow'),G.mesh('Glass'))
 art.finish(model,'Public Works livery')
 for(const [z,dual] of [[-4.31,false],[.984,true]]){
  const wheel=truckWheel(shell,dual)
  for(const s of [-1,1]){
   const obj=new T.Mesh(wheel,shell)
   obj.position.set((dual?1.092:.961)*s,.444,z)
   obj.name='Tire';if(s<0)obj.rotation.y=PI
   model.add(obj)
  }
 }
 model.position.z=2.227
 return model
}

// The spray follows the plow, including its current pitch and bank.
// In local coordinates the blade spills on the passenger side.
function snowThrow(root){
 const r=dice(1397),n=205,coords=new Float32Array(n*3)
 const bits=Array.from({length:n},()=>[r(),r(),r(),r()])
 const geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr)
 const points=new T.Points(geo,new T.PointsMaterial({size:.145,color:0xe8effc,opacity:.637,transparent:true,depthWrite:false}))
 points.frustumCulled=false;root.add(points)
 return t=>{
  for(let i=0;i<n;i++){
   const [a,b,h,l]=bits[i],v=(a+t*(.87+l))%1
   if(i<149)attr.setXYZ(i,1.27+h*.46+v*(.39+1.31*b),.253+h*.341+(2+3*l)*v*(1-v),-4.23+v*(1.92+3.5*b))
   else attr.setXYZ(i,(b-.5)*v*3.77,.422*(1-v*v),4.985+v*(.53+1.61*l))
  }
  attr.needsUpdate=true
 }
}
export function plow(head,g,scene){
 const mesh=head.clone(),root=new T.Group(),tires=mesh.children.filter(o=>o.name==='Tire')
 root.name='South Boston · snowplow'
 root.add(moving(mesh));scene.add(root)
 const lights=lightBar(root,2.441,[0xff831a,0xffad18],1.499,-.838)
 const shadow=truckShadow(root,4.761,12.052),snow=snowThrow(root)
 const body={x:0,z:0,yaw:0,halfLength:4.415,halfWidth:1.168}
 const scoop={x:0,z:0,yaw:0,halfLength:.19,halfWidth:1.806}
 // The blade angle is applied about the point under the light frame.
 function where(p){
  Object.assign(body,p)
  scoop.x=p.x-4.396*sin(p.yaw)+.027*cos(p.yaw)
  scoop.z=p.z-4.396*cos(p.yaw)-.027*sin(p.yaw)
  scoop.yaw=p.yaw-.368
 }
 function draw(t,d,at,moving=true){
  const {x,z,yaw}=body
  const dist=Math.hypot(x-at.x,z-at.z)
  root.visible=dist<188&&!g.under
  if(!root.visible)return
  const q=stance(g.height,x,z,yaw,5.294,2.131)
  root.position.set(x,q.y,z)
  root.rotation.set(q.pitch,yaw,q.bank,'YXZ')
  if(dist<80){
   for(const wheel of tires)wheel.rotation.x=-d/.444
   if(moving)snow(t)
   shadow(g.height,0)
  }
  lights(t)
 }
 return {root,body,scoop,where,draw}
}
