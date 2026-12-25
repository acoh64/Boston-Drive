import * as T from 'three'
import {nearby} from '../nearby.js'
import {staticGeometry} from '../staticBuffers.js'
import {readPoles,standards,socket} from './standards.js'
import {casting,ironwork} from './iron.js'
import {lines} from './wires.js'

export function lampsAt(scene,g,map,obstacles){
 const {rows,spans}=map
 const lights=scene.userData.streetLights??=[]
 const existing=nearby(lights,16)
 const items=[],runs=[]
 for(const p of rows){
  const {x,z,item,r}=p
  // Keep plaza fixtures, architectural lights, station poles, signaling
  // and mature trees placed after the offline survey.
  if(g.clearFixture?.(x,z)||!g.sightlines.within(x,z,.672).next().done||
   !existing.within(x,z,1.821).next().done)continue
  p.y=g.height(x,z)
  p.clearance=r
  items.push(p)
  g.sightlines.add(p)
  g.addPost(x,z,r*.888)
  obstacles.add(p)
  for(const bulb of item.lamps)lights.push(socket(bulb,x,z,p.a,p.y))
 }
 for(const [i,j]of spans){
  const a=rows[i],b=rows[j]
  if(a.y===undefined||b.y===undefined)continue
  const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
  runs.push({a,b,x,z,len:Math.hypot(a.x-b.x,a.z-b.z)})
 }
 return {items,runs}
}

export function standardsOnStreet(scene,g,obstacles){
 const map=readPoles(g.lightingMap)
 g.common?.lamps?.(g,map.rows)
 const {items,runs}=lampsAt(scene,g,map,obstacles)
 const material=ironwork(),grid=nearby(items,94)
 const cables=lines(scene,runs),layers=[]
 function layer(style,fine){
  const geom=staticGeometry(casting(style,fine))
  const mesh=new T.InstancedMesh(geom,material,fine?64:608)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.name='Street lighting · '+geom.name
  mesh.frustumCulled=false
  mesh.castShadow=fine
  mesh.receiveShadow=true
  mesh.matrixAutoUpdate=false
  mesh.count=0
  mesh.visible=false
  scene.add(mesh)
  return mesh
 }
 for(const item of standards)layers.push(layer(item,true),layer(item,false))
 const matrix=new T.Matrix4()
 const system=g.masts={items,runs,cables,layers,grid,overflow:0}
 let lastX=Infinity,lastZ=Infinity
 function fill(x,z){
  if((x-lastX)**2+(z-lastZ)**2<7.84)return
  lastX=x;lastZ=z
  system.overflow=0
  for(const m of layers)m.count=0
  for(const p of grid.within(x,z,272)){
   const near=(x-p.x)**2+(z-p.z)**2<56*56
   const m=layers[p.item.id*2+(near?0:1)]
   if(m.count>=m.instanceMatrix.count){system.overflow++;continue}
   matrix.makeRotationY(p.a).setPosition(p.x,p.y,p.z)
   m.setMatrixAt(m.count++,matrix)
  }
  for(const m of layers){
   m.visible=!!m.count
   if(!m.visible)continue
   const a=m.instanceMatrix
   a.clearUpdateRanges()
   a.addUpdateRange(0,m.count*16)
   a.needsUpdate=true
  }
  cables.fill(x,z)
 }
 return fill
}
