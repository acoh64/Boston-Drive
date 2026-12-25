import assert from 'node:assert/strict'
import {mirror,pattern,roundName,lengthFor,finale} from './memory.js'
let seed=998
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
const record=new Map()
globalThis.localStorage={getItem:k=>record.get(k),setItem:(k,v)=>record.set(k,v)}
assert.equal(finale,10)
assert.equal(roundName(0),'Round 1 / 10')
assert.equal(roundName(9),'Round 10 / 10')
assert.equal(roundName(10),'Encore 1')
assert.equal(lengthFor(29),32)
assert.equal(lengthFor(912),32)
for(let r=0;r<40;r++)for(let k=0;k<250;k++){
 const p=pattern(r,random)
 assert.equal(p.length,Math.min(32,r+3))
 assert(p.every(x=>[0,1,2].includes(x)))
 assert(!p.some((x,j)=>x===p[j-1]&&x===p[j-2]))
 assert.equal(p.some((x,j)=>x===p[j-1]),r>=3)
}
let n=0
for(const long of [false,true])for(const rate of [6,15,24,30,60,90,144]){
 let time=.7,awards=0,s={long}
 record.clear()
 let flashed=[]
 const setup=()=>mirror(s,()=>time,()=>{},x=>flashed.push(x),()=>awards++,random)
 let game=setup()
 function watch(){
  const seq=game.state.sequence.slice(),shown=[]
  let on=-1
  flashed=[]
  for(let j=0;game.state.phase==='watch'&&j<4800;j++){
   time+=j===15?8:2/rate
   game.step()
   const x=game.state.cue
   if(x!==-1&&x!==on){assert.equal(on,-1);shown.push(x)}
   on=x
  }
  assert.equal(game.state.phase,'copy')
  assert.deepEqual(shown,seq)
  assert.deepEqual(flashed,seq)
  return seq
 }
 game.reset()
 assert.equal(game.state.phase,'free')
 for(let r=0;r<34;r++){
  game.play()
  assert.equal(game.state.round,r)
  game.tap(1);game.reset();game.switchSet()
  assert.equal(game.state.long,long)
  const seq=watch()
  n+=seq.length
  assert.equal(seq.length,Math.min(32,r+(long?10:3)))
  game.switchSet();assert.equal(game.state.long,long)
  game.tap(3);game.tap(-1);game.tap(null)
  assert.equal(game.state.index,0)
  if(r===1){
   game.tap((seq[0]+1)%3)
   assert.equal(game.state.phase,'retry')
   game.play();assert.deepEqual(watch(),seq)
  }
  if(r===5){
   game.tap(seq[0]);game.replay();assert.deepEqual(watch(),seq)
   assert.equal(game.state.index,0)
  }
  time+=155
  seq.forEach(x=>{game.step();game.tap(x)})
  assert.equal(game.state.phase,r===9?'done':'ready')
  assert.equal(game.state.best,seq.length-([1,5].includes(r)?1:0))
  assert.equal(awards,r>=9?1:0)
  assert.equal(long?s.longNext:s.next,r+1)
  if(r===9){
   game.replay();assert.deepEqual(watch(),seq)
   seq.forEach(game.tap)
   assert.equal(awards,1)
  }
  if(r===8||r===11){game=setup();assert.equal(game.state.round,r+1)}
 }
 game.switchSet()
 assert.equal(game.state.long,!long)
 assert.equal(game.state.round,0)
 game.switchSet()
 assert.equal(game.state.round,34)
 game.reset()
 assert.equal(game.state.round,0)
 assert.equal(long?s.longNext:s.next,0)
 assert.equal(game.state.best,32)
 record.clear();game=setup()
 game.play();game.play()
 game.state.sequence.forEach(game.tap)
 assert.equal(game.state.best,0)
 assert.equal(game.state.phase,'ready')
}
localStorage.getItem=localStorage.setItem=()=>{throw Error('Private browsing')}
const guest=mirror({},()=>0,()=>{},()=>{},()=>{},random)
assert.equal(guest.state.best,0)
console.log('Mirror · 10,000 patterns, '+n+' dance cues in both sets at 6–144 fps, retries, progress, stamps, records & endless encores')
