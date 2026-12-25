import assert from 'node:assert/strict'
import {contact,fence} from '../../places/derby.js'
import {venues} from '../../places/index.js'
import {counterControls,visit} from './counter.js'
import {disposeObject} from '../../raceMarks.js'

const bearing=d=>d*Math.PI/180
for(const [deg,feet]of [[0,310],[37,379],[45,390],[53.4,420],[82.677,380],[90,302]]){
 const d=fence(bearing(deg)).distance/.3048
 assert(Math.abs(d-feet)<2.5,deg+'° '+d+' ft')
}
for(let i=0;i<=900;i++)assert(fence(bearing(i/10)).id>=0)
assert(contact(.36).miss)
assert(contact(.174,31).foul)
assert(contact(.01,-26,32).home)
const short=contact(-.114,-2,26)
assert(short.hit&&!short.home&&short.wall===0)
assert(short.track.at(-1).d<short.impact.t*38)
counterControls()
for(const n of ['fenway','jersey']){
 const {v,open,close,press,step}=visit(venues.find(q=>q.id===n))
 for(const action of v.plan.menu.slice(0,-1)){
  open(action.id)
  const before=v.stamps
  if(action.id==='bat'){
   for(const [i,seconds]of [1.21,1.023,1.32,.964,1.126,1.409,.944,1.018].entries()){
    if(i)press('Space')
    press('Space')
    for(let j=0;j<Math.round(seconds*60);j++)step()
    press('Space')
    for(let j=0;j<425;j++)step()
   }
   assert(v.stamps>before,'eight swings earn the stamp')
   press('KeyR');press('Space');step(.28);press('Space')
   for(let k=0;k<156;k++)step()
  }else if(action.id==='view'){
   for(let i=0;i<5;i++){press('Digit1');step()}
   assert(v.stamps>before)
  }else if(action.id!=='history'){
   press('Digit3');press('ArrowUp');press('ArrowRight')
   press('Enter');step()
   for(let j=1;j<=3;j++)for(let k=0;k<4;k++){
    press('Digit'+j);step(.356);step(.267)
   }
   assert(v.stamps>before,'meal served at '+action.name)
  }
  close()
 }
 disposeObject(v.group)
}
console.log('Fenway · all five seats, three working counters, eight pitches and 901 outfield bearings')
