import {crossing,truckPose,HIT,smooth} from './impact.js'
import {boxTruck} from './truck.js'

export function storrowCamera({name,vertical,p,g,scene,aim,cam}){
 if(name!=='storrow'&&name!=='crunch')return
 let site,rig,state
 function prepare(){
  site=crossing(scene,g,g.job.s.stage.danger)
  rig=boxTruck(site)
  scene.add(rig.root)
  // The cut controls only this copy of the scene. Suppress the gameplay
  // failure pose, which is instantaneous and would also stop the camera.
  g.aboard.root.visible=false
  g.aboard.step=()=>{}
  g.aboard.pose=()=>{}
  const reserved=g.reserved
  g.reserved=(x,z)=>reserved?.(x,z)||Math.hypot(x-site.X,z-site.Z)<56
 }
 function before(i){
  state=truckPose(site,i)
  const [x,,z]=site.toWorld(0,0,state.z)
  Object.assign(p,{x,z,yaw:site.yaw,v:state.v,wheel:state.run/.444,brake:state.time>.126,roll:0,pitch:0})
  g.job.s.hit=i>=HIT?g.job.s.stage.danger:null
  g.job.s.paused=!!g.job.s.hit
 }
 function view(i){
  rig.pose(state)
  const point=(x,h,z)=>site.toWorld(x,h,z)
  if(name==='storrow'){
   const u=smooth((i-8)/44)
   aim(point(-4.63+.88*u,4.07+.89*u,state.z+14.42-.73*u),point(-.86,1.64,state.z-1.18),vertical?66:46)
   return
  }
  const dt=(i-HIT)/30,t=Math.max(0,dt),follow=(Math.hypot(state.run,1.35)-state.run)*.5
  const lift=smooth((dt+.37)/.57)
  const j=Math.exp(-7*t)*Math.sin(42*t)
  const pull=smooth((t-.028)/(vertical?1.19:1.52))
  // Sweep from the rear corner to the torn edge. The tighter vertical
  // frame starts farther aft to show both the sign and the driver's cab.
  const reveal=1-smooth((dt+.295)/.48)
  const boom=vertical?5.68+.371*reveal:6.34
  const x=-boom-.25*lift-(vertical?1.23:1.83)*pull
  const h=(vertical?2.53:2.82)+.29*lift+.095*j+(vertical?3.72:3.29)*pull
  const z=follow+3.36+3.81*pull+.53*dt+(vertical?3.91*reveal:0)
  const fx=vertical?-.69:-.67+.52*pull
  const fy=(vertical?2.82:2.68)-.048*j+.43*lift-.09*pull
  const fz=follow-.42+1.59*pull-(vertical?1.79:.291)*reveal
  aim(point(x,h,z),point(fx,fy,fz),vertical?74+6.5*reveal:52-9*pull+6.6*reveal)
  cam.rotateZ(.022*j)
 }
 return {prepare,before,view}
}
