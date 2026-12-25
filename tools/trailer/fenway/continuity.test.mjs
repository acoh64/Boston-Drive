import assert from 'node:assert/strict'
import {DoubleSide,MeshLambertMaterial,Raycaster,Scene,Vector3} from 'three'
import {canvas} from '../../river/map.js'
import {gameDay} from '../../../places/gameday.js'
import {gameGate} from '../../../places/ballpark.js'
import {baseballGrounds,wall} from '../../../places/diamond.js'
import {jersey} from '../../../traffic/homeStand.js'
import {takes} from '../takes.js'
import {fps} from '../cut.js'
import {fenwayCamera} from './index.js'

canvas()
const material=new MeshLambertMaterial({side:DoubleSide})
const count=Math.round(takes.fenway[1]*fps)
for(const outgoing of [false,true]){
 const scene=new Scene(),player=jersey(118)
 const g={height:()=>3,player,dispatch:{day:{open:true,outgoing}},activities:[]}
 const step=gameDay(scene,g,material,gameGate)
 const lens=fenwayCamera({name:'fenway',scene,aim(){}})
 let previous,checked=0
 for(let i=0;i<count;i++){
  step(player.x,player.z,1/fps,i/fps,false)
  lens.view(i,i/(count-1))
  if(!i){
   const detail=key=>scene.getObjectByName('Fenway faithful · '+key).geometry
   for(const key of ['mid','far']){
    assert.equal(detail(key).index,detail('close').index)
    assert.notEqual(detail(key).attributes.crowdRow,detail('close').attributes.crowdRow)
   }
  }
  // Read the actual submitted instances, including the game clock's
  // route wrap, personal-space offsets and near/far visibility rules.
  const pool=scene.getObjectByName('Fenway faithful · feet')
  const alpha=pool.geometry.getAttribute('pedAlpha'),m=pool.instanceMatrix.array
  const current=Array.from({length:pool.count},(_,j)=>[m[16*j+12],m[16*j+14]])
  let inView=0
  for(const [j,[x,z]]of current.entries()){
   // Keep a margin beyond both sides of the opening frame. Inside the
   // store the queue may retire, never before reaching the threshold.
   if(x<81||x>111||Math.abs(z-9.61)>14||x<85&&z>15.92)continue
   assert.equal(alpha.getX(j),1,'fading fan in Gate D approach at frame '+i)
   if(previous)assert(previous.some(([a,b])=>Math.hypot(x-a,z-b)<.09),'new fan at frame '+i)
   inView++
  }
  assert(inView>24,'the crowd stays present through the dolly')
  checked+=inView
  previous=current
 }
 console.log('Gate D ·',outgoing?'departure':'arrival',count,'frames,',checked,'opaque positions')
}

// Probe both panels and the steel ribs behind them, including the bottom
// row of lights. At 140 m one 24-bit depth step with the seat camera's
// 39 mm near plane is 3 cm. Keep three steps clear across the entire face.
const scene=new Scene()
baseballGrounds(scene,material)
const park=scene.children[0]
const shell=park.children.find(o=>o.name.startsWith('Field, Monster'))
const signs=park.children.filter(o=>o.name.startsWith('Retired numbers'))
const [x,z]=wall[0]
const along=new Vector3(wall[1][0]-x,0,wall[1][1]-z).normalize()
const normal=new Vector3(-along.z,0,along.x)
let clearance=Infinity
for(const a of [7.8,11.601,18.185,23.123,27.37,34.64,40.2]){
 for(const h of [1.44,2.152,3.69,4.77,6.02]){
  const from=new Vector3(x,h,z).addScaledVector(along,a).add(normal)
  const ray=new Raycaster(from,normal.clone().negate(),0,2)
  const [face]=ray.intersectObjects(signs)
  const [cladding]=ray.intersectObject(shell)
  assert(face&&cladding,'scoreboard and cladding at '+a+', '+h)
  clearance=Math.min(clearance,cladding.distance-face.distance)
 }
}
assert(clearance>3*140**2/(.039*2**24),'scoreboard too close to a solid face')
console.log('Green Monster · minimum sampled clearance',Math.round(clearance*1e3),'mm')
