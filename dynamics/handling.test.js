import assert from 'node:assert/strict'
import {physics,spawn,haul} from '../sim.js'
import {transmission} from '../drivetrain.js'
import {pavementGrip} from './surface.js'
import {mass,base,g0,front} from './tires.js'
import {car,flat,stop,launch,corner,weave,conditions,city} from './trials.js'

const {abs,hypot,tan,min,max}=Math
const {dry,rain,storm,snow}=conditions
const near=(value,target,tolerance=1e-8)=>assert(abs(value-target)<=tolerance,value+' differs from '+target)
function run(p,controls,time,overrides={},hz=100){
 const n=Math.round(time*hz),g={...flat,...overrides}
 for(let i=0;i<n;i++)assert.equal(physics(p,controls,g,time/n),null)
 return p
}

// Weather changes both longitudinal and lateral limits. A continuous snow
// layer replaces the wet film. A roof must restore the local dry surface.
for(const speed of [12,19,25,30]){
 const [a,b,c,d]=Object.values(conditions).map(w=>stop(w,{},speed))
 assert([a,b,c,d].every(q=>q.speed===0))
 assert(a.distance<b.distance&&b.distance<c.distance&&c.distance<d.distance)
 assert(d.distance/a.distance>2.6&&d.distance/a.distance<3.2)
 assert(d.abs>.9&&a.abs<.01)
}
const asphalt=stop(dry).distance
near(asphalt,19.1,.15)
near(stop({snow:1,wet:.38}).distance,stop(snow).distance)
for(const env of [{under:{}},{submerged:()=>true},{departures:{roof:()=>true}}])near(stop(snow,env).distance,asphalt)
assert(stop(dry,{onRoad:()=>false}).distance>asphalt*1.3)
assert(stop(rain,{ride:{profile:{kind:5,wear:.5}}}).distance>stop(rain).distance*1.3)
assert(pavementGrip(1,0,27)<pavementGrip(1,0,7))
assert(pavementGrip(0,1,24)<pavementGrip(0,1,3))
near(pavementGrip(0,1,-19),pavementGrip(0,1,19))

const a=launch(dry),b=launch(snow)
near(a.t30,2.86,.08);near(a.t60,7.52,.15);near(a.mph,80.3,.3)
assert(b.tc>.75&&b.t30>a.t30*1.8&&b.t60>a.t60*1.65&&b.mph>70)
const clear=corner(dry),wet=corner(rain),icy=corner(snow)
assert(clear.reach>wet.reach&&wet.reach>icy.reach*1.6)
assert(icy.slip>clear.slip*2.5&&icy.slip<5&&icy.stability>.45)
assert(icy.settle>clear.settle*1.4&&icy.settle<1.8)

// A rise opposes travel. On crossfall gravity pulls a moving car downhill,
// while a stopped car should stay parked with no steering creep.
const up={height:(x,z)=>-.11*z},down={height:(x,z)=>.11*z}
for(const weather of [dry,snow]){
 const level=stop(weather).distance
 assert(stop(weather,up).distance<level*.92&&stop(weather,down).distance>level*1.08)
 assert(run(car(),{gas:true},1,{...up,weather}).v>1.15)
 assert(run(car(17),{},1,{height:x=>.06*x,weather}).x<-.025)
 const parked=run(car(),{turn:1},2,{height:(x,z)=>.05*x+.13*z,weather})
 assert.equal(parked.dist,0)
 assert.equal(parked.yaw,0)
}

// With the car at rest, the four reactions balance its weight. Braking
// moves weight forward, a left turn loads the right, and the outside front
// must share its finite force budget between slowing and turning.
const rest=run(car(),undefined,.1)
const wheels=rest.dynamics.wheels
near(wheels[0].load,mass*g0*front*.5)
near(wheels.reduce((s,w)=>s+w.load,0),mass*g0)
const stopLine=run(car(19),{brake:true},.7)
const avoid=run(car(19),{brake:true,turn:1},.7)
const [fl,fr,rl,rr]=avoid.dynamics.wheels
assert(fl.load>rl.load&&fr.load>rr.load&&fr.load>fl.load&&rr.load>rl.load)
assert(avoid.roll<-.02&&avoid.pitch<-.02&&avoid.v>stopLine.v+.4)
assert(fr.fx<0&&fr.fy>0&&fr.use>.97&&avoid.dynamics.abs>.15)
const detached=run(car(14),{gas:true},.1,{ride:{contact:[0,1,1,1]}})
const lifted=detached.dynamics.wheels[0]
assert(!lifted.load&&!lifted.fx&&!lifted.fy&&!lifted.scrub)
const split=run(car(19),{brake:true},.7,{ride:{street:[true,false,true,false]}})
assert(split.yaw>.015&&split.x<-.075)
assert(run(car(10),{gas:true},.5).pitch>.008)

// A snowbank adds drag and yaw on just the side that enters it. No plow
// drag in the parking bay, or whenever the street is dry.
function bank(powder,weather=snow,v=19){
 return run(car(v),{},1,{weather,ride:{powder}})
}
const left=[1,0,1,0],right=[0,1,0,1]
const l=bank(left),r=bank(right)
near(l.x,-r.x);near(l.yaw,-r.yaw);near(l.v,r.v)
assert(l.yaw>.02&&l.x<-.12&&l.v<bank().v-.5)
assert(bank([1,1,1,1]).v<l.v-.5)
near(bank(left,dry).v,bank(undefined,dry).v)
near(bank(left,snow,2).v,bank(undefined,snow,2).v)

// Ackermann geometry, outside front tire turning circle and separate wheel
// speeds. The inside wheel has more lock and covers a shorter path.
const crawl=run(car(1.4),{turn:1},1.1)
const [inner,outer]=crawl.dynamics.wheels
near(1/tan(outer.steer)-1/tan(inner.steer),1.58/base)
near(2*(hypot(base/tan(crawl.steer)+.79,base)+.1125),37.4*.3048,.12)
assert(inner.steer>outer.steer&&outer.omega>inner.omega&&outer.extra>inner.extra)
assert(crawl.dynamics.wheels.every(w=>abs(w.slipAngle)<1e-4))
for(const weather of [dry,snow]){
 const reverse=run(car(),{turn:1,brake:true},4,{weather})
 assert(reverse.v< -3&&reverse.yawSpeed<0&&abs(reverse.slip)<2.5)
 run(reverse,{},1,{weather})
 assert(abs(reverse.slip)<.05&&abs(reverse.yawSpeed)<.03)
}
// At sustained full lock on snow the parking constraint must not generate
// extra centripetal force. Observe both directions through the transition.
for(const reverse of [true,false]){
 const p=car(),g={...flat,weather:snow},c={turn:1,gas:!reverse,brake:reverse}
 for(let i=0;i<800;i++){
  physics(p,c,g,.01)
  const d=p.dynamics
  assert(hypot(d.ax,d.ay)<=d.available+.001)
  if(i>=700)assert(abs(p.v*p.yawSpeed)<=d.available+.01)
 }
 assert(abs(p.v)>3.5&&abs(p.slip)<1.4)
}

// The fixed stepping wrapper must keep the steering line stable on a slow
// frame. Test free yaw recovery after an actual additive collision impulse.
for(const weather of [dry,snow]){
 const reference=weave(weather,100)
 for(const hz of [10,24,30,60,90,144,240]){
  const p=weave(weather,hz)
  assert(hypot(p.x-reference.x,p.z-reference.z)<.055)
  near(p.yaw,reference.yaw,.003)
  near(p.v,reference.v,.02)
 }
 const hit=run(car(15),{},.02,{weather})
 hit.spin+=.48;hit.yawSpeed+=.48;hit.slip+=2
 run(hit,{},.1,{weather})
 assert(hit.yawSpeed>.25&&hit.yawSpeed<.6&&hit.slip>1.2)
 run(hit,{},2.3,{weather})
 assert(abs(hit.yawSpeed)<.004&&abs(hit.slip)<.01)
 const slide=run(car(16),{gas:true,hand:true,turn:1},1,{weather})
 assert(slide.slip>4&&slide.dynamics.wheels[2].omega===0)
 run(slide,{gas:true},2.5,{weather})
 assert(abs(slide.slip)<.05&&abs(slide.yawSpeed)<.03)
}

// Gear changes, instruments and wheel phase share one physics clock.
const box=transmission(),gears=new Set(),launching=car()
const gas={gas:true}
let dip=1
for(let i=0;i<1100;i++){
 run(launching,gas,.02)
 const d=launching.dynamics.drive
 box.step(launching,gas,.02)
 assert.equal(box.rpm,d.rpm);assert.equal(box.gear,d.gear)
 gears.add(box.gear);dip=min(dip,d.transfer)
}
assert.equal(gears.size,5);assert(dip<.8)
assert(Number.isFinite(transmission().step({},undefined,.1).rpm))
const staged=run(car(),{gas:true,hand:true},1.1)
assert(staged.burnout>.95&&staged.wheel===0&&staged.dist===0)
assert(staged.dynamics.wheels[0].omega>40&&staged.dynamics.wheels[2].omega===0)
near(staged.dynamics.wheels[0].extra,staged.frontSpin)
spawn(staged,{x:10,z:2,yaw:0,s:{w:2,road:{}}})
assert.equal(staged.dynamics,null)
run(staged,null,.1)
assert(staged.dynamics.wheels.every(w=>!w.extra&&!w.scrub))
haul(staged,{wheelbase:4.3,halfWidth:1.2,halfLength:3.2,mass:5.5})
run(staged,{gas:true},1)
assert(staged.v>2&&!staged.dynamics&&staged.truck.probes.length===5)
haul(staged,null)
run(staged,{gas:true},.1)
assert(!staged.truck&&staged.dynamics.wheels.length===4)

// Drive repeatedly across changing contact loads and weather, with sharp
// inputs and occasional lost tire contact. Check every patch every tick.
let seed=0x84629
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const field={...flat,ride:{contact:[],street:[],powder:[]}}
const test=car(18)
for(let segment=0;segment<360;segment++){
 field.weather=Object.values(conditions)[segment%4]
 const pedal=random()
 const command={gas:pedal>.32,brake:pedal<.17,turn:random()*2-1,hand:random()<.075}
 for(let i=0;i<4;i++){
  field.ride.contact[i]=random()<.045?0:.67+.8*random()
  field.ride.street[i]=random()>.13
  field.ride.powder[i]=random()<.3?random():0
 }
 for(let j=0;j<45;j++){
  physics(test,command,field,.01)
  const d=test.dynamics
  assert([test.dist,test.x,test.z,test.yaw,test.roll,test.pitch,d.ax,d.ay,d.moment].every(Number.isFinite))
  assert(test.v<=38&&test.v>=-9&&abs(test.slip)<=13&&abs(test.yawSpeed)<=2.15)
  assert(!test.damage&&!test.missing)
  for(const w of d.wheels){
   assert(hypot(w.fx,w.fy)<=w.grip*w.load+1e-6)
   assert(w.load>=0&&w.use>=0&&w.use<=1&&w.scrub>=0&&w.scrub<=1)
   assert(Number.isFinite(w.omega)&&abs(w.extra)<=Math.PI*2)
  }
 }
}

const {routes:[parkway,winter,hill,tunnel],parking}=await city()
for(const q of [parkway,winter,hill,tunnel]){
 assert(!q.underground&&q.peak<.6&&q.rms<.16&&q.contact>1.01)
 assert(q.distance/q.seconds>q.limit*.8)
}
assert(parkway.distance>2500&&winter.seconds>parkway.seconds)
assert(hill.rise>17&&hill.maxGrade>.095)
assert(tunnel.covered>120&&tunnel.bottom< -35&&tunnel.distance>3000)
assert.equal(parking.layouts,24)
assert.equal(parking.clean,parking.layouts)
assert(parking.banks>3&&parking.peak>.08)
console.log('Highlander · four surfaces, grades, combined tire forces, snowbanks, slides, gearbox, eight frame rates and four Boston drives passed')
console.log(parking.clean+' clean desktop snow parks including '+parking.banks+' with actual bank contact')
