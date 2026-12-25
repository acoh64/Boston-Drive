// Headless driving trials. Use the same spawn, controller inputs and public
// physics step as a driver. No forced velocity or yaw after the start gate.
import {spawn,physics,angle} from '../sim.js'
import {clamp} from '../roads.js'
import {course} from '../course.js'
import {suspension} from '../suspension.js'

const {min,max,abs,atan2,sqrt}=Math
export const conditions={dry:{},rain:{wet:.77},storm:{wet:1},snow:{snow:1}}
export const flat={onRoad:()=>true,inBounds:()=>true,collides:()=>false}
export function car(v=0){
 const p={dist:0,wheel:0}
 spawn(p,{x:0,z:0,yaw:0,s:{road:{},w:2}})
 p.v=v
 return p
}

export function stop(weather,overrides={},v=19){
 const g={...flat,weather,...overrides},p=car(v)
 let abs=0,n=0
 while(p.v>0&&n<2500){
  physics(p,{brake:true},g,.01)
  abs=max(abs,p.dynamics.abs)
  n++
 }
 return {distance:p.dist,seconds:n*.01,speed:p.v,abs}
}

export function launch(weather,overrides={}){
 const g={...flat,weather,...overrides},p=car()
 let t30=Infinity,t60=Infinity,tc=0
 for(let i=1;i<=5000;i++){
  physics(p,{gas:true},g,.01)
  tc=max(tc,p.dynamics.tc)
  if(p.v>=30*.44704)t30=min(t30,i*.01)
  if(p.v>=60*.44704)t60=min(t60,i*.01)
 }
 return {t30,t60,mph:p.v/.44704,tc}
}

export function corner(weather,v=22){
 const p=car(v),g={...flat,weather}
 let slip=0,reach=0,settle=Infinity,stability=0
 for(let i=1;i<=500;i++){
  const holding=i<=145
  physics(p,{turn:holding?1:0,gas:holding},g,.01)
  slip=max(slip,abs(p.slip))
  stability=max(stability,abs(p.dynamics.stability))
  if(i===100)reach=-p.x
  if(!holding&&(abs(p.slip)>.125||abs(p.yawSpeed)>.036))settle=Infinity
  else if(!holding)settle=min(settle,(i-145)*.01)
 }
 return {reach,slip,settle,stability}
}

// Match each pedal/steering transition to the same time even when the
// requested frame interval doesn't divide the duration evenly.
export function weave(weather,hz){
 const g={...flat,weather},p=car(12)
 const sequence=[[1,{gas:true}],[.8,{gas:true,turn:1}],[.6,{turn:-.5}],[.5,{brake:true}],[1,{}]]
 for(const [seconds,cmd] of sequence){
  const n=Math.round(seconds*hz)
  for(let i=0;i<n;i++)physics(p,cmd,g,seconds/n)
 }
 return p
}

function follow(g,label,path,start,end,side,limit,condition){
 g.weather=conditions[condition]
 const p=g.player=Object.assign(car(),path.sample(start,side,4))
 g.under=g.over=null
 g.driveHeight=g.height
 g.locateDeck(p)
 g.ride.reset()
 const h=g.driveHeight(p.x,p.z)
 let d=start,peak=0,sum=0,i=0,bottom=h,maxGrade=0,slip=0,roll=0,covered=0,contact=0
 // Look ahead by about 0.7 seconds. Simple lane feedback and the same
 // digital pedals on every surface, with no access to the tire states.
 for(;d<end&&i<30000;i++){
  const aim=path.sample(d+clamp(p.v*.7,5.6,16),side,4)
  const error=angle(atan2(p.x-aim.x,p.z-aim.z)-p.yaw)
  const turn=clamp((error-.07*p.yawSpeed)*3.9,-1,1)
  const hit=physics(p,{turn,gas:p.v<limit,brake:p.v>limit+.6},g,.01)
  if(hit)throw Error(label+' hit '+hit+' at '+d)
  const q=path.project(p.x,p.z,d-2,d+7)
  d=q.d
  peak=max(peak,abs(q.side-side));sum+=(q.side-side)**2
  slip=max(slip,abs(p.slip));roll=max(roll,abs(p.roll))
  maxGrade=max(maxGrade,abs(Math.tan(p.dynamics.grade)))
  bottom=min(bottom,g.driveHeight(p.x,p.z))
  if(g.under&&!p.dynamics.snow)covered++
  contact=max(contact,...g.ride.contact)
 }
 if(d<end)throw Error(label+' timed out at '+d)
 return {label,condition,limit,distance:p.dist,seconds:i*.01,peak,rms:sqrt(sum/i),slip,roll,contact,
  rise:g.driveHeight(p.x,p.z)-h,bottom,maxGrade,covered:covered*.01,underground:!!g.under}
}

export async function city(){
 const {world,canvas}=await import('../tools/river/map.js')
 const {winterParking}=await import('./parking.js')
 const {g,scene}=await world({bands:true})
 g.desktop=true
 g.ride=suspension(g)
 const storrow=g.parkway.eb,tunnel=g.tubes[0].track
 const hill=course([[388.2,-420.5],[423.5,-428],[453.9,-433.3],[509.6,-443],[532.9,-447.2],[694.5,-475.5],[717,-478.6]])
 const routes=[
  follow(g,'Storrow Drive EB',storrow,50,storrow.length-65,1.5,19,'dry'),
  follow(g,'Storrow Drive EB',storrow,50,storrow.length-65,1.5,13,'snow'),
  follow(g,'Mount Vernon Street',hill,65,hill.length-5,1.3,10,'snow'),
  follow(g,'Ted Williams Tunnel',tunnel,0,tunnel.length-1,0,23,'snow')
 ]
 canvas()
 return {routes,parking:winterParking(g,scene)}
}
