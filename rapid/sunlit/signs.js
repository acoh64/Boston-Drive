import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas,rect,ink} from '../../panels.js'
import {tDisc} from '../../parks.js'

const {PI,ceil,max}=Math
const white='#fcfbf3',black='#171c1f',amber='#ffba46',red='#c13a33',mauve='#812861'
const badges={red:'#c12a2b',blue:'#144891',green:'#087046',orange:'#dd791d'}
function disk(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=col;c.fill()
}
function arrow(c,x,y,size,forward=1,color=white){
 c.save();c.translate(x,y);c.scale(size*forward/16,size/16)
 c.lineWidth=5
 c.strokeStyle=color
 c.beginPath();c.moveTo(-16,0);c.lineTo(15,0);c.moveTo(2,-13);c.lineTo(15,0);c.lineTo(2,13);c.stroke()
 c.restore()
}
function railMap(c,w,h,path,stop,color){
 const blue=path.key==='blue',stops=path.stops.map(s=>[s.id,s.name])
 if(blue)stops.unshift(['wonder','Wonderland'],['beach','Revere Beach'],['beachm','Beachmont'],['shore','Suffolk Downs'],['oh','Orient Heights'],['wi','Wood Island'])
 else {
  stops.unshift(['oak','Oak Grove'],['mal','Malden Center'],['wel','Wellington'])
  stops.push(['rox','Roxbury Crossing'],['jack','Jackson Square'],['brook','Stony Brook'],['gs','Green Street'],['fh','Forest Hills'])
 }
 const markers=blue?{state:'orange',gover:'green'}:{north:'green',haecl:'green',state:'blue',dwnxg:'red'}
 rect(c,0,0,w,h,'#eeece5')
 rect(c,0,0,w,37,color)
 ink(c,path.name,9,19,24,w-20,blue?white:black,'900','left')
 const step=(h-70)/(stops.length-1)
 rect(c,21,52,6,step*(stops.length-1),color)
 for(let j=0;j<stops.length;j++){
  const [id,title]=stops[j],here=stop.id===id,y=52+step*j
  disk(c,24,y,here?8:5,black);disk(c,24,y,here?4:3,here?amber:white)
  if(here)rect(c,36,y-8,w-39,16,black,1)
  ink(c,title,41,y+1,here?16:14,w-65,here?white:black,here?'900':'600','left')
  const badge=markers[id]
  if(badge){
   disk(c,w-13,y,7.5,badges[badge]);ink(c,badge[0].toUpperCase(),w-13,y+1,10,13,white,'900')
  }
 }
}
const upper=s=>s.replace('Massachusetts Avenue','Massachusetts Ave').toUpperCase()
// We know all labels before the first frame. Sort the shelves by height
// and rotate portrait maps in the atlas, without changing a single label's
// dimensions on the platform. Each stop needs only one immutable sheet.
const sheetSize={astao:816,sull:944,ccmnl:736,masta:816,rugg:1128,aport:992}
function placardAtlas(id){
 const items=new Map()
 function plate(name,w,h,paint){
  if(items.has(name))return items.get(name).put
  const calls=[]
  function put(f,a,y,d,width,height=width*h/w,tint,power){
   const l=a-width*.5,r=a+width*.5
   put.face([f.p(l,y,d),f.p(r,y,d),f.p(r,y+height,d),f.p(l,y+height,d)],tint,power)
  }
  put.face=(points,tint,power)=>calls.push([points,tint,power])
  const turned=h>w
  items.set(name,{name,w:turned?h:w,h:turned?w:h,turned,paint,put,calls})
  return put
 }
 function finish(scene,title){
  const sheet=panelAtlas(sheetSize[id],{pack:true,brightness:.972})
  const rows=[...items.values()].filter(s=>s.calls.length)
  rows.sort((a,b)=>b.h-a.h||b.w-a.w)
  for(const {name,w,h,turned,paint,calls} of rows){
   const image=sheet.plate(name,w,h,turned?c=>{
    c.translate(w,0);c.rotate(PI/2);paint(c,h,w)
   }:paint)
   for(const [points,tint,power] of calls){
    const [a,b,c,d]=points
    image.face(turned?[b,c,d,a]:points,tint,power)
   }
  }
  return sheet.finish(scene,title)
 }
 return {plate,finish}
}
export function placards(path,stop){
 const blue=path.key==='blue',line=blue?'#00479c':'#f48b24'
 const station=stop.name
 const art=placardAtlas(stop.id),{plate}=art
 const subway=tDisc(art),color=blue?white:black
 const directory=plate('map',205,395,(c,w,h)=>railMap(c,w,h,path,stop,line))
 const sign=plate('name',464,84,(c,w,h)=>{
  rect(c,0,0,w,h,line)
  rect(c,0,30,w,h-30,black)
  ink(c,path.name.toUpperCase(),13,16,21,w-28,color,'800','left')
  ink(c,station,12,58,48,w-24,white,'700','left')
 })
 const face=plate('way',479,85,(c,w,h)=>{
  rect(c,0,0,w,h,line)
  ink(c,upper(station),w/2,29,55,w-19,color,'900')
  ink(c,upper(path.name)+'   •   ALL TRAINS',w/2,70,21,w-28,color,'700')
 })
 const blade=plate('strip',450,56,(c,w,h)=>{
  rect(c,0,0,w,h,line)
  ink(c,station,w/2,30,45,w-22,color,'800')
 })
 const way=(dir,forward)=>plate('bound'+dir+','+forward,313,61,(c,w,h)=>{
  rect(c,0,0,w,h,black)
  rect(c,0,0,w,7,line)
  const x=dir>0?33:w-33
  disk(c,x,34,21,line);ink(c,dir>0?'1':'2',x,35,26,35,color,'800')
  ink(c,path.destination(dir),dir>0?165:w-165,36,31,191,white,'700')
  arrow(c,dir>0?w-27:27,35,15,forward)
 })
 const grip=plate('bump',182,50,(c,w,h)=>{
  rect(c,0,0,w,h,'#ffcb3e')
  for(let j=0;j<5;j++)for(let i=0;i<20;i++){
   const x=w*(i+.5)/20,y=h*(j+.5)/5
   disk(c,x+.6,y+1,3.07,'#ad731f')
   disk(c,x-.26,y-.51,2.51,'#ffd556')
   disk(c,x-.9,y-1.8,1.11,'#ffeb99')
  }
 })
 const stand=plate('warning',236,42,(c,w,h)=>{
  rect(c,0,0,w,h,'#3b3e39')
  ink(c,'STAND BACK',w/2,22,32,208,'#f9da7e','900')
 })
 const hazard=plate('hazard',140,84,(c,w,h)=>{
  rect(c,0,0,w,h,'#f7f6e9')
  rect(c,4,4,w-8,28,red)
  ink(c,'DANGER',w/2,20,26,w-11,white,'900')
  ink(c,'DO NOT ENTER',w/2,48,19,w-16,black,'900')
  ink(c,'HIGH VOLTAGE',w/2,69,16,w-16,black,'700')
 })
 const barrier=plate('rail',151,70,(c,w,h)=>{
  for(let i=0;i<18;i++)rect(c,i*w/18,0,2.33,h,'#526265')
  for(const y of [0,11,h-5])rect(c,0,y,w,4.48,'#475052')
 })
 const lights=plate('exit',163,52,(c,w,h)=>{
  rect(c,0,0,w,h,'#982d32')
  ink(c,'EXIT',58,28,40,94,white,'900')
  arrow(c,129,27,16,1)
 })
 const help=plate('call',113,134,(c,w,h)=>{
  rect(c,0,0,w,h,'#104c80')
  ink(c,'HELP',w/2,27,39,w-16,white,'900')
  disk(c,w/2,84,29,white);ink(c,'i',w/2,88,52,41,'#104c80','900')
  ink(c,'PUSH FOR HELP',w/2,124,12,w-15,white,'700')
 })
 function label(title,subtitle='',bg=black,fg=white,w=302){
  return plate(title+subtitle+bg,w,subtitle?76:54,(c,W,H)=>{
   rect(c,0,0,W,H,bg)
   ink(c,title,W/2,subtitle?24:28,subtitle?37:36,W-17,fg,'800')
   if(subtitle)ink(c,subtitle,W/2,59,21,W-18,fg,'600')
  })
 }
 return {plate,subway,directory,sign,face,blade,way,grip,stand,hazard,barrier,lights,help,
  line,mauve,label,finish:group=>art.finish(group,station+' · signs, line diagrams and tactile edges')}
}

// Two horizontal regions share a live canvas. The ETA is driven by the
// same clock as the cars and the station view, including operator shifts.
export function screens(network,stop){
 const {path}=network
 const c=document.createElement('canvas')
 c.width=448;c.height=164
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c),cache=[]
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const B=batch(T,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 function place(f,x,y,z,dir,w=2.68,h=.488){
  const a=x-w*.5,b=x+w*.5
  const v=dir>0?.505:.005
  B.poly([f.p(a,y,z),f.p(b,y,z),f.p(b,y+h,z),f.p(a,y+h,z)],0xffffff,0,[.003,v,.997,v,.997,v+.49,.003,v+.49])
 }
 function update(){
  let changed=false
  for(const dir of [1,-1]){
   const {eta,t,dwell}=network.arrival(stop,dir)
   const terminal=!path.stops[stop.index+dir],row=+(dir<0),y=row*82
   const msg=eta===0?terminal?'EXIT TRAIN':t>dwell-2.01?'DEPARTING':'BOARDING':
    eta<12?'ARRIVING':eta<30?'APPROACHING':max(1,ceil(eta/60))+' MIN'
   if(cache[row]===msg)continue
   cache[row]=msg;changed=true
   const desc=terminal?'LAST STOP':upper(path.destination(dir))
   const next=terminal?'OTHER DIRECTION   '+upper(path.destination(-dir)):'NEXT   '+upper(path.stops[stop.index+dir].name)
   rect(ctx,0,y,448,82,'#131611')
   ink(ctx,desc,10,y+26,33,200,amber,'bold 33px monospace','left')
   ink(ctx,msg,438,y+26,31,207,amber,'bold 31px monospace','right')
   ink(ctx,next,11,y+62,23,425,'#fcaa49','bold 23px monospace','left')
   for(let j=1;j<82;j+=3)rect(ctx,0,y+j,448,.94,'#18191266')
  }
  if(changed)map.needsUpdate=true
 }
 function finish(root){
  const mesh=B.mesh(stop.name+' · real-time departure board')
  mesh.receiveShadow=mesh.castShadow=false
  root.add(mesh);update()
 }
 return {place,update,finish}
}
