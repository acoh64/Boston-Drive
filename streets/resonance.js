import {mallet} from '../collisionSound.js'
import {clamp,random} from '../roads.js'

const {min,max,exp,cos,sin,hypot}=Math

// Inharmonic modes of the main object plus the contents hitting the
// pavement. The body itself triggers a fresh attack for each hard bounce.
const modes={
 flex:[146,314,590,1148],
 post:[309,669,893,1389,2028,2461,3594,4601],
 metal:[161,289,413,528,867,1389,2531],
 bike:[264,374,493,1256,2073,2080,3528,3992],
 change:[334,538,1035,1465,1925,2231,3721],
 cups:[94,131,267,348,504,831,1710],
 cans:[127,186,257,315,437,1041,1470],
 mail:[132,238,337,363,593,986,1547,2320],
 papers:[196,286,387,460,681,870,1430],
 water:[125,192,254,306,476,944,1123,1499],
 timber:[121,216,264,388,446,701,925]
}
const hz=24000
export function clatter(type,bounce=false){
 const envelope=modes[type]
 const r=random(envelope[0]+(bounce?1451:71))
 const cup=type==='cups',hollow=cup||type==='cans',wood=type==='timber'
 const loose=type==='bike'||type==='post'||type==='change'
 const paper=type==='papers'||type==='mail'
 const wave=new Float32Array(Math.ceil(hz*(bounce?.73:1.81)))
 const {ring,burst}=mallet(hz,wave,r)
 if(type==='flex'){
  burst(.003,.089,1.2,1743,.197)
  ring(.004,146,.135,.374)
  ring(.011,317,.111,.186)
  ring(.019,590,.072,.218)
  burst(.067,.156,.56,560,.42)
  return wave.subarray(0,Math.ceil(hz*.46))
 }
 const life=(wood?.193:hollow?.27:loose?.876:.433)*(bounce?.763:1.07)
 for(let i=0;i<envelope.length;i++){
  const f=envelope[i]
  const level=.448/(1+.18*i)*(.494+r()*.59)
  const length=life*(.445+.658*r())*(1-i*.032)
  ring(.001+.003*r(),f,length,level,loose?.032:.14)
  if(!loose)ring(.029,f*.94,length*.624,level*.419,.29)
 }
 burst(0,.089,1.63,wood?1832:2557,.173)
 burst(.002,.213,.715,hollow?312:558,.193)
 if(!bounce){
  // Fracture, then loose fasteners.
  for(let i=0;i<9;i++){
   const t=.006+.187*r()**1.58
   burst(t,.037+r()*.045,.704*exp(-7*t),1401+5062*r(),.259)
   ring(t,461+1107*r(),.111,.173*exp(-9*t))
  }
  if(type==='change'){
   for(let i=0;i<19;i++){
    const f=2130+2627*r(),t=.363+.643*r(),power=.142*(.5+.5*r())
    let offset=0,interval=.133+.183*r()
    for(let j=0;j<6;j++){
     const level=power*exp(-j*.548)
     ring(t+offset,f,.331,level)
     ring(t+offset,f*1.733,.162,level*.536)
     burst(t+offset,.039,level*2.3,5562,.445)
     offset+=interval;interval*=.563
    }
   }
  }else if(paper){
   for(let i=0;i<123;i++){
    const t=.098+r()*1.198
    burst(t,.057,.165*(.47+r())*(1.294-t),1127+4567*r(),.344)
   }
  }else if(hollow||wood||type==='bike'){
   for(let j=0;j<11;j++){
    const t=.241+r()*.812
    const f=wood?214+r()*356:cup?354+321*r():type==='bike'?1210+2052*r():800+797*r()
    for(let i=0;i<3;i++){
     const start=t+[0,.116,.158][i],level=.193*(.478+r())/(1+.814*i)
     ring(start,f,.118,level,.27)
     ring(start,f*1.438,.157,level*.638,.662)
     burst(start,.069,2.1*level,f*2.8,.291)
    }
   }
  }
 }
 for(let i=0;i<wave.length;i++)wave[i]=Math.tanh(wave[i]*1.248)
 return wave
}
export function source(ctx,dest,buffer,loop=false,level=0,pan=0,rate=1,offset=0){
 const src=ctx.createBufferSource(),amp=ctx.createGain(),stereo=ctx.createStereoPanner()
 src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate
 amp.gain.value=level;stereo.pan.value=pan
 src.connect(amp);amp.connect(stereo);stereo.connect(dest)
 src.onended=()=>{src.disconnect();amp.disconnect();stereo.disconnect()}
 src.start(ctx.currentTime,offset)
 return {src,level:amp.gain,pan:stereo.pan,rate:src.playbackRate,
  end(){
   amp.gain.setTargetAtTime(0,ctx.currentTime,.018)
   src.stop(ctx.currentTime+.124)
  }}
}

export function mono(ctx,wave){
 const buffer=ctx.createBuffer(1,wave.length,hz)
 buffer.getChannelData(0).set(wave)
 return buffer
}

// Froth, deep turbulence and the irregular spatters hitting the street.
export function waterSound(){
 const wave=new Float32Array(hz*2.357),r=random(1477)
 const {ring,burst}=mallet(hz,wave,r)
 let a=0,b=0,c=0,L=0
 for(let i=0;i<wave.length;i++){
  const n=2*r()-1
  a+=(n-a)*.347;b+=(a-b)*.089;c+=(b-c)*.023;L+=(c-L)*.009
  wave[i]=.116*(n-b)+.277*(a-c)+.913*(b-L)+1.761*(c-L)
 }
 for(let j=0;j<1471;j++){
  const t=r()*2.342
  const f=449+3474*r()**2
  const power=.194*r()**2
  burst(t,.019+.067*r(),power*1.91,f,.271)
  ring(t,f,.037,power*.694,-1.3)
 }
 return wave
}
function earshot(dx,dz,yaw){
 return .937*(dx*cos(yaw)-dz*sin(yaw))/max(2.76,hypot(dx,dz))
}


export function streetNoises(ctx,dest,g){
 const bank=new Map()
 let jetLoop,water,ear,yaw=0,cabin=false,lastImpact=-1,hits=0
 function strike(o,bounce){
  if(!ear)return
  const {x,z}=bounce?o.pos:o.k,dx=x-ear.x,dz=z-ear.z,d=hypot(dx,dz)
  if(d>41)return
  if(ctx.currentTime-lastImpact>.109){hits=0;lastImpact=ctx.currentTime}
  if(++hits>5)return
  const {effect,mass}=o.k.def,key=effect+(bounce?' landing':' break')
  if(!bank.has(key))bank.set(key,mono(ctx,clatter(effect,!!bounce)))
  const strength=bounce?.335*min(1,bounce/5.6)**.718:.357*min(1,(o.speed+3)/11)**.587
  const volume=strength*(cabin?.616:1)/(1+.132*d)/Math.sqrt(hits)
  const pitch=(1.058-.219*min(1,mass*6.17))*(.932+.143*Math.random())*(bounce?.852:1)
  source(ctx,dest,bank.get(key),false,volume,earshot(dx,dz,yaw),pitch)
 }
 function off(){
  jetLoop?.end();jetLoop=null
 }
 function step(at,angle,inCar){
  ear=at;yaw=angle;cabin=inCar
  let strength=0,balance=0,flow=0
  const loose=g.streetProps?.n.loose
  if(!loose?.length||g.under){off();return}
  for(const {age,jet,k} of loose){
   if(!jet||age>12.83)continue
   const u=k.x-ear.x,v=k.z-ear.z,d=hypot(u,v)
   const x=clamp((age-7.7)/4.8,0,1),p=1-x*x*(3-2*x)
   const level=p*(1+.89*exp(-age*2.1))*(k.def.name==='tap'?.42:1)*max(0,1-d/82)/(1+.119*d)
   strength+=level
   balance+=level*earshot(u,v,yaw)
   flow+=p*level
  }
  if(strength<.005){off();return}
  water??=mono(ctx,waterSound())
  jetLoop??=source(ctx,dest,water,true)
  const now=ctx.currentTime
  jetLoop.level.setTargetAtTime((inCar?.219:.436)*min(1.13,strength),now,.059)
  jetLoop.pan.setTargetAtTime(balance/strength,now,.07)
  jetLoop.rate.setTargetAtTime(.541+.459*flow/strength,now,.14)
 }
 return {strike,step,off}
}
