import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas,rect,ink} from '../../panels.js'
import {charcoal,cream,lime,logo,condensed} from './lettering.js'
import {lanes} from './plan.js'
import {money,departments} from './basket.js'

// One prop per product, built only as it reaches the scanner. Keep the
// local origin on the counter so each item rests on the scale before
// it slides across the beam and lifts clear of the bag handles.
function prop(station,paper,item){
 const dept=Object.keys(departments).find(key=>departments[key].includes(item))
 const i=departments[dept].indexOf(item)
 const B=batch(T,paper),f=B.frame(0,0),label=new T.Group()
 const kraft=0xb48350,ink=0x202527
 function mark(y,z,w,h,fill,title){
  const print=panelAtlas(128)
  print.plate('print',119,46,(c,w,h)=>{
   rect(c,0,0,w,h,fill)
   rect(c,4,4,w-8,2,lime)
   condensed(c,title.toUpperCase(),w*.5,25,w-14,18,cream)
  })(f,0,y,z,w,h)
  print.finish(label,'Brothers · item label')
 }
 if(dept==='produce'){
  const col=[0xad211c,0xa8b042,0xea7912][i]
  f.lathe(0,0,i===1?[[.019,0],[.048,.023],[.051,.057],[.024,.109],[.019,.131],[0,.135]]:
   [[.014,0],[.051,.018],[.064,.061],[.051,.106],[.031,.117],[0,.111]],col,13)
  const y=i===1?.132:.112
  f.beam([0,y-.008,0],[.006,y+.029,0],.004,0x452e22)
  B.poly([[0,y+.011,0],[.029,y+.012,.015],[.054,y+.034,0],[.021,y+.028,-.012]],0x546c30)
 }else if(dept==='flowers'){
  f.lathe(0,0,[[.023,0],[.029,.133],[.09,.264],[0,.256]],kraft,13)
  mark(.112,.048,.072,.033,'#334631','Floral')
  for(let j=0;j<12;j++){
   const x=.078*Math.cos(2.4*j),z=.07*Math.sin(2.4*j),y=.28+.079*(j%5)/4
   f.beam([0,.085,0],[x,y,z],.005,0x425f24,4)
   f.lathe(x,z,[[.008,y],[.034,y+.03],[.024,y+.054],[0,y+.05,0x9a6323]],
    [0xf1b21f,0xe88897,j%2?0xf5eac2:0xba4561][i],7)
  }
 }else if(dept==='bakery'&&i===0){
  f.lathe(0,0,[[.046,0],[.062,.17],[.067,.17,ink],[.066,.179,ink],[.059,.187,ink],[0,.187,ink]],0xf7eee1,17)
  f.lathe(0,0,[[.053,.041],[.062,.123]],kraft,17)
  mark(.068,.063,.084,.033,charcoal,'Brothers')
 }else{
  const box=dept==='pantry',w=box?.155:.245,h=box?.223:.112,d=box?.086:.144
  f.block(0,0,0,w,h,d,box?[0x30554f,0x648c5c,0x59332b][i]:kraft)
  f.block(0,h,0,w+.003,.01,d+.005,box?0xeee9d9:0x775330)
  mark(box?.082:.024,d*.5+.002,w*.916,.069,charcoal,item[0])
 }
 const body=B.mesh(item[0])
 body.castShadow=false
 label.add(body)
 station.add(label)
 return label
}

// Only the fifth register needs a moving display. Its screen, scanner,
// kraft bag and handles are in the same local frame as the fixed till.
export function register(group){
 const station=new T.Group()
 station.position.set(20.405,0,-lanes[4])
 station.rotation.y=-Math.PI/2
 station.name='FastLane · register 5'
 group.add(station)
 station.visible=false
 const canvas=document.createElement('canvas')
 canvas.width=432;canvas.height=288
 const ctx=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const screen=new T.Mesh(new T.PlaneGeometry(.51,.344),new T.MeshBasicMaterial({map}))
 screen.position.set(-.016,1.532,-.035)
 const laser=new T.Mesh(new T.BoxGeometry(.31,.006,.012),new T.MeshBasicMaterial({color:0xff3232}))
 laser.position.set(0,.899,.127)
 const bag=new T.Group()
 const paper=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const B=batch(T,paper),f=B.frame(0,0)
 f.block(0,0,0,.316,.013,.192,0x58341b)
 for(const s of [-1,1]){
  f.block(0,0,s*.098,.32,.388,.006,0xc39156)
  f.block(s*.158,0,0,.006,.389,.196,0x916840)
  const z=s*.082
  for(let j=0;j<8;j++){
   const p=k=>[.071*Math.cos(k*Math.PI/8),.341+.145*Math.sin(k*Math.PI/8),z]
   f.beam(p(j),p(j+1),.005,0x8b602e)
  }
 }
 const art=panelAtlas(256)
 art.plate('bag',224,78,logo)(f,0,.18,.103,.263,.092)
 bag.add(B.mesh('Brothers · paper bag'))
 art.finish(bag,'Brothers · bag print')
 bag.position.set(-.463,.868,.163)
 station.add(bag,screen,laser)
 const models=new Map()
 let active,waiting,elapsed=1
 function show(item){
  if(active)active.visible=false
  if(!item){active=null;return}
  if(!models.has(item))models.set(item,prop(station,paper,item))
  active=models.get(item)
  active.visible=true
  active.rotation.y=-.176
  active.position.set(.369,.868,.247)
 }
 function draw(b,last,flash=false){
  elapsed=flash?0:1
  waiting=b.receipt?null:b.list[b.count]
  show(flash?last:waiting)
  bag.position.y=.868
  station.visible=true
  bag.visible=!!b.receipt||b.count>0
  laser.visible=flash
  const c=ctx,w=432
  rect(c,0,0,w,288,'#19332e')
  rect(c,0,0,w,53,lime)
  ink(c,'FastLane',18,27,32,170,charcoal,'bold','left')
  ink(c,'KENDALL  /  05',411,27,19,189,charcoal,'bold','right')
  const title=b.receipt?'Thank you!':last?.[0]||'Ready to scan'
  ink(c,title,w/2,108,39,383,cream)
  ink(c,money(b.receipt?.sum??b.subtotal),w/2,183,68,350,'#ffffff')
  const status=b.receipt?'VISIT AGAIN':!b.size?'NO ITEMS':b.count===b.size?'TAKE YOUR BAG':b.count+' OF '+b.size+' SCANNED'
  ink(c,status,w/2,254,24,389,lime)
  map.needsUpdate=true
 }
 function step(dt){
  if(!station.visible||elapsed>=.69)return
  elapsed+=dt
  laser.visible=elapsed>.072&&elapsed<.252
  laser.position.z=.068+Math.min(1,elapsed/.24)*.146
  if(active){
   const t=Math.min(1,elapsed/.69)
   const slide=Math.min(1,t*1.61)
   const lift=Math.max(0,(t-.22)/.78)
   const h=lift<.5?lift*2:2-2*lift
   active.position.set(.369-.832*slide,.868+.026*Math.min(1,t*7)+.635*h*(2-h),.247-.084*slide)
   active.rotation.y=-.176+.222*Math.sin(t*Math.PI)
  }
  if(elapsed>=.69)show(waiting)
 }
 return {draw,step,hide(){station.visible=false}}
}
