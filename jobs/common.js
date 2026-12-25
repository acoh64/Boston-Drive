import {clamp} from '../roads.js'
import {course} from '../course.js'
import {angle} from '../sim.js'

const {sin,cos,hypot,atan2,abs,max,min,round,PI}=Math
export const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
export const side=(p,q)=>(p.x-q.x)*cos(q.yaw)-(p.z-q.z)*sin(q.yaw)
export const forward=(p,q)=>-(p.x-q.x)*sin(q.yaw)-(p.z-q.z)*cos(q.yaw)
export const offset=(at,r=0,d=0)=>({x:at.x+r*cos(at.yaw)-d*sin(at.yaw),z:at.z-r*sin(at.yaw)-d*cos(at.yaw),yaw:at.yaw})
export const fraction=n=>clamp(n,0,1)
export const tripDistance=v=>v>.095*1609?(v/1609).toFixed(1)+' mi':round(max(0,v)*3.28084)+' ft'
export const mph=v=>round(abs(v)*2.236936)
export const reverse=p=>({...p,yaw:angle(p.yaw+PI)})
export const aim=(p,q)=>atan2(p.x-q.x,p.z-q.z)
export const inch=n=>{const h=round(n/.0254);return Math.floor(h/12)+'′'+h%12+'″'}
export function street(g,x,z,name,filter){
 const h=g.nearest(x,z,s=>(!name||s.road.n===name)&&(!filter||filter(s)),true)
 if(!h)throw Error('Road unavailable at '+[x,z,name])
 return h
}
export const target=(h,name)=>({...h,name,challenge:true})
export function along(path,d,D,gap=4,smooth=3.61,side=0){
 const n=Math.max(1,Math.ceil(abs(D-d)/gap))
 return Array.from({length:n+1},(_,i)=>{
  const s=d+(D-d)*i/n
  return path.sample(s,typeof side==='function'?side(s):side,smooth)
 })
}
export function numbered(g,...ids){return course(ids.flatMap(i=>g.jobRoads[i].p))}
export function trip(limit){
 const s={elapsed:0,limit,penalty:0,bonus:0,checkpoint:0,progress:0,done:null,reason:'',bumps:0,last:-2,
  notice:'',until:-1,near:false,paused:false,action:''}
 const remaining=()=>max(0,limit+s.bonus-s.penalty-s.elapsed)
 function flash(text,delay=1.717){s.notice=text;s.until=s.elapsed+delay}
 function end(reason,win=false){
  if(s.done)return
  s.done=win?'win':'loss';s.reason=reason
  if(win)s.progress=1
 }
 function tick(dt){
  if(s.done||dt<=0)return false
  s.elapsed+=dt
  if(s.elapsed>s.until)s.notice=''
  if(!remaining()){end('Time’s up');return false}
  return true
 }
 function bump(hit,minSpeed=1.42,delay=1.04){
  if(s.done||s.elapsed-s.last<delay||hit.speed<minSpeed)return false
  s.last=s.elapsed;s.bumps++
  return true
 }
 function info(title,detail,score,summary,extra={}){
  return {title,detail:s.notice||detail,time:remaining(),progress:fraction(s.progress),done:s.done,
   checkpoint:s.checkpoint,score:max(0,round(score)),verdict:s.reason,summary,...extra}
 }
 return {s,tick,end,remaining,flash,bump,info}
}
// A route-local query for signals, competing traffic and minimap marks.
// Keep the broad phase cheap when a challenge spans multiple districts.
export function corridor(path,r=13){
 const bins=new Map(),key=(x,z)=>Math.floor(x/40)*10000+Math.floor(z/40)
 for(const q of along(path,0,path.length,r*.584)){
  const k=key(q.x,q.z)
  for(const i of [k-10000,k,k+10000])for(const j of [i-1,i,i+1]){
   if(!bins.has(j))bins.set(j,[])
   bins.get(j).push(q)
  }
 }
 return (x,z)=>bins.get(key(x,z))?.some(p=>(p.x-x)**2+(p.z-z)**2<r*r)||false
}
export function ribbon(c,path,start=0,end=path.length,color='#58e6d1',w=6){
 if(end<=start)return
 const step=max(3,(end-start)/160)
 c.beginPath()
 for(let d=start;d<end;d+=step){
  const a=path.sample(d)
  if(d===start)c.moveTo(a.x,a.z)
  else c.lineTo(a.x,a.z)
 }
 const p=path.sample(end)
 c.lineTo(p.x,p.z)
 c.lineWidth=w+3;c.strokeStyle='#142338c4';c.stroke()
 c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
export function dot(c,q,col='#ffe267',r=10){
 for(const [R,k] of [[r+3,'#1b293a'],[r,col]]){
  c.beginPath();c.arc(q.x,q.z,R,0,2*PI);c.fillStyle=k;c.fill()
 }
}
