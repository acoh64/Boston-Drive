// Run from Boston_Drive with node rapid/platforms/platforms.test.js.
import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas} from '../../tools/river/map.js'
import {batch} from '../../architectural.js'
import {lining} from '../../transit/lining.js'
import {extensions} from '../lines/routes.js'
import {localRide,carPose} from '../red.js'
import {platformHall} from './index.js'
import {both,edge} from './geometry.js'

const {abs,min,max,hypot}=Math
canvas()
const light={position:{value:new T.Vector3()},direction:{value:new T.Vector3()}}
const paint=lining(true,light)
const startFoot=path=>path.layout.blue?25.15:36.8
let peak=0,total=0,doors=0,riders=0

// Recover a station-relative point using the same chord normals as the
// vehicle. Projection to the nearest raw survey segment uses a different
// tangent, particularly at the downtown curves.
function inverse(path,stop){
 const ref=path.sample(stop.d)
 return function position(x,z){
  let d=ref.d+(x-ref.x)*ref.dx+(z-ref.z)*ref.dz,p
  for(let i=0;i<4;i++){
   p=path.sample(d)
   d+=(x-p.x)*p.dx+(z-p.z)*p.dz
  }
  return {d,l:(z-p.z)*p.dx-(x-p.x)*p.dz}
 }
}

function clear(path,stop,position,m){
 const g=m.geometry,{position:p}=g.attributes
 const label=path.name+' · '+stop.name+' '+m.name
 assert(g.index?.count>0,label)
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),label)
 const d=new Float64Array(p.count),l=new Float64Array(p.count)
 for(let i=0;i<p.count;i++){
  const z=position(p.getX(i),p.getZ(i))
  d[i]=z.d;l[i]=z.l
  assert(d[i]>=stop.from-.02&&d[i]<=stop.to+.02,label+' exceeds the section at '+d[i])
 }
 const idx=g.index.array,H=path.layout.platformHeight
 for(const dir of both){
  const [start,end]=stop.range(dir),side=dir*stop.side(dir)
  const X=new Float64Array(p.count),Y=new Float64Array(p.count)
  for(let i=0;i<p.count;i++){
   X[i]=side*(l[i]-path.offset(d[i],dir))
   Y[i]=p.getY(i)-path.level(d[i],dir)
  }
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i],b=idx[i+1],c=idx[i+2]
   const high=max(Y[a],Y[b],Y[c]),low=min(Y[a],Y[b],Y[c])
   if(high<.064||low>4.021)continue
   const left=min(X[a],X[b],X[c]),right=max(X[a],X[b],X[c])
   const track=left<=1.469&&right>=-1.469
   const walk=high>H+.049&&low<H+2.143&&min(d[a],d[b],d[c])<end-1.6&&max(d[a],d[b],d[c])>start+1.6&&left<3.612&&right>edge+.041
   if(track||walk)assert.fail([label,dir,track?'track':'walk',i/3,d[a].toFixed(2),left,right,low,high].join(' '))
  }
 }
}

function coverage(path,stop,position,mesh,people){
 const H=path.layout.platformHeight
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
 for(const dir of both){
  const note=path.name+' · '+stop.name+' '+dir
  const [start,end]=stop.range(dir),mark=stop.mark(dir),side=stop.side(dir)
  for(const d of [start+.072,start+2.721,mark-12.38,mark,mark+6.712,end-3.891,end-.093]){
   for(const x of [edge-.044,edge+.051,1.94,2.64,3.438]){
    const p=path.track(d,dir,side*x,H+.127)
    ray.set(new T.Vector3(p.x,p.y,p.z),down)
    ray.far=.135
    const hit=ray.intersectObject(mesh,false)[0]
    if(x>edge)assert(hit&&abs(p.y-.127-hit.point.y)<.015,note+' missing platform '+d+' '+x)
    else assert(!hit,note+' extra platform '+d+' '+x)
   }
  }
  // An adjacent track can be in a tunnel while this one is open.
  // The seam in the soffit must be covered from this platform.
  for(const d of [start+6.115,mark-.611,end-6.175]){
   const origin=path.track(d,dir,side*2.74,H+1.593)
   const a=new T.Vector3(origin.x,origin.y,origin.z)
   ray.far=36
   for(const h of [1.173,3.189,4.988,5.194,5.727,7.124]){
    const b=path.track(d,dir,-side*abs(path.offset(d,dir)),h)
    ray.set(a,new T.Vector3(b.x,b.y,b.z).sub(a).normalize())
    const hit=ray.intersectObject(mesh,false)[0]
    assert(hit,note+' unsealed chamber '+d+' '+h)
   }
  }
  for(let i=0;i<6;i++){
   const car=carPose(path,mark+(2.5-i)*path.spacing*dir,dir)
   const open=stop.kind!=='wedge'||dir>0||i<4
   for(const x of path.layout.doorCenters){
    const p=localRide(car,x,H,path.layout.halfWidth*side)
    const {d,l}=position(p.x,p.z)
    assert.equal(d>=start&&d<=end,open,note+' door overhang '+i+' '+d)
    if(!open)continue
    const gap=edge-dir*side*(l-path.offset(d,dir))
    assert(gap>.014&&gap<.165,note+' platform gap '+gap)
    assert(abs(p.y-path.level(d,dir)-H)<.02,note+' platform height')
    doors++
   }
  }
  if(stop.kind==='split'&&dir===1){
   // The corridor behind the warm-coloured fins passes over the rising
   // northbound tunnel. Neither a wall nor a low beam may fill its mouth.
   const d=mark-32,p=path.track(d,dir,side*4.6,H+1.537)
   const q=path.track(d,dir,side*11.3,H+1.537)
   const a=new T.Vector3(p.x,p.y,p.z)
   ray.set(a,new T.Vector3(q.x,q.y,q.z).sub(a).normalize())
   ray.far=24
   const passage=ray.intersectObject(mesh,false)[0]
   assert(passage&&passage.distance>9.2&&passage.distance<12,note+' passage across lower track')
  }
  const cam=path.track(mark+dir*startFoot(path),dir,side*2.64,H+1.596)
  for(const p of people)assert(hypot(cam.x-p.x,cam.y-p.y,cam.z-p.z)>3.71,note+' waiting at camera')
 }
 for(const p of people){
  assert([p.x,p.y,p.z,p.yaw,p.seed].every(Number.isFinite))
  const {d,l}=position(p.x,p.z)
  assert(both.some(dir=>{
   const x=(l-path.offset(d,dir))*stop.side(dir)*dir
   const [start,end]=stop.range(dir)
   if(x<2.694||x>3.4||d<start||d>end||abs(path.level(d,dir)+H-p.y)>.011)return false
   for(let i=0;i<6;i++)for(const x of path.layout.doorCenters){
    if(abs(d-stop.mark(dir)-dir*((2.5-i)*path.spacing+x))<1.122)return false
   }
   return true
  }),stop.name+' passenger off platform or in door at '+d)
  riders++
 }
}

for(const path of extensions)for(const stop of path.stops){
 if(stop.outdoor)continue
 total++
 const group=new T.Group(),B=batch(T,paint),hall=platformHall(B,path,stop,group)
 const shell=B.mesh('architecture')
 group.add(shell)
 group.updateMatrixWorld(true)
 assert.equal(group.children.length,3,stop.name+' should be just one atlas, one board and the rail batch')
 const [sheet,clocks]=group.children.map(m=>m.material.map)
 assert.equal(sheet.image.width,1024)
 assert.equal(clocks.image.width,448)
 const arrived={t:3.3,dwell:11.6,eta:0},ahead={t:83,dwell:11.6,eta:53}
 hall.step(arrived,ahead,.016)
 const v=clocks.version
 hall.step(arrived,ahead,.016)
 assert.equal(clocks.version,v)
 hall.step({...arrived,t:4.71},ahead,.016)
 assert.equal(clocks.version>v,stop.kind==='split',stop.name+' corridor lights')
 const next=clocks.version
 hall.step(ahead,arrived,.016)
 assert(clocks.version>next)
 assert(hall.people.length>=8&&hall.people.length<60)
 const position=inverse(path,stop)
 for(const m of group.children)clear(path,stop,position,m)
 coverage(path,stop,position,shell,hall.people)
 peak=max(peak,shell.geometry.index.count/3)
 for(const m of group.children){
  m.geometry.dispose()
  if(m.material!==paint){m.material.map.dispose();m.material.dispose()}
 }
}
assert.equal(total,12)
assert.equal(doors,7*36+5*24-4)
assert(peak<39000)
paint.dispose()
console.log('Orange & Blue halls ·',total,'stations,',doors,'open thresholds,',riders,'passengers and',peak,'peak triangles')
