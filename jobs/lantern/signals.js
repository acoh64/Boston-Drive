import * as T from 'three'
import {batch} from '../../architectural.js'
import {disposeObject} from '../../raceMarks.js'
import {distance} from '../common.js'

const {PI,sin,cos}=Math
const umber=0x392414,iron=0x161a23,tin=0x5d4731,gold=0xe6ab51,rim=0x99703c
const metal=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})

// A single additive falloff on the near side of each real flame. Keep the
// depth test so that a wall, the hood or a passing bus can eclipse a lamp.
function bloom(){
 const c=document.createElement('canvas')
 c.width=c.height=96
 const ctx=c.getContext('2d')
 const halo=ctx.createRadialGradient(48,48,0,48,48,48)
 for(const [t,value] of [[0,'#fff2a5'],[.19,'#ffac47c4'],[.46,'#ff791859'],[1,'#ff670100']])halo.addColorStop(t,value)
 ctx.fillStyle=halo;ctx.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false,toneMapped:false})
}
function oilLamp(B,F,x){
 const f=B.frame(x,0),light=F.frame(x,0)
 f.lathe(0,0,[[.024,-.529],[.064,-.502],[.091,-.455],[.271,-.422],
  [.292,-.394,rim],[.284,-.354,gold],[.227,-.327,tin],[.225,-.276,iron],[.191,-.26,rim]],umber,8)
 f.lathe(0,0,[[.226,.236],[.282,.276,tin],[.296,.302,gold],[.208,.341,tin],
  [.159,.409,rim],[.133,.471,tin],[.145,.502,gold],[.116,.523,tin],[.041,.546,umber]],iron,8)
 for(let k=0;k<8;k++){
  const a=k*PI*.25,b=a+PI*.25
  const p=(v,r,y)=>[r*sin(v),y,r*cos(v)]
  const vertex=(v,r,y)=>f.p(...p(v,r,y))
  f.beam(p(a,.219,-.346),p(a,.244,.245),.018,iron,5)
  f.beam(p(a,.112,.431),p(a,.113,.494),.013,iron,4)
  for(const [y,Y,c] of [[-.283,-.073,0xffca56],[-.073,.121,0xffe185],[.121,.258,0xffb938]]){
   const r=u=>.191+(u+.294)*.058
   F.poly([vertex(a,r(y),y),vertex(b,r(y),y),vertex(b,r(Y),Y),vertex(a,r(Y),Y)],c,0,null,[.866,.866,1,1])
  }
  f.beam(p(a,.224,-.294),p(b,.224,-.294),.022,tin,4)
  f.beam(p(a,.247,.233),p(b,.247,.233),.024,tin,4)
 }
 // The white-hot wick stands out even through the dark iron cage.
 for(const dir of [-1,1]){
  const u=.088*dir
  F.poly([light.p(u,-.183,.192),light.p(.137*dir,-.159,.18),
   light.p(u,.126,.192),light.p(.04*dir,-.114,.207)],0xfff9c9)
 }
 f.beam([0,.51,0],[0,.694,0],.037,iron,6)
 f.lathe(0,0,[[.061,.536],[.076,.564],[.052,.588]],gold,7)
}
function hanging(q,n){
 const site=q.sight,rack=new T.Group(),body=batch(T,metal()),luminous=metal()
 const fire=batch(T,luminous)
 const halo=bloom()
 const width=site.spread/site.size
 const f=body.frame(0,0)
 const points=n===2?[-width,width]:[0]
 rack.name=site.name+' · hanging lights'
 rack.position.set(site.x,site.y,site.z)
 rack.rotation.y=site.yaw;rack.scale.setScalar(site.size)
 f.beam([-.878,.671,0],[.878,.671,0],.042,tin,8)
 f.beam([-.882,.692,.026],[.882,.692,.026],.013,gold,5)
 for(const dir of [-1,1]){
  f.lathe(dir*.877,0,[[.017,.597],[.064,.657],[.061,.704],[.012,.761]],rim,7)
  if(site.size<=1){
   f.beam([.817*dir,.67,.003],[.817*dir,.664,-.593],.035,iron,6)
   f.beam([.817*dir,.638,-.092],[.817*dir,.33,-.421],.022,iron,5)
  }
 }
 for(const x of points){
  oilLamp(body,fire,x)
  const flare=new T.Sprite(halo)
  flare.name='Lamplight'
  flare.scale.set(1.94,1.94,1)
  flare.position.set(x,-.061,.346)
  rack.add(flare)
 }
 const metalwork=body.mesh('Brass and tin'),glass=fire.mesh('Oil flame')
 metalwork.castShadow=metalwork.receiveShadow=glass.castShadow=glass.receiveShadow=false
 rack.add(metalwork,glass)
 function glow(t,lock){
  const level=.895+.052*sin(7.5*t+site.y)+.035*sin(17.1*t+.34)
  const power=level*(.597+.631*lock)
  luminous.color.setScalar(power)
  halo.opacity=level*(.688+.255*lock)
 }
 return {rack,glow}
}
function tripod(q){
 const B=batch(T,new T.MeshLambertMaterial({vertexColors:true,emissive:0x231306,side:T.DoubleSide}))
 const f=B.frame(0,0)
 for(let i=0;i<3;i++){
  const v=PI*2*i/3
  const p=(n,h)=>[n*sin(v),h,n*cos(v)]
  f.beam(p(.394,-1.768),p(.117,-.453),.039,0x834a21,6)
  f.beam(p(.229,-1.014),p(.063,-.258),.051,rim,6)
  f.beam(p(.411,-1.749),p(.355,-1.54),.053,iron,6)
  f.beam([0,-.98,0],p(.223,-.921),.018,tin,5)
 }
 f.lathe(0,0,[[.018,-1.03],[.039,-.993],[.044,-.346],[.139,-.313],
  [.126,-.245,gold],[.036,-.228],[.039,-.043]],tin,10)
 const p=t=>[0,t*sin(q.eye.pitch),-t*cos(q.eye.pitch)]
 for(const [a,b,r,t] of [[-.356,-.288,.061,tin],[-.291,.066,.048,0xe7b364],
  [-.117,.284,.076,rim],[.192,.412,.1,0xffc053],[.377,.448,.107,iron],[.423,.461,.083,0x5380a1]]){
  f.beam(p(a),p(b),r,t,10)
 }
 for(const [k,r] of [[-.348,.061],[.466,.083]]){
  const v=(i)=>[r*sin(i*PI/5),r*cos(i*PI/5)*cos(q.eye.pitch),r*cos(i*PI/5)*sin(q.eye.pitch)].map((v,j)=>v+p(k)[j])
  for(let i=0;i<10;i++)B.poly([v(i),v(i+1),p(k)],0x6191a9)
 }
 const mount=B.mesh('Brass spyglass')
 mount.position.set(q.eye.x,q.eye.y,q.eye.z)
 mount.rotation.y=q.eye.yaw
 return mount
}
export function signals(root,stops,answers){
 const group=new T.Group()
 group.name='Midnight Ride · signal stations'
 root.add(group)
 const stations=stops.map((q,i)=>{
  const {rack,glow}=hanging(q,answers[i])
  const mount=tripod(q)
  mount.visible=rack.visible=false
  group.add(rack,mount)
  return {rack,mount,glow}
 })
 function paint(s,p){
  for(const [i,{rack,mount,glow}] of stations.entries()){
   const active=s.checkpoint===i&&!s.done
   const gap=active?distance(p,stops[i]):Infinity
   mount.visible=gap<95&&!s.scope
   rack.visible=gap<342
   if(rack.visible)glow(s.elapsed,s.scope?.lock||0)
  }
 }
 return {paint,clear(){disposeObject(group)}}
}
