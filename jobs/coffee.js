import {distance,trip,dot,fraction,tripDistance} from './common.js'
import {stopAt,inside,pickup} from './stops.js'
import {loadTray,coffeeTray,slosh,splash} from './tray.js'
import {sixPack,flavors} from '../iced.js'

const {abs,max,min,hypot,round}=Math
const itinerary=[
 [-351,483,'Boylston Street','BPL · Exeter'],
 [189,291,'Boylston Street','Berkeley St'],
 [532,-75,'Charles Street','Public Garden'],
 [90,-153,'Beacon Street','Beacon St'],
 [-1243,349,'Beacon Street','Mass Ave'],
 [-1790,731,'Lansdowne Street','Fenway Park']
]
const customers=[
 ['Pat','run',{style:'hood',skin:0xd19162,hair:0x523723,coat:0x466c89,pants:0x312931,cap:0x262c46}],
 ['Denise','tailor',{size:.97,coat:0x803235,tee:0xecdfc4,skin:0xe5ab80,scarf:0x36516f,hair:0xa58856,bun:true,fringe:true}],
 ['Ray','leaf',{size:1.066,build:1.066,coat:0x245442,cap:0x26352b,skin:0x985e44,hair:0x171515,beard:8}],
 ['Liv','shell',{size:.936,coat:0x292634,skin:0x995f46,hair:0x391e14,tee:0xe4a439,long:true,pose:'phone'}],
 ['Frank','crew',{build:1.093,style:'hood',skin:0xba7351,hair:0x46302a,beard:14,coat:0xea6d1d,cap:0xf5bd2e}],
 ['Mikey','sox',{coat:0xab3132,tee:0xf3e8e0,cap:0x142a49,skin:0xd8a279,hair:0x38251b,beard:5}]
]
export function coffee(g,p){
 const stops=itinerary.map(row=>stopAt(g,row))
 const depot=stopAt(g,[-607,599,'Boylston Street','Prudential'])
 const start={x:depot.road.x,z:depot.road.z,yaw:depot.yaw}
 const {s,remaining,tick,end,flash,bump,info:status}=trip(344)
 Object.assign(s,{drinks:loadTray(),min:1,total:0,grade:0,spill:0,lastV:0,waiting:0,served:null,toast:0,intro:false})
 let tray,curb
 function show(){
  const i=s.checkpoint
  if(i>=6)return
  const q=stops[i],[name,key,person]=customers[i]
  Object.assign(s,{q,name,key,near:false,ready:false,served:null,waiting:0,leg:max(1,distance(p,q))})
  curb.show(q,name,flavors[i].toUpperCase(),person,245+i)
 }
 function begin({root}){
  g.reserved=(x,z)=>hypot(x-depot.x,z-depot.z)<10||stops.some(q=>abs(q.x-x)<13&&abs(q.z-z)<13)
  g.noWalk=(x,z)=>stops.some(q=>abs(q.wait.x-x)<1.54&&abs(q.wait.z-z)<1.54)
  tray=sixPack(g);curb=pickup(root,g,{color:'#ffae6a'})
  g.dialogue?.preload();show()
 }
 function impact(hit){
  if(s.checkpoint===6||!bump(hit,1.28,.742))return
  splash(s.drinks,hit.speed);flash('Impact   /   Lids leaking!',1.31)
 }
 function deliver(){
  if(s.done||s.served||!s.ready)return
  const i=s.checkpoint,q=s.drinks[i]
  const intact=q.fill>.785
  s.total+=q.fill;s.grade+=intact?1:0
  flash(flavors[i]+'   /   '+round(q.fill*100)+'% full',2.17)
  g.dialogue?.say(s.key+(intact?'_full':'_low'),true)
  s.checkpoint++;s.served=s.key;q.delivered=true
  curb.hide()
  s.near=s.ready=false
  if(s.checkpoint===6){
   s.progress=1;s.paused=true
   p.v=p.slip=0
  }
 }
 function action(code){
  if(code!=='KeyE')return false
  deliver();return true
 }
 function step(dt){
  if(!dt||s.done)return
  if(s.checkpoint===6){
   if((s.waiting+=dt)>3.815)end(s.grade===6?'Perfect coffee run!':'Six delivered!',true)
   return
  }
  if(!tick(dt))return
  if(!s.intro){s.intro=true;g.dialogue?.say('counter_load')}
  if(s.served&&(s.waiting+=dt)>1.813)show()
  const a=(p.v-s.lastV)/dt
  s.lastV=p.v
  slosh(s.drinks,dt,p.v*p.yawSpeed/9.81,a/9.81)
  s.min=1;s.spill=false
  for(const cup of s.drinks)if(!cup.delivered){
   s.min=min(s.min,cup.fill)
   if(cup.spill>0)s.spill=true
  }
  if(s.min<.5){end('More than half a cup gone!');return}
  s.near=!s.served&&!g.under&&!g.over&&inside(p,s.q)
  s.ready=s.near&&hypot(p.v,p.slip)<1.07
  s.progress=(s.checkpoint+(s.served?0:.94*fraction(1-distance(s.q,p)/s.leg)))/6
 }
 function info(){
  const i=s.checkpoint,almost=distance(s.q,p)<25
  let hint='Keep every cup at least half full',key='',use=null
  if(s.served)hint=i===6?'Last coffee out  ·  Go Sox!':'Delivered to '+s.name
  else if(s.ready){hint='Hand '+s.name+' the '+flavors[i].toLowerCase();key='E';use=deliver}
  else if(s.near)hint='Stop to hand over the coffee'
  else if(almost)hint='Pull up to the blue box by '+s.name
  else if(s.spill)hint='Spilling! Ease off the brakes and steering'
  else if(s.elapsed>8)hint='Stop at the blue curb  ·  E to deliver'
  const high=s.total/max(1,i)
  return status(s.served?'Thanks!':s.q.label,
   s.name+'   ·   '+tripDistance(distance(s.q,p)),s.total*560+s.grade*163+remaining()*6.3-s.bumps*73,
   i+' of 6 delivered   ·   '+round(high*100)+'% average   ·   '+s.bumps+' bumps',
   {target:s.served?null:s.q.target,key,hint,use,ready:s.ready||!!s.served,warn:!s.served&&s.spill})
 }
 function paint(dt){
  tray.paint(s);curb.paint(s.elapsed,dt,s.ready,!!s.served)
 }
 return {s,start,stops,info,action,paint,step,begin,impact,draw:c=>coffeeTray(c,s),
  chart(c){if(!s.served)dot(c,s.q,'#ff974d')},clear(){tray.dispose();curb.clear()}}
}
