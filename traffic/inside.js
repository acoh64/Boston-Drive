import * as T from 'three'
import {ink,rect,panelAtlas} from '../panels.js'
import {batch} from '../architectural.js'
import {staticGeometry} from '../staticBuffers.js'

const {min,max,cos,sin,PI,abs}=Math
const ion=0x333a43,silver=0x9ea19d,plastic=0x191c1d,yellow=0xffbf18,white=0xefece8
function placards(art,f,s){
 const options=[
  ['SIT DOWN','Keep the aisle clear.','#242c35','#fac64b'],
  ['THE ROTARY','Sports talk every afternoon.','#15353a','#ffffea'],
  ['VISIT THE BASIN','Sailing from the Esplanade.','#285770','#fcf5da'],
  ['PRIORITY SEATING','Offer these seats to riders in need.','#eae9e4','#232f4a'],
  ['EXIT AT REAR','Press the strip to open the door.','#163e30','#f2f4ec'],
  ['NIGHT SHIFT','Catch a show in Harvard Square.','#572342','#e3d59c']
 ]
 for(let k=0;k<5;k++){
  const i=(k+(s>0?0:2))%options.length
  const [title,line,paper,color]=options[i]
  const piece=art.plate(title,418,103,(c,w,h)=>{
   rect(c,0,0,w,h,paper)
   ink(c,title,22,35,47,w-44,color,'900','left')
   ink(c,line,23,78,24,w-46,color,'600','left')
  })
  const z=(k-2)*1.938
  const p=(a,h)=>f.p(s*(.891-.054*h),2.304+.301*h,z+a*s*1.152)
  piece.face([p(-.5,0),p(.5,0),p(.5,1),p(-.5,1)])
 }
}
function interior(group){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.513,metalness:.167,side:T.DoubleSide})
 const B=batch(T,material),f=B.frame(0,0),art=panelAtlas(1024,{lit:true})
 const {block,beam}=f
 block(0,2.243,-4.107,1.422,.324,.176,ion)
 block(0,2.26,-4.023,1.389,.282,.025,plastic)
 for(const s of [-1,1]){
  block(s*.59,2.514,-4.064,.071,.122,.174,plastic)
  placards(art,f,s)
  // Buried ceiling vents, amber stop-request plungers and straps.
  for(const z of [-2.803,.807,4.031]){
   block(s*.521,2.617,z,.381,.021,1.212,white)
   for(let i=0;i<14;i++)block(s*.521,2.609,z+.071*(i-6.5),.357,.011,.024,ion)
  }
  block(s*.808,2.605,0,.046,.026,10.411,white)
  for(const z of [-3.118,-2.213,-1.287,-.81,.272,1.108,1.948,2.888]){
   if(s>0&&z>0&&z<1.447)continue
   const x=s*.43
   for(const k of [-1,1]){
    beam([x,2.151,z],[x,2.028,z+.016*k],.016,plastic)
    beam([x,2.028,z+.016*k],[x,1.951,z+.073*k],.013,ion)
   }
   beam([x,1.951,z-.079],[x,1.951,z+.079],.015,plastic)
   beam([x,1.951,z-.069],[x,1.951,z+.069],.018,silver)
  }
  for(const z of [-3.746,-.121,1.677]){
   block(s*.443,1.382,z,.069,.179,.076,plastic)
   block(s*.443,1.458,z+.039,.054,.078,.014,0xe13219)
   block(s*.443,1.4,z+.038,.052,.009,.008,white)
  }
  for(let i=0;i<27;i++)block(s*(.081+.011*i),.374,-1.413,.004,.006,8.034,ion)
  for(const [z,Z]of s===1?[[-3.53,.18],[1.52,5.064]]:[[-4.004,5.113]]){
   beam([1.186*s,1.636,z],[1.186*s,1.636,Z],.006,yellow)
   for(let i=z+.216;i<Z;i+=1.256)block(1.212*s,1.612,i,.065,.063,.026,silver)
  }
 }
 block(.127,1.056,-4.176,.214,.343,.03,plastic)
 art.plate('Touch bus fare',141,201,(c,w,h)=>{
  rect(c,0,0,w,h,'#15202a')
  ink(c,'Tap here',70,36,24,129,'#fafefa')
  c.lineWidth=5;c.strokeStyle='#6bc6de'
  for(let i=0;i<4;i++){
   c.beginPath();c.arc(43,101,11+12*i,-.796,.796);c.stroke()
  }
  ink(c,'CharlieCard',70,165,21,124,'#e0dfbc','bold')
 })(f,.126,1.063,-4.153,.192,.288)
 // Do not look through the ad and headsign from the inside.
 block(1.205,2.111,-3.378,.058,.357,1.534,ion)
 block(0,2.299,-5.626,2.247,.433,.13,ion)
 const mesh=B.mesh('Interior fabric, cords and stanchions')
 staticGeometry(mesh.geometry);group.add(mesh);art.finish(group,'Interior notices')
}
function led(parent){
 const sheet=document.createElement('canvas')
 sheet.width=640;sheet.height=92
 const c=sheet.getContext('2d'),map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 const face=new T.Mesh(new T.PlaneGeometry(1.303,.206),new T.MeshBasicMaterial({map}))
 face.position.set(0,2.401,-4.006);parent.add(face)
 let old
 return (bus,pulled)=>{
  const route=bus.service,v=route.visits[bus.index]||route.visits.at(-1)
  const s=v.stop.name.replace('Massachusetts','Mass').replace(' @ ',' & ').toUpperCase()
  const msg=pulled?'STOP REQUESTED':s
  if(msg===old)return
  old=msg
  rect(c,0,0,640,92,'#0c0c0a')
  const color=pulled?'#ff6344':'#ffbf4b'
  c.save()
  c.shadowColor=color;c.shadowBlur=4
  ink(c,msg,326,47,66,488,color,'900 65px monospace')
  c.restore()
  for(let y=0;y<92;y+=6)rect(c,0,y,640,1,'#14120cba')
  for(let x=0;x<640;x+=5)rect(c,x,0,1,92,'#14120cba')
  map.needsUpdate=true
 }
}

// A single high-detail layer travels with the bus occupied by the player.
export function passengerDetails(scene,net){
 const group=new T.Group();group.visible=false;scene.add(group)
 let display
 return (bus,pose)=>{
  group.visible=!!bus
  if(!bus)return
  if(!display){interior(group);display=led(group)}
  group.position.set(bus.x,pose.y+.005,bus.z)
  group.rotation.set(pose.pitch+(bus.pitch||0),bus.yaw,pose.bank+(bus.roll||0),'YXZ')
  display(bus,net.rider?.requested)
 }
}
