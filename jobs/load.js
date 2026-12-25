import * as T from 'three'
import {moving} from '../daylight/mobility.js'
import {batch,dice} from '../architectural.js'
import {clamp} from '../roads.js'
import {disposeObject} from '../raceMarks.js'
import {label,badge,gold,gray,mint,red,white,ice} from './status.js'
import {rect} from '../panels.js'

export const cell=.45,columns=5,rows=15
const {cos,sin,PI}=Math,centering=1.325
// Dimensions in 45 cm bays. Last three columns give one valid layout,
// used when the movers come to help. Weight affects the handling.
export const manifest=[
 ['Sectional',5,2,109,0,0,0],
 ['Upright piano',3,2,248,2,2,0],
 ['Armchair',2,2,51,0,2,0],
 ['Queen bed',3,5,86,0,4,0],
 ['Dining table',4,2,93,0,9,0],
 ['Fridge',2,2,126,3,4,0],
 ['Oak desk',4,3,107,0,11,0],
 ['Book boxes',3,2,155,3,6,1]
]
export function foot(i,x=0,z=0,r=0){
 const [name,w,h,mass]=manifest[i]
 return {i,name,x,z,r,mass,w:r%2?h:w,h:r%2?w:h}
}
export function preset(i){return foot(i,...manifest[i].slice(4))}
export function fits(load,a){
 if(a.x<0||a.z<0||a.x+a.w>columns||a.z+a.h>rows)return false
 return !load.some(b=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.z<b.z+b.h&&b.z<a.z+a.h)
}
export function moveCursor(a,dx,dz,r=0){
 const q=foot(a.i,a.x+dx,a.z+dz,(a.r+r)%4)
 q.x=clamp(q.x,0,columns-q.w)
 q.z=clamp(q.z,0,rows-q.h)
 return q
}
const upholstery=0x30786e,blue=0x414f67,leather=0xbe6136,oak=0xb47848,
 bronze=0xae8157,belt=0xff7f26,iron=0x2c353e,black=0x1c1b1c,walnut=0x472e24,cream=0xf3eade
export function piece(i){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71,emissive:0x282625})
 const B=batch(T,mat),f=B.frame(0,0),box=f.block
 const w=manifest[i][1]*cell-.074,d=manifest[i][2]*cell-.074
 const u=w/2,v=d/2
 const table=(y,col)=>{
  box(0,y,0,w,.073,d,col)
  for(let s of [-1,1])for(let t of [-1,1])box((u-.096)*s,0,(v-.082)*t,.096,y,.104,walnut)
 }
 let h
 if(i===0||i===2){
  const sofa=i===0,r=sofa?upholstery:leather,c=sofa?0x438f82:0xc67449
  const n=sofa?3:1,a=(w-.251)/n
  table(.092,r)
  box(0,.126,0,w,.224,d,r)
  for(let s of [-1,1]){
   box((u-.058)*s,.348,0,.121,.291,d,r)
   box((u-.058)*s,.636,.012,.127,.057,d-.027,c)
   box((u-.06)*s,.354,v,.119,.29,.017,bronze)
  }
  for(let j=0;j<n;j++){
   const x=(j-n*.5+.5)*a
   box(x,.33,.079,a-.009,.142,d-.138,c)
   box(x,.371,-v+.124,a-.007,.455,.248,r)
   box(x,.822,-v+.12,a-.023,.025,.217,c)
   for(const k of [-1,1])f.lathe(x+.106*k,-.135,[[.017,.614],[.017,.642],[0,.643]],bronze,8)
   if(n===3&&j!==1){
    const pp=B.frame(x+(j-1)*.063,.109,cos(.587),sin(.587)*(j-1))
    pp.block(0,.453,0,.378,.137,.353,j?0xe0b965:0xece0c3)
    for(let k=-2;k<=2;k++)pp.block(k*.067,.589,0,.022,.006,.34,j?0xa64331:0xb7854e)
   }
  }
  h=.856
 }else if(i===1){
  box(0,.066,-.132,w,1.075,d-.264,walnut)
  box(0,1.145,-.126,w,.063,d-.25,black)
  box(0,1.194,-.128,w-.068,.019,d-.312,0x353234)
  box(0,.627,.251,w,.109,.291,black)
  for(let j=-21;j<=21;j++){
   const x=j*.0285
   box(x,.734,.27,.0261,.037,.231,cream)
   if((j+21)%7!==2&&(j+21)%7!==6)box(x+.011,.765,.219,.014,.021,.135,black)
  }
  for(const side of [-1,1]){
   box(side*(u-.041),.031,.316,.064,.799,.073,walnut)
   box(side*(u-.043),.047,-.334,.071,.147,.071,walnut)
   for(let z of [.311,-.31])f.lathe(side*(u-.045),z,[[.034,0],[.034,.059],[0,.061]],bronze,8)
  }
  box(0,.865,.161,.376,.009,.017,bronze)
  box(0,1.214,-.323,w-.096,.004,.013,bronze)
  h=1.222
 }else if(i===3){
  box(0,0,0,w,.212,d,blue)
  box(0,.207,0,w,.266,d,cream)
  box(0,.392,.137,w+.003,.127,d-.332,0x96adc1)
  for(const k of [-1,1])box(k*.307,.46,-.859,.589,.121,.352,0xfaf6ee)
  box(0,.482,.575,w,.067,.883,0x485889)
  for(let j=0;j<10;j++)box(0,.548,.144+j*.081,w,.008,.017,j%3===0?cream:0x7082a2)
  for(let j=0;j<14;j++)box(j*.087-.558,.558,1.031,.014,.013,.072,0xa5947c)
  h=.586
 }else if(i===4||i===6){
  table(.68,oak)
  for(let j=-2;j<=2;j++)box(0,.75,j*d/5,w-.019,.009,d/5-.006,j%2?0xb87b42:0xbe864d)
  if(i===6){
   box(-u+.327,.055,0,.509,.631,d-.169,bronze)
   for(let j=0;j<3;j++){
    box(-u+.327,.088+j*.19,v-.067,.461,.177,.048,oak)
    box(-u+.327,.162+j*.19,v-.032,.132,.016,.027,black)
   }
   box(0,.749,-v+.146,w,.474,.259,walnut)
   for(let j=0;j<5;j++)box((j-2)*.341,.897,-v+.184,.307,.226,.248,bronze)
   box(0,1.212,-v+.142,w,.066,.283,oak)
   box(.382,.768,.188,.485,.015,.456,0x41564c)
   h=1.285
  }else h=.76
 }else if(i===5){
  box(0,.024,-.029,w,1.727,d-.069,0xb2babe)
  box(0,1.744,-.043,w,.037,d-.118,0xdbd9cf)
  for(const s of [-1,1]){
   box(.204*s,.053,v-.035,.397,1.727,.067,0x848c90)
   box(.207*s,.057,v-.011,.386,1.707,.052,0xe1e1d8)
   box(.067*s,.556,v+.05,.027,.912,.052,iron)
  }
  box(-.234,.93,v+.013,.201,.338,.061,black)
  for(let j=0;j<12;j++)box((j-5.5)*.044,1.782,-.261,.027,.006,.148,metallic(j))
  h=1.793
 }else{
  const r=dice(7713)
  for(let a=-1;a<=1;a++)for(let b of [-1,1]){
   const x=a*.427,z=b*.206
   for(let j=0;j<(a===b?2:3);j++){
    const y=j*.381
    box(x,y,z,.416,.375,.401,r()<.52?0xc4935a:0xdfab6c)
    box(x,y+.373,z,.057,.008,.402,0xebd8a5)
    box(x,y+.239,z+.202,.057,.136,.003,0xebd8a5)
    box(x-.118,y+.375,z-.048,.118,.006,.101,cream)
    for(let k=-2;k<3;k++)box(x-.119,y+.382,z-.056+.016*k,.077*r()+.011,.002,.006,iron)
   }
  }
  h=1.153
 }
 const mesh=B.mesh('Moving day · '+manifest[i][0])
 const straps=batch(T,mat),q=straps.frame(0,0)
 for(const s of [-1,1]){
  const x=s*(u*.677)
  for(let k of [-1,1])q.block(x,0,k*(v+.01),.046,h,.012,belt)
  q.block(x,h+.009,0,.046,.012,d+.032,belt)
  q.block(x,h+.019,.111,.064,.024,.13,iron)
  q.block(x,h+.034,.132,.047,.022,.093,0xb8bdc3)
 }
 const bands=straps.mesh('Ratchet straps')
 mesh.add(bands);bands.visible=false
 const shade=new T.Mesh(new T.PlaneGeometry(w+.058,d+.064),new T.MeshBasicMaterial({color:0x251906,transparent:true,opacity:.438,depthWrite:false}))
 shade.position.y=.005;shade.rotation.x=-PI/2;shade.castShadow=false
 mesh.add(shade)
 return {mesh,bands,h}
}
function metallic(j){return j%2?iron:0x535e60}
function floor(){
 const grid=new T.Group(),B=batch(T,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 const f=B.frame(0,0),w=cell*columns,h=cell*rows
 for(let i=0;i<=columns;i++)f.block((i-columns/2)*cell,0,0,.017,.004,h,0xf2ce8b)
 for(let i=0;i<=rows;i++)f.block(0,0,(i-rows/2)*cell,w,.005,.014,0xf2ce8b)
 grid.add(B.mesh('Cargo bays'))
 grid.position.set(0,1.011,centering)
 return grid
}
function halo(){
 const frame=new T.Group(),mat=new T.MeshBasicMaterial({color:0x92fbb6,depthTest:false,depthWrite:false,transparent:true})
 for(let sign of [-1,1]){
  const x=new T.Mesh(new T.BoxGeometry(1,.015,.037),mat),z=new T.Mesh(new T.BoxGeometry(.025,.015,1),mat)
  x.renderOrder=z.renderOrder=12
  frame.add(x,z)
  x.position.z=sign*.5;z.position.x=sign*.5
 }
 return {frame,mat}
}
export function bay(root,g,van){
 const items=manifest.map((_,i)=>piece(i)),grid=floor(),edge=halo()
 const deck=new T.Group()
 deck.add(grid,edge.frame);van.root.add(moving(deck))
 for(const q of items){root.add(q.mesh);q.mesh.visible=false}
 const atBay=(q,a)=>{
  q.mesh.rotation.y=-a.r*PI/2
  q.mesh.position.set((a.x+.5*a.w-.5*columns)*cell,1.023,centering+(a.z+.5*a.h-.5*rows)*cell)
 }
 function show(s,curb=false){
  const take=s.checkpoint*2
  const shift=s.packing
  deck.visible=shift;van.roof.visible=!shift
  edge.frame.visible=shift
  for(const [i,q]of items.entries()){
   const {mesh,bands}=q
   mesh.visible=false
   const active=shift&&i===s.load.length
   const a=active?s.cursor:s.load[i]
   if(a&&shift){
    deck.add(mesh);mesh.visible=true;atBay(q,a)
    const mat=mesh.material
    bands.visible=!active
    mat.emissive.setHex(active?s.valid?0x486443:0xac231c:0x363331)
    mat.color.setScalar(active?1.358:.778)
    if(active){
     edge.frame.position.copy(mesh.position)
     edge.frame.position.y=2.226
     edge.frame.scale.set(cell*a.w,1,cell*a.h)
     edge.mat.color.set(s.valid?0x62ffa2:0xff4532)
     mesh.position.y+=s.valid?.189:1.912
    }
   }else if(!shift&&curb&&i>=take&&i<take+2){
    const {wait,yaw,sideOfStreet}=s.q
    const d=(1-2*(i-take))*1.917
    const x=wait.x-sin(yaw)*d+cos(yaw)*sideOfStreet*.157
    const z=wait.z-cos(yaw)*d-sin(yaw)*sideOfStreet*.157
    root.add(mesh)
    mesh.visible=true;bands.visible=false
    mesh.position.set(x,g.height(x,z)+.174,z)
    mesh.rotation.y=yaw+PI/2*sideOfStreet
   }
  }
 }
 function camera(cam){
  // A long lens keeps tall furniture over its true footprint. Clip
  // anything above the eaves, including overhanging street trees.
  const y=36.5
  cam.position.set(0,y,centering+.29).applyQuaternion(van.root.quaternion).add(van.root.position)
  cam.quaternion.copy(van.root.quaternion);cam.rotateX(-PI/2)
  cam.fov=15.956;cam.near=y-4.918;cam.updateProjectionMatrix()
 }
 function clear(){
  for(const q of items)disposeObject(q.mesh)
  disposeObject(deck)
 }
 return {show,camera,clear}
}
export function loadMeter(c,s){
 const ink='#142231',l=s.load.length
 rect(c,0,0,600,214,'#0c1b2def',24)
 const item=s.cursor
 const col=s.packing?s.valid?mint:red:ice
 if(s.packing){
  label(c,'LOAD '+(l+1)+' / 8',24,33,26,col,172)
  label(c,item.name+'   '+item.w+' × '+item.h,24,77,39,white,358)
  label(c,'Q   Rotate      X   Undo',24,131,29,gray,337)
  label(c,'H   Hire help   +15 s',24,174,29,gold,337)
 }else{
  label(c,l<8?'NEXT PICKUP':'FINAL STOP',24,36,24,gold)
  const txt=l===8?'Unload everything':manifest[l][0]+' + '+manifest[l+1][0]
  label(c,txt,24,81,35,white,353)
  label(c,l+' / 8   ·   '+s.kg+' kg',24,129,31,mint,339)
  label(c,'Penalties   +'+s.penalty+' s',24,174,26,gray)
 }
 // Forward end at the left. Always show what is already strapped.
 const scale=12
 for(let j=0;j<5;j++)for(let k=0;k<15;k++)rect(c,397+scale*k,62+scale*j,10,10,'#3c5062',1)
 for(let i=0;i<s.load.length;i++){
  const {x,z,w,h}=s.load[i]
  rect(c,397+scale*z,62+scale*x,scale*h-2,scale*w-2,i%2?mint:ice,3)
 }
 if(s.packing){
  const {x,z,w,h}=item
  rect(c,397+scale*z,62+scale*x,scale*h-2,scale*w-2,s.valid?gold:red,2)
 }
 badge(c,s.packing?s.valid?'FITS':'BLOCKED':s.kg+' KG',420,142,col,134)
 label(c,s.packing?'LAYOUT':'CARGO BAY',486,34,22,gray,162,'center')
}
