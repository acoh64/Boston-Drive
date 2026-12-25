import * as T from 'three'
import {ceiling} from './overhead.js'

const {round,max,min,floor}=Math

// One hardware-comparison depth sampler for every material. Four
// scissored views occupy the same space as one RGBA8 + depth shadow
// target at roughly 3200 px. The color attachment is a single byte.
// Each view has its own orthographic volume and independent lifetime.
//
// ┌──────────────────┬────────────┐
// │ neighborhoods    │ skyline    │
// ├──────────────────┼────────────┤
// │                  │ commuters  │
// │  street detail   │            │
// │                  ├────────────┤
// │                  │ rooftops   │
// └──────────────────┴────────────┘
const frames=[
 [0,0,2560,2560,.041,521,17],
 [0,2560,2560,1536,.229,1268,61],
 [2560,2560,1536,1536,1.421,3420,216],
 [2560,0,1536,1536,.044,218,0]
]

function projection([x,y,width,height,pitch,range,interval],n){
 const s=n/4096
 const rect=new T.Vector4(x*s,y*s,width*s,height*s)
 const tile=new T.Vector4((x+width/2)/4096,(y+height/2)/4096,width/8192,height/8192)
 const w=width*pitch*.5,h=height*pitch*.5
 const cam=new T.OrthographicCamera(-w,w,h,-h,.1,range)
 const matrix=new T.Matrix4(),bounds=new T.Frustum()
 const origin=new T.Vector3(),sun=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
 const step=pitch/s
 let ready=false
 function focus(center,dir){
  origin.copy(center);sun.copy(dir)
  cam.position.copy(dir)
  cam.lookAt(0,0,0)
  right.set(1,0,0).applyQuaternion(cam.quaternion)
  up.set(0,1,0).applyQuaternion(cam.quaternion)
  const fix=v=>round(v/step)*step-v
  // Translating along either light-space axis by whole texels keeps
  // sills, railings and overhead wires still when the car moves.
  cam.position.copy(center).addScaledVector(dir,range*.583)
  cam.position.addScaledVector(right,fix(right.dot(center)))
  cam.position.addScaledVector(up,fix(up.dot(center)))
  cam.updateMatrixWorld()
  matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  bounds.setFromProjectionMatrix(matrix)
  ready=true
 }
 const needed=(center,dir)=>!ready||!interval||center.distanceToSquared(origin)>interval**2||sun.dot(dir)<.999998
 return {cam,matrix,step,rect,tile,focus,needed,bounds}
}

export function cascades(limit=4096){
 const n=floor(min(4096,limit)/16)*16
 const layers=frames.map(q=>projection(q,n))
 const depth=new T.DepthTexture(n,n,T.UnsignedIntType)
 depth.name='City · sun depth'
 depth.magFilter=depth.minFilter=T.LinearFilter
 depth.compareFunction=T.LessEqualCompare
 const target=new T.WebGLRenderTarget(n,n,{
  depthTexture:depth,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,
  generateMipmaps:false
 })
 target.scissorTest=true
 target.texture.name='City · sun coverage'
 const sun=new T.Vector3(),overhead=ceiling(n)
 target.texture.minFilter=target.texture.magFilter=T.LinearFilter
 const uniforms={
  bsRoof:{value:target.texture},bsPlan:{value:overhead.map},
  bsDepth:{value:depth},bsSun:{value:sun},bsPixel:{value:new T.Vector2(1/n,1/n)},
  bsWorld:{value:layers.map(l=>l.matrix)},bsTile:{value:layers.map(l=>l.tile)},
  bsStep:{value:new T.Vector4(...layers.map(l=>l.step))},bsOn:{value:0}
 }
 return {n,layers,sun,uniforms,target,overhead}
}

// Move the frusta toward what is visible when flying a high camera,
// without sending the street-level cache down the road on a head turn.
export function aim(g,camera,center,dir){
 const {x,y,z}=camera.position
 const ground=g.height(x,z),h=y-ground
 const k=h<=9?0:min(330,(h-9)*3.48)
 dir.set(0,0,-1).applyQuaternion(camera.quaternion)
 const d=min(k,(h-3)/max(-dir.y,.08))
 center.set(x,y-1.73,z)
 if(d>0)center.addScaledVector(dir,d)
 center.y=max(center.y,g.height(center.x,center.z)+1.54)
 return center
}
