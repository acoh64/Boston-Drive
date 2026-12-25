import assert from 'node:assert/strict'
import {venues} from '../../places/index.js'
import {counterControls,visit} from './counter.js'
import {consoleGame,stems,setList} from '../../places/riverStatic.js'
import {countIn,phrase} from '../../places/session.js'
import {disposeObject} from '../../raceMarks.js'

for(const song of setList.map(countIn)){
 const instruments=new Set()
 for(const bar of song.bars){
  assert.equal(bar.score.length,song.perBar)
  assert(bar.chord?.length>=4)
 }
 for(let k=0;k<song.bars.length*song.perBar;k++)phrase(song,k,(i,m,v,d,h,l,b)=>{
  assert([m,v,d,h,l,b].every(Number.isFinite))
  instruments.add(['hat','snare','kick','crash'].includes(i)?'kit':i)
 })
 assert.deepEqual(instruments,new Set(stems))
}
const board=consoleGame()
assert.equal(board.submit(),'again')
board.targets.forEach((lvl,i)=>board.set(i,lvl))
assert.equal(board.submit(),'guitar')
assert.equal(board.step(10.01),'again')
assert.equal(board.stage,'late')
board.free();assert.equal(board.stage,'free')
for(const k of [7,-1,12]){
 stems.forEach((name,i)=>{
  board.set(i,k)
  assert.equal(board.levels[i],Math.min(11,Math.max(0,k)))
  if(k===12)assert(board.sound()[name]>1)
  else assert.equal(board.sound()[name],k===7?1:0)
 })
}
counterControls()
const plan=venues.find(q=>q.id==='sinclair')
const {v,open,close,step,press,room}=visit(plan)
v.sound.enabled=false
v.listen=()=>{}
room.enter()
const button=n=>press('Digit'+n)
for(const {id}of plan.menu.slice(0,-1)){
 open(id)
 if(['lobby','club'].includes(id))button(1)
 if(id==='merch'){button(1);step();button(1);button(2);button(2)}
 if(['roof','show','balcony'].includes(id)){
  for(let j=0;j<5;j++){button(1);step(.1)}
  button(2)
 }
 step(.09);close()
}
const ui=open('mix')
const key=(k,n=1)=>{for(let j=0;j<n;j++){press(k);step(.047);ui.release(k)}}
press('KeyS');step(.2);ui.reset()
const before=ui.getState().levels[0]
step(.19);assert.equal(before,ui.getState().levels[0])
for(const [index,[d,n]]of [['Down',1],['Up',3],['Down',4],['Up',3]].entries()){
 key('Arrow'+d,n)
 if(index!==3)key('ArrowRight')
}
assert(ui.getState().correct())
key('Space')
for(const [d,n]of [['Up',2],['Down',4],['Up',4],['Down',2]]){
 assert.equal(ui.getState().stage,'cue')
 assert.equal(ui.getState().submit(),'again')
 key('Arrow'+d,n)
 key('Space')
 key('ArrowRight')
}
assert.equal(ui.getState().stage,'clear')
assert(ui.getState().score>410)
assert.equal(v.stamps,1)
button(1);step()
assert.equal(ui.getState().stage,'line')
button(2);step()
assert.equal(ui.getState().stage,'free')
close();room.leave();room.dispose();disposeObject(v.group)
console.log('The Sinclair · 3 live songs, 4 audible stems, 7 stations, complete show and timeout')
