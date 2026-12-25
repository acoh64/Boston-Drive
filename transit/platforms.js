import {commuterKit} from '../crowd/prints.js'
import {commuter} from '../crowd/jerseys.js'
import * as T from 'three'
import {batch} from '../architectural.js'
import {areaDetail,bench} from '../publicWorks.js'
import {pathKit} from '../footbridges.js'
import {panelAtlas,rect,ink} from '../panels.js'
import {transitMark} from '../trolleys.js'
import {lamp} from '../spans.js'
import {clamp,random} from '../roads.js'
import {dresser} from '../pedestrians.js'
import {exchange,stepHeight} from './exchange.js'
import {clockBoard,operatorMessage} from './stationArt.js'
import {crowd} from '../crowd/render.js'
import {extension} from './extension.js'

const {PI,sin,atan2,ceil}=Math
const pine=0x215746,tin=0x8a9895,slate=0x414849,cream=0xe2dfd2,yellow=0xf6b52f
const stone=0xbbb8af,glass=0x7d9d9c,iron=0x303838,red=0xaa382e,steel=0x687979
const sides=[-1,1]

function graphics(art,r,id,name){
 const nameplate=art.plate(id,482,88,(c,w,h)=>{
  rect(c,0,0,w,h,'#f5f0e2')
  rect(c,1,1,w-2,h-2,'#00854f')
  ink(c,name,239,33,49,450,'#fff','700')
  rect(c,1,63,w-2,24,'#202525')
  ink(c,'Green Line   •   '+r.line+' Branch',241,76,17,400)
 })
 const direction=s=>art.plate('dest'+s,338,62,(c,w,h)=>{
  rect(c,0,0,w,h,'#1b201f');rect(c,0,0,57,h,'#007d4d')
  ink(c,r.line,29,32,40,48)
  ink(c,s>0?r.out:r.in,195,33,27,252)
 })
 const yellowLine=art.plate('tactile',402,43,c=>{
  rect(c,0,0,402,43,'#f9bc29')
  for(let i=3;i<402;i+=6)for(let j=3;j<43;j+=6){
   rect(c,i,j,2.6,2.7,'#be7e11')
   rect(c,i,j,1.9,1.4,'#ffe27c')
  }
 })
 const map=art.plate('map',124,227,c=>{
  rect(c,0,0,124,227,'#e0e3de')
  rect(c,0,0,124,25,'#1b2120')
  ink(c,'GREEN LINE',61,14,14,103)
  const list=r.stops.map(a=>a[1]).slice(0,9)
  let y=43
  rect(c,11,y,4,(list.length-1)*17,'#007b53')
  for(const n of list){
   rect(c,8,y-5,10,10,'#0e3730',5);rect(c,10,y-3,6,6,n===name?'#ea432e':'#fcfcf6',3)
   ink(c,n,23,y,10,98,'#243834','bold','left')
   y+=17
  }
  for(let j=0;j<5;j++)rect(c,8,196+j*5,j%2?71:108,1.7,'#79817a')
 })
 return {roundel:transitMark(art),nameplate,direction,yellowLine,map}
}

// A sheltered fare reader with the blue contactless target and a call box.
function fare(f,s,h){
 f.block(0,h,0,.152,1.49,.146,iron)
 f.block(0,h+.8,0,.324,.666,.242,slate)
 f.block(0,h+1.16,s*.122,.24,.21,.03,0xbde0c2,16)
 f.block(0,h+.891,s*.132,.189,.187,.028,0x107eab)
 f.block(0,h+.953,s*.159,.108,.062,.022,cream)
 f.block(0,h+1.445,0,.344,.042,.252,yellow)
}
// A single electronic arrival board per platform, updated once a second
// while in view. The time is computed from the same clock as the consist.
function display(group,boards,frame,r,id,d,s,y){
 const p=frame.p(0,y,0)
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map})
 const plane=new T.Mesh(new T.PlaneGeometry(1.346,.336),material)
 const [x,,z]=frame.p(0,0,1)
 plane.position.set(...frame.p(0,y,.105))
 plane.rotation.y=atan2(x-p[0],z-p[2])
 group.add(plane)
 frame.block(0,y-.197,0,1.443,.398,.201,0x151c1e)
 boards.push({r,id,s,d,x:p[0],z:p[2],map,c:canvas.getContext('2d'),visit:r.service.visits.find(v=>v.id===id&&v.dir===s)})
}
function boardText(o,rail){
 const t=rail.clock
 const gap=(o.visit.time-t)%o.r.service.interval
 const next=gap<0?gap+o.r.service.interval:gap
 const end=o.d===o.r.terminal
 const depart=end?o.r.service.visits.find(v=>v.id===o.id&&v.dir<0):o.visit
 const left=((depart.time-t)%o.r.service.interval+o.r.service.interval)%o.r.service.interval
 const manual=operatorMessage(rail,o.r,o.visit)||(end&&operatorMessage(rail,o.r,depart))
 const label=end&&o.s<0?'OTHER TRACK':manual||(end&&left>o.r.service.interval-depart.dwell?'BOARDING':
  end&&left<o.r.turn-11?'DEPARTS '+ceil((left+11)/60)+' MIN':
  next>o.r.service.interval-11?(end?'LAST STOP':'BOARDING'):next<8?'ARRIVING':ceil(next/60)+' MIN')
 if(label===o.last)return
 o.last=label
 const c=o.c
 rect(c,0,0,256,64,'#0f1111')
 ink(c,o.r.line+'  '+(o.s>0&&!end?o.r.out:o.r.in).toUpperCase(),9,17,22,239,'#ffaf48','bold','left')
 ink(c,label,9,47,23,227,'#ffb24c','bold','left')
 for(let y=0;y<64;y+=3)rect(c,0,y,256,.75,'#1f1a1570')
 o.map.needsUpdate=true
}

function shelter(scene,g,B,kit,r,d,s,l,y,style,art){
 const island=s===0,length=style==='bu'?45.7:island?32:style==='red'?10.6:8.1
 const steps=ceil(length/4.65),half=island?2.58:style==='bu'?1.282:.984
 const color=style==='red'?red:island?steel:style==='bu'?slate:pine
 const {frame,beam,quad,pos}=kit
 const height=y+(island?3.585:style==='bu'?3.32:2.568)
 const mosaic=style==='bu'?art.plate('art',199,165,c=>{
  const palette=['#c4dad7','#6dbaba','#27748a','#ffc04c','#cf5753','#34535e','#adb4d4']
  rect(c,0,0,199,165,palette[0])
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   c.fillStyle=palette[(i+2*j)%7];c.beginPath();c.arc(i*33+17,j*33+17,16,0,PI*2);c.fill()
  }
 }):null
 for(let i=0;i<=steps;i++){
  const a=d-length/2+i*length/steps,b=a+length/steps
  const f=frame(a,l),z=island?0:s*(half-.182)
  f.block(0,y,z,.162,height-y,.165,color)
  f.block(0,y,z,.244,.118,.227,tin)
  for(const j of sides){
   f.beam([0,height-.765,z],[0,height-.125,j*(half-.079)],.063,color,4)
   if(i===steps)continue
   const L=l+j*half
   quad(a,b,l,L,l,L,height,height+.129,height,height+.129,island?0xa7b4b4:cream,6)
   beam(a,b,L,L,height-.06,.223,.109,color)
   beam(a,b,l+j*.58,l+j*.58,height-.13,.056,.121,0xffefd1,height-.13,16)
  }
  if(i===steps)continue
  const mid=(a+b)*.5,F=frame(mid,l)
  if(!island){
   F.block(0,y+.153,z-.021*s,b-a-.152,1.911,.044,glass,8)
   F.block(0,y+.839,z,b-a,.055,.082,tin)
   if(mosaic&&i%4===1)mosaic(F,0,y+.313,z+.06,2.034,1.625)
  }
  if(i%3===0){
   const side=s||((i%2)*2-1)
   const p=r.sample(mid,l+side*(island?.46:half-.565),1.487)
   const seat=B.frame(p.x,p.z,-side*p.dx,-side*p.dz,r.y(mid)+y)
   bench(seat,0,0,1.87)
   lamp(scene,pos(mid,l,height-.161),.647,0xffefce,r.y(mid)+y)
  }
 }
}
function stairs(B,r,kit,d,y,length,width,dir){
 const terrain=r.ground(d+dir*length)-r.y(d)+.021
 const top=terrain>y+.41?Math.max(terrain,6.542+r.y(d+dir*length)-r.y(d)):terrain
 if(top<y+.41)return
 const count=ceil((top-y)/.18),f=kit.frame(d,0,dir)
 const depth=length/count
 for(let i=0;i<count;i++){
  const h=y+(top-y)*(i+1)/count
  f.block((i+.5)*depth,h-.23,0,depth+.016,.231,width,stone,4)
  if(i%5===0)for(const j of sides)f.block((i+.5)*depth,h-.08,j*(width/2-.125),.066,1.062,.066,iron)
 }
 for(const s of sides){
  const l=s*(width/2-.125)
  f.beam([0,y+.969,l],[length,top+.969,l],.045,iron)
  f.beam([0,y-.217,l],[length,top-.27,l],.19,steel,4)
 }
}

function station(scene,g,mat,r,[id,name,d,D],people,boards,rand){
 const B=batch(T,mat),kit=pathKit(B,r),{pos,frame,beam,quad}=kit
 const group=new T.Group(),art=panelAtlas(512,{lit:true,pack:true})
 const {roundel,nameplate,direction,yellowLine,map}=graphics(art,r,id,name)
 const modern=id==='amory'||id==='babck',island=r.north,priv=r.key==='D'
 const length=modern?68.58:island?76:priv?58:49
 const y=stepHeight(r,id)
 const width=island?6.318:priv?2.961:modern?2.732:2.194
 const style=modern?'bu':id==='nuniv'?'red':island?'glx':'local'
 const align=(d,l,dir=1)=>{
  const p=r.sample(d,l,1.5)
  return B.frame(p.x,p.z,dir*p.dx,dir*p.dz,r.y(d)+y)
 }
 for(const side of island?[0]:sides){
  const m=side<0?D:d,half=length/2,l=side*(r.spacing(m)+1.504+width/2)
  const left=l-width/2,right=l+width/2
  const edges=island?sides:[-side]
  const steps=ceil(length/3.996)
  for(let i=0;i<steps;i++){
   const u=m-half+length*i/steps,v=m-half+length*(i+1)/steps
   beam(u,v,l,l,-.215,y+.194,width,stone,-.215,4)
   quad(u,v,left,right,left,right,y-.012,y-.012,y-.012,y-.012,0xc3beb1,priv?5:4)
   for(const sign of edges){
    const e=l+sign*width/2,h=e-sign*.073,k=h-sign*.495
    yellowLine.face([pos(u,h,y),pos(v,h,y),pos(v,k,y),pos(u,k,y)])
    beam(u,v,e,e,y-.13,.128,.074,cream)
   }
   if(side!==0){
    const h=l+side*(width/2-.055)
    if(!priv){
     beam(u,v,h,h,y+.975,.073,.074,pine)
     beam(u,v,h,h,y+.112,.053,.057,iron)
     const f=frame(u,h)
     f.block(0,y,0,.077,1.075,.071,iron)
     for(let j=1;j<13;j++)f.block((v-u)*j/13,y+.119,0,.033,.902,.038,pine)
    }
   }
  }
  if(side){
   for(const j of sides){
    const a=m+j*half,b=a+3.45*j
    const down=priv?y-.08:-.131
    quad(a,b,left,right,left,right,y,y,down,down,stone,4)
    const end=align(a-j*.6,l+side*(width/2-.318),side)
    end.block(0,0,0,.108,3.201,.108,iron)
    for(const k of sides){
     const pole=align(a-j*.6,l+side*(width/2-.318),k)
     roundel(pole,0,2.557,.077,.76)
    }
    fare(align(a-j*2.396,l+side*(width/2-.304)), -side,0)
   }
  }
  if(island)extension(scene,B,kit,r,id,name,m,y,art,roundel,
   (face,s,y)=>display(group,boards,face,r,id,m,s,y),stairs)
  else shelter(scene,g,B,kit,r,m,side,l,y,style,art)
  // Stop signs read correctly from both the road and the train windows.
  for(const j of sides){
   const place=m+j*(half-(modern?6.579:island?11:7))
   const depth=l+side*(width*.5-.151)
   const sign=align(place,depth)
   for(const e of sides)sign.block(e*1.341,0,0,.092,2.615,.104,iron)
   sign.block(0,1.806,0,3.541,.673,.115,iron)
   sign.block(0,1.335,0,2.31,.417,.095,iron)
   for(const k of sides){
    const face=align(place,depth,k)
    nameplate(face,0,1.817,.064,3.52,.64)
    direction(side||-k)(face,0,1.342,.056,2.267,.398)
   }
   if(!side){
    roundel(sign,0,2.496,.128,.87)
    roundel(align(place,depth,-1),0,2.496,.128,.87)
    fare(align(place+j*2.5,0),j,0)
   }
  }
  if(!island){
   const f=align(m+(modern?19:6.121)*side,l+side*(width*.5-.252),-side)
   f.block(0,0,0,.091,2.64,.097,tin)
   f.block(0,.648,0,.662,1.238,.115,iron)
   map(f,0,.668,.062,.63,1.197)
   display(group,boards,f,r,id,m,side,2.246)
  }
  // Staggered painted-steel lamps illuminate each waiting area.
  for(const j of sides){
   const q=m+j*(half-3.259),z=l+side*(width*.5-.178)
   const f=align(q,z)
   f.block(0,0,0,.084,3.995,.084,iron)
   f.block(0,3.912,-side*.447,.246,.17,1.102,slate)
   f.block(0,3.876,-side*.772,.221,.044,.418,0xffedc7,16)
   lamp(scene,pos(q,z-side*.746,3.842+y),.756,0xffebc7,r.y(q)+y)
  }
  if(priv){
   const s=id==='fenwy'?-1:1
   const a=m+s*(half-1),top=r.ground(a)-r.y(a)
   if(top>y+.4){
    const f=align(a,l,s)
    const h=top-y,N=ceil(h/.171)
    for(let i=0;i<N;i++)f.block((i+.5)*.316,h*(i+1)/N-.23,0,.33,.231,1.849,stone,4)
    for(const j of sides)f.beam([0,.934,.908*j],[N*.316,h+.943,.908*j],.048,pine)
   }
  }
  const count=(island?10:modern?7:['cool','harvd','buest','nuniv','brico'].includes(id)?8:4)+Math.floor(3*rand())
  for(let i=0;i<count;i++){
   const s=side||(i%2===0?1:-1)
   const a=m+((island?.494:.65)*length)*((i+.47+.32*rand())/count-.5)
   const z=l-s*(width*.5-.788-rand()*.301)
   const p=r.sample(a,z,3)
   people.push({...dresser(rand),x:p.x,z:p.z,base:r.y(a)+y,route:r.key,stop:id,side:s,
    yaw:p.yaw+(island?s:-s)*PI/2+(rand()-.5)*1.42,phase:rand()*6.28,pause:1,alpha:1,phone:rand()<.482,
    motion:0,range:2,react:0,look:0})
  }
 }
 group.add(B.mesh('Green Line · '+name+' platforms'))
 art.finish(group,'Green Line · '+name+' wayfinding')
 const {x,z}=r.sample((d+D)/2)
 areaDetail(scene,'Green Line · '+name,x,z,548,group)
}

export function platforms(scene,g,mat){
 const people=[],boards=[],rand=random(83999)
 for(const r of g.rail.routes)for(const stop of r.stops)station(scene,g,mat,r,stop,people,boards,rand)
 const central=riverStations(scene,g,mat,people,rand)
 people.forEach(commuter)
 const boarders=exchange()
 const draw=crowd(scene,84,{local:true,name:'Green Line riders',kit:commuterKit})
 const visible=[]
 let refresh=0,lastX=Infinity,lastZ=Infinity,lastTime=-Infinity
 return (dt,x,z)=>{
  const t=g.rail.clock
  if((refresh-=dt)<=0||(x-lastX)**2+(z-lastZ)**2>60**2||Math.abs(t-lastTime)>.42){
   lastX=x;lastZ=z;lastTime=t
   for(const o of boards)if((x-o.x)**2+(z-o.z)**2<310**2)boardText(o,g.rail)
   central(x,z)
   refresh=.36
  }
  visible.length=0
  for(const p of people){
   const range=(x-p.x)**2+(z-p.z)**2
   if(range>142**2)continue
   p.range=Math.sqrt(range)
   p.alpha=clamp((142-p.range)*.039,0,1)
   p.look=.382*sin(t*.629+p.phase)
   visible.push(p)
  }
  boarders(g.rail,visible,x,z)
  draw(visible,g,t)
 }
}

function riverStations(scene,g,mat,people,rand){
 const screens=[]
 for(const id of ['lech','spmnl']){
  const place=g.rail.locations.get(id)
  const r=place.route
  const m=r.service.visits.find(v=>v.id===id).d
  const {x,z}=r.sample(m)
  const B=batch(T,mat),group=new T.Group()
  const lech=id==='lech',y=stepHeight(r,id)
  for(const s of sides){
   const sign=clockBoard(group,g.rail,id,s)
   screens.push({x,z,sign})
   const t=m+s*(lech?19.4:17.969)
   const l=s*(lech?r.spacing(t)-3.223:r.spacing(t)+3.19)
   const p=r.sample(t,l)
   const f=B.frame(p.x,p.z,s*p.dz,-s*p.dx,r.y(t))
   f.block(0,2.637,0,2.937,.738,.153,iron)
   for(const k of sides){
    const face=B.frame(p.x,p.z,k*p.dz,-k*p.dx,r.y(t))
    sign.add(face,0,3.009,.09)
    f.block(k*1.139,3.358,0,.059,.729,.067,slate)
   }
   for(let i=0;i<(lech?12:8);i++){
    const d=m+(i-(lech?5.5:3.5))*(lech?3.768:4.183)+rand()*.811
    const a=r.spacing(d)+(lech?-1:1)*(2.478+rand()*.311)
    const q=r.sample(d,s*a)
    people.push({...dresser(rand),x:q.x,z:q.z,base:r.y(d)+y,route:r.key,stop:id,side:s,
     yaw:q.yaw+(lech?s:-s)*PI/2+(rand()-.5)*1.007,phase:rand()*6.28,
     pause:1,alpha:1,phone:rand()<.47,motion:0,range:2,react:0,look:0})
   }
  }
  group.add(B.mesh('Green Line · river station screens'))
  areaDetail(scene,'Green Line · '+place.name+' arrivals',x,z,396,group)
 }
 return (x,z)=>{
  for(const item of screens){
   if((item.x-x)**2+(item.z-z)**2<299**2)item.sign.refresh()
  }
 }
}
