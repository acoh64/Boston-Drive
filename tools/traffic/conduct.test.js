import assert from 'node:assert/strict'
import {manners} from '../../etiquette.js'
import {schedule} from '../../radio.js'
import {junctions} from '../../signals.js'

function test(hz){
 const p={x:0,z:-18,v:0,slip:0,yaw:Math.PI},road={n:'Anystreet',t:'residential',o:1}
 const s={road,w:4,dx:0,dz:1,len:1e4}
 const q={x:0,z:0,w:4,junction:true,edges:[s]}
 const g={player:p,city:()=>'',cambridge:()=>false,nodes:[q],drivingHit(p){return {s,t:1e3+p.z,d:Math.abs(p.x)}}}
 road.t='primary'
 junctions(g,[])
 road.t='residential'
 const m=manners(g)
 function drive(seconds,speed=0){
  const n=Math.ceil(seconds*hz),dt=seconds/n
  for(let i=0;i<n;i++){
   p.v=speed
   p.z-=speed*Math.cos(p.yaw)*dt
   m.step(dt)
  }
 }
 g.operating=false
 m.quarrel('blocked')
 assert.equal(m.stats.value,0)
 g.operating=true
 q.light.delay=16
 drive(2)
 assert.equal(m.stats.value,0)
 drive(2,10)
 assert.equal(m.stats.counts.red,1)
 p.z=-9.5
 m.separate()
 drive(1)
 q.light.delay=3
 drive(1,6)
 assert.equal(m.stats.counts.go,1)
 const stops=m.stats.counts
 g.under={};p.z=-17;q.light.delay=15;drive(1.7,11)
 assert.equal(stops.red,1)
 g.under=null
 m.reset()
 m.horn();m.horn()
 assert.equal(m.stats.honks,2)
 assert.equal(m.stats.value,2)
 drive(1)
 m.horn()
 assert.equal(m.stats.value,9)
 m.impact({kind:'car',speed:14})
 m.impact({kind:'car',speed:8})
 assert.equal(m.stats.damage,1)
 assert.equal(m.alert,'crash')
 drive(1)
 m.quarrel('blocked');m.quarrel('blocked');m.quarrel('cutoff')
 assert.equal(m.stats.counts.blocked,1)
 assert.equal(m.stats.counts.cutoff,1)
 const c={fx:0,fz:1,speed:4.3,alpha:1,halfWidth:.92,halfLength:2.27}
 p.v=11.8
 assert.equal(m.pass(c,2.114,.62,0,1),false)
 drive(.63,11.8)
 assert.equal(m.pass(c,2.12,4.75,0,1),true)
 assert.equal(m.pass(c,2.12,5.49,0,1),false)
 assert.equal(m.stats.counts.thread,1)
 m.reset()
 drive(3,17)
 assert.equal(m.stats.counts.speed,1)
 p.slip=3.5;drive(.5,18);p.slip=0
 assert.equal(m.stats.counts.drift,1)
 p.yaw=0;drive(1.35,7)
 assert.equal(m.stats.counts.wrong,1)
 p.yaw=Math.PI
 drive(4)
 p.burnout=.4;drive(.7);p.burnout=0
 assert.equal(m.stats.counts.spin,1)
 for(let i=0;i<6;i++){m.impact({kind:'car',speed:34});drive(1)}
 assert.equal(g.temper,1)
 assert.equal(m.alert,'full')
 const before=m.stats.value
 g.onFoot={}
 drive(5);m.horn();m.impact({kind:'car',speed:30})
 assert.equal(m.stats.value,before)
 g.onFoot=null
 p.z=3000;drive(85,10)
 assert.equal(m.stats.value,0)
 assert.ok(m.stats.best>840&&m.stats.best<=850.1)
 assert.equal(m.stats.counts.settle,1)
 assert.equal(m.stats.counts.clean,1)
 assert.equal(m.stats.peak,100)
 assert.equal(m.stats.events.length,7)
 m.reset()
 assert.equal(m.stats.peak,0)
 assert.equal(m.stats.events.length,0)
}
for(const rate of [10,24,30,60,80,120,144,240])test(rate)
const response=state=>{const call=schedule(()=>.125);call();return call(state).title}
for(const [incident,title]of Object.entries({full:'A hundred',speed:'Speed',parked:'New paint',thread:'Door to door',red:'Two reds',clean:'Sunday drive'})){
 assert.equal(response({incident}),title)
}
assert.equal(response({story:'delivery'}),'Doubled up')
const call=schedule(()=>.126)
call()
assert.equal(call({incident:'horn'}).title,'Horn section')
assert.notEqual(call({incident:'horn'}).title,'Horn section')
const local=schedule(()=>0)
local()
local()
assert.equal(local({mode:'cake'}).title,'Three slices')
console.log('Masshole Meter · eight frame rates, live lights, score bounds, cooldowns and responsive radio')
