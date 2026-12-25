import * as T from 'three'
import {staticGeometry} from '../staticBuffers.js'
import {reflectors} from './reflectors.js'
import {cityFinish} from '../cityFinish.js'

const groundStart=1170,groundByScene=new WeakMap()

// The probe, mirrors and reversing camera fit entirely inside the terrain
// shader's discard radius. Check the far corners, not just the far plane.
export function renderNearby(renderer,scene,camera){
 const ground=groundByScene.get(scene)
 if(!ground?.visible||scene.overrideMaterial||!camera.isPerspectiveCamera)return renderer.render(scene,camera)
 const m=camera.projectionMatrix.elements
 const radius2=camera.far**2*(1+1/m[0]**2+1/m[5]**2)
 if(m[2]||m[6]||m[8]||m[9]||!(radius2<groundStart**2))return renderer.render(scene,camera)
 ground.visible=false
 try{return renderer.render(scene,camera)}finally{ground.visible=true}
}

// Keep the upper city beyond the distance streamed for individual
// blocks. These sectors share the survey's indexed skyline format.
// A depth offset lets the main mesh win throughout the overlap.
export function citySectors(blocks,size=742){
 const list=new Map()
 for(const block of blocks)for(const r of block.rows){
  if(r.top-r.ground<18.24&&r.top<39)continue
  const key=Math.floor(r.X/size)*1e4+Math.floor(r.Z/size)
  let sector=list.get(key)
  if(!sector)list.set(key,sector={key,nv:0,facets:0,rows:[]})
  sector.nv+=r.nv;sector.facets+=r.nf;sector.rows.push(r)
 }
 return [...list.values()]
}

export function skyline(scene,g,blocks,geometry,view){
 const rows=citySectors(blocks)
 g.towerGlass=reflectors(blocks)
 const mat=cityFinish(false,null,true)
 mat.polygonOffset=true;mat.polygonOffsetFactor=0;mat.polygonOffsetUnits=3
 const group=new T.Group()
 group.name='Boston basin · distant roofs'
 for(const block of rows){
  const geo=geometry(block,false)
  const m=new T.Mesh(geo,mat)
  m.name='Long view · '+block.key
  m.castShadow=m.receiveShadow=false
  m.renderOrder=7
  group.add(m)
 }
 view.far=6200;view.updateProjectionMatrix()
 // Carry the rolling terrain below the distant towers. Every vertex is
 // a sample of the same ground field used by vehicle suspension.
 const pos=[],index=[]
 const cols=300,rowsZ=256,step=48
 for(let i=0;i<=rowsZ;i++)for(let j=0;j<=cols;j++){
  const x=j*step-7872,z=i*step-7920,k=i*(cols+1)+j
  pos.push(x,g.height(x,z)-2.17,z)
  if(i<rowsZ&&j<cols)index.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setIndex(index)
 const earth=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide,color:0x626c61})
 earth.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if (dot(vViewPosition,vViewPosition)<${groundStart}.*${groundStart}.) discard;
  `)
 }
 const base=new T.Mesh(staticGeometry(mesh),earth)
 base.name='Beyond the playable streets · USGS terrain'
 base.renderOrder=8
 groundByScene.set(scene,base)
 group.add(base)
 scene.add(group)
 return group
}
