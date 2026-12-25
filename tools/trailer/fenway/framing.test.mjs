import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {cuts,shortCuts} from '../cut.js'
import {view} from './index.js'
import {pose,ball,seconds,impact,ballRadius,barrel} from './flight.js'

function smooth(x){
 const u=Math.max(0,Math.min(1,x))
 return u*u*(3-2*u)
}
for(const portrait of [false,true]){
 const edit=(portrait?shortCuts:cuts).find(row=>row.id==='bat')
 const frameCount=edit.end-edit.start
 for(let j=0;j<frameCount;j++){
  const i=edit.source+j,t=seconds(i)
  const [eye,target,fov]=view(i,portrait)
  const camera=new PerspectiveCamera(fov,portrait?9/16:16/9,.08,1800)
  camera.position.set(...eye);camera.lookAt(...target);camera.updateMatrixWorld()
  const p=pose(t)
  // Include the compositor's animated push in plates.js, not merely the
  // safety of the uncropped source frames from shoot.mjs.
  const age=j/30
  const push=portrait?smooth((age+.01)/.55)*(1-smooth((age-.52)/.41)):
   smooth((age+.06)/.8)*(1-smooth((age-.69)/.7))
  const pull=1-(portrait?.084:.112)*push
  function safe(label,q,margin=.04){
   const pt=q.clone()
   pt.y+=.018
   pt.project(camera)
   const x=.5+.5*pt.x/pull,y=.5+(-.5*pt.y-(portrait?.03:.026)*push)/pull
   assert(x>margin&&x<1-margin&&y>margin&&y<1-margin,
    label+' at '+i+' ('+x+', '+y+') '+(portrait?'phone':'wide'))
  }
  const pearl=ball(t)
  safe('pitch',pearl,.08)
  safe('barrel',p.grip.clone().addScaledVector(p.bat,.724))
  safe('helmet',p.crown.clone().add(new Vector3(0,.187,0)))
  for(const arm of p.sides){
   safe('glove',arm.fist)
   safe('elbow',arm.elbow)
   if(i<=30)safe('pivot',arm.foot)
  }
  if(i===impact){
   // View the barrel from high enough to see the seam above the wood.
   const sight=camera.position.clone().sub(p.end)
   sight.y-=.018
   const normal=p.bat.clone().cross(sight).normalize()
   const gap=Math.abs(pearl.sub(p.end).dot(normal))
   assert(gap+ballRadius-barrel>ballRadius)
  }
 }
 console.log(portrait?'Portrait':'Cinema',frameCount,'frames with batter, barrel and ball inside final lens')
}
