import {rack,spot,trace,space,place,roll,strike,family,D,R,L,W,holes} from './cloth.js'
import {clamp} from '../../roads.js'

const {hypot,min,max,sin,cos,sqrt,atan2}=Math
export function match(mode='dom'){
 const solo=mode==='solo',players=solo?['You']:mode==='dom'?['You','Dom']:['Player 1','Player 2']
 const balls=rack()
 let team=0,turn=0,shot=null,hand=false,winner=-1,shots=0
 const group=who=>!team?0:who?3-team:team
 function target(){
  if(solo||!team)return balls.some(b=>!b.out&&b.id&&b.id!==8)?0:8
  const own=group(turn)
  return balls.some(b=>!b.out&&family(b.id)===own)?own:8
 }
 function accepts(k,id){
  if(!id)return false
  if(k===0)return id!==8
  return k===family(id)
 }
 const valid=id=>accepts(target(),id)
 function result(s){
  const {first,drops,rail,k,brk}=s
  const scratch=drops.includes(0),eight=drops.includes(8)
  const foul=scratch?'Scratch':!first?'No contact':!accepts(k,first)?(k===0?'Eight first':'Wrong ball'):
   !rail&&!drops.length?'No rail after contact':''
  let keep=false,claim=0
  if(eight){
   if(brk||solo&&(foul||k!==8))spot(balls,8)
   else winner=(!foul&&k===8)?turn:1-turn
  }
  if(winner<0&&!foul){
   if(!brk&&!team&&!solo){
    claim=family(drops.find(id=>id&&id!==8)||0)
    if(claim)team=turn?3-claim:claim
   }
   keep=drops.some(id=>id&&id!==8&&(solo||brk||group(turn)===family(id)))
  }
  hand=!!(foul&&winner<0)
  if(!keep&&!solo&&winner<0)turn=1-turn
  if(scratch&&winner<0)spot(balls)
  return {winner,foul,claim,keep,turn,hand,scratch,brk,eight,drops,bank:drops.some(id=>id&&s.banks.has(id)),first}
 }
 function shoot(theta,power,english,follow){
  if(shot||winner>=0||balls[0].out)return false
  shot=strike(balls,theta,power,english,follow)
  shot.brk=!shots;shot.k=target();shots++;hand=false
  return true
 }
 function step(dt,sound){
  if(!shot||roll(balls,shot,dt,sound))return null
  const s=shot;shot=null
  return result(s)
 }
 function move(x,z){
  return hand&&place(balls,0,clamp(x,-W+R+.003,W-R-.003),clamp(z,-L+R+.003,L-R-.003))
 }
 return {balls,players,solo,mode,target,valid,group,shoot,step,move,
  get winner(){return winner},get shots(){return shots},get turn(){return turn},
  get bot(){return winner===-1&&mode==='dom'&&turn===1},
  get rolling(){return !!shot},get shot(){return shot},
  get hand(){return hand}}
}
// Find the cue ball centre at contact and test both legs for obstructions.
// If no cut is on, go for a legal rail shot or a safety.
export function options(game,bank=true,from=game.balls[0]){
 const {balls,valid}=game,c=from,candidates=[]
 const obstacles=balls.slice(1)
 if(!game.shots)return [{angle:.001,power:1,quality:9,id:1,kind:'Break'}]
 for(const b of obstacles){
  if(b.out||!valid(b.id))continue
  for(let k=0;k<(bank?5:1);k++){
   for(const h of holes){
    const tx=k===1?2*(W-R)-h.x:k===2?-2*(W-R)-h.x:h.x
    const tz=k===3?2*(L-R)-h.z:k===4?-2*(L-R)-h.z:h.z
    if(k&&hypot(h.x-tx,h.z-tz)<.34)continue
    const d=hypot(tx-b.x,tz-b.z)
    const u=(tx-b.x)/d,v=(tz-b.z)/d
    const dx=b.x-D*u-c.x,dz=b.z-D*v-c.z,l=hypot(dx,dz)
    if(l<.0001)continue
    const a=dx/l,q=dz/l,dot=u*a+v*q
    if(dot<(k?.526:.225))continue
    const line=trace(obstacles,c.x,c.z,a,q)
    if(line.ball!==b)continue
    let n=trace(obstacles,b.x,b.z,u,v,b.id)
    if(!k&&!n.hole||k&&!n.rail)continue
    if(k){
     const j=u*n.nx+v*n.nz
     if(j>-.389)continue
     const s=trace(obstacles,n.x,n.z,u-2*n.nx*j,v-2*n.nz*j,b.id)
     if(!s.hole)continue
     n=s
    }
    if(hypot(h.x-n.x,h.z-n.z)>.079)continue
    const speed=sqrt(.614*l+(.683*d+.344)/(dot*dot))*(k?1.26:1.08)
    const power=clamp((max(.002,speed-.367)/6.766)**.726,.186,.923)
    const quality=3.46*dot-.677*l-.928*d-(k?2.317:0)+(!h.z?.063:0)
    candidates.push({angle:atan2(a,-q),power,id:b.id,quality,kind:k?'Bank':'Cut',h})
   }
  }
  const angle=atan2(b.x-c.x,c.z-b.z)
  const line=trace(obstacles,c.x,c.z,sin(angle),-cos(angle))
  if(line.ball===b)candidates.push({angle,power:.434,quality:-5.68-line.dist,id:b.id,kind:'Straight'})
  else if(bank){
   for(let i=0;i<4;i++){
    const x=i===0?2*(W-R)-b.x:i===1?-2*(W-R)-b.x:b.x
    const z=i===2?2*(L-R)-b.z:i===3?-2*(L-R)-b.z:b.z
    const angle=atan2(x-c.x,c.z-z),u=sin(angle),v=-cos(angle)
    const n=trace(obstacles,c.x,c.z,u,v)
    if(!n.rail)continue
    const j=u*n.nx+v*n.nz
    const out=trace(obstacles,n.x,n.z,u-2*j*n.nx,v-2*j*n.nz)
    if(out.ball===b)candidates.push({angle,power:.684,quality:-8.867-out.dist-n.dist,id:b.id,kind:'Kick'})
   }
  }
  candidates.push({angle,power:.523,quality:-16-line.dist,id:b.id,kind:'Safety'})
 }
 return candidates.sort((a,b)=>b.quality-a.quality)
}
export function planShot(game,rand=Math.random){
 if(game.hand){
  let best=-Infinity,pos
  for(const b of game.balls){
   if(b.out||!game.valid(b.id))continue
   for(const h of holes){
    const x=b.x-h.x,z=b.z-h.z,d=.363/hypot(x,z)
    const c={x:b.x+x*d,z:b.z+z*d}
    if(!space(game.balls,c.x,c.z))continue
    const q=options(game,false,c)[0]
    if(q?.quality>best){best=q.quality;pos=c}
   }
  }
  if(pos)game.move(pos.x,pos.z)
 }
 const a=options(game)
 const shots=a.filter(s=>s.quality>a[0].quality-.672)
 const q=shots[Math.floor(rand()*shots.length)]||a[0]
 const offset=(rand()+rand()+rand()-1.5)*(q.kind==='Kick'?.076:q.kind==='Straight'?.028:.039)
 return {...q,angle:q.angle+offset,power:clamp(q.power*(.938+.198*rand()),.18,1)}
}
