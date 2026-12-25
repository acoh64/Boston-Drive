import assert from 'node:assert/strict'
import {dartHit,pubRound,rail} from '../pubGames.js'

// Check drawing coordinates as the shots fly, including mobile frame rates.
function finite(...args){
 for(const a of args)if(typeof a==='number')assert(Number.isFinite(a))
}
const gradient=(...args)=>{finite(...args);return {addColorStop:finite}}
const c=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(obj,k)=>obj[k]??finite})
function step(m,seconds,fps=60){
 for(let i=0;i<Math.round(seconds*fps);i++){
  m.tick(1/fps)
  if(i%15===0)m.draw(c)
 }
 m.draw(c)
}
function play(m,x,y,hold=0){
 const p=x==null?undefined:{x,y}
 m.down(p);m.move(p);if(hold)step(m,hold);m.up(p)
}
for(const [x,y,score] of [[0,0,50],[0,9.5,25],[19,25,2],[0,-149,60],[0,-240,40],[0,-245,40],[0,-248,0],[120,0,6],[-120,0,11],[0,120,3]]){
 assert.equal(dartHit(x,y)[0],score)
}
const d=pubRound('darts')
for(let i=0;i<9;i++){play(d,320,320);step(d,.5)}
step(d,2)
assert(d.g.over&&d.g.score>=225&&d.g.score<=450)
const h=pubRound('hoops')
h.down();step(h,.54);h.cancel();h.up();step(h,1)
assert.equal(h.g.turn,0)
for(let i=0;i<10;i++){
 play(h,320,320,i?.13:.54);step(h,1.2,25)
 assert.equal(h.g.score,2)
}
step(h,2);assert(h.g.over)
const b={x:99,y:154,vx:130,vy:0}
assert(rail(b,100,100,50,180,12)&&b.x===88&&b.vx<0)
const m=pubRound('golf')
for(const p of [[320,116],[393,397],[465,118],[226,420],[236,250],[298,249],[298,115],[149,115]]){
 if(m.g.over)break
 play(m,...p);step(m,3.5)
}
assert.equal(m.g.turn,3)
assert(m.g.score>1600&&m.g.over)
const f=pubRound('foosball')
for(let i=0;i<360&&!f.g.over;i++){
 play(f,320,320+171*Math.sin(i));step(f,.25)
}
assert(f.g.over&&f.info().includes('3'))
const p=pubRound('punch')
step(p,Math.PI/5.3)
play(p);play(p);assert.equal(p.g.turn,1);assert(p.g.score>945)
step(p,1);play(p);step(p,1);play(p);step(p,2)
assert(p.g.over&&p.g.score<=2997)
for(const id of ['darts','hoops','golf','foosball','punch']){
 const next=pubRound(id)
 assert.equal(next.g.score,0);assert(!next.g.over)
}
console.log('Pub games passed • darts, hoops, golf, foosball, punch and fresh rounds')
