// Isolated wardrobe and gait review with production joint transforms.
// Hash fields select outfit, azimuth, eye, range, pose time and season.
import * as T from 'three'
import {random} from '../../roads.js'
import {dresser} from '../../pedestrians.js'
import {dogWalk} from '../../crowd/leads.js'
import {cyclist,bikeGroup} from '../../crowd/bikes.js'
import {crowd} from '../../crowd/render.js'
import {sidewalkKit} from '../../crowd/streetwear.js'
import {sky} from '../../landscape.js'

const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true})
document.body.style.cssText='margin:0;overflow:hidden'
document.body.append(renderer.domElement)
const cam=new T.PerspectiveCamera(33,innerWidth/innerHeight,.041,480)
renderer.setSize(innerWidth,innerHeight)
renderer.setPixelRatio(1.55)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sky(scene)
const hemi=new T.HemisphereLight(0xe0edff,0xdfc9ab,1.55),key=new T.DirectionalLight(0xffeed5,2.65)
key.position.set(-4.7,7,-5.1);key.castShadow=true
Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.12,far:86})
key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.0018;key.shadow.bias=-.000035
const surface=new T.Mesh(new T.PlaneGeometry(114,100).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x96918c}))
surface.receiveShadow=true
scene.add(key,hemi,surface)
const draw=crowd(scene,7,{kit:sidewalkKit}),pack=dogWalk(scene,7)
const ride=bikeGroup(scene,7)
const height=()=>-.022,collides=()=>false,onRoad=collides
function render(){
 const [id=0,a=.322,h=1.294,d=4.17,t=1.589,season=1,eye=.927,k=0,target=0,side=0,range=2]=
  location.hash.slice(1).split(',').map(a=>a===''?undefined:+a)
 const people=[],g={height,collides,onRoad,player:{x:1,z:1},weather:{season,hour:14,wet:id===2?1:0}}
 const total=id===0?5:id===1?3:1
 for(let i=0;i<total;i++){
  const r=random(5213+2165*i+k*297)
  const w=id===0?i+2:id
  const p={...dresser(r),x:(i-(total-1)/2)*(id===1?2.08:.978),z:0,rand:r,seed:(k+i)%9,
   scale:1,range,alpha:1,yaw:0,react:0,role:'local',wait:0,pause:0,phase:t*3.8,pace:1.39,motion:1}
  if(w===1||w===8)Object.assign(p,{role:'dog',leash:true,pause:w===8?1:0,motion:w===8?0:1})
  if(w===2)Object.assign(p,{rainGear:true})
  if(w===3)Object.assign(p,{carton:true})
  if(w===4)Object.assign(p,{role:'tourist',photo:Math.min(1,t),motion:0,pause:3.8})
  if(w===5)Object.assign(p,{role:'student',print:k+1,jacket:0x9c2433,bag:true})
  if(w===6)Object.assign(p,{role:'runner',print:10,bag:false})
  if(w===7)Object.assign(p,{role:'work'})
  if(id>=9){cyclist(p,r);p.hire=id===9;p.roll=t*2.697;p.pedal=t;p.steer=k*.114;p.base=0}
  people.push(p)
 }
 ride(id>=9?people:[],g,t)
 if(id>=9)people.length=0
 const paint=()=>draw(people,g,t)
 for(let i=0;i<11;i++)pack(people,g,t,.08,paint)
 for(const p of people)if(p.dog){
  p.dog.phase=t*8
  p.dog.effort=p.motion
 }
 pack(people,g,t,0,paint)
 cam.position.set(side+Math.sin(a)*d,h,Math.cos(a)*d+target)
 cam.lookAt(side,eye,target)
 renderer.render(scene,cam)
}
addEventListener('hashchange',render)
render()
