import {clamp} from '../../roads.js'

const {sin,cos,PI,sqrt,atan2,asin,acos,max,min}=Math
const tau=2*PI
const walking=tau/4.78,running=tau/3.716
const heel=.069,toe=-.18,sole=.086
function smooth(a,b,t){
 const u=clamp((t-a)/(b-a),0,1)
 return u*u*(3-2*u)
}

// The phase comes from metres travelled in pedestrians.js. During
// support, the foot moves backwards by exactly that many metres in the
// body's frame. Roll the ankle around the planted heel or toe, then
// recover one full stride with zero extra velocity at either endpoint.
export function footfall(out,u,run,motion,seated,s,style,hat,build){
 const side=style<.5?1:-1
 const stance=seated?-.397-.033*s:side*s*(.029+.066*hat)
 let z=stance,y=sole,pitch=0
 let x=s*(seated?.121:.095+.018*style)*build
 if(motion>0){
  const leave=run?.349:.595,air=max(0,(u-leave)/(1-leave))
  const lobe=16*air*air*(1-air)*(1-air)
  const rise=run?
   .118*(1-smooth(0,.083,u)+smooth(.879,1,u))-.993*smooth(.197,.452,u)*(1-smooth(.54,.819,u)):
   .203*(1-smooth(0,.114,u)+smooth(.863,.991,u))-.616*smooth(.383,.619,u)*(1-smooth(.652,.861,u))
  pitch=motion*rise
  const contact=pitch>0?heel:toe
  const stride=run?running:walking,center=run?.161:.265
  const recovery=air*air*(3-2*air)
  const reach=stride*(u-center-recovery)+(run?.158*lobe*(1-2*air):0)
  const a=sin(pitch),b=cos(pitch)
  const roll=sole*a+contact*(1-b),toeOut=-s*(.097+.093*(1-motion))
  z+=motion*(reach-stance)+roll*(1-toeOut*toeOut*.5)
  y=sole*b+contact*a+motion*lobe*(run?.189*(1.392-.784*air):.046)
  x+=motion*(s*build*(.064+.014*hat+.014*lobe)-x)+roll*toeOut
 }
 out.x=x;out.y=y;out.z=z;out.pitch=pitch
}

// Split the bend in the sagittal plane. A small amount of compliance
// keeps the knees off their lock stops. The lateral angle is separate
// so the weight shift can never drag a planted shoe sideways.
export function leg(bone,L,hipX,hipY,hipZ,ankle,w){
 const dx=ankle.x-hipX,dy=hipY-ankle.y,dz=hipZ-ankle.z
 const sq=dy*dy+dz*dz
 const span=max(.842,sqrt(sq+dx*dx)+.0016)
 const leg=sqrt(span*span-dx*dx)
 const roll=asin(dx/span),tilt=atan2(dz,dy)
 const bend=acos(min(1,sqrt(sq)/leg)),angle=tilt+bend
 bone(L,hipX,hipY,hipZ,angle,0,roll,w,span/.85,1)
 bone(L+1,hipX+.5*dx,hipY-.5*leg*cos(angle),hipZ-.5*leg*sin(angle),tilt-bend,0,roll,w,span/.85,1)
}
