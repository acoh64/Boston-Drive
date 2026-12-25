import {links} from '../../crowd/limbs.js'
import {Vector3,Quaternion,Matrix4,Euler} from 'three'
import {sweetSpot} from './kit.js'
import {clamp} from '../../roads.js'

const {sin,cos,abs,min,max,atan2,PI,sqrt,hypot}=Math
const fade=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
const smooth=(a,b,t)=>fade((t-a)/(b-a))
const mix=(a,b,t)=>a+(b-a)*t
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const q=new Quaternion(),e=new Euler(),scale=V()
const matrix=new Matrix4()
function body(pos,a,b,c,w=1,h=1,d=1){
 return matrix.compose(pos,q.setFromEuler(e.set(a,b,c,'YXZ')),scale.set(w,h,d))
}

const across=V(),rear=V()
// Clamp the time parameter at each end of the swing. The keys describe
// the centre of the grip followed by the racquet's long axis. Interpolate
// through the impact frame rather than easing to a halt at contact.
function strokeAt(t,keys){
 let i=0
 while(i<keys.length-2&&t>keys[i+1][0])i++
 const a=keys[max(i-1,0)],b=keys[i],c=keys[i+1],d=keys[min(keys.length-1,i+2)]
 const u=clamp((t-b[0])/(c[0]-b[0]),0,1)
 const sr=(c[0]-b[0])/(c[0]-a[0]),er=(c[0]-b[0])/(d[0]-b[0])
 function fn(k){
  return mix(b[k],c[k],fade(u))+u*(1-u)*((1-u)*sr*(c[k]-a[k])-u*er*(d[k]-b[k]))
 }
 return [V(fn(1),fn(2),fn(3)),V(fn(4),fn(5),fn(6)).normalize()]
}
const settle=[.318,.998,-.406,.537,.684,-.511]
const meet=[-.278,1.107,-.401]
function swing(t,wing,impact,serve){
 const s=wing,dir=serve?V(.096,.993,-.041).normalize():V(s*.927,clamp(impact.y-.978,-.51,.379),-.121).normalize()
 const grip=impact.addScaledVector(dir,-sweetSpot)
 const hit=[0,grip.x,grip.y,grip.z,dir.x,dir.y,dir.z]
 if(serve)return strokeAt(t,[
  [-.992,.198,1.067,-.434,-.614,.628,-.551],
  [-.782,.338,.849,-.255,.186,-.51,-.827],
  [-.559,.51,1.073,.232,.786,.182,.583],
  [-.34,.465,1.584,.188,.147,.974,.155],
  [-.196,.281,1.613,.216,-.384,-.781,.633],
  [-.077,.308,1.851,.048,-.233,.295,.871],
  hit,
  [.073,.2,1.604,-.563,-.419,-.21,-.89],
  [.189,-.283,1.156,-.486,-.807,-.443,-.387],
  [.314,-.364,.941,-.227,-.664,-.689,.06],
  [.71,...settle]
 ])
 return strokeAt(t,[
  [-.584,...settle],
  [-.408,s*.421,1.283,-.316,s*.627,.784,.081],
  [-.237,s*.536,1.063,s>0?.176:-.013,s*.527,.41,.778],
  [-.091,s*.538,max(.662,grip.y-.126),s>0?.077:-.069,s*.73,-.228,.829],
  hit,
  [.088,s*.194,grip.y+.251,-.553,s*.406,.494,-.821],
  [.186,s*-.142,1.379,-.544,s*-.629,.73,-.262],
  [.309,s*-.298,1.492,-.273,s*-.652,.217,.742],
  [.589,s*-.021,1.138,-.451,s*-.49,.713,-.411],
  [.728,...settle]
 ])
}

function animateArms(write,p,shoulder,t,stroke,idle){
 const s=stroke?.side||1,serve=stroke?.serve
 const center=point=>V((point.x-p.x)*p.s,point.y,(point.z-p.z)*p.s).divideScalar(p.scale)
 const [grip,dir]=stroke?swing(t,s,center(stroke.point),serve):[V(...settle),V(...settle.slice(3)).normalize()]
 const relaxed=idle&&!stroke
 if(relaxed){
  grip.set(.373,.864,-.173)
  dir.set(.259,-.83,-.456).normalize()
 }
 const left=V(...meet)
 if(serve){
  const toss=V(-.103,1.865,-.271)
  if(t<=-.608)left.copy(center(p.game.ball)).add(V(-.02,-.053,0))
  else{
   left.lerpVectors(toss,V(-.179,1.774,-.237),smooth(-.61,-.347,t))
   left.lerp(V(-.264,1.029,-.423),smooth(-.314,-.036,t))
   left.lerp(V(.093,1.247,-.302),smooth(.004,.247,t))
   left.lerp(V(...meet),smooth(.331,.708,t))
  }
 }else if(s<0){
  left.lerp(grip.clone().addScaledVector(dir,.104),smooth(-.573,-.326,t)*(1-smooth(.187,.336,t)))
 }else if(stroke){
  left.lerp(V(.014,1.289,-.671),smooth(-.513,-.246,t))
  left.lerp(V(-.548,1.062,-.103),smooth(-.248,.026,t))
  left.lerp(V(-.315,1.018,-.429),smooth(.099,.346,t))
  left.lerp(V(...meet),smooth(.398,.711,t))
 }else if(relaxed)left.set(-.309,.822,-.199)
 const shoulders=[]
 for(const k of [-1,1]){
  const shoulderPoint=V(.191*k,.411,0).applyMatrix4(shoulder)
  const hand=k>0?grip:left
  const reach=hand.clone().sub(shoulderPoint)
  if(reach.length()>.607)hand.copy(shoulderPoint).addScaledVector(reach,.607/reach.length())
  shoulders.push(shoulderPoint)
 }
 const rail=V(0,0,1)
 if(abs(dir.z)>.852)rail.y=.51
 across.crossVectors(dir,rail).normalize()
 rear.crossVectors(across,dir).normalize()
 write(14,matrix.makeBasis(across,dir,rear).setPosition(grip))
 for(const sign of [-1,1]){
  const shoulderPoint=shoulders[sign>0?1:0]
  const hand=sign>0?grip:left
  const pole=V(sign*.468,-1,.75)
  if(serve&&sign>0)pole.set(.54,-.711,.657)
  links(write,sign>0?11:8,shoulderPoint,hand,pole,.297,.308,true)
 }
}

const shoulders=new Matrix4()
export function pose(p,write){
 const {game,runner}=p,time=game.time
 const {s,x,z,scale:height,vx,vz,phase,hit,incoming}=runner
 const idle=game.phase==='break'||game.phase==='over'
 const ready=game.phase==='ready'&&game.players[game.server]===runner
 const stroke=incoming&&time-incoming.at>(incoming.serve?-1.069:-.584)?incoming:
  hit&&time-hit.at<.727?hit:ready?{at:time+1.017,side:1,serve:true,point:game.ball}:null
 const t=stroke?time-stroke.at:1.4,wing=stroke?.side||1
 const serving=stroke?.serve
 const speed=hypot(vx,vz),running=min(1,speed*.342)
 const pace=phase*2
 const hop=.026*running*sin(pace+.213)
 const breath=.013*sin(4.199*time+p.number)
 const split=stroke?smooth(-.448,-.119,t)*(1-smooth(.04,.307,t)):0
 let hip=.869+breath+hop-.03*running
 let jump=0,tilt=.156+.062*running,turn=.083*sin(phase)*running,rock=clamp(-s*vx*.024,-.17,.17),stance=.226
 const build=.911+.068*sin(.919*p.number+2.367)
 if(idle&&!stroke){hip=.927+breath*.5;tilt=.014;stance=.137;turn=.079*cos(time)}
 if(serving){
  const bend=smooth(-.83,-.387,t)*(1-smooth(-.373,-.074,t))
  jump=.099*max(0,1-((t+.037)/.145)**2)
  hip=.894-.172*bend+.043*smooth(-.181,-.026,t)*(1-smooth(.1,.318,t))+jump-.11*smooth(.06,.174,t)*(1-smooth(.177,.42,t))
  tilt=.063-.376*bend+.441*smooth(-.068,.146,t)*(1-smooth(.153,.459,t))
  turn=-.568-.547*bend+1.431*smooth(-.26,.124,t)-.868*smooth(.208,.665,t)
  rock=.166*bend-.131*split
  stance=.177
 }else if(stroke){
  const coil=smooth(-.558,-.277,t),through=smooth(-.204,.233,t),recover=smooth(.291,.702,t)
  turn=wing*((wing>0?-.915:-1.324)*coil+(wing>0?1.93:1.876)*through)*(1-recover)
  if(wing<0)turn+=.412*split
  if(wing>0)turn+=.277*split
  tilt+=.113*split
  rock-=.108*wing*split
  hip-=split*clamp(.079+(.801-stroke.point.y)*.41,.024,.152)
  stance+=.102*split
 }
 const origin=V(.05*wing*split,hip,0)
 const chest=body(origin,-tilt,turn,rock,build,1.022,.943)
 shoulders.copy(chest)
 write(0,chest)
 const head=V(0,.506,-.014).applyMatrix4(shoulders)
 const toX=(game.ball.x-x)*s,toZ=(z-game.ball.z)*s
 const yaw=clamp(atan2(-toX,max(.367,toZ)),-1.188,1.188)
 const pitch=atan2((game.ball.y-1.487*height),max(.564,hypot(toX,toZ)))
 write(1,body(head,idle?-.14:clamp(pitch,-.573,.878),.88*yaw+.13*turn,rock*.59,.982,1,1))
 const stepDist=.324*running
 const right=s*vx/(speed||1),forward=s*vz/(speed||1)
 for(const k of [-1,1]){
  const leg=k>0?5:2
  const turn=((phase/PI+(k<0?1:0))%2+2)%2
  const lift=turn<1?0:sin(PI*(turn-1))
  const along=stepDist*(turn<1?1-2*turn:-cos(PI*(turn-1)))
  const lunge=serving?smooth(.005,.144,t)*(1-smooth(.217,.481,t)):0
  let offset=k*(serving?.194:.078+split*.076)+along*forward
  if(serving)offset+=k>0?.566*lunge:-.161*lunge
  const ankle=V(k*max(.112,stance+k*along*right),.086+jump+.207*running*lift+(k>0?.304*lunge:0),offset)
  const start=V(origin.x+.095*k*build,hip,-.019*k)
  const reach=ankle.clone().sub(start),run=Math.hypot(reach.x,reach.z)
  const limit=sqrt(max(.001,.854**2-reach.y**2))
  if(run>limit){
   ankle.x=start.x+reach.x*limit/run
   ankle.z=start.z+reach.z*limit/run
  }
  links(write,leg,start,ankle,V(k*.193,-.051,-1),.425,.425)
  const angle=-k*.251-.351*right
  write(leg+2,body(ankle,-.374*lift*running-(k>0?.85*lunge:0),angle,0))
 }
 animateArms(write,{...runner,game},shoulders,t,stroke,idle)
}
