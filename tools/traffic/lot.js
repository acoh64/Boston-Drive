// Local art check with the same instance streams, material hooks and
// environment as the game. Try #kind,azimuth,height,distance,window,tint.
import * as T from 'three'
import {motorists} from '../../traffic/drivers.js'
import {autoPool} from '../../traffic/pools.js'
import {roadMaterials} from '../../traffic/finish.js'
import {sky} from '../../landscape.js'
import {contact} from '../../contact.js'
import {nightMix} from '../../nightState.js'
const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true})
document.body.style.cssText='margin:0;overflow:hidden'
document.body.append(renderer.domElement)
const cam=new T.PerspectiveCamera(29,innerWidth/innerHeight,.041,480)
renderer.setSize(innerWidth,innerHeight)
renderer.setPixelRatio(1.3)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sky(scene)
const hemi=new T.HemisphereLight(0xe0edff,0xdfc9ab,1.55)
const key=new T.DirectionalLight(0xffeed5,2.65)
key.position.set(-4.7,7,-5.1)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.12,far:86})
key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.004;key.shadow.bias=-.00015
const surface=new T.Mesh(new T.PlaneGeometry(114,100).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x96918c}))
const ground=new T.Mesh(new T.PlaneGeometry(3.15,6.44).rotateX(-Math.PI/2),contact())
surface.receiveShadow=true
ground.position.y=.011
scene.add(key,hemi,surface,ground)
const mat=roadMaterials(),pools=new Map(),drivers=motorists(scene,4)
function render(){
 const [k=0,a=-.854,h=1.56,d=6.448,win=0,col='774c3e',damage=0,flag=0,night=0,far=0,speed=.27,eye=0,target=0,actor=3,zone=0,red=0,blue=0]=location.hash.slice(1).split(',').map((a,i)=>i===5?a:a===''?undefined:+a)
 const rgb=new T.Color(parseInt(col,16))
 nightMix.value=night
 hemi.intensity=1.55-1.51*night;key.intensity=2.65*(1-.95*night)
 scene.environmentIntensity=.86-.721*night
 const id=k+far*10
 if(!pools.has(id))pools.set(id,autoPool(scene,k,!far,8,mat))
 ground.scale.set(k===5||k>=7?1.44:1,1,k===5?2.48:k>=7?1.85:1)
 for(const o of scene.children)if(o.isInstancedMesh&&!o.material.transparent)o.castShadow=true
 const c={x:7,z:55,kind:k,tag:actor,zone:k>=6&&k<9?zone:undefined,parked:k===9&&win>0,red,blue,spokeAt:win?-win:-25,shoutFor:3.1,rgb,d:speed,alpha:1,bus:k===5,headsign:2,door:win,braking:flag>0,
  damage,hitX:-.52,hitZ:-2.17,steering:flag?.232:0,indicate:flag,windowUntil:win?2:0}
 pools.get(id).draw(c,new T.Matrix4(),0,false)
 for(const p of pools.values())p.flush()
 drivers.draw(c,new T.Matrix4(),0);drivers.flush()
 cam.position.set(Math.sin(a)*d,h,-Math.cos(a)*d+target)
 cam.lookAt(0,eye|| (k===5||k>=7?1.528:k===2?1:.842),target)
 renderer.render(scene,cam)
}
addEventListener('hashchange',render)
render()
