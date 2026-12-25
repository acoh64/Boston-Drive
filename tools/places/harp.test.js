import assert from 'node:assert/strict'
import * as T from 'three'
import {world} from '../river/map.js'
import {counterControls,visit} from './counter.js'
import {harpFace,causeway} from '../../places/causeway.js'
import {netminder,puckResult} from '../../places/shootout.js'
import {venues} from '../../places/index.js'

counterControls()
const {data,stores,blocks,scene,mat,g}=await world()
causeway(data,stores,blocks,g)
harpFace(scene,g,mat)
const plan=venues.find(p=>p.id==='harp')
assert(stores.rows.some(a=>a[0]==='The Harp'&&a[3]===58438&&a[10]==='custom'))
assert(scene.children.some(o=>o.name.startsWith('The Harp')))
const {open,close,press,step,v,room}=visit(plan)
const stair=plan.flight
v.group.updateMatrixWorld(true)
const ray=new T.Raycaster()
for(let i=0;i<20;i++){
 const t=(i+.5)/20,y=t*stair.rise
 ray.set(new T.Vector3(stair.x,y+.16,-stair.d-stair.run*t),new T.Vector3(0,1,0))
 assert(ray.intersectObject(v.group).every(hit=>hit.distance>1.619),'unobstructed stairwell at step '+i)
}
for(const q of ['tv','dj','party','fan','quiz','window']){open(q);step(.02);close()}
const goalie=netminder(.249)
assert.equal(puckResult(409,356,goalie),'POST')
assert.equal(puckResult(356,209,goalie),'WIDE')
assert.equal(puckResult(430,314,goalie),'GOAL')
assert.equal(puckResult(640,182,goalie),'POST')
assert.equal(puckResult(goalie.glove,goalie.gy,goalie),'GLOVE')
assert.equal(puckResult(goalie.x,goalie.y,goalie),'SAVE')
assert.equal(puckResult(goalie.x,460,goalie),'PADS')
const m=open('shoot')
function aim(x,y){
 for(const [k,diff]of [[x<m.target.x?'ArrowLeft':'ArrowRight',x-m.target.x],[y<m.target.y?'KeyW':'KeyS',y-m.target.y]]){
  press(k);step(Math.abs(diff)/419);m.release(k)
 }
 assert(Math.hypot(x-m.target.x,y-m.target.y)<.01)
}
function shot(){
 press('Space')
 for(let i=0;i<40;i++)step()
 m.release('Space');assert.equal(m.state,'flight')
 step(.552);assert.equal(m.state,'score')
 step(2.5);assert.equal(m.state,'reply')
 step(1.68)
}
const random=Math.random
try{
 Math.random=()=>.911
 // Three cleared posts, three saved returns. Sudden death.
 for(let i=0;i<3;i++){aim(410,261);shot();assert.equal(m.state,'aim')}
 assert.deepEqual(m.rounds,[[false,false],[false,false],[false,false]])
 for(let i=0;i<6&&m.state!=='end';i++){aim(439,206);shot()}
 assert.equal(m.state,'end');assert.equal(v.stamps,1)
 step(.697);press('Space');m.release('Space')
 assert.equal(m.state,'aim')
 Math.random=()=>.11
 aim(357,280);shot();aim(920,251);shot()
 assert.equal(m.state,'end')
 assert.equal(m.rounds.length,2)
}finally{Math.random=random}
close();room.dispose()
console.log('The Harp · Causeway storefront, stairs, sports feeds, DJ desk, three rounds, early elimination and sudden death')
