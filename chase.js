import * as T from 'three'
import {styles} from './traffic/spec.js'

const {abs,sin,cos,min,max,exp,hypot}=Math
const sat=x=>min(1,max(0,x))
const smooth=x=>{x=sat(x);return x*x*(3-2*x)}

// Only the chase lens can see through near leaves. The car, mirror,
// walking, photo, shadow and reflection cameras keep the complete crowns.
export const chaseCone={value:new T.Vector4(0,0,0,0)}

// The Highlander's long rear overhang hides its tires at the original
// chase angle as the tail squats. Lower the default sightline two degrees,
// fading back to the normal orbit as the player looks around. Compensate
// for the small rise of the extending boom using its existing filtered push.
export function chasePitch(look,tilt,truck,push){
 const rear=truck?0:smooth(1-abs(look)/.58-abs(tilt)/.16)
 return .28+tilt-rear*(.035+.005*sat(push*32))
}

export function followBoom(g){
 let lift=0,shorten=0,lastX=Infinity,lastZ=Infinity
 function reset(){
  lift=shorten=0;lastX=lastZ=Infinity
  chaseCone.value.w=0
 }
 function adjust(p,a,pitch,back,dt,low=false){
  const x=p.x,z=p.z,u=sin(a),v=cos(a),flat=max(.1,cos(pitch)),fall=sin(pitch)
  const eye=g.driveHeight(x,z),range=back*flat
  const limit=low?2.836:g.under?3.568:(g.over?.chaseLimit??6.72)
  let high=0,close=0
  function test(c){
   if(c.alpha<.18||c.down||c.soft)return
   const X=c.x-x,Z=c.z-z
   if(abs(X)>range+11||abs(Z)>range+11)return
   const d=X*u+Z*v
   if(d<.73)return
   const fx=c.fx??-sin(c.yaw),fz=c.fz??-cos(c.yaw)
   const dot=abs(u*fx+v*fz),cross=abs(v*fx-u*fz)
   const W=c.halfWidth,L=c.halfLength
   const gap=abs(v*X-u*Z)-W*dot-L*cross
   const lead=d-L*dot-W*cross
   const top=c.roofHeight??(c.kind==='truck'?3.644:styles[c.kind]?.H||1.78)
   if(gap>2.1||lead>range+4.4)return
   const base=(g.under?g.driveHeight:c.deck?.height||g.height)(c.x,c.z)-eye
   if(base>2.22||base< -2.66)return
   // Tall staff vans and buses have nearly square front profiles. A
   // sedan's roof is set back from the bumper by about a metre.
   const nearest=max(.91,lead+(top>2.6?.03:.93)*dot)
   const overlap=smooth((2.08-gap)/1.746)*smooth((range+4.4-lead)/4.56)
   const lip=top+.36+base
   const need=(lip-.997)*(range+1.86)/(nearest+1.86)-back*fall
   if(need<=0)return
   const height=min(need,limit-1.06-back*fall)
   high=max(high,overlap*height)
   if(need>height){
    const fit=(limit-.997)*(nearest+1.86)/(lip-.997)-1.86
    close=max(close,overlap*(back-max(3.278,min(fit,lead-.49)/flat)))
   }else if(top>2.6){
    close=max(close,overlap*min(back-3.43,1.054*sat(need)))
   }
  }
  g.traffic?.forEachVisible(test)
  g.challengeBodies?.forEach(test)
  g.dispatch?.eachBody?.(test)
  // Respond on the approach, settle more gradually as traffic passes.
  if(hypot(x-lastX,z-lastZ)>12){
   shorten=close;lift=high
  }else{
   const ease=(val,to)=>val+(to-val)*(1-exp(-dt*(to>val?14.3:3.62)))
   lift=ease(lift,high)
   shorten=ease(shorten,close)
  }
  lastX=x;lastZ=z
  const boom=max(3.031,back-shorten)
  const rise=min(limit,max(1.17,1.06+back*fall+lift+max(0,5-back)*.74))
  return {back:boom,rise,widen:min(14,2.84*shorten)}
 }
 return {reset,adjust}
}
