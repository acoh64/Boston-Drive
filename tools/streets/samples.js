// Optional local visual check. Same instance stream, materials and bodies
// as the desktop game. Example: #meter.0,double.1,sign.2
import * as T from 'three'
import {sky} from '../../landscape.js'
import {streetPool} from '../../streets/objects.js'
import {catalogue} from '../../streets/inventory.js'
const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true})
document.body.style.cssText='margin:0;overflow:hidden'
document.body.append(renderer.domElement)
const cam=new T.PerspectiveCamera(29,innerWidth/innerHeight,.032,140)
renderer.setSize(innerWidth,innerHeight)
renderer.setPixelRatio(1.5)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sky(scene)
const hemi=new T.HemisphereLight(0xe0edff,0xdfc9ab,1.55)
const key=new T.DirectionalLight(0xffeed5,2.65)
key.position.set(4.7,7.12,2.7)
key.castShadow=true
Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.12,far:65})
key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.005;key.shadow.bias=-.000035
const surface=new T.Mesh(new T.PlaneGeometry(114,100).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x9a9289}))
surface.receiveShadow=true;scene.add(key,hemi,surface)
const pool=streetPool(scene)
function render(){
 const [models,z=3.6,v=1.31,aim=.81,a=.361,space=.907,low=0]=location.hash.slice(1).split('/').map((s,i)=>i?s===''?undefined:Number(s):s)
 const entries=(models||'meter.1,double,hydrant.1,mail').split(',')
 pool.start()
 for(const [i,entry] of entries.entries()){
  const [id,paint]=entry.split('.')
  const def=catalogue[id]
  pool.upright({x:(i-.5*(entries.length-1))*space,z:0,y:.002,yaw:Number(a),key:i,kind:def.kind,def,paint:+paint||0},!low)
 }
 pool.flush()
 cam.position.set(0,v,z)
 cam.lookAt(0,aim,0)
 renderer.render(scene,cam)
}
window.onhashchange=render
render()
