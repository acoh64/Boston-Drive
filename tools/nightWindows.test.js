// Build the facade atlas and a streaming street with real Three geometry.
// Stub only the 2D drawing calls, so regressions in stencil lifetime,
// window IDs and shader uniforms can be tested without a WebGL context.
import assert from 'node:assert/strict'
import * as T from 'three'
import {finishes,batch} from '../architectural.js'
import {storefronts} from '../storefronts.js'
import {addBuildings} from '../buildings.js'
import {nightMix} from '../nightState.js'

const noop=()=>{},gradient=()=>({addColorStop:noop})
let masked=0
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas')
 const ctx={
  save:noop,restore:noop,translate:noop,scale:noop,rotate:noop,clip:noop,
  beginPath:noop,closePath:noop,fillRect:noop,clearRect:noop,fill:noop,stroke:noop,
  getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:noop,
  arc:noop,ellipse:noop,roundRect:noop,rect:noop,strokeRect:noop,quadraticCurveTo:noop,bezierCurveTo:noop,moveTo:noop,lineTo:noop,fillText:noop,measureText:s=>({width:s.length*30}),
  createLinearGradient:gradient,createRadialGradient:gradient,
  drawImage(image){
   assert(image.width>0&&image.height>0)
   if(this.globalCompositeOperation==='destination-out')masked++
  }
 }
 return {getContext:()=>ctx}
}}
const scene=new T.Scene(),mat=finishes(T)
const g={height:()=>0,city:()=>'Boston'}
const building={p:[[0,0],[18,0],[18,14],[0,14]],h:16}
const group=addBuildings(T,scene,[building],[],g,mat)
const blocks=group.children.at(-1)
blocks.update(new T.PerspectiveCamera())
assert(masked>0)
const district=blocks.children[0].material
assert(district.map&&district.map.image.width===1536)
const B=batch(T,mat),{panel}=B.frame(43,62)
for(let i=0;i<24;i++)panel(i,5,.01,.91,1.46,0xffffff,8)
panel(0,.54,.01,3,2.3,0xffffff,11)
panel(0,0,0,6,10,0x801f22,2)
const {finishId}=B.mesh('Sample frontage').geometry.attributes
const ids=new Set()
for(let i=0;i<96;i+=4){
 const id=finishId.getX(i)
 assert.equal(id%16,8)
 for(let k=1;k<4;k++)assert.equal(id,finishId.getX(i+k))
 ids.add(id>>4)
}
assert([...ids].some(i=>i<4)&&[...ids].some(i=>i>=4&&i<8))
assert.equal(finishId.getX(96)%16,11)
assert.ok(finishId.getX(96)>=128)
assert.equal(finishId.getX(100),2)

const catalog={keys:{0:[0,0,4]},rows:[['Test Café','cafe','5',0,0,0,6,0,1,'Test Street'],
 ['Test Market','supermarket','6',0,6,0,18,0,1,'Test Street']]}
const visit=storefronts(T,scene,g,[building],catalog,true)
const lights=scene.userData.shopLights
assert.equal(lights.length,3)
assert(lights.every(p=>p.z>0&&p.z<2&&p.x>0&&p.x<18))
assert.notEqual(lights[0].color,lights[1].color)
visit(0,0)
const shop=()=>scene.getObjectByName('Street shops')
const codes=shop().geometry.attributes.shopLight.array
assert(codes.includes(0)&&codes.includes(2)&&codes.includes(6)&&codes.includes(10))
const shaders=new Set()
for(const material of [district,mat,shop().material]){
 const s={...T.ShaderLib.lambert,uniforms:{}}
 material.onBeforeCompile(s)
 shaders.add(material.customProgramCacheKey())
 assert.equal(s.uniforms.uWindowNight,nightMix)
 assert(s.fragmentShader.includes('totalEmissiveRadiance+='))
}
assert.equal(shaders.size,3)
visit(450,0)
assert(!shop())
visit(0,0)
assert.deepEqual(shop().geometry.attributes.shopLight.array,codes)
assert.equal(scene.userData.shopLights.length,3)
console.log('Checked window masks, mixed occupancy, independent shop signs, display lighting and light persistence across shop reloads.')
