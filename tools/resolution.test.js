import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {frameBudget} from '../resolution.js'

for(const mode of [0,1,2,'train','slide','walk','tour']){
 const {sample,reset}=frameBudget()
 // Even a 30 Hz screen can have enough GPU headroom for full detail.
 for(const hz of [144,120,60,50,40,30]){
  for(let i=0;i<8*hz;i++)assert.equal(sample(i%179===5?.63:1/hz,mode),1)
 }
 reset()
 for(const spike of [Infinity,NaN,-.07,.00001,0,91,.36])assert.equal(sample(spike,mode),1)
 reset()
 assert.equal(sample(45,mode),1)
 assert.equal(sample(.4,mode),1)
 assert.equal(sample(.4,mode),1)
 // Switching camera, pausing the scene or resuming a tab starts fresh.
 assert.equal(sample(.4,'elsewhere'),1)
 assert.equal(sample(.4,'elsewhere'),1)
 assert.equal(sample(.4,mode),1)
 assert.equal(sample(.4,mode),1)
 assert.equal(sample(.4,mode),1)
 assert.equal(sample(.4,mode),.87)
 for(let i=0;i<18;i++)assert.ok(sample(.4,mode)>=.63)
 assert.equal(sample(.4,mode),.63)
 // A single good frame or a reset doesn't pump resolution.
 reset()
 assert.equal(sample(.01,mode),.63)
 for(let i=0;i<11*60;i++)sample(1/60,mode)
 assert.equal(sample(1/60,mode),1)
 // After a temporary stall, healthy 40 Hz and capped 30 Hz screens
 // must also return to full scale instead of staying at the minimum.
 for(const hz of [40,30]){
  for(let i=0;i<12;i++)sample(.35,mode)
  assert.equal(sample(.35,mode),.63)
  for(let i=0;i<14*hz;i++)sample(1/hz,mode)
  assert.equal(sample(1/hz,mode),1)
 }
 for(const fps of [28-1,24,18,12,7,3]){
  reset()
  sample(0,mode)
  for(let i=0;i<3*fps;i++)sample(1/fps,mode)
  assert.ok(sample(1/fps,mode)<1)
  for(let i=0;i<12*60;i++)sample(1/60,mode)
  assert.equal(sample(1/60,mode),1)
 }
}
{
 const {sample}=frameBudget()
 sample(0,'drive')
 for(let i=0;i<3;i++)sample(.4,'drive')
 for(let i=0;i<81;i++)sample(.025,'drive')
 assert.equal(sample(.025,'drive'),.95)
 for(let i=0;i<3;i++)sample(.4,'drive')
 // A borderline upstep failed. Stay at the new level while recovering.
 for(let i=0;i<240;i++)assert.equal(sample(.025,'drive'),.82)
 for(let i=0;i<420;i++)sample(1/60,'drive')
 assert.equal(sample(1/60,'drive'),1)
}
// Keep the offline cinematic camera on its fixed source grid.
const game=readFileSync(new URL('../game.js',import.meta.url),'utf8')
const shoot=readFileSync(new URL('./trailer/shoot.mjs',import.meta.url),'utf8')
for(const hook of ['renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)','const nextTier=budget.sample(elapsed,mode)']){
 assert.equal(game.split(hook).length,2)
 assert.ok(shoot.includes("inject('"+hook+"'"))
}
assert.ok(game.indexOf('budget.sample')<game.indexOf('ride.frame('))
assert.ok(game.includes('renderNearby(renderer,scene,backup)'))
assert.ok(game.includes('vehicle(dt,now,priorYaw)'))
console.log('Adaptive viewport · seven views, 3–144 Hz, intermittent hitches, resets, locked 30 and recovery to full resolution')
