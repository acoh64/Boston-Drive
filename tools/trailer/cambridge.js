import {DoubleSide,MeshBasicMaterial} from 'three'
import {at} from '../../places/killian/plan.js'

// Use the four-decker's survey frame in bayhouse.js. Across the facade
// is +x, out toward the opposite curb is +z. Heights are relative to grade.
const {cos,sin}=Math
const bearing=-2.25125658,c=cos(bearing),s=sin(bearing)
const X=-2530.183371,Z=-1089.738479
const street=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
const court=(u,y,v)=>{
 const {x,z}=at(u,v)
 return [x,y,z]
}
const start=street(5.56,8.91)
const west=at(16,185.52)
const memorial=`?season=fall&time=9.12#${west.x},${west.z},2.1699`
export const cambridgeTakes={
 magazine:[`?season=fall&time=16.25#${start.join(',')},-.6847`,6,.6],
 dome:[memorial,6,.8],
 killian:[memorial,6,.8]
}

// At this angle the little hanging lamp lenses alias into flashing black
// pixels in the river. Use their painted geometry in the submerged mirror
// camera only. Keep the shaded iron, shadows and lenses in the main view.
function riverLamps(scene,g){
 const poles=g.masts?.layers.filter(m=>m.name.endsWith(' pendant'))
 if(!poles?.length)return
 const old=poles.map(m=>m.material)
 const matte=new MeshBasicMaterial({vertexColors:true,side:DoubleSide})
 const before=scene.onBeforeRender,after=scene.onAfterRender
 const inverted=camera=>camera.userData.reflection&&camera.position.y<0
 scene.onBeforeRender=function(renderer,world,camera,target){
  before.call(this,renderer,world,camera,target)
  if(inverted(camera))for(const pole of poles)pole.material=matte
 }
 scene.onAfterRender=function(renderer,world,camera){
  if(inverted(camera))poles.forEach((pole,i)=>pole.material=old[i])
  after.call(this,renderer,world,camera)
 }
}

export function cambridgeCamera({name,vertical,aim,p,g,cam,scene}){
 if(name==='magazine'){
  const grade=g.height(...street(-3,8.9))
  const road=(x,y,z)=>{
   const [a,d]=street(x,z)
   return [a,grade+y,d]
  }
  return {
   prepare(){
    // Leave room for the tracking pass past the bus stop. Pedestrians
    // and the cross traffic further down Auburn stay on their own paths.
    g.reserved=(x,z)=>Math.hypot(x+2535.85,z+1099.72)<22
   },
   // A rolling start. Keep wheel rotation, body movement and the turn
   // of the road in the driving simulation.
   before(i,t){p.v=2.68+.19*t},
   view(i){
    // Use the first and last frames of each edit. Start behind the car
    // under the canopy with Central Square Church to the left and the
    // copper domes on the right. Swing out to see both stoops in profile.
    const u=Math.max(0,Math.min(1,(i-(vertical?30:7))/(vertical?59:110)))
    const ease=u**1.37,f=ease*ease*(3-2*ease)
    const along=c*(p.x-X)-s*(p.z-Z)
    const depth=s*(p.x-X)+c*(p.z-Z)
    const a=(vertical?1.526:1.505)-(vertical?1.673:1.881)*f
    const r=(vertical?12.88:11.44)-(vertical?6.22:4.9)*sin(u*1.7)
    const x=along+r*sin(a),h=1.973-.77*f,d=depth+r*cos(a)
    const yaw=a-(vertical?.321:.262)*(1-f)**2-(vertical?.013:.048)*f
    const up=vertical?.203+.029*f:.059-.014*f
    aim(road(x,h,d),road(x-sin(yaw),h+up,d-cos(yaw)),vertical?95-6*f:46+6*f)
    scene.environmentIntensity=1.04
    cam.near=.4;cam.updateProjectionMatrix()
   }
  }
 }
 if(name==='dome')return {
  prepare(){p.v=9.65;riverLamps(scene,g)},
  view(i,t){
   // Cross the axis of Killian Court above the Charles. On a phone
   // aim further down the lawn to keep the dome clear of both edges.
   const x=41-97*t,y=41-11*t,v=409-58*t
   const lateral=vertical?x*(112-20*t)/(v-39):.106*x
   aim(court(x,y,v),court(lateral,8,151-20*t),vertical?26:20.8+1.1*t)
   // Resolve the thin separation between the river and the terrain.
   cam.near=4;cam.updateProjectionMatrix()
  }
 }
 if(name==='killian')return {
  prepare(){p.v=9.65},
  view(i,t){
   aim(court(-9+13*t,7+12*t,141-56*t),court(0,20+4*t,-9),vertical?49+7*t:28.75)
  }
 }
}
