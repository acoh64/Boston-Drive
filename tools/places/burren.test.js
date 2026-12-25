import assert from 'node:assert/strict'
import {venues} from '../../places/index.js'
import {counterControls,visit} from './counter.js'
import {disposeObject} from '../../raceMarks.js'
import {band,countIn,phrase,soundSample,frontSet,backSet} from '../../places/session.js'
import {pulseJudge} from '../../places/shortSet.js'
import {davisTrivia} from '../../places/sessionFood.js'
import {foundation} from '../../places/entry.js'

counterControls()
const plan=venues.find(q=>q.id==='burren')
// Check the cut in a terrain quad crossing all four walls. The street
// stays intact while a rising lawn can no longer reach the Backroom.
const g={}
foundation(g,plan,-6.345,6.345,.237,39.983)
const bin={arr:[[-12,-12],[12,-12],[-12,53],[12,53]].flatMap(pair=>{
 const {x,z}=plan.world(...pair);return [x,0,z]
}),idx:[0,1,2,1,3,2],uv:Array(8).fill(0)}
const ref=g.foundations[0]
const cut=ref.cut(bin,'lawn')
const p=i=>plan.local(bin.arr[3*i],bin.arr[3*i+2])
let area=0
for(let i=0;i<cut.length;i+=3){
 const [r,s,t]=cut.slice(i,i+3).map(p)
 area+=.5*Math.abs((r.a-s.a)*(s.d-t.d)-(r.d-s.d)*(s.a-t.a))
}
assert(Math.abs(area-(24*65-12.69*(39.983-.237)))<.000001)
assert.equal(bin.arr.length*2,bin.uv.length*3)
const voices=new Map()
for(const q of [...frontSet,...backSet].map(countIn)){
 for(const b of q.bars){
  assert.equal(b.score.length,q.perBar)
  for(const v of b.score)if(v)assert(v.every(Number.isFinite))
  assert(b.chord.length>3)
 }
 for(let i=0;i<q.bars.length*q.perBar*2;i++)phrase(q,i,(id,m,v,len,pan,start,bend)=>{
  assert([m,v,len,pan,start,bend].every(Number.isFinite),id)
  assert(v>0&&len>0&&start>=0)
  if(!voices.has(id))voices.set(id,m)
 })
}
assert.equal(voices.size,11)
for(const [name,note]of voices){
 const sample=soundSample(name,note)
 assert(sample.every(Number.isFinite))
 assert(sample.some(v=>v>.1),name)
}
const visitor={current:true,g:{},time:0,pulse:238,sound:{enabled:false,time:4}}
const test=band(visitor,frontSet)
test.set(0)
for(let j=1;j<=100;j++){
 visitor.time+=.039;visitor.pulse+=.123
 visitor.sound.time+=.123
 if(j===19||j===38)visitor.sound.enabled=!visitor.sound.enabled
 test.step(.1,0)
 assert(Math.abs(test.beat-j*.123*106/60)<.44)
}
assert(test.revision===1)
const q=pulseJudge(24)
for(let j=0;j<24;j++)if(j%3){
 assert(q.tap(j+.03))
 assert(!q.tap(j+.04))
}
q.advance(24)
assert(q.ended);assert.equal(q.points,0)
assert.equal(q.missed,8);assert.equal(q.perfect,16)
const {v,open,close,step,press,room}=visit(plan)
const digit=k=>press('Digit'+k)
const label=()=>v.ui.layer.firstChild.querySelector('strong').textContent
v.sound.enabled=false
v.listen=()=>{}
room.enter()
const count=v.group.children.length
for(const name of ['session','seat','back']){
 open(name)
 for(let i=0;i<4;i++){digit(1);step(.1)}
 close()
}
for(let i=1;i<=3;i++){
 open('order');digit(i);step()
 for(let j=0;j<(i===1?4:3);j++){digit(1);step(.724)}
 assert.equal(v.stamps,i)
 close()
 assert.equal(v.group.children.length,count)
}
open('trivia')
for(let i=0;i<5;i++){
 const [,title,,rows]=v.ui.layer.firstChild.children
 const q=davisTrivia.find(([s])=>s===title.textContent)
 assert(q)
 const which=rows.children.findIndex(b=>b.querySelector('b').textContent===q[1])
 assert(which!==-1)
 digit(1+which);step();digit(1)
}
assert.equal(v.stamps,4)
open('drum')
digit(1)
for(let j=0;j<145;j++)step(.19)
assert.equal(label(),'0 / 32')
for(const [selector,speed]of [[1,91],[3,91*.73],[2,106],[1,91]]){
 digit(selector)
 const beat=60/speed
 for(let i=-4;i<32;i++){
  if(i>=0)press('Space')
  for(let j=0;j<4;j++)step(beat/4)
 }
 assert.equal(label(),'32 / 32')
}
assert.equal(v.stamps,8)
close();room.leave();room.dispose()
disposeObject(v.group)
console.log('The Burren · dry floor, 11 instrument sounds, music clocks, 3 meals, pub trivia & 128 beats')
