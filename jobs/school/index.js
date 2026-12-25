import {clamp} from '../../roads.js'
import {distance,side,forward,mph,trip,tripDistance} from '../common.js'
import {schoolCourse,lot,conePosts} from './lot.js'
import {practiceLot} from './models.js'
import {drawSchool,plotSchool} from './gauge.js'

const {abs,min,max,hypot,cos,sin,round}=Math
const hold=.47
export function school(g,p){
 const {s,tick,remaining,end,info:status,flash}=trip(120)
 const course=schoolCourse()
 const {path,gates,start}=course
 const cones=conePosts(course)
 let audio,switchStage,paint
 Object.assign(s,{d:0,hold:0,next:gates[0],pace:0,clips:0,precision:0,redos:0,
  limitX:0,limitZ:0,prev:-55,offset:0,margins:0,inside:false,lost:false,prediction:0})
 function begin(ctx){
  audio=ctx.audio
  switchStage=ctx.switchStage
  g.reserved=(x,z)=>lot(x,z,8)
  g.noWalk=g.reserved
  paint=practiceLot(ctx.root,g,course,cones,s)
 }
 function restart(){
  if(s.done||s.elapsed-s.last<.84)return
  // After a missed speed gate give the entire run-up again. Other
  // exercises rejoin the ribbon near the previous successful gate.
  s.last=s.elapsed;s.redos++;s.penalty+=4
  const d=s.checkpoint<2?0:gates[s.checkpoint-1].d+1.5
  if(!d){s.checkpoint=0;s.pace=0;s.next=gates[0]}
  const {x,z,yaw}=path.sample(d,0,2)
  s.hold=0;s.inside=s.lost=false;s.d=d;s.prev=forward({x,z},s.next)
  switchStage({x,z,yaw})
  flash('Back on course   ·   −4 s',1.05)
 }
 function advance(){
  const gate=s.next
  if(gate.box){
   s.precision+=round(400*max(0,1.-.68*abs(s.prev)/gate.box-.32*abs(s.offset)/gate.width))
   s.hold=0;s.inside=false
  }else if(s.checkpoint===0){
   s.pace=mph(p.v)
  }else s.margins+=min(1,abs(s.offset)/gate.width)
  s.checkpoint++
  if(s.checkpoint===gates.length){end(s.clips||s.redos?'Course complete!':'Clean run!',true);return}
  s.next=gates[s.checkpoint]
  s.prev=forward(p,s.next);s.offset=side(p,s.next);s.lost=false
 }
 function hitCones(dt){
  const a=cos(p.yaw),b=sin(p.yaw)
  for(const c of cones){
   if(c.down){
    if(c.down<1.6)c.down+=dt
    continue
   }
   const x=c.x-p.x,z=c.z-p.z
   if(abs(x)>3.02||abs(z)>3.02)continue
   const u=x*a-z*b,v=-x*b-z*a
   if(abs(u)>1.055||abs(v)>2.429)continue
   c.down=.0001;c.side=u>0?1:-1;c.speed=clamp(abs(p.v),1.1,22)
   c.dir=p.yaw+(p.v<-.1?Math.PI:0)-c.side*.333
   s.clips++;s.penalty+=1.5
   if(s.elapsed-s.last>.39){
    s.last=s.elapsed
    flash('Cone down   ·   −1.5 s',.96)
    audio?.thud?.(.24)
   }
  }
 }
 function step(dt){
  if(!tick(dt))return
  if(!lot(p.x,p.z,-1.19)){restart();return}
  hitCones(dt)
  const q=s.next,v=hypot(p.v,p.slip||0)
  const longitudinal=forward(p,q)
  s.offset=side(p,q)
  const across=abs(s.offset)
  const near=path.project(p.x,p.z,max(0,(gates[s.checkpoint-1]?.d||0)-21),min(path.length,q.d+14))
  s.d=near?.d||0
  s.progress=min(q.d,s.d)/path.length*.966
  s.prediction=max(0,p.v)**2/(2*max(1.66,9.81*((p.dynamics?.grip||.37)*.935+sin(p.dynamics?.grade||0))+.22))
  if(q.box){
   // Fit the four corners in the painted box, including a crooked arrival.
   const c=abs(cos(p.yaw-q.yaw)),b=abs(sin(p.yaw-q.yaw))
   s.limitX=q.width-(.935*c+2.31*b)
   s.limitZ=q.box-(2.31*c+.935*b)
   s.inside=across<=s.limitX&&abs(longitudinal)<=s.limitZ&&b<.51
   s.hold=s.inside&&v<.41?s.hold+dt:0
   s.lost=longitudinal>15||across>13||(longitudinal>0&&abs(sin(p.yaw-q.yaw))>.94)
   s.prev=longitudinal
   if(s.hold>=hold)advance()
  }else{
   const good=s.prev<0&&longitudinal>=0&&across<q.width&&p.v>.38&&cos(p.yaw-q.yaw)>.45
   s.prev=longitudinal
   s.lost=longitudinal>.16||near.distance>14.5||(longitudinal>=0&&across>=q.width)
   if(good)advance()
  }
 }
 function info(){
  const q=s.next,i=s.checkpoint,v=abs(p.v)
  const gap=-s.prev,dist=tripDistance(distance(p,q))
  const stage=i===0?'Launch':i===1?'Brake':i<5?'Hairpin':i<8?'Slalom':'Final stop'
  let hint='',key='',warn=false,ready=false
  let title=stage+'   /   '+dist
  if(i===0){
   title='Aim for 30 mph'
   key='W';hint='Build speed to the striped line'
   if(gap<7){key='S';hint='Brake at the line';warn=true}
   else if(mph(v)>=30){key='';hint='Lift off   ·   Brake at the line';ready=true}
  }else if(q.box){
   const off=abs(s.offset)
   if(s.inside){key='Space';hint='Hold still in the box';ready=true}
   else if(gap<-s.limitZ){key='S';hint='Reverse into the blue box';warn=true}
   else if(gap<q.box+1&&off>s.limitX){hint='Move '+(s.offset<0?'right':'left')+' into the box'}
   else if(gap<s.limitZ&&abs(sin(p.yaw-q.yaw))>=.51){hint='Straighten up inside the box'}
   else if(s.prediction>=gap-2&&v>2){key='S';hint='Brake now   ·   Release at zero';warn=true}
   else if(v<2.3){key='W';hint='Ease forward to the blue box'}
   else hint='Coast toward the stop box'
  }else{
   const gapToLine=gap-max(0,s.prediction-7)
   const speed=i<5?17:14
   const fast=mph(v)>speed+2&&gapToLine<16
   const mark=side(q,p)
   const turn=mark<-1.21?'Left':mark>1.21?'Right':'Straight'
   hint=fast?'Ease off   ·   Aim for '+speed+' mph':turn+' through the gold flags'
   warn=fast
  }
  if(s.lost){key='E';hint='Rejoin the course   ·   −4 s';warn=true;ready=false}
  const pts=375+remaining()*8.2+s.precision+max(0,356-abs(s.pace-30)*33)-
   s.clips*41-s.redos*60+(i>=5?max(0,260-60*s.margins):0)
  const summary=(s.pace?s.pace+' mph at the line   ·   ':'')+s.clips+' cones   ·   '+s.precision+'/800 stopping   ·   '+s.redos+' rejoins'
  const detail=i===0?'Brake with S at the stripe':q.box?'Stop in blue   ·   Hold Space':q.name+'   ·   Gate '+(i-1)+' / 6'
  return status(title,detail,pts,summary,{hint,key,ready,warn,use:s.lost?restart:null})
 }
 function action(code){
  if(code!=='KeyE')return false
  if(s.lost)restart()
  return true
 }
 return {s,start,course,cones,begin,step,action,info,pavement:lot,
  paint:dt=>paint?.(dt),chart:c=>plotSchool(c,course,s),draw:c=>drawSchool(c,s,p),
  weather:{condition:'snow',season:3,hour:14.7}}
}
