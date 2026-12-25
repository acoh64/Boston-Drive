import * as T from 'three'
import {batch} from '../../architectural.js'
import {ink,panelAtlas,rect} from '../../panels.js'
import {poster,frieze,tablet,arrow,line,disk,paper,black,exit,green,ocean,orange} from './prints.js'
import {both} from './geometry.js'

const {max,ceil}=Math
// The end toward decreasing chainage is first in each pair.
const places={
 north:['TD Garden','Valenti Way','Green Line',green,0,5],
 haecl:['Busway','Congress St','Green Line',green,4,0],
 milk:['Old State House','Milk St','Blue Line',ocean,3,2],
 dwnxg:['Summer St','Winter St','Red Line','#c7222a',2,0],
 chncl:['Washington St','Essex St','Theatre District','#845064',0,4],
 tumnl:['Washington St','Tremont St','Silver Line','#8b9398',1,0],
 bbsta:['Clarendon St','Dartmouth St','Commuter Rail','#803064',2,5],
 mvbcl:['Maverick Sq','Lewis Mall','Busway','#e2a834',1,3],
 aqucl:['Atlantic Ave','State St','New England Aquarium','#17677b',3,1],
 state:['Congress St','Old State House','Orange Line',orange,4,2],
 gover:['City Hall Plaza','Cambridge St','Green Line',green,2,1],
 bomnl:['Bowdoin Sq','Cambridge St','West End','#46545e',4,5]
}
const ident=(path,stop)=>path.key==='orange'&&stop.id==='state'?'milk':stop.id
function roundel(c,x,y,r){
 disk(c,x,y,r,paper);disk(c,x,y,r*.938,black);disk(c,x,y,r*.847,paper)
 rect(c,x-r*.623,y-r*.492,1.246*r,.311*r,black)
 rect(c,x-r*.159,y-r*.366,.318*r,1.04*r,black)
}
function diagram(c,w,h,path,stop,color){
 rect(c,0,0,w,h,paper)
 rect(c,0,0,w,32,color)
 roundel(c,17,16,13)
 ink(c,path.name.toUpperCase(),38,17,20,153,paper,'900','left')
 const x=54,n=path.stops.length,y=i=>61+176*i/(n-1)
 line(c,x,45,x,252,5.7,color)
 for(const dir of both){
  const stream=dir>0?248:44
  const tip=path.destination(dir)
  if(tip===path.end(dir)){disk(c,54,stream+4,3.8,color);continue}
  ink(c,'To '+tip,64,stream,11,127,black,'bold','left')
 }
 for(const s of path.stops){
  const Y=y(s.index),here=s===stop
  const [,,label,hue]=places[ident(path,s)]||[]
  if(label&&label.endsWith('Line')){
   line(c,9,Y,x,Y,3.6,hue)
   ink(c,label.split(' ')[0],9,Y-5,8,35,hue,'bold','left')
  }
  if(here)rect(c,63,Y-7,w-71,14,'#ffdd6e')
  disk(c,x,Y,here?6.7:4.6,black)
  disk(c,x,Y,here?4.2:2.75,here?'#edab28':paper)
  ink(c,s.name,68,Y+.76,here?13:12,w-75,black,here?'900':'bold','left')
 }
}
function panel(c,w,h,text,hue){
 rect(c,0,0,w,h,black)
 rect(c,0,0,69,h,hue)
 arrow(c,34,h/2,19,paper)
 ink(c,text,(w+69)/2,h*.52,32,w-85,paper,'bold')
}
export function signs(group,path,stop){
 const id=ident(path,stop),{plate,finish}=panelAtlas(1024,{pack:true})
 const [first,last,link,hue,i,j]=places[id]
 const color=path.layout.blue?ocean:orange
 const title=stop.name.toUpperCase()
 const map=plate('guide',205,266,(c,w,h)=>diagram(c,w,h,path,stop,color))
 const ads=[i,j].map(n=>plate('poster'+n,161,232,(c,w,h)=>poster(c,w,h,n)))
 const art=plate('frieze',400,200,(c,w,h)=>frieze(c,w,h,id))
 const name=plate('station',590,105,(c,w,h)=>{
  rect(c,0,0,w,h,paper);rect(c,0,0,w,77,color)
  ink(c,title,w/2,41,57,w-38,paper,'900')
  ink(c,path.name.toUpperCase(),w/2,92,20,w-24,black,'900')
 })
 const emblem=plate('marker',396,105,(c,w,h)=>{
  rect(c,0,0,w,h,black)
  rect(c,0,0,102,h,color);roundel(c,51,52,41)
  ink(c,stop.name,115,33,33,264,paper,'bold','left')
  ink(c,path.name.toUpperCase(),115,77,27,269,paper,'900','left')
 })
 const direction={},ways={}
 for(const dir of both){
  direction[dir]=plate('direction'+dir,490,105,(c,w,h)=>{
   const end=id==='bomnl'&&dir>0,next=path.stops[stop.index+dir]
   const label=end?'LAST STOP':'TO '+path.destination(dir).toUpperCase()
   rect(c,0,0,w,h,paper);rect(c,0,0,w,54,color)
   ink(c,path.name.toUpperCase(),13,29,34,232,paper,'900','left')
   ink(c,next?'Next · '+next.name:end?'Exit train':dir<0?'Outbound':'Southbound',w-12,30,24,213,paper,'bold','right')
   ink(c,label,w/2,81,35,w-18,black,'900')
  })
 }
 for(const dir of both){
  ways[dir]=plate('exit'+dir,331,90,(c,w,h)=>{
   rect(c,0,0,w,h,black);rect(c,0,0,83,h,exit)
   ink(c,'EXIT',41,46,33,75,paper,'900')
   ink(c,dir===1?last:first,179,46,27,175,paper)
   arrow(c,295,45,20,paper)
  })
 }
 const change=plate('transfer',312,90,(c,w,h)=>panel(c,w,h,link,hue))
 const mosaic=plate('tile',478,96,(c,w,h)=>tablet(c,w,h,id,title))
 const danger=plate('danger',188,90,(c,w,h)=>{
  rect(c,0,0,w,h,paper);rect(c,3,3,w-6,32,exit)
  ink(c,'DANGER',w*.5,21,29,w-9,paper,'900')
  ink(c,'NO TRESPASSING',w*.5,54,17,w-12,black,'900')
  ink(c,'THIRD RAIL',w*.5,76,18,w-12,black,'900')
 })
 const gap=plate('warning',244,40,(c,w,h)=>{
  rect(c,0,0,w,h,'#1b1f20')
  ink(c,'WATCH THE GAP',w*.5,21,29,225,paper,'900')
 })
 const short=plate('extra',470,88,(c,w,h)=>{
  if(id==='bomnl'){
   rect(c,0,0,w,h,black);rect(c,0,0,w,39,'#ffd434')
   ink(c,'WONDERLAND',w/2,21,31,w-14,black,'900')
   ink(c,'Use the first four cars',w/2,64,31,w-15,paper)
  }else if(id==='north'){
   rect(c,0,0,w,h,paper);rect(c,0,0,w,45,green)
   ink(c,'GREEN LINE',w/2,23,35,w-20,paper,'900')
   ink(c,'TO HAYMARKET & PARK ST',w/2,68,27,w-14,black,'900')
  }else panel(c,w,h,'Elevator',color)
 })
 const emergency=plate('emergency',490,88,(c,w,h)=>{
  rect(c,0,0,w,h,black);rect(c,0,0,77,h,'#244fa1')
  ink(c,'i',38,45,68,44,paper,'bold 72px Georgia, serif')
  ink(c,'POLICE ASSISTANCE',279,46,40,378,paper,'900')
 })
 const lift=plate('lift',334,90,(c,w,h)=>panel(c,w,h,'Elevator',color))
 const alternative=plate('also',312,90,(c,w,h)=>{
  const [n,tint]={north:['Commuter Rail','#80295d'],bbsta:['Amtrak','#235b8b'],dwnxg:['Park St',green],
   gover:['Green Line',green],bomnl:['Exit',exit],state:['Devonshire',ocean],milk:['Old State House',ocean]}[id]||[first,exit]
  panel(c,w,h,n,tint)
 })
 const help=plate('help',330,84,(c,w,h)=>{
  rect(c,0,0,w,h,exit)
  ink(c,'EMERGENCY',w/2,h*.545,55,w-20,paper,'900')
 })
 return {map,ads,art,name,emblem,direction,ways,change,mosaic,danger,gap,short,emergency,lift,alternative,help,
  finish:()=>finish(group,path.name+' · '+stop.name+' graphics')}
}

// Two rows of orange LEDs for each platform. A single texture serves
// the entire station and only uploads when the displayed text changes.
export function clocks(group,path,stop){
 const canvas=document.createElement('canvas')
 const passage=ident(path,stop)==='milk'
 canvas.width=448;canvas.height=passage?224:160
 const c=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const B=batch(T,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 const previous=[]
 function row(dir,{t,eta,dwell}){
  const last=stop.id==='bomnl'&&dir>0
  const label=last?'BOWDOIN':path.destination(dir).toUpperCase()
  const line=dir>0?0:1
  const y=line*80
  const value=eta===0?last?'EXIT TRAIN':t>dwell-1.9?'DEPARTING':'BOARDING':
   eta<11?'ARRIVING':eta<29?'APPROACHING':max(1,ceil(eta/60))+' MIN'
  if(value===previous[line])return
  previous[line]=value
  rect(c,0,y,448,80,'#0d1216')
  ink(c,label,12,y+25,33,213,'#ffad32','bold 33px monospace','left')
  ink(c,value,436,y+25,32,199,'#ffc24c','bold 32px monospace','right')
  const next=path.stops[stop.index+dir]
  const via=stop.id==='bomnl'&&dir<0?'BOARD FIRST FOUR CARS':next?'NEXT · '+next.name.toUpperCase():'END OF LINE'
  ink(c,via,13,y+62,23,421,'#ffac33','bold 23px monospace','left')
  for(let i=1;i<80;i+=3)rect(c,0,y+i,448,1,'#1f100445')
  tex.needsUpdate=true
 }
 function add(f,h,z,w,dir){
  const v=1-(dir>0?79.4:159.4)/canvas.height,V=v+78.8/canvas.height
  B.poly([f.p(-w/2,h,z),f.p(w/2,h,z),f.p(w/2,h+.448,z),f.p(-w/2,h+.448,z)],0xffffff,0,
   [.003,v,.997,v,.997,V,.003,V])
 }
 // State’s 1970s passage used programmed lights. Keep its moving
 // highlights in a narrow band of the same display texture.
 function wash(pts,i){
  const u=(i+.17)/8,U=(i+.83)/8
  B.poly(pts,0xffffff,0,[u,.081,U,.081,U,.207,u,.207])
 }
 function pulse({eta,t}){
  const now=eta>0?-eta:t
  const phase=Math.floor((Number.isFinite(now)?now:0)*4)
  if(phase===previous[2])return
  previous[2]=phase
  for(let i=0;i<8;i++){
   const glow=.5+.5*Math.cos(i*.813-phase*.192)
   const hue=[4,26,49,81,157,214,267,321][i]
   rect(c,i*56,160,56,64,'hsl('+hue+' 79% '+(52+glow*36)+'%)')
  }
  tex.needsUpdate=true
 }
 function finish(){
  const mesh=B.mesh(path.name+' · '+stop.name+' departures')
  mesh.castShadow=mesh.receiveShadow=false
  group.add(mesh)
 }
 return {add,finish,wash,update:(a,b)=>{row(1,a);row(-1,b);if(passage)pulse(a)}}
}
