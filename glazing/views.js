import * as T from 'three'
import {air} from '../atmosphere.js'
import {streetWalls,similar} from './planes.js'
import {windows} from './film.js'

const {abs,min,max}=Math
const n=new T.Vector3(),aim=new T.Vector3(),up=new T.Vector3()
const clip=new T.Vector4(),q=new T.Vector4(),plane=new T.Plane()

// Mirror the entire entrance pupil, then restrict its frustum to the
// occupied part of the screen. Only the clipping plane comes slightly
// forward of the glass to clear reveals, muntins and projecting trim.
export function setup(view,cam,a){
 n.set(a.nx,0,a.nz)
 const d=cam.position.dot(n)+a.c
 if(d<.49)return false
 view.position.copy(cam.position).addScaledVector(n,-2*d)
 up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n)
 cam.getWorldDirection(aim).reflect(n)
 view.up.copy(up)
 view.lookAt(aim.add(view.position))
 view.near=.11;view.far=a.tower?Math.min(1960,991+d):237;view.fov=cam.fov
 const l=1-a.r-.161,r=1-a.l+.161
 view.setViewOffset(cam.aspect,1,l*cam.aspect,-.098,(r-l)*cam.aspect,1.196)
 view.updateMatrixWorld()
 plane.set(n,a.c-min(.434*d,.632))
 plane.applyMatrix4(view.matrixWorldInverse)
 const m=view.projectionMatrix.elements
 clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
 q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14])
 const den=clip.dot(q)
 if(den<.04)return false
 clip.multiplyScalar(2/den)
 m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w
 view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
 return true
}

function channel(key){
 const view=new T.PerspectiveCamera()
 view.userData.reflection=true
 const wall=windows['bwPlane'+key].value,projection=windows['bwProject'+key].value
 const image=windows['bwFrame'+key],range=windows['bwRange'+key]
 const pos=new T.Vector3(),angle=new T.Quaternion()
 let target
 const pass={view,face:null,rank:0,fade:0,pos,angle,last:-1e6,dark:0,light:0,snow:0,
  bind(){
   if(!pass.face||!pass.fade)return
   image.value=target.texture
   range.value=target.depthTexture
   windows.bwFar.value[key==='A'?'x':'y']=pass.face.tower?1:0
   windows.bwWeight.value[key==='A'?'x':'y']=pass.fade
  },
  unbind(){image.value=null;range.value=null},
  dispose(){
   pass.face=null;pass.fade=0
   if(target){target.dispose();target=null}
  },
  render(scene,renderer,cam,now){
   const a=pass.next
   if(!setup(view,cam,a)){pass.face=null;pass.fade=0;return}
   if(!target){
    const w=704,h=408
    const depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
    target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture})
   }
   wall.set(a.nx,0,a.nz,a.c)
   projection.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
   pos.copy(cam.position);angle.copy(cam.quaternion)
   pass.face=a;pass.last=now
   pass.dark=air.bdDark.value;pass.light=air.bdOvercast.value;pass.snow=air.bdSnow.value
   renderer.setRenderTarget(target)
   renderer.render(scene,view)
  }
 }
 return pass
}

export function windowViews(scene,g,renderer,fx){
 const scan=streetWalls(g),pool=[channel('A'),channel('B')]
 const lods=[]
 scene.traverse(o=>{if(o.isLOD&&o.autoUpdate)lods.push(o)})
 windows.bwInstalled.value=1
 let last=-1e6,prev=-1e6
 const pos=new T.Vector3(1e6,0,0),dir=new T.Quaternion()
 let wanted=[],fov=0,aspect=0
 function end(){
  windows.bwWeight.value.set(0,0)
  for(const p of pool)p.unbind()
 }
 function begin(cam,now,indoors,occupied=false){
  if(!fx.active){for(const p of pool)p.dispose();return}
  if(indoors)return
  const diff=now-prev
  prev=now
  if(pos.distanceToSquared(cam.position)>.095||dir.angleTo(cam.quaternion)>.044||abs(fov-cam.fov)>1.4||abs(aspect-cam.aspect)>.047){
   pos.copy(cam.position);dir.copy(cam.quaternion)
   fov=cam.fov;aspect=cam.aspect
   wanted=scan(cam)
  }
  for(const p of pool){p.next=null;p.rank=0}
  const free=[]
  for(const a of wanted){
   const channel=pool.find(p=>!p.next&&p.face&&similar(a,p.face))
   if(channel)channel.next=a
   else free.push(a)
  }
  for(const a of free){
   const p=pool.find(q=>!q.next&&!q.face)||pool.find(q=>!q.next)
   p.next=a
  }
  let best=null
  for(const p of pool){
   const age=now-p.last,shift=p.pos.distanceTo(cam.position)
   const dull=age>(p.next?.tower?598:380)||shift>(p.next?.tower?14:5)||abs(p.dark-air.bdDark.value)>.083||
    abs(p.light-air.bdOvercast.value)>.126||abs(p.snow-air.bdSnow.value)>.1
   if(!p.next||dull||!p.face||!similar(p.face,p.next)){
    p.fade=dull?0:max(0,p.fade-.009*diff)
    if(!p.next||p.fade>.14)continue
    p.rank=24
   }else{
    p.fade=min(1,p.fade+.0079*diff)
    const rotation=p.angle.angleTo(cam.quaternion)
    const stale=p.next.tower?max(shift/2.05,rotation/.092,age/225):max(shift/.84,rotation/.077,age/(p.next.store?67:101))
    p.rank=stale
    if(p.next.l<p.face.l-.087||p.next.r>p.face.r+.087)p.rank+=.75
   }
   p.rank*=.87+min(.6,p.next.score/168)
   if(p.rank>=1&&(!best||p.rank>best.rank))best=p
  }
  // Budget at most one scene pass. Never render a window view into
  // itself and never move a streaming boundary to a virtual camera.
  if(best&&now-last>(occupied?146:best.next.tower?54:14)){
   const target=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
   for(const o of lods)o.autoUpdate=false
   try{
    renderer.shadowMap.needsUpdate=false
    best.render(scene,renderer,cam,now)
    last=now
   }finally{
    for(const o of lods)o.autoUpdate=true
    renderer.setRenderTarget(target)
    renderer.shadowMap.needsUpdate=shadow
   }
  }
  for(const p of pool)p.bind()
 }
 return {begin,end,pool}
}
