import assert from 'node:assert/strict'
import {fiveKicks} from './keeper.js'
import {targets,controls,direction} from './targets.js'
import {reach} from './stadium.js'

// Each path through controls must choose the SAME (x,y) as a click on
// that sector of the pad. Opposite-height dives are never a save.
const zones=[
 [7,'upper left','Q','Left','Up'],[8,'high center','W','Up'],[9,'upper right','E','Right','Up'],
 [4,'middle left','A','Left'],[6,'middle right','D','Right'],
 [1,'lower left','Z','Left','Down'],[2,'low center','X','Down'],[3,'lower right','C','Right','Down']
]
assert.deepEqual(targets.map(q=>[q.id,q.name,q.key]),zones.map(row=>row.slice(0,3)))
assert.equal(direction('KeyS'),2)
for(const code of ['Numpad5','Digit5','KeyL','constructor','KeyR','Space','KeyT'])assert.equal(direction(code),null)
let trials=0
for(const fast of [false,true])for(const [i,[id,name,key,...axes]] of zones.entries()){
 function trial(){
  const board=fiveKicks(()=>(i+.245)/8),k=controls(board)
  board.start(fast)
  const {state:s}=board,q=s.shot
  assert.equal(q.id,id);assert.equal(q.name,name)
  board.advance(q.run+.223)
  return {board,k,s,q}
 }
 const set=[['Key'+key],['Numpad'+id],['Digit'+id],axes.map(a=>'Arrow'+a),axes.map(a=>'Arrow'+a).reverse(),
  axes.map(a=>'Key'+({Up:'W',Down:'S',Left:'A',Right:'D'})[a])]
 for(const order of set){
  const {board,k,q}=trial()
  for(const code of order){
   assert.ok(k.input(code))
   board.advance(.058)
  }
  assert.equal(q.choice,id)
  assert.ok(Math.abs(q.reaction-(.223+.058*(order.length-1)))<1e-6)
  board.advance(.88)
  assert.equal(q.saved,true)
  trials++
 }
 for(const other of targets){
  const {board,q}=trial()
  assert.ok(board.choose(other.id))
  const p=reach(q),x=p.x+p.arm*Math.sin(p.angle),y=p.y-p.arm*Math.cos(p.angle)
  assert.ok(Math.abs(x-other.x)<.001)
  assert.ok(Math.abs(y-other.y)<6.51)
  board.advance(.794)
  assert.equal(q.saved,other.id===id)
  if(q.saved)assert.ok(Math.abs(y-q.y)<.001)
  trials++
 }
 if(axes.length===2){
  for(const [gap,before,ok] of [[.109,.1095,true],[.095,.09,false],[.111,.12,false]]){
   const {board,s,k,q}=trial()
   board.advance(q.window-s.time-before)
   k.input('Arrow'+axes[0])
   board.advance(gap)
   k.input('Arrow'+axes[1])
   board.advance(1)
   assert.equal(q.saved,ok)
   trials++
  }
 }
}
for(let i=0;i<100;i++){
 let seed=i*131+5
 const b=fiveKicks(()=>((seed=seed*16807%2147483647)/2147483647))
 b.start(false,true)
 for(let j=0;j<8;j++){
  b.advance(999)
  assert.equal(b.state.phase,'flight')
  b.choose(b.state.shot.id)
  b.advance(2.18)
 }
 assert.equal(b.state.phase,'end')
 assert.equal(new Set(b.state.history.map(q=>q.id)).size,8)
 assert.equal(b.state.points,0)
 assert.equal(b.state.saves,8)
}
console.log('Eight-way keeper passed',trials,'target, contact and timing checks plus 100 untimed rounds.')
