import {bands,gain,hz,wave,loop} from './kernels.js'
import {mallet} from '../collisionSound.js'
import {random} from '../roads.js'
const {sin,PI,abs,min,max}=Math

export function strike(kind){
 const a=wave(.522),rng=random(7933+kind)
 const {ring,burst}=mallet(hz,a,rng)
 function bolt(t,l,f){
  burst(t,.057,1.5*l,1784*f,.328)
  ring(t,693*f,.078,.72*l,.13)
  ring(t+.005,266.8*f,.114,.347*l,.04)
  burst(t+.009,.063,.88*l,3431,.492)
  ring(t+.011,158*f,.136,.66*l,.09)
  ring(t+.015,994*f,.074,.27*l,.033)
 }
 if(kind===0){
  bolt(.0,.46,1.33)
  bolt(.059,.73,1.014)
  burst(.073,.155,1.277,271,.132)
  ring(.078,96,.123,.638,.17)
  burst(.089,.218,.288,682,.471)
  bolt(.114,.23,1.69)
 }else if(kind===1||kind===2){
  const f=kind===1?1:.827
  burst(.004,.169,1,529*f,.231)
  bolt(.021,1.34,1.3*f)
  bolt(.044,.64,.81*f)
  burst(.031,.28,3.162,237*f,.14)
  ring(.026,59*f,.337,1.564,.263)
  ring(.031,111*f,.368,1.09,.267)
  ring(.034,164.2*f,.272,.736,.213)
  ring(.041,256*f,.213,.489,.132)
  ring(.052,416*f,.197,.302,.043)
  for(let i=0;i<8;i++)burst(.076+.092*rng(),.065,.38*rng(),1834,.412)
  bolt(.097,.19,1.5)
 }else{
  bolt(.002,.4,1.47)
  burst(.004,.113,1.2,414,.224)
  ring(.011,231,.094,1,.182)
 }
 return gain(a,kind===3?.067:.148)
}
export function switchMotor(){
 const w=bands(wave(.857),633594,[172,.974,.724],[481,.977,.817],[1096,1.456,.281])
 let phase=0
 for(let i=0;i<w.length;i++){
  const t=i/hz
  phase+=2*PI/hz*(106.2+2.66*sin(t*8.24)+1.28*sin(t*23.37)+.49*w[i])
  w[i]=.206*w[i]+.313*sin(phase)+.196*sin(phase*2)+.289*sin(phase*3)+.178*sin(phase*5)+.118*sin(phase*11)
 }
 return loop(w)
}
export function gust(s){
 const k=s===1?1046:307
 const w=bands(wave(3.324),919+k,[386,.644,.79],[983,.58,.596],[2518,.51,.421],[4232,.671,.271])
 const low=bands(wave(3.324),461+k,[32,.984,.76],[86,.595,.57],[218,.48,.313])
 for(let i=0;i<w.length;i++){
  const t=i/hz
  const pulse=.671+.195*sin(2*PI*t*2.7+.91*s)+.16*sin(2*PI*t*8.63+s)+.048*sin(2*PI*t*14.61)
  w[i]=w[i]*(.46+.397*pulse)+1.47*low[i]*pulse
 }
 return loop(w)
}
export function hardwareSounds(g,board){
 let old=null
 const {player,shot}=board
 function update(cabin,sheltered){
  const rig=g.car?.custom?.rig
  if(!rig)return
  const {pos,panes,down}=rig
  const foot=g.onFoot,car=g.player
  const gap=foot?Math.hypot(foot.x-car.x,foot.z-car.z):0
  const k=max(.0,min(1,(11-gap)*.112))*(g.aboard||car.truck?0:1)
  let active=false,pan=0
  if(old&&k>.01){
   for(let i=0;i<5;i++){
    const side=i===4?.0:i&1?.563:-.563
    function hit(style,a){shot('strike'+style,()=>strike(style),a*k,side,.973+(i%4)*.022)}
    if(old.a[i]===0&&pos[i]>0)hit(0,.56)
    if(old.a[i]>.0&&pos[i]===0)hit(i===4?2:1,.643)
    if(i===4)break
    const running=abs(panes[i]-down[i])>.0
    if(old.b[i]!==panes[i]&&!running)hit(3,.423)
    if(running){active=true;pan=side}
   }
  }
  old??={a:[],b:[]}
  for(let i=0;i<5;i++){old.a[i]=pos[i];old.b[i]=panes[i]}
  player('switch','switch',switchMotor,active?k*.198:0,pan,(pan<0?.978:1.043)*(active?.994:.693),.031)
  const speed=min(1,abs(car.v||0)/29)
  for(let i=0;i<2;i++){
   const s=i?1:-1,name='gust'+s
   const open=min(1,panes[i]+panes[i+2]*.66)
   const amount=cabin&&k?open**.67*(.023+.322*speed**1.56):0
   player(name,name,()=>gust(s),amount*(sheltered?.74:1),s*.741,.642+.491*speed,.097)
  }
 }
 return {update,idle(){old=null}}
}
