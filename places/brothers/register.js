import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas,rect,ink} from '../../panels.js'
import {charcoal,cream,lime,logo} from './lettering.js'
import {lanes} from './plan.js'
import {money} from './basket.js'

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
 let elapsed=1
 function draw(b,last,flash=false){
  if(flash)elapsed=0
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
  if(!station.visible||elapsed>=.41)return
  elapsed+=dt
  laser.visible=elapsed<.24
  laser.position.z=.068+Math.min(1,elapsed/.24)*.146
  bag.position.y=.868+.023*Math.sin(Math.min(1,elapsed/.41)*Math.PI)
 }
 return {draw,step,hide(){station.visible=false}}
}
