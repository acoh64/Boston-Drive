import assert from 'node:assert/strict'
import {newRide,power,stepRide,pressRide,braceStart,braceEnd,leanCue,breakdown} from '../slideTrack.js'

const center=(braceStart+braceEnd)/2
const steer=leanCue
function ride(hz,input=steer,brace=center,launch=.75){
 const r=newRide()
 stepRide(r,launch,0)
 assert.equal(r.phase,'ready')
 pressRide(r)
 assert.equal(r.launch,power(launch))
 pressRide(r) // A repeated launch press cannot waste the landing.
 assert(!r.braced)
 const phases=new Set()
 let seconds=0
 while(r.phase!=='done'&&seconds<18){
  if(r.u>=brace&&!r.braced)pressRide(r)
  const n=Math.ceil(120/hz),key=input(r)
  for(let i=0;i<n&&r.phase!=='done';i++){
   const {u,run}=r
   phases.add(r.phase)
   stepRide(r,1/hz/n,key)
   assert(r.u>=u&&r.u<=1&&r.run>=run&&r.height>=0)
   assert(Math.abs(r.roll)<=.91&&r.speed>=0)
  }
  seconds+=1/hz
 }
 assert.deepEqual([...phases],['tube','open','air','skid'])
 assert.equal(r.phase,'done')
 assert(r.score>=0&&r.score<=1000)
 const saved={...r}
 pressRide(r);stepRide(r,.05,1)
 assert.deepEqual(r,saved)
 return r
}
for(const hz of [10,15,24,30,60,90,120,144]){
 const good=ride(hz),drift=ride(hz,()=>0),wall=ride(hz,()=>1)
 const missed=ride(hz,steer,Infinity),early=ride(hz,steer,.65)
 const late=ride(hz,steer,.974),slow=ride(hz,steer,center,0)
 // Follow the displayed cue with a realistic reaction delay.
 const lag=Array(Math.max(1,Math.round(hz*.23))).fill(0)
 const human=ride(hz,s=>{lag.push(leanCue(s));return lag.shift()})
 assert(human.clean&&!human.bumps&&human.score>880)
 const {launch,balance,landing,penalty}=breakdown(human)
 assert.equal(human.score,launch+balance+landing-penalty)
 assert(good.clean&&!good.bumps&&good.score>845)
 assert(good.peak>10&&good.peak<11&&good.peak>slow.peak)
 assert(drift.bumps&&good.score>drift.score)
 assert(!wall.clean&&wall.bumps>=2)
 assert(!missed.clean&&!early.clean&&!late.clean)
 assert(missed.score+225<good.score&&missed.run>good.run)
}
console.log('Slide passed · launch, leaning, impacts, brace timing, wipeouts and scoring from 10 to 144 Hz')
