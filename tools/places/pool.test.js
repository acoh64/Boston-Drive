import assert from 'node:assert/strict'
import {roll,strike,trace,place,D,R,W,L,rack,holes} from '../../places/pool/cloth.js'
import {options,match,planShot} from '../../places/pool/match.js'
import {random} from '../../roads.js'

function play(g,q){
 assert(g.shoot(q.angle,q.power))
 assert(!g.shoot(.41,1))
 let res
 for(let i=0;i<800&&!res;i++)res=g.step(1/35)
 assert(res,'shot must settle')
 for(const b of g.balls){
  if(b.out)continue
  assert(Number.isFinite(b.x+b.z)&&Math.abs(b.x)<W+.04&&Math.abs(b.z)<L+.04)
  for(const p of g.balls){
   if(p.id<b.id&&!p.out)assert(Math.hypot(p.x-b.x,p.z-b.z)>D-.00003)
  }
 }
 return res
}
const balls=rack()
assert.equal(balls.length,16)
assert.equal(trace(balls,0,W,0,-1).ball.id,1)
assert.equal(trace(balls,0,0,1,0).hole,true)
assert.equal(trace(balls,0,.41,1,0).rail,true)
assert(!place(balls,0,0,-W))
assert(!place(balls,0,W-R,.416))
assert.equal(holes.length,6)
for(const h of holes){
 const b=rack()
 b.slice(1).forEach(q=>q.out=true)
 assert(place(b,0,0,0))
 const s=strike(b,Math.atan2(h.x,-h.z),.5)
 while(roll(b,s,.041)){}
 assert.deepEqual(s.drops,[0])
}
function split(rate){
 const b=rack()
 const s=strike(b,.001,1)
 while(roll(b,s,1/rate)){}
 assert.deepEqual(s.drops,[10])
 return b
}
assert.deepEqual(split(30),split(144))
const g=match('pair')
assert.equal(g.valid(8),false)
assert.deepEqual(play(g,options(g)[0]).drops,[10])
assert.equal(g.group(0),0)
assert.equal(g.turn,0)
assert.equal(play(g,options(g)[0]).claim,1)
assert.equal(g.group(1),2)
assert(!g.valid(11)&&g.valid(3))
assert(!g.move(0,.353))
assert(play(g,{angle:0,power:0}).foul)
assert.equal(g.turn,1)
assert(g.hand&&g.move(0,0))
assert(!g.move(g.balls[2].x,g.balls[2].z))
function finish(last,scratch,solo=false){
 const g=match(solo?'solo':'pair')
 play(g,options(g)[0])
 for(const b of g.balls)b.out=!!b.id&&b.id!==8&&(last||b.id!==11)
 Object.assign(g.balls[0],{x:0,z:0})
 Object.assign(g.balls[8],{x:.314,z:0})
 if(!last)Object.assign(g.balls[11],{x:0,z:.823})
 assert.equal(g.valid(8),last)
 if(scratch){
  // Extra cue follow into the side pocket.
  g.shoot(Math.PI/2,.926,0,1)
  let result
  while(!(result=g.step(.02))){}
  assert(result.scratch)
 }else play(g,{angle:Math.PI/2,power:.39})
 return g
}
assert.equal(finish(false,false).winner,1)
assert.equal(finish(true,false).winner,0)
assert.equal(finish(true,true).winner,1)
const solo=finish(false,false,true)
assert(!solo.balls[8].out&&solo.winner<0)
const rand=random(25421)
let human=0,bot=0
for(let i=0;i<16;i++){
 const g=match(i===0?'solo':'dom')
 while(g.winner<0&&g.shots<85){
  const q=g.bot?planShot(g,rand):options(g)[0]
  const who=g.turn
  const result=play(g,q)
  if(result.drops.length&&!result.foul){if(who)bot++;else human++}
 }
 assert(g.winner>=0)
}
assert(human>70&&bot>5)
console.log('Eight ball · verified six pockets, deterministic breaks, groups, fouls, spin, respots and 16 complete games')
