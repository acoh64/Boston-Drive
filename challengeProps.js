// One batch per prop. Models, finish markers and materials only live while
// the corresponding challenge is loaded. Vehicle front is local -Z.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {vehicle} from './traffic.js'
import {stance} from './relief.js'

const ink=0x1b2532,white=0xfffaf0,red=0xe22238,amber=0xffac18,orange=0xff5a1c,silver=0xa6b1b7
const half=Math.PI/2

function model(draw){
 const positions=[],colors=[],c=new T.Color
 function part(geo,color,x,y,z,rx=0,ry=0,rz=0){
  const v=(geo.index?geo.toNonIndexed():geo).rotateZ(rz).rotateY(ry).rotateX(rx).translate(x,y,z).attributes.position
  c.set(color)
  for(let i=0;i<v.count;i++){
   positions.push(v.getX(i),v.getY(i),v.getZ(i))
   colors.push(c.r,c.g,c.b)
  }
 }
 const box=(color,x,y,z,w,h,d,...angle)=>part(new T.BoxGeometry(w,h,d),color,x,y,z,...angle)
 const disc=(color,x,y,z,r,h,rx=0,rz=0)=>part(new T.CylinderGeometry(r,r,h,r<.05?6:20),color,x,y,z,rx,0,rz)
 draw(box,disc,part)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}

function parked(type,paint){
 const geo=vehicle(type),coats=geo.attributes.color,c=new T.Color(paint),colors=[]
 for(let i=0;i<coats.count;i++){
  if(coats.getW(i)===1)colors.push(c.r,c.g,c.b)
  else colors.push(coats.getX(i),coats.getY(i),coats.getZ(i))
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return geo
}

// The bodies keep the same wheelbase and load box across rental fleets.
const fleets=[[orange,white],[0x10588a,0xffc34b],[0x127e78,0xe0efe8],[0xbd2b40,0x263456]]
function truck(box,disc,[stripe,cab]){
 const glass=0x29485d,steel=0x546675,signal=0xffbd48
 box(ink,0,.61,0,1.95,.42,6.27)
 box(white,0,1.935,1.03,2.38,2.47,4.35)
 box(white,0,2.82,-1.81,2.38,.7,1.38)
 // Boxed cab, windshield, hood and bumper.
 box(cab,0,1.11,-2.22,2.03,.82,2.15)
 box(glass,0,1.87,-1.97,1.99,.85,1.54)
 box(cab,0,2.325,-1.97,2.06,.14,1.65)
 box(stripe,0,2.792,-2.508,2.34,.34,.032)
 for(const x of [-.47,.47])box(ink,x,1.605,-2.76,.68,.035,.026,0,0,.12)
 box(ink,0,1.09,-3.305,1.2,.54,.06)
 box(silver,0,.716,-3.318,2.11,.235,.17)
 for(let i=0;i<5;i++)box(silver,0,.883+i*.1,-3.34,1.1,.036,.036)
 // Painted roll-up door, grab rail and reflective tape.
 box(silver,0,1.961,3.22,2.16,2.21,.05)
 for(let i=0;i<11;i++)box(white,0,1.0+i*.185,3.26,2,.172,.045)
 box(stripe,0,2.65,3.29,2.02,.42,.03)
 // Twin express chevrons and a contrasting sill across the roll-up door.
 for(const x of [-.18,.12])for(const s of [-1,1])
  box(white,x,2.65+s*.075,3.314,.10,.24,.018,0,0,s*.78)
 box(stripe,0,.923,3.29,1.69,.072,.035)
 box(ink,-.57,1.152,3.298,.38,.211,.036)
 box(white,-.57,1.152,3.323,.333,.163,.021)
 box(0x315588,-.57,1.216,3.337,.333,.035,.014)
 box(ink,0,1.19,3.295,.12,.63,.038)
 box(steel,0,1.28,3.33,.54,.06,.051)
 box(ink,0,.62,3.21,2.35,.24,.35)
 for(let i=-4;i<=4;i++)box(i%2?white:red,i*.236,.624,3.39,.227,.09,.018)
 for(const s of [-1,1]){
  for(const z of [-2.38,-1.53])box(cab,s,1.862,z,.04,.86,.087)
  box(cab,s*.962,1.862,-2.72,.08,.86,.08)
  box(stripe,s*1.018,1.11,-2.11,.019,.149,1.383)
  box(ink,s*1.15,1.784,-2.59,.35,.077,.08)
  box(ink,s*1.278,1.93,-2.59,.12,.397,.183)
  box(white,s*.816,1.19,-3.316,.34,.24,.055)
  box(signal,s*.816,1.014,-3.316,.34,.087,.055)
  box(ink,s*1.03,1.38,-1.7,.047,.068,.28)
  for(const y of [.817,3.112])box(silver,s*1.192,y,1.03,.04,.089,4.35)
  for(const z of [-1.114,3.184])box(silver,s*1.19,1.922,z,.04,2.5,.108)
  box(stripe,s*1.196,2.686,.41,.03,.467,5.46)
  // Stylized skyline and river on the side of the moving van.
  const skyline=[.21,.35,.26,.49,.87,.48,.61,.42,.3,.27,1.14,.64,.41,.38,.23]
  for(let i=0;i<skyline.length;i++){
   const h=skyline[i]
   box(i%3?ink:steel,s*1.197,1.126+h*.5,-.867+i*.269,.024,h,.247)
  }
  box(0x1f9aa6,s*1.195,1.01,1.03,.025,.13,4.03)
  for(const y of [1,1.225,1.45])disc(y===1.45?signal:red,s*.94,y,3.31,.086,.05,half)
  for(const z of [3.125,-1.12])disc(signal,s*1.218,3.101,z,.04,.035,0,half)
  for(const z of [-2.52,2.01]){
   disc(0x15191d,s*.934,.427,z,.43,.34,0,half)
   disc(silver,s*1.104,.427,z,.276,.038,0,half)
   disc(steel,s*1.134,.427,z,.123,.057,0,half)
   for(let i=0;i<8;i++){
    const t=i*Math.PI/4
    disc(ink,s*1.126,.427+.203*Math.sin(t),z+.203*Math.cos(t),.032,.015,0,half)
   }
  }
 }
 for(const x of [-1,-.2,0,.2,1]){
  box(signal,x,3.065,-2.51,.121,.073,.06)
  box(red,x,3.102,3.217,.113,.047,.034)
 }
}

function flashers(box,disc){
 for(const s of [-1,1]){
  disc(amber,s*.94,1.45,3.348,.101,.034,half)
  box(amber,s*.816,1.014,-3.349,.339,.094,.025)
  for(const z of [-2.528,3.226]){
   box(amber,s,3.085,z,.233,.115,.068)
   box(white,s,3.085,z+Math.sign(z)*.036,.13,.048,.01)
  }
  box(amber,s*1.22,3.075,3.08,.04,.099,.206)
 }
}

function couch(box,disc,part){
 const fabric=0x0f7980,velvet=0x379d9e
 const pad=(color,x,y,z,w,h,d,rx=0,rz=0)=>part(new RoundedBoxGeometry(w,h,d,1,.072),color,x,y,z,rx,0,rz)
 pad(fabric,0,.242,0,2.21,.224,.956)
 pad(fabric,0,.637,-.37,2.21,.793,.227,-.107)
 for(const s of [-1,1]){
  for(const z of [-.34,.34])box(0x5c3c28,s*.94,.096,z,.086,.19,.086)
  pad(fabric,s*.976,.492,0,.277,.548,.97)
  pad(velvet,s*.413,.462,.078,.825,.219,.794)
  pad(velvet,s*.413,.824,-.185,.83,.525,.208,-.206)
 }
 pad(0xe99535,-.6,.789,.031,.429,.451,.162,-.36,.29)
 pad(0xf8d399,.593,.785,.068,.382,.413,.163,-.371,-.188)
}

function boxes(box){
 function carton(x,y,z,size,tan){
  const tape=0xf2d397
  box(tan,x,y+size/2,z,size,size,size)
  box(tape,x,y+size,z,.083,.015,size)
  for(const s of [-1,1]){
   const Z=z+s*(size*.5+.006)
   box(tape,x,y+size-.055,Z,.083,.11,.007)
   box(white,x+.128,y+.19,Z,.142,.109,.008)
   for(let i=0;i<3;i++)box(ink,x+.128,y+.166+.025*i,Z+s*.006,.099,.012,.005)
   for(const d of [-.182,-.103]){
    box(ink,x+d,y+.229,Z,.021,.125,.012)
    for(const k of [-1,1])box(ink,x+d+k*.015,y+.28,Z,.017,.057,.012,0,0,k*.68)
   }
   box(ink,x-.14,y+.146,Z,.138,.018,.012)
   box(ink,x+s*(size*.5+.005),y+size-.129,z,.015,.04,.14)
  }
 }
 carton(-.301,0,0,.64,0xbf8345)
 carton(-.327,.64,.033,.57,0xd7a260)
 carton(.338,0,.094,.565,0xc68c51)
}
function cone(box,disc,part){
 box(ink,0,.038,0,.484,.076,.484)
 for(let i=0;i<5;i++)
  part(new T.CylinderGeometry(.197-(i+1)*.03,.197-i*.03,.15,12),i%2?white:orange,0,.151+i*.15,0)
 disc(ink,0,.829,0,.034,.008)
}

function marker(kind,w){
 return model((box,disc)=>{
  const train=kind==='red'||kind==='davis',finish=kind==='davis'||kind==='finish',color=train?red:amber
  // White delineators at tire height and a floating gate above the street.
  for(const s of [-1,1]){
   box(color,w*s,1.59,0,.124,3.35,.138)
   for(let i=0;i<5;i++)box(white,w*s,i*.47+.29,0,.138,.118,.154)
   for(let i=0;i<3;i++)box(white,s*(w-.12-i*.16),.072,.51,.107,.038,1.19,0,-s*.73)
  }
  box(white,0,.069,0,w*2,.041,.23)
  const y=5.44
  box(ink,0,y,0,w*2+.24,.73,.126)
  box(color,0,y+.388,0,w*2+.24,.103,.131)
  box(color,0,y-.388,0,w*2+.24,.103,.131)
  if(finish){
   const n=Math.ceil(w/.33)
   for(let i=-n;i<n;i++)box(white,(i+.5)*w/n,y+(i%2?.17:-.17),0,w/n,.341,.169)
  }else{
   for(const s of [-1,1])for(let i=0;i<4;i++)for(const k of [-1,1])
    box(color,s*(w-.28-i*.44),y+k*.136,0,.108,.411,.164,0,0,-k*s*.722)
  }
  if(train){
   disc(red,0,y,0,1,.188,half)
   disc(white,0,y,0,.818,.201,half)
   box(ink,0,y+.337,0,1.126,.245,.23)
   box(ink,0,y-.112,0,.268,.766,.23)
  }
  // A hanging arrow points at the exact part of the street to cross.
  for(const s of [-1,1])box(color,s*.315,train?3.83:4.33,0,.778,.222,.162,0,0,s*.603)
 })
}

export function challengeArt(root,height){
 const cache=new Map
 const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.62})
 const sign=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const models={couch,boxes,cone}
 function align(mesh,p){
  const pose=mesh.name==='truck'?stance(height,p.x,p.z,p.yaw,4.53,1.87):stance(height,p.x,p.z,p.yaw)
  mesh.rotation.set(pose.pitch,p.yaw,pose.bank,'YXZ')
  mesh.position.set(p.x,pose.y+.009,p.z)
 }
 function place(geo,p,material,name=''){
  const mesh=new T.Mesh(geo,material)
  mesh.name=name
  align(mesh,p)
  mesh.castShadow=mesh.receiveShadow=material===lit
  if(mesh.castShadow)mesh.userData.sunCaster=4
  root.add(mesh)
  return mesh
 }
 function prop(p,kind,fleet=0){
  const color=fleet%fleets.length,key=kind+color
  if(!cache.has(key)){
   const geo=kind==='truck'?model((box,disc)=>truck(box,disc,fleets[color])):
    kind==='wagon'?parked(1,0x983539):kind==='sedan'?parked(0,0x275676):model(models[kind])
   cache.set(key,geo)
  }
  return place(cache.get(key),p,lit,kind)
 }
 function reversing(mesh){
  if(!cache.has('hazards'))cache.set('hazards',model(flashers))
  const lamp=new T.Mesh(cache.get('hazards'),sign)
  lamp.name='hazards'
  mesh.add(lamp)
  mesh.castShadow=false // Sun shadows are cached between blocks.
  return (p,blink)=>{
   if(p.x!==mesh.position.x||p.z!==mesh.position.z)align(mesh,p)
   lamp.visible=blink
  }
 }
 function gate(p,kind,w){
  const key=kind+w
  if(!cache.has(key))cache.set(key,marker(kind,w))
  return place(cache.get(key),p,sign,kind+' gate')
 }
 function bay(p,{length,width}){
  const bright=new T.MeshBasicMaterial({color:0x38ecff,transparent:true,depthWrite:false})
  const glow=new T.MeshBasicMaterial({color:0x38ecff,transparent:true,opacity:.24,depthWrite:false})
  // Follow the hill even at the ends of the bay where DEM triangles change.
  function draped(geo,material){
   const mesh=place(geo,p,material),v=geo.attributes.position
   mesh.rotation.set(0,p.yaw,0)
   for(let i=0;i<v.count;i++){
    const x=v.getX(i),z=v.getZ(i),c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    v.setY(i,v.getY(i)+height(p.x+x*c+z*s,p.z-x*s+z*c)-mesh.position.y)
   }
   mesh.name='Parking bay'
  }
  draped(model(box=>{
   for(const s of [-1,1]){
    box(white,s*width/2,.09,0,.096,.042,length)
    box(white,0,.09,s*(length/2-.05),width,.042,.1)
    box(white,s*width/2,.214,s*(length/2-.055),.106,.36,.106)
    box(white,s*.323,.09,-1.97,.813,.042,.14,0,-s*.602)
   }
   for(let j=0;j<5;j++)box(white,0,.09,2-j*.72,.093,.042,.361)
  }),bright)
  draped(new T.PlaneGeometry(width,length,4,14).rotateX(-half).translate(0,.065,0),glow)
  return (ready,time)=>{
   bright.color.setHex(ready?0x5bff85:0x38ecff)
   glow.color.copy(bright.color)
   glow.opacity=ready?.38:.23+.09*Math.sin(4*time)
  }
 }
 return {prop,gate,bay,reversing}
}
