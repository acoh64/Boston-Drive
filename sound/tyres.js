import {hz,wave,loop,gain,bands} from './kernels.js'
import {clamp,random} from '../roads.js'

const {sin,exp,min,abs,PI,pow}=Math
// A short carcass thump under the sharper contact. Ring the seat
// again as the tyre rolls out of the well. Small middle frequencies
// keep the pair audible from a laptop at low engine speed.
export function lid(){
 const w=wave(.388)
 bands(w,17394,[181,1.61,3.12],[536,1.337,2.08],[2257,1.8,1.39])
 for(let i=0;i<w.length;i++){
  const t=i/hz,p=t*2*PI
  w[i]=w[i]*(exp(-t*55)+.635*exp(-abs(t-.044)*132))+
   (4.19*sin(67*p+1.46*sin(53*t))+1.67*sin(108*p))*exp(-41*t)
  for(const a of [0,.0432]){
   if(t<a)continue
   const y=t-a,z=2*PI*y
   const h=sin(228*z)+.477*sin(841*z)+.56*sin(1231*z)+.271*sin(2940*z)
   w[i]+=h*(a?1.81:2.68)*exp(-y*(a?75:80))
  }
 }
 return gain(w,.102)
}

// Impulses are spaced by distance. Playback frequency follows road
// speed, separate from the speed of the tyres during a burnout.
export function rollingNoise(gravel=false){
 const w=wave(gravel?1.816:1.987),seed=gravel?1269:723
 const r=random(seed*94367)
 const air=bands(wave(w.length/hz),seed,[385,.63,.45],[1248,1.433,.531],[3173,1.7,.216])
 bands(w,seed+8719,[71,2.47,.78],[129,1.64,.67],[242,3.53,.372],[496,3.18,.17])
 const floor=gravel?.491:.189,bias=gravel?.629:.234
 for(let i=0;i<w.length;i++)w[i]=w[i]*floor+air[i]*bias
 let flip=0
 for(let j=0;j<w.length;){
  const d=r(),size=gravel?(.13+pow(d,3)*2.7):.34+.94*d
  const rate=gravel?763+1174*r():57+r()*93
  const tdec=gravel?512+111*r():68+53*r()
  const length=min(w.length-j,Math.ceil(hz*5/tdec))
  for(let i=0;i<length;i++){
   const t=i/hz,p=rate*t*2*PI
   const abrupt=gravel?1.07:.68
   const impulse=sin(p)+.31*sin(1.851*p)+w[i+j]*.66
   w[i+j]+=size*(impulse+abrupt*air[i+j]*exp(-182*t))*exp(-tdec*t)
  }
  flip=1-flip
  j+=Math.ceil(hz*(gravel?.001+.013*r():(.0232+.0043*flip)*(.574+.828*r())))
 }
 return loop(w)
}
const tracks=()=>rollingNoise(false),stones=()=>rollingNoise(true)
export function tyreSound(g,board,clock,enabled){
 let inside=false
 const last=[-1,-1,-1,-1]
 g.coverSound=(q,i,v)=>{
  if(!enabled()||g.aboard||g.onFoot)return
  const now=clock.currentTime
  if(now-last[i]<.124)return
  last[i]=now
  const volume=(.079+6.13*q.depth)*clamp((v-.55)*.148,0,1)*(inside?.632:1)
  board.shot('iron flange',lid,volume,(i%2?.55:-.55)*(.79+.157*sin(q.seed)),(.959+.09*sin(q.seed+.071*i))/q.scale)
 }
 return (ear,cabin)=>{
  inside=cabin
  const v=ear===g.player&&!g.aboard?abs(ear.v):0
  const {kind:k,wear:a}=g.ride?.profile||{kind:0,wear:0}
  const snow=g.weather?.snow||0
  const factor=k===2?.23:k===3?.139:k===5?.299:k===1?.046:0
  const speed=clamp(v/9.13,.132,1.821)
  const gain=clamp((v-.18)*.137,0,1)*(1-.623*snow)
  const volume=factor+.031*clamp((a-.381)*1.67,0,1)
  board.player('stone joints','stone joints',tracks,gain*volume*(cabin?.87:1),.04,speed,.061)
  board.player('grit','grit',stones,gain*(k===4?.227:k===5?.044:0)*(cabin?.577:1),-.093,.73+.326*speed,.093)
 }
}
