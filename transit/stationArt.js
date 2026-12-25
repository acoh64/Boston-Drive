import * as T from 'three'
import {ink,rect} from '../panels.js'
import {stationList,trackSide} from './central.js'
const {max,min,ceil,PI}=Math
const green='#007849',black='#151b20',white='#fffdf3',red='#be292b'
const links={
 north:['Orange Line','#d86527','Commuter Rail'],
 haecl:['Orange Line','#d86527','Congress Street'],
 gover:['Blue Line','#2362a5','City Hall Plaza'],
 pktrm:['Red Line','#c52b31','Boston Common']
}
const exits={boyls:'Boylston St',armnl:'Arlington St',coecl:'Dartmouth St',hymnl:'Massachusetts Ave',kencl:'Kenmore Square',prmnl:'Huntington Ave',symcl:'Symphony Hall'}
const circle=(c,x,y,r,tint)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=tint;c.fill()}
export function stationArt(art,id,name){
 const link=links[id]
 const stripe=art.plate('name',540,87,(c,w,h)=>{
  rect(c,0,0,w,h,green)
  ink(c,name,w/2,37,48,w-21)
  rect(c,0,66,w,21,white);ink(c,'GREEN LINE',w/2,77,14,w-12,black)
 })
 const way=art.plate('exit',422,91,(c,w,h)=>{
  rect(c,0,0,w,h,black)
  rect(c,0,0,102,h,red)
  ink(c,'EXIT',51,49,38,89)
  ink(c,link?link[2]:exits[id],241,49,31,240)
  ink(c,'↑',384,41,53,57)
 })
 const change=link&&art.plate('transfer',334,78,(c,w,h)=>{
  rect(c,0,0,w,h,black);rect(c,0,0,63,h,link[1])
  ink(c,'↑',31,35,46,46)
  ink(c,link[0],191,39,38,243)
 })
 const info=art.plate('schematic',219,313,(c,w,h)=>{
  rect(c,0,0,w,h,white);rect(c,0,0,w,43,green)
  ink(c,name.toUpperCase(),w*.5,22,21,w-13)
  const line=(x,y,a,b,width,color)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  for(let x of [29,73,118,161]){
   line(x,289,x,254,6,green);line(x,254,98,211,6,green)
   for(let y=259;y<300;y+=14)circle(c,x,y,3,'#008859')
  }
  line(98,211,98,81,6,green);line(98,81,54,56,6,green);line(98,81,150,56,6,green)
  for(let i=0;i<7;i++){
   const [code,title]=stationList[i],y=86+i*20
   if(links[code])line(12,y,96,y,4,links[code][1])
   circle(c,98,y,5,black);circle(c,98,y,3.3,code===id?red:white)
   ink(c,title,108,y,11,104,black,'bold','left')
  }
  for(const [i,text] of ['B','C','D','E'].entries())ink(c,text,30+i*44,303,13,24,green)
 })
 const directional=(s,outer)=>art.plate('trains'+s+outer,484,111,(c,w,h)=>{
  const west=id==='prmnl'||id==='symcl',before=id==='north'||id==='haecl'
  const title=s>0&&id==='pktrm'?(outer?'D Riverside • E Heath Street':'B Boston College • C Cleveland Circle'):
   s>0&&id==='kencl'?(outer?'C Cleveland Circle • D Riverside':'B Boston College'):
   s>0?west?'Heath Street':id==='kencl'||id==='hymnl'?'Boston College • Cleveland Circle • Riverside':before?'Riverside • Heath Street':'Copley & West'
   :before||id==='gover'?'Union Square • Medford / Tufts':id==='pktrm'?'Government Center & North':'Park Street & North'
  rect(c,0,0,w,h,white);rect(c,0,0,w,53,green)
  ink(c,'GREEN LINE',w*.5,27,37,344)
  ink(c,title,w*.5,82,28,w-16,black)
 })
 const track=n=>art.plate('track'+n,82,112,(c,w,h)=>{
  rect(c,0,0,w,h,white);ink(c,'TRACK',41,17,17,75,black);ink(c,n,41,69,77,64,black)
 })
 const mind=art.plate('gap',244,35,c=>ink(c,'MIND THE GAP',122,18,28,233,white))
 const poster=i=>art.plate('local'+i,164,228,(c,w,h)=>{
  const [sky,a,b,title,tag]=[
   ['#ebcf9d','#29595d','#f17550','THE ESPLANADE','SAIL THE CHARLES'],
   ['#482032','#ef3958','#f0b763','MIDNITE','THE COOLIDGE'],
   ['#61aca9','#162e42','#fece53','NORTH END','A SLICE OF BOSTON'],
   ['#535788','#29304c','#ffd78f','M F A','HUNTINGTON AVE']
  ][i]
  rect(c,0,0,w,h,sky);circle(c,103,94,44,b)
  if(!i){
   for(let j=0;j<6;j++)rect(c,0,157+j*7,164,5,j%2?a:'#538597')
   for(let j=0;j<3;j++){
    const x=42+39*j,y=162+9*(j%2)
    c.fillStyle=white;c.beginPath();c.moveTo(x,y-86+j*13);c.lineTo(x-23,y);c.lineTo(x,y);c.fill()
    rect(c,x-28,y+2,37,4,a)
   }
  }else if(i===1){
   for(let j=0;j<11;j++){
    c.strokeStyle=j%2?b:a;c.lineWidth=4;c.beginPath();c.arc(68,126,15+j*6,.45,4.61);c.stroke()
   }
  }else if(i===2){
   for(let j=0;j<6;j++){
    const y=79+((87*j+27)%74)
    rect(c,28*j,y,29,213-y,j%2?a:'#98473e')
    for(let k=0;k<3;k++)for(let u=0;u<2;u++)rect(c,4+28*j+12*u,y+7+k*16,6,9,b)
   }
  }else{
   for(let j=0;j<5;j++){
    const x=14+j*31
    rect(c,x,85,13,90,white);rect(c,x-4,83,21,5,white)
   }
   rect(c,0,73,w,9,a);rect(c,0,175,w,9,a)
  }
  ink(c,title,82,27,26,150,i===0||i===2?a:white,'900')
  rect(c,0,h-36,w,36,a)
  ink(c,tag,82,211,15,146,white)
 })
 return {stripe,way,change,info,directional,track,mind,poster}
}

// The player can wait at a stop as long as needed. Override the posted
// departure until the actual trolley has cleared the platform.
export function operatorMessage(rail,route,visit){
 const game=rail.watch?.game,t=game?.train
 if(!t||t.route!==route||t.dir!==visit.dir)return
 if(t.stop===visit.id){
  if(t.closing)return 'CLOSING'
  if(game.state.phase==='complete')return 'LAST STOP'
  return 'BOARDING'
 }
 const gap=(visit.d-t.d)*t.dir
 if(!t.stop&&game.dest().id===visit.id&&gap<Math.max(42,t.speed*7))return 'ARRIVING'
}

// Draw only on a text change, regardless of frame rate or browser zoom.
export function clockBoard(group,rail,id,dir,outer){
 const canvas=document.createElement('canvas')
 canvas.width=414;canvas.height=94
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 const geo=new T.PlaneGeometry(outer==null?2.781:2.048,.596)
 const trains=rail.locations.get(id).lines.filter(route=>
  !(id==='gover'&&dir<0&&!route.extension)&&
  (outer==null||trackSide(id,route.line,dir)===outer)).map(route=>{
  const visit=route.service.visits.find(v=>v.id===id&&v.dir===dir)
  return {route,visit}
 })
 let shown=''
 function refresh(){
  const text=[]
  for(const t of trains){
   const k=t.route.service.interval,d=t.visit.dwell
   const rest=(t.visit.time-rail.clock)%k
   const remaining=rest<=-d?rest+k:rest>k-d?rest-k:rest
   const bound=dir>0?t.route.out:t.route.in
   const manual=operatorMessage(rail,t.route,t.visit)
   const message=manual||(remaining<=0?'BOARDING':remaining<10?'ARRIVING':max(1,ceil(remaining/60))+' MIN')
   text.push({remaining:manual?-Infinity:remaining,label:t.route.line+'  '+bound.toUpperCase(),message})
  }
  text.sort((a,b)=>a.remaining-b.remaining)
  const key=text.map(q=>q.label+q.message).join('|')||'empty'
  if(key===shown)return
  shown=key
  rect(ctx,0,0,414,94,'#0d1216')
  for(let i=0;i<min(2,text.length);i++){
   const row=text[i],y=24+i*46
   ink(ctx,row.label,9,y,27,260,'#ffbe55','bold 27px monospace','left')
   ink(ctx,row.message,404,y,26,117,'#ffc360','bold 26px monospace','right')
  }
  if(text.length===1)ink(ctx,'GREEN LINE     •     '+trains[0].route.line+' BRANCH',205,70,20,388,'#e28d34')
  if(!text.length){
   ink(ctx,'PARK STREET',207,24,32,383,'#ffbe55')
   ink(ctx,'NO BOARDING',207,70,28,385,'#ffd073')
  }
  for(let i=2;i<94;i+=3)rect(ctx,0,i,414,1,'#22120738')
  map.needsUpdate=true
 }
 function add(f,x,h,z){
  const p=f.p(x,h,z),a=f.p(x+1,h,z)
  const mesh=new T.Mesh(geo,material)
  mesh.name='Next trains · '+id
  mesh.rotation.y=-Math.atan2(a[2]-p[2],a[0]-p[0])
  mesh.position.set(...p)
  group.add(mesh)
 }
 return {refresh,add}
}
