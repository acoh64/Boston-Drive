import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../river/map.js'
import {courts,banks,tennis,tennisLot} from '../../places/tennis/plan.js'
import {match,net,radius,tieWinner} from '../../places/tennis/rally.js'
import {pose} from '../../places/tennis/mechanics.js'
import {tennisControls} from '../../places/tennis/play.js'
import {disposeObject} from '../../raceMarks.js'
import {teamName,uniform,sweetSpot} from '../../places/tennis/kit.js'
import {musicHall,lindeLot} from '../../places/tennis/linde.js'
import {athleticsLot,stadium} from '../../places/tennis/stadium.js'
import {outdoorCourts} from '../../places/tennis/campus.js'

const {min,abs,hypot}=Math
const {scene,g,data,mat,blocks}=await world()
tennisLot(data,blocks,g)
canvas()
outdoorCourts(scene,g,mat)
lindeLot(blocks,g)
athleticsLot(blocks,g)
musicHall(scene,g,mat)
const practice=stadium(scene,g,mat)
assert(g.stadium&&g.linde)
const court=scene.getObjectByName('W53 · twelve blue hardcourts')
assert(court)
scene.updateMatrixWorld(true)
const point=(x,z)=>tennis.world(x,-z)
const blocked=(a,z)=>{
 const p=point(a,z)
 return g.collides(p.x,p.z,.33)
}
const ray=new T.Raycaster()
assert.equal(courts.length,12)
for(const x of courts){
 for(const a of [-5.485,0,5.485])for(const z of [-11.885,0,11.885]){
  const p=point(x+a,z)
  assert(blocked(x+a,z))
  ray.set(new T.Vector3(p.x,8,p.z),new T.Vector3(0,-1,0))
  const h=ray.intersectObject(court)[0]
  assert(h&&abs(h.point.y-tennis.y)<.0001)
 }
}
assert(!blocked(1.14,19.43)&&!blocked(1.14,12.7))
for(const s of [-1,1])for(let j=0;j<75;j++)assert(!blocked(j*s,22.8))
assert.equal(g.siteHedges.length>60,true)
const field=scene.getObjectByName('Roberts Field · Morrison Track · Briggs Field')
for(const [x,z,tag]of [[-20,-142,0],[0,-99,0],[0,-181.7,0],[-167,-117,1],[-279,-133,2],[-258,-35,3],[-162,-12,4]]){
 const p=point(x,z)
 ray.set(new T.Vector3(p.x,9,p.z),new T.Vector3(0,-1,0))
 const hit=ray.intersectObject(field)[0]
 assert(hit&&hit.point.y>g.height(p.x,p.z))
 assert.equal(field.geometry.attributes.finishId.getX(hit.face.a),tag)
}
for(let i=-301;i<162;i+=.5)for(const k of [-2.861,-.01,2.861]){
 const p=point(i,-214.07-(i+19.56)*.163+k)
 assert(!g.collides(p.x,p.z,.932),'Vassar Street at '+i)
}
assert(!blocked(123.33,-72)&&blocked(122.914,-63.95))
const eye=point(-17.5,-184)
Object.assign(g.player,eye)
for(let j=0;j<81;j++)practice(eye.x,eye.z,.125,j*.125)
const n=scene.getObjectByName('Morrison Track · distance practice · far')
assert(n)
assert(scene.getObjectByName('Morrison Track · distance practice · feet').count)
for(const m of [court,field,scene.getObjectByName('Three halls · barrel vaults and lobby stair'),scene.getObjectByName('W34 and 130 Vassar Street')]){
 for(const attribute of Object.values(m.geometry.attributes))assert(attribute.array.every(Number.isFinite))
}
assert.equal(tieWinner(7,6),-1)
assert.equal(tieWinner(8,6),0)
assert.equal(tieWinner(11,13),1)

function clearance(id,u,v){
 let dist=1e9
 const p=banks[id<6?0:1],X=courts[id]+u
 for(let n=0;n<p.length;n++){
  const [x,z]=p[n],[a,b]=p[(n+1)%p.length]
  dist=min(dist,((X-x)*(b-z)-(v-z)*(a-x))/hypot(b-z,a-x))
 }
 return dist
}
let strokes=0,services=0,backhands=0
for(let i=0;i<12;i++){
 const game=match(i),seen=new Set()
 for(const runner of game.players){
  assert.equal(teamName,'MIT Club Tennis')
  assert.equal(uniform(runner.number).teamName,teamName)
 }
 for(let j=0;j<2500;j++){
  const dt=game.phase==='toss'?1.017+game.started-game.time:game.left
  game.step(min(.042,dt))
  assert(clearance(i,game.ball.x,game.ball.z)>=radius-.001)
  assert(game.ball.y>=radius-.0001)
  for(const runner of game.players){
   assert(clearance(i,runner.x,runner.z)>.311)
   const impact=runner.hit?.at===game.time
   if(!impact&&j%13)continue
   pose({game,runner,number:runner.number},(k,M)=>{
    assert(M.elements.every(Number.isFinite))
    assert(hypot(...M.elements.slice(4,7))<=1.025)
    if(k!==14||!impact||seen.has(runner.hit))return
    seen.add(runner.hit)
    // Contact is against the rendered grip transform, including the
    // player's individual stature, footwork, handedness and side.
    const v=new T.Vector3(0,sweetSpot,0).applyMatrix4(M).multiplyScalar(runner.scale)
    const pt=runner.hit.point
    const error=hypot(pt.x-runner.x-v.x*runner.s,pt.y-v.y,pt.z-runner.z-v.z*runner.s)
    assert(error<.015,'racquet error '+error)
    const {cross,bounceAt,at,bounce,service}=game.path
    assert(abs(cross.z)<1e-6&&cross.y>net(cross.x)+radius)
    assert(abs(bounceAt.x)<=4.115&&abs(bounceAt.z)<=(service?6.4:11.885))
    assert(abs(at(bounce).y-radius)<1e-5)
    if(service){
     services++;assert(pt.x*bounceAt.x<0)
    }else if(runner.hit.side<0)backhands++
    strokes++
   })
  }
 }
}
assert(strokes>600&&services>50&&backhands>176)
for(const hz of [24,30,60,90,120]){
 for(const mode of ['rally','tiebreak','miss']){
  const game=match(6,mode==='miss'?'tiebreak':mode)
  let aim=1,swing=0,finished=false
  for(let i=0;i<300*hz;i++){
   if(game.phase==='ready')game.press()
   if(mode!=='miss'&&game.ready&&game.left<.145){
    aim*=-1;game.input(aim,swing%3===1?'topspin':'drive')
    assert(game.press())
    assert(!game.press())
    swing++
   }
   game.step(1/hz)
   if(mode==='rally'&&game.best===10||game.phase==='over'){finished=true;break}
  }
  assert(finished,mode+' at '+hz)
  if(mode!=='rally')assert.equal(game.winner,mode==='miss'?1:0)
  game.reset()
  assert.deepEqual(game.score,[0,0]);assert.equal(game.phase,'ready')
 }
}
console.log('duPont · 12 fenced courts, 24 club shirts, '+strokes+' contacts including '+services+' serves, tiebreaks and rallies at five frame rates')

// The pointer above the aim mark uses Three's globally shared sprite
// quad. Closing practice must not invalidate the next serve's buffers.
{
 const pointer=new T.Sprite(),other=new T.Sprite()
 assert.equal(pointer.geometry,other.geometry)
 let gone=false,freed=false
 const notice=()=>{gone=true}
 other.geometry.addEventListener('dispose',notice)
 pointer.material.addEventListener('dispose',()=>{freed=true})
 const group=new T.Group()
 group.add(pointer)
 disposeObject(group)
 assert(freed&&!gone)
 other.geometry.removeEventListener('dispose',notice)
}
const tap=(c,k)=>{c.key(k);c.release(k)}
function serve(hold,dir,depth){
 const m=match(6,'tiebreak'),c=tennisControls(m)
 c.key(dir);c.key(depth);c.key('Space');m.step(hold)
 const target=m.target()
 c.key('Space',true)
 assert(m.holding)
 c.release('Space');c.release(dir);c.release(depth)
 assert.deepEqual(m.target(),target)
 assert(m.locked&&!m.holding)
 const q=m.locked
 tap(c,'Space')
 assert.equal(m.locked,q)
 m.step(1.18-hold)
 assert.equal(m.phase,'flight')
 assert.equal(m.path.bounceAt.x,target.x)
 assert.equal(m.path.bounceAt.z,target.z)
 return m.path
}
const soft=serve(.015,'KeyA','KeyW'),hard=serve(.96,'KeyA','KeyW'),wide=serve(.96,'KeyD','KeyS')
assert(hard.mph>soft.mph+25&&hard.bounce<soft.bounce)
assert(hard.bounceAt.x<wide.bounceAt.x&&hard.bounceAt.z<wide.bounceAt.z)
{
 const m=match(6,'tiebreak'),actions=[],c=tennisControls(m,id=>actions.push(id))
 const p=m.players[0],x=p.x,z=p.z
 c.key('KeyA');c.key('KeyS');m.step(.14)
 assert.equal(p.x,x);assert.equal(p.z,z)
 c.key('ArrowRight');c.key('ArrowDown');m.step(.56)
 assert(p.x>x+.8&&p.z>z+.8)
 assert.equal(m.aim,-1);assert.equal(m.choice,'short')
 c.key('Space');m.step(.28)
 assert(m.power>.1&&m.holding)
 c.clear()
 assert(!m.holding&&m.aim===0&&m.choice==='drive'&&!c.held.size)
 tap(c,'KeyR')
 assert.equal(m.phase,'ready');assert.equal(p.x,x);assert.equal(p.z,z)
 tap(c,'Digit1');tap(c,'Digit2')
 assert.deepEqual(actions,['rally'])
}
function volunteer(hz,rush){
 const m=match(6,'tiebreak',()=>{},30857),c=tennisControls(m)
 tap(c,'KeyH')
 assert(!m.assist)
 tap(c,'Space')
 for(let i=0;i<6*hz;i++){
  if(m.time>1.017&&m.time<1.867&&rush)c.key('ArrowUp')
  else c.release('ArrowUp')
  if(m.ready){c.key('KeyW');c.key('KeyD');c.key('Space')}
  m.step(1/hz)
  if(m.phase==='break'||m.rally===2)break
 }
 if(!rush){
  assert.equal(m.cause,'Out of reach')
  assert.equal(m.lastWinner,1)
 }else{
  assert.equal(m.rally,2);assert(m.path.start.z<6)
  assert(m.path.bounceAt.x>3&&m.path.bounceAt.z< -11)
 }
}
for(const hz of [24,30,60,90,120]){
 volunteer(hz,false);volunteer(hz,true)
 for(const mode of ['rally','tiebreak','miss']){
  const events=[]
  const m=match(6,mode==='miss'?'tiebreak':mode,s=>events.push(s),30857)
  const c=tennisControls(m)
  let right=true
  for(let f=0;f<hz*155;f++){
   if(m.phase==='ready')tap(c,'Space')
   if(mode!=='miss'&&m.ready&&!m.holding){
    c.key(right?'KeyD':'KeyA');c.key(right?'KeyW':'KeyS');c.key('Space')
    right=!right
   }
   if(c.held.has('Space')&&(!m.holding||m.power>=.82)){
    for(const k of ['Space','KeyA','KeyD','KeyW','KeyS'])c.release(k)
   }
   const before=m.path
   m.step(1/hz)
   if(before!==m.path&&m.path){
    const {cross,bounceAt,service}=m.path
    assert(cross.y>net(cross.x)+radius)
    assert(abs(bounceAt.x)<=4.115&&abs(bounceAt.z)<=(service?6.4:11.885))
   }
   if(m.phase==='over'||m.best===10&&mode==='rally')break
  }
  if(mode==='rally')assert.equal(m.best,10)
  else{
   assert.equal(m.winner,mode==='miss'?1:0)
   assert.equal(m.phase,'over')
   tap(c,'Space')
   assert.equal(m.phase,'toss');assert.deepEqual(m.score,[0,0])
  }
  assert.equal(events.filter(k=>k===(mode==='rally'?'ten':'match')).length,1)
 }
}
console.log('MIT Tennis · arrows, WASD, serve pace '+soft.mph+'–'+hard.mph+' mph, volleys, practice, full matches, replay and shared sprite lifetime')
