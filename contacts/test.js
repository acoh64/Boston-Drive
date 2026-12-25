// Run with node contacts/test.js. Add --stress for the long seeded sweep.
import assert from 'node:assert/strict'
import {Group} from 'three'
import {contact,hitVehicle,hitStatic,wallResponse,looseWall,brakeLoose} from '../impact.js'
import {physics} from '../sim.js'
import {graph} from '../roads.js'
import {addTraffic} from '../traffic.js'
import {size} from '../traffic/spec.js'
import {sweep} from './sweep.js'

const {sin,cos,hypot,abs,max,PI,atan2}=Math
const close=(a,b,eps=1e-7)=>assert(abs(a-b)<eps,a+' vs '+b)
const player=(v=0)=>({x:0,z:0,yaw:0,spin:0,slip:0,yawSpeed:0,v})
const car=(x,z)=>({...size[0],x,z,yaw:0,vx:0,vz:0,spin:0,fx:0,fz:-1})
const silent=()=>assert.fail('A second vehicle generated a player collision')
const energy=c=>c.mass*(c.vx**2+c.vz**2+c.spin**2*(c.halfLength**2+c.halfWidth**2)/3)*.5

// A bumper can sweep sideways into a car even with no centre motion.
{
 const p={...player(),yawSpeed:.9},c=car(-1.78,-2.13)
 const h=hitVehicle(p,c,{})
 close(h.speed,2.31*.9)
 close(p.yawSpeed-p.spin,.9)
 assert(c.vx<0&&p.spin<0&&p.yawSpeed>0)
}
// Tangent friction imparts angular momentum. Mirror images respond equally.
for(const dir of [-1,1]){
 const p={...player(19),slip:4*dir},c=car(1.815*dir,0)
 const h=hitVehicle(p,c,{})
 close(h.speed,4)
 assert(p.v>18&&p.v<19&&dir*c.vx>3&&c.vz<0)
 assert(p.spin*dir<-.1&&c.spin*dir<-.1)
 close(p.spin,c.spin)
 assert(!contact(p,c)&&!p.damage&&!p.scar&&!p.missing)
}
// Parking taps settle. Harder strikes have a lower fractional rebound.
{
 const bounce=[.4,3,12,24,38].map(v=>{
  const p=player(v),fixed=Object.freeze(car(0,-4.55))
  hitStatic(p,fixed,{})
  return -p.v/v
 })
 close(bounce[0],0)
 assert(bounce[4]>.12&&bounce.slice(2).every((b,i)=>b<bounce[i+1]))
}
// A partially blocked separation can fit when neither car can move the
// full distance. Occupied space is never used to separate a fixed obstacle.
{
 const p=player(3),c=car(0,-4.37)
 const inBounds=(x,z)=>z<=.104&&z>=-4.47
 hitVehicle(p,c,{inBounds})
 assert(p.z>.1&&inBounds(0,p.z)&&inBounds(0,c.z)&&!contact(p,c))
 const t=player(2)
 hitStatic(t,car(0,-4.51),{walkerOccupied:()=>true})
 close(t.x,0);close(t.z,0)
}
// A stopped queue transfers momentum through successive bumper contacts.
{
 const row=Array.from({length:5},(_,i)=>car(0,-4.55*i))
 row[0].vz=-16
 const total=()=>row.reduce((n,c)=>n+energy(c),0)
 for(let j=0;j<140;j++){
  const initial=total()
  for(const c of row)c.z+=c.vz*.01
  for(let i=1;i<row.length;i++)hitVehicle(row[i-1],row[i],{onImpact:silent},'car',false,true)
  assert(total()<=initial+.00001)
  close(row.reduce((n,c)=>n+c.vz,0),-16)
 }
 assert(row.every((c,i)=>c.vz<0&&(!i||!contact(row[i-1],c))))
}

function stop(g,hz,parked=false,spin=0){
 const c={...car(0,0),vz:-20,parked,spin}
 const dt=1/(hz*Math.ceil(90/hz))
 let distance=0
 for(let i=0;i<12/dt;i++){
  const k=energy(c)
  brakeLoose(c,g,dt)
  assert(energy(c)<=k+1e-7)
  c.yaw+=c.spin*dt;c.fx=-sin(c.yaw);c.fz=-cos(c.yaw)
  distance+=hypot(c.vx,c.vz)*dt
  if(hypot(c.vx,c.vz)<.005&&abs(c.spin)<.005)return {distance,yaw:c.yaw}
 }
 assert.fail('Loose vehicle never came to rest')
}
const rain={weather:{wet:.8}},snow={weather:{wet:.8,snow:1}}
// Exercise the live traffic loop and damage pipeline on an isolated lot.
// The same impact reaches the second sedan on dry pavement and the third
// on snow. Only the player's own hit should reach scoring and audio.
{
 const area=[[-600,-600],[600,-600],[600,600],[-600,600]]
 const g=graph({driveArea:area,districts:[{name:'Cambridge',p:area}],water:[],buildings:[],parks:[],beaches:[],
  roads:[{o:true,t:'residential',n:'Test',w:5,p:[[0,240],[0,-240]]}]})
 g.offStreet=[0,-11,-22].map(z=>({x:14,z,kind:0,yaw:0}))
 const traffic=addTraffic(new Group(),g)
 for(const weather of [{},snow.weather])for(const hz of [10,60]){
  const marks=[],p=g.player={...player(),z:15}
  g.weather=weather;g.onImpact=e=>marks.push(e.kind)
  traffic.reset();traffic(p.x,p.z,1/hz)
  Object.assign(p,{x:14,z:4.5,v:20})
  g.resolveTraffic(p)
  for(let i=0;i<6*hz;i++)traffic(p.x,p.z,1/hz)
  const row=[]
  traffic.forEachVisible(c=>{if(c.lot&&c.source)row.push(c)})
  assert.equal(row.length,weather.snow?3:2)
  assert(row.every(c=>c.damage>.1&&hypot(c.vx,c.vz)<.01))
  assert(!row.some((c,i)=>row.some((o,j)=>i!==j&&contact(c,o))))
  assert.deepEqual(marks,['parked'])
  assert(!p.damage&&!p.scar&&!p.missing)
 }
}
for(const hz of [10,24,30,60,90,144]){
 const dry=stop({},hz).distance,wet=stop(rain,hz).distance,packed=stop(snow,hz).distance
 close(dry,27.45,.1)
 assert(wet>dry*1.2&&packed>dry*2.5&&packed>wet*1.8)
 for(const shelter of [{under:true},{submerged:()=>true},{departures:{roof:()=>true}}]){
  close(stop({...snow,...shelter},hz).distance,dry)
 }
 assert(stop({},hz,true).distance<dry)
 assert(stop(snow,hz,false,3).yaw>stop({},hz,false,3).yaw*2)
 const c={...car(0,0),vx:15,vz:-9,spin:1}
 brakeLoose(c,snow,.01,.31)
 close(hypot(c.vx,c.vz),.31)
 brakeLoose(c,snow,.01,0)
 close(hypot(c.vx,c.vz),0)
}
// Test a sideways skid against a wall on a different deck from the player.
{
 const deck={},c={...car(0,-4.1),yaw:PI/2,fx:-1,fz:0,vx:-18,vz:-3,deck}
 const g={over:{},collides:(x,z,r,at)=>{assert.equal(at,deck);return z-r< -5},onImpact:silent}
 assert(looseWall(c,g,-.18,-4.13,c.yaw))
 assert(c.vx< -16&&c.vz>0&&c.z-c.halfWidth>=-5&&c.x<-.17)
 assert(!looseWall(c,g,-.32,-4,c.yaw))
}

// Vary wall orientation independently of the approach angle. The initial
// probe is 6 mm clear. Even the shallowest pass crosses the boundary.
let maxError=0,runs=0
for(let degree=0;degree<360;degree++){
 const a=degree*PI/180,nx=sin(a),nz=cos(a)
 for(const angle of [0,15,36,65,75,82,87,89]){
  const b=angle*PI/180,yaw=a+b,dx=-sin(yaw),dz=-cos(yaw),d=1.36
  const distance=.916+d*cos(b)
  const p={...player(27),x:distance*nx,z:distance*nz,yaw}
  let hit,queries=0
  const g={collides:(x,z,r=.91)=>{queries++;return x*nx+z*nz<r},onImpact:e=>{hit=e}}
  const X=p.x+.38*dx,Z=p.z+.38*dz
  wallResponse(p,g,X+d*dx,Z+d*dz,X,Z,yaw,d)
  assert(hit?.kind==='wall'&&queries<=29)
  const error=abs(atan2(hit.nx*nz-hit.nz*nx,hit.nx*nx+hit.nz*nz))*180/PI
  maxError=max(error,maxError);runs++
  assert(error<.2&&p.z*nz+p.x*nx>=.91+d*cos(b)-1e-7)
  assert(p.v**2+p.slip**2+p.spin**2*2.07<=27**2+.001)
  assert(p.v*cos(b)+p.slip*sin(b)-d*sin(b)*p.spin<.2)
 }
}
// Real handling integration. A sliding contact may constrain a substep
// without repeatedly firing a new crash or aborting the entire frame.
for(const angle of [0,35,76]){
 const p={...player(24),yaw:angle*PI/180}
 let bumps=0,stops=0,peak=0
 const g={collides:(x,z,r=.91)=>z-r< -5,inBounds:()=>true,onRoad:()=>true,onImpact:()=>bumps++}
 for(let j=0;j<(angle?450:660);j++){
  if(physics(p,{turn:0},g,.01)==='wall')stops++
  assert(p.z-.91-1.36*abs(cos(p.yaw))>=-5)
  peak=max(peak,abs(p.pitch),abs(p.roll))
 }
 assert(peak>.006&&peak<.09&&bumps>=1&&bumps<6&&stops<8)
 assert(!p.damage&&!p.scar&&!p.missing)
 if(!angle)assert(abs(p.pitch)<.002&&p.z>0)
 if(angle===76)assert(p.x< -70&&p.v>13)
}
console.log(runs+' wall angles, '+maxError.toFixed(3)+'° maximum error, six frame rates, chain impacts and recovery')
console.log('20 m/s skid, dry/rain/snow (m)',[{},rain,snow].map(g=>stop(g,100).distance.toFixed(2)).join(' / '))
sweep(process.argv.includes('--stress'))
