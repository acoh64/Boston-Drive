// Run with node rapid/halls/halls.test.js from the game directory.
import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas} from '../../tools/river/map.js'
import {batch} from '../../architectural.js'
import {lining} from '../../transit/lining.js'
import {redPath as path,localRide,carPose,tunnelHalf} from '../red.js'
import {doorCenters} from '../cars/layout.js'
import {stationHall} from './index.js'
import {H,edge,sides} from './room.js'

canvas()
const light={position:{value:new T.Vector3()},direction:{value:new T.Vector3()}}
const paint=lining(true,light)
const stops=path.stops.filter(s=>!s.outdoor)
assert.equal(stops.length,11)

const {abs,hypot,max,min}=Math
// Invert the sampled smoothed tangent convention. The guide's nearest
// polyline projection uses a different tangent at each survey joint.
function location(stop,x,z){
 let t=stop.d,a
 for(let i=0;i<4;i++){
  a=path.sample(t)
  t+=(x-a.x)*a.dx+(z-a.z)*a.dz
 }
 return [t-stop.d,(z-a.z)*a.dx-(x-a.x)*a.dz]
}
function inspect(mesh,stop){
 const g=mesh.geometry
 assert(g.index?.count)
 const p=g.attributes.position
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),stop.name+' '+mesh.name)
 const t=new Float32Array(p.count),l=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
  const [u,z]=location(stop,p.getX(i),p.getZ(i))
  t[i]=u;l[i]=z
  assert(abs(u)<=tunnelHalf+.011,stop.name+' beyond hall '+u)
 }
 const idx=g.index.array
 // Every triangle's bounding box is tested against both tracks and
 // against the headroom required to walk the entire exposed platform.
 for(const dir of sides){
  const side=stop.side(dir),track=path.offset(stop.d,dir),y=path.level(stop.d,dir)
  const occupied=side?[side]:sides
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2]
   const low=min(p.getY(a),p.getY(b),p.getY(c))-y
   const high=max(p.getY(a),p.getY(b),p.getY(c))-y
   if(high<.04||low>4.03)continue
   const left=min(l[a],l[b],l[c])-track,right=max(l[a],l[b],l[c])-track
   assert(left>1.57||right< -1.57,stop.name+' fouls track '+dir+' '+i+' '+left+' '+right)
   if(high<H+.035||low>H+2.07||min(t[a],t[b],t[c])>63||max(t[a],t[b],t[c])< -63)continue
   for(const face of occupied){
    const r=face*dir
    assert((r>0?left:-right)>edge+1.95||(r>0?right:-left)<edge+.052,
     stop.name+' walking route '+dir+' '+i+' '+left+' '+right+' at '+t[a])
   }
  }
 }
}
const down=new T.Vector3(0,-1,0)
function coverage(mesh,stop,waiting){
 const ray=new T.Raycaster()
 for(const dir of sides){
  const track=path.offset(stop.d,dir),side=stop.side(dir)
  const y=path.level(stop.d,dir)
  const lower=path.level(stop.d,-dir)
  if(y>lower){
   // Both galleries must actually open through to the lower deck.
   for(const s of sides){
    const p=path.track(stop.d+s*19.213,dir,side*7.63)
    ray.set(new T.Vector3(p.x,y+.817,p.z),down)
    ray.far=8
    const hit=ray.intersectObject(mesh,false)[0]
    assert(hit&&abs(hit.point.y-lower-H)<.012,stop.name+' blocked gallery')
   }
  }
  for(const r of side?[side]:sides){
   // Sample the whole platform length, including either portal end.
   for(const t of [-70.97,-61,-36.8,-15,0,17,36.8,62,70.97]){
    for(const x of [edge-.045,edge+.042,2.64,3.44]){
     const p=path.sample(stop.d+t,track+r*dir*x)
     ray.set(new T.Vector3(p.x,y+H+.12,p.z),down)
     ray.far=.124
     assert.equal(ray.intersectObject(mesh,false).length>0,x>edge,stop.name+' platform at '+t+' '+x)
    }
   }
   // Door thresholds for all six cars, including curve overhang.
   for(let i=0;i<6;i++){
    const car=carPose(path,stop.d+(i-2.5)*path.spacing*dir,dir)
    for(const x of doorCenters){
     const p=localRide(car,x,H,1.51*r)
     const [,l]=location(stop,p.x,p.z)
     const gap=edge-dir*r*(l-track)
     assert(gap>.01&&gap<.205,stop.name+' door gap '+gap)
    }
   }
   const cam=path.track(stop.d+dir*36.8,dir,r*2.64,H+1.596)
   for(const p of waiting){
    assert(hypot(cam.x-p.x,cam.y-p.y,cam.z-p.z)>3.21,stop.name+' near camera')
   }
  }
 }
}
let peak=0
for(const stop of stops){
 const B=batch(T,paint),group=new T.Group()
 const hall=stationHall(B,path,stop,group)
 const shell=B.mesh(stop.id)
 group.add(shell);group.updateMatrixWorld(true)
 const hammer=group.getObjectByName('Kendall · swinging hammers')
 assert.equal(!!hammer,stop.id==='knncl')
 assert.equal(group.children.length,hammer?4:3)
 assert(hall.people.length>=12&&hall.people.length<72)
 for(const p of hall.people){
  assert([p.x,p.y,p.z,p.yaw,p.seed].every(Number.isFinite))
  const [t,l]=location(stop,p.x,p.z)
  assert(sides.some(dir=>{
   const width=(l-path.offset(stop.d,dir))*dir,side=stop.side(dir)
   const x=side?side*width:abs(width)
   return x>edge+.84&&x<edge+1.949&&abs(p.y-path.level(stop.d+t,dir)-H)<.002
  }),stop.name+' passenger outside platform')
  for(let i=0;i<6;i++)for(const x of doorCenters){
   const dx=t-((i-2.5)*path.spacing+x)
   assert(abs(dx)>.881,stop.name+' waiting in doorway '+dx)
  }
 }
 const board=group.getObjectByName('Next trains · '+stop.id).material.map
 const ahead={eta:54,t:0,dwell:11.91},arrived={...ahead,eta:0,t:3}
 hall.step(arrived,ahead,.016)
 const version=board.version
 const state=hammer?.instanceMatrix.array.slice()
 hall.step(arrived,ahead,.016)
 assert.equal(board.version,version)
 if(hammer){
  assert(hammer.instanceMatrix.array.every(Number.isFinite))
  assert.notDeepEqual(state,hammer.instanceMatrix.array)
 }
 hall.step(ahead,arrived,.016)
 assert(board.version>version)
 for(const m of group.children)if(!m.isInstancedMesh)inspect(m,stop)
 coverage(shell,stop,hall.people)
 peak=max(peak,shell.geometry.index.count/3)
 for(const m of group.children){
  m.geometry.dispose()
  if(m.material!==paint){m.material.map?.dispose();m.material.dispose()}
 }
}
paint.dispose()
console.log('Red Line ·',stops.length,'stations on both tracks, peak station triangles',peak)
