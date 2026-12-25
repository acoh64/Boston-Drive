import assert from 'node:assert/strict'
import {extensions,orangePath,bluePath} from './routes.js'
import {carPose,localRide} from '../red.js'

const dirs=[-1,1],edge=1.49
assert.equal(orangePath.stops.length,12)
assert.equal(bluePath.stops.length,6)
assert.equal(extensions.flatMap(p=>p.gates).filter(r=>r[4]!==2).length,68)
let locations=0,minimum=Infinity,widest=0
for(const path of extensions){
 const L=path.layout
 for(const s of path.stops){
  assert(path.gates.some(([id,,,,access])=>id===s.id&&access!==2),s.name)
  assert(s.index===0||path.stops[s.index-1].to<s.from)
  for(const dir of dirs){
   const [a,b]=s.range(dir)
   assert(s.from<a&&a<s.mark(dir)&&s.mark(dir)<b&&b<s.to)
   assert.equal(path.outdoor(a),s.outdoor)
   assert.equal(path.outdoor(b),s.outdoor)
  }
 }
 // Sweep the entire body, including the overhang beyond each truck.
 // Clear the opposite train and allow for the vertical faces of the
 // tactile edging. The cab, every door and the back corner all count.
 for(const dir of dirs){
  for(let d=1;d<path.length;d+=.719){
   const car=carPose(path,d,dir)
   assert(Math.abs(car.pitch)<.046)
   const station=path.stops.find(s=>s.from-11<d&&d<s.to+11)
   const range=station?.range(dir)
   for(const x of [-L.half,...L.doorCenters,0,L.half]){
    const D=d+dir*x,t=path.track(D,dir)
    const platform=range&&D>=range[0]&&D<=range[1]
    for(const side of dirs){
     const q=localRide(car,x,L.platformHeight,L.halfWidth*side)
     const extent=((q.z-t.z)*t.dx-(q.x-t.x)*t.dz)*dir*side
     assert(extent<1.924)
     if(side<0)assert(extent<Math.abs(path.offset(D,dir))-.139)
     if(!platform||side!==station.side(dir))continue
     minimum=Math.min(minimum,edge-extent)
     widest=Math.max(widest,edge-extent)
     locations++
     assert(edge-extent>.019&&edge-extent<.15,station.id+' at '+D)
     assert(Math.abs(q.y-(t.y+L.platformHeight))<.014)
    }
   }
  }
 }
}
console.log('Orange and Blue · 18 stops, 68 usable entrances, '+locations+' platform checks · '+
 Math.round(1000*minimum)+'–'+Math.round(1000*widest)+' mm clearance')
