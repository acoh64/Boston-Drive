import * as T from 'three'
import {staticGeometry} from '../staticBuffers.js'
import {nearby} from '../nearby.js'
import {clamp} from '../roads.js'
import {crowns} from './crown.js'
import {distant,modelRange} from './horizon.js'
import {grow} from './growth.js'
import {mix,species,stock,streetKind} from './species.js'

const {abs,sin,cos,max,min,hypot}=Math

// Custom plantings own their locations. Match them to a nearby surveyed
// species when possible, keeping the forecourt's size and open sightlines.
export function inventory(g){
 const list=stock(g.forest),local=g.planted||[]
 const tagged=nearby(local,14)
 const out=[]
 for(const p of list){
  if(g.onRailBed?.(p.x,p.z,.32))continue
  let owner
  if(local.length)for(const q of tagged.within(p.x,p.z,2.81)){
   const d=hypot(p.x-q.x,p.z-q.z)
   if(d<(q.park?2.76:1.844)){
    if(d<(q.link??Infinity)){q.link=d;q.nearKind=p.kind}
    owner=true
   }
  }
  if(owner)continue
  if(hypot(p.x-350.56,p.z+715.25)<.075){
   p.x=349.334;p.z=-707.413;p.h=9.67;p.radius=2.42;p.well=0;p.r=.136
  }
  if(abs(p.x+3643.55)<.061&&abs(p.z+2182.11)<.061){
   p.h=10.26;p.radius=2.619;p.limit=.705
  }
  out.push(p)
 }
 // The foreground tree at the four-decker has its own bark and roots.
 g.addPost(-2534.3,-1092.5,.183)
 return out
}
function setTraits(p){
 const {x,z}=p
 const seed=mix(x,z)
 if(p.kind===undefined){
  const s=p.s||1
  p.kind=p.locust?3:p.nearKind??streetKind(null,x,z,p.park)
  const q=species[p.kind]
  p.h=(p.sy||s)*9.731+(p.y||0)
  p.radius=s*(p.locust?3.381:3.779)*q.w
  p.r=.187*s
  p.source=0
 }
 if(p.limit){
  p.radius=min(p.radius,3.626*p.limit)
  p.h=min(p.h,9.36*(.467+p.limit*.78))
 }
 p.form=species[p.kind].shape
 p.seed=seed
}

const none=[0,0,0,0]
// At a crossing a high pruning cut keeps the lenses visible. Compress
// only the branches near a lamp or signal. Preserve the other side.
export function prepare(p,g,priority,shops){
 const {x,z,h,seed,r}=p
 const scale=p.radius*.25,sy=h*.1
 const a=seed*61.953
 const y=g.height(x,z)
 const retail=shops&&!shops.within(x,z,12).next().done
 const street=!p.park&&(p.well||retail||g.onRoad(x,z,3.15))
 const haircut=street?(p.limit?4.035:retail?3.971:3.312):p.park?1.898:1.841
 const raise=p.form===8&&p.park?0:clamp((haircut-.319*h)/sy,0,4.636)
 const width=clamp(r/(.205*scale),.479,1.964)
 let near,close=10
 for(const q of priority.within(x,z,p.radius+1.5)){
  const d=hypot(x-q.x,z-q.z)
  const delta=q.y-y
  if(delta>h+1.314||delta<haircut-.834||d<.01)continue
  const cost=d+(q.signal?-1.848:0)+.185*abs(.64*h-delta)
  if(cost>=close)continue
  near=q;close=cost
 }
 const asset={scale,sy,a,y,width,raise,prune:none}
 if(near){
  const dx=near.x-x,dz=near.z-z,d=hypot(dx,dz)
  asset.prune=[(cos(a)*dx-sin(a)*dz)/d,(sin(a)*dx+cos(a)*dz)/d,
   (near.y-y)/sy,max(.24,(d-(near.signal?1.947:1.56))/scale)]
 }
 return asset
}

export function* hillside(scene,g,trees,corners){
 const grid=nearby(trees,89),shops=nearby(g.shops||[],24)
 const priority=nearby(scene.userData.streetLights||[],17)
 for(const h of corners?.heads||[])priority.add({x:h.x,z:h.z,y:h.y+g.height(h.x,h.z),signal:true})
 for(const o of trees)setTraits(o)
 const {mat,depth,arbPalette}=crowns(),layers=[]
 function layer(style,fine){
  const capacity=fine?186:1053
  const geo=staticGeometry(grow(style,fine))
  const stream=()=>{
   const a=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4)
   a.setUsage(T.DynamicDrawUsage)
   return a
  }
  const habit=stream(),pruning=stream()
  geo.setAttribute('habit',habit)
  geo.setAttribute('pruning',pruning)
  const mesh=new T.InstancedMesh(geo,mat,capacity)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.customDepthMaterial=depth
  mesh.name='Urban forest · '+species.find(s=>s.shape===style).name+(fine?' scaffolds':' grove')
  mesh.receiveShadow=true;mesh.castShadow=fine
  mesh.userData.sunCaster=2
  mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
  mesh.count=0
  scene.add(mesh)
  return {mesh,habit,pruning,capacity}
 }
 for(let k=0;k<9;k++){
  yield .54+k*.026
  layers.push(layer(k,true),layer(k,false))
 }
 yield .78
 const matrix=new T.Matrix4(),v=new T.Vector3()
 const banks=distant(scene,g,layers,trees,arbPalette)
 const forest=g.grove={grid,layers,overflow:0,trees,banks}
 let lastX=Infinity,lastZ=Infinity
 function fill(x,z){
  if((lastX-x)**2+(lastZ-z)**2<6.25)return
  lastX=x;lastZ=z
  banks.center.set(x,z)
  forest.overflow=0
  for(const {mesh}of layers)mesh.count=0
  for(const p of grid.within(x,z,modelRange)){
   const entry=p.render??=prepare(p,g,priority,shops)
   const {scale,sy,a,y,width,raise,prune}=entry
   const close=(x-p.x)**2+(z-p.z)**2<(42+1.73*p.h)**2
   const {mesh,habit,pruning,capacity}=layers[p.form*2+(close?0:1)]
   const k=mesh.count
   if(k>=capacity){forest.overflow++;continue}
   matrix.makeRotationY(a).scale(v.set(scale,sy,scale)).setPosition(p.x,y,p.z)
   mesh.setMatrixAt(k,matrix)
   habit.setXYZW(k,p.kind,p.seed,width,raise)
   pruning.setXYZW(k,...prune)
   mesh.count++
  }
  for(const {mesh,habit,pruning}of layers)if(mesh.count){
   for(const a of [mesh.instanceMatrix,habit,pruning]){
    a.clearUpdateRanges()
    a.addUpdateRange(0,mesh.count*a.itemSize)
    a.needsUpdate=true
   }
  }
 }
 return fill
}
