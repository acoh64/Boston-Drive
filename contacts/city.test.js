// Optional map sweep using the same mixed surface, tunnel and deck geometry
// as the desktop route tests. Run from the project root with the city built.
import assert from 'node:assert/strict'
import {world,canvas} from '../tools/river/map.js'
import {physics} from '../sim.js'
import {random} from '../roads.js'

const {sin,cos,abs,atan2,hypot}=Math
canvas()
const {g}=await world({bands:true})
const rand=random(70828)
function clear(p){
 if(!g.inBounds(p.x,p.z))return false
 for(const d of [0,1.36,-1.36]){
  if(g.collides(p.x-d*sin(p.yaw),p.z-d*cos(p.yaw)))return false
 }
 return true
}
let runs=0,contacts=0,steps=0,hits=0,snowHits=0
const streets=new Set()
for(let i=0;runs<650&&i<10000;i++){
 const s=g.segments[Math.floor(rand()*g.segments.length)]
 if(s.bridge||s.road.subway||s.len<12||!s.road.n)continue
 const x=s.a.x+s.dx*s.len*.5,z=s.a.z+s.dz*s.len*.5
 const yaw=atan2(-s.dx,-s.dz)+(rand()<.5?-1:1)*(.43+rand()*1.905)
 const p=g.player={x,z,yaw,v:12+rand()*26}
 g.under=g.over=null;g.driveHeight=g.height
 if(!clear(p))continue
 runs++
 const snow=runs%3===1
 g.weather=snow?{wet:.81,snow:1}:runs%3===2?{wet:.8}:{}
 let struck=false
 g.onImpact=e=>{
  assert(e.kind==='wall'&&Number.isFinite(e.speed+e.nx+e.nz+e.x+e.z+e.vx+e.vz))
  contacts++;streets.add(s.road.n)
  if(!struck){
   hits++;struck=true
   if(snow)snowHits++
  }
 }
 for(let j=0;j<130;j++){
  const x=p.x,z=p.z,deck=g.over,tube=g.under
  const status=physics(p,{turn:0},g,.01)
  steps++
  assert(hypot(p.x-x,p.z-z)<.46)
  assert(Number.isFinite(p.v+p.yaw+p.slip+p.spin+p.yawSpeed))
  assert(abs(p.spin)<=1.6001&&abs(p.yawSpeed)<=2.1501)
  assert(abs(p.pitch)<.09&&abs(p.roll)<.09&&!p.damage&&!p.scar&&!p.missing)
  // A change of level changes the collision surface. Only compare probes
  // on the same deck on which the proposed pose was tested.
  if(deck!==g.over||tube!==g.under||status==='edge')break
  assert(clear(p),s.road.n+' at '+p.x+', '+p.z)
 }
}
assert(runs===650&&steps>80000&&hits>300&&streets.size>220&&snowHits>80)
console.log(steps+' substeps on the city map, '+contacts+' contacts across '+streets.size+' streets, '+snowHits+' snowy approaches with contact')
