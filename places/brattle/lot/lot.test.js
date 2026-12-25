import * as T from 'three'
import assert from 'node:assert/strict'
import {canvas} from '../../../tools/river/map.js'
import {installLighting} from '../../../night.js'
import {nightMix} from '../../../nightState.js'
import {buildLot} from './index.js'
import {trucks,finds} from './layout.js'
import './layout.test.js'

canvas()
const group=new T.Group()
const tick=buildLot(group,new T.MeshLambertMaterial())
const yard=group.children[0]
const volumes=yard.children.find(m=>m.isInstancedMesh)
const printed=yard.children.find(m=>m.name.includes('sticker prices'))
assert(volumes.count===yard.userData.volumes&&volumes.count>8400)
assert.equal(printed.material.map.image.width,1456)
const ink=volumes.geometry.attributes.jacket
assert.equal(ink.count,volumes.count)
for(let i=0;i<ink.count;i++){
 assert(ink.getX(i)>0&&ink.getX(i)+.02929<1)
 assert(ink.getY(i)>0&&ink.getY(i)+.1228<.875)
}
const cast=yard.children.filter(m=>m.isGroup)
assert.equal(cast.length,2)
const before=cast.map(o=>o.rotation.y)
for(let i=1;i<=90;i++)tick(1/30,i/30)
for(const [i,o] of cast.entries())assert.notEqual(o.rotation.y,before[i])
yard.updateMatrixWorld(true)
const uniforms={bdNight:nightMix,bsDepth:{value:null}}
installLighting(group,uniforms)
let draws=0
yard.traverse(m=>{
 assert(m.matrixWorld.elements.every(Number.isFinite))
 if(!m.isMesh)return
 draws++
 for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite),m.name)
 if(m.instanceMatrix)assert(m.instanceMatrix.array.every(Number.isFinite))
 const shader={...T.ShaderLib.lambert,uniforms:{}}
 m.material.onBeforeCompile(shader)
 assert.equal(shader.uniforms.bdNight,nightMix)
 assert.match(shader.fragmentShader,/bsShade/)
 if(m===volumes||m===printed){
  assert.equal(shader.uniforms.lotNight,nightMix)
  assert.match(shader.fragmentShader,/lotPoint/)
 }
})
assert(draws<=11)

// Aim at the centre of both illustrated jackets from each standing
// position. A projecting handle or misplaced price card mustn't win.
const ray=new T.Raycaster(),point=(a,y,d)=>new T.Vector3(a,y,-d)
for(const {a,d,A,D} of finds){
 const [,,,angle]=trucks.find(row=>row[0]===A&&row[1]===D)
 const eye=point(a,1.665,d)
 const side=Math.sign((A-a)*Math.sin(angle)+(D-d)*Math.cos(angle))
 const c=Math.cos(angle)*side,s=Math.sin(angle)*side
 for(const j of [0,1]){
  const x=j?.122:-.122,t=j?.366:.314,h=j?.1345:.145
  const z=.245-h*Math.sin(t)+.027*Math.cos(t),y=.874+h*Math.cos(t)+.027*Math.sin(t)
  const cover=point(A+x*c-z*s,y,D-x*s-z*c)
  ray.set(eye,cover.clone().sub(eye).normalize())
  ray.far=eye.distanceTo(cover)+.02
  const [hit]=ray.intersectObjects(yard.children,true)
  assert(hit&&hit.object===printed&&hit.point.distanceTo(cover)<.003,'visible jacket at '+[A,D,j])
 }
}
console.log('Brattle · '+volumes.count+' bindings, six unobstructed jackets, '+draws+' draw calls and day/night shader hooks checked')
