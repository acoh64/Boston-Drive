import assert from 'node:assert/strict'
import * as T from 'three'
import {lightDepth,streetField} from '../nightField.js'
import {cityNight} from '../night.js'
import {nightMix} from '../nightState.js'

// World-aligned lighting must survive a recenter without a one-pixel slip.
// The same lit block can be seen from either side of the streaming boundary.
const terrain=(x,z)=>17+.03*x-.04*z
const lamps=[{x:11,z:0,y:22.33,color:0xffb261,power:1}]
const shops=[{x:-29,z:-19,color:0x91bbff}]
const field=streetField(lamps,shops,terrain)
function sample(x,z,map=field.texture){
 const i=4*((z-field.origin.y)*field.span+x-field.origin.x)
 return Array.from(map.image.data.subarray(i,i+4))
}
assert.ok(field.update(0,0))
const lamp=sample(11,0),window=sample(-29,-19),glint=sample(11,0,field.shine)
assert.ok(lamp[0]>lamp[1]&&lamp[1]>lamp[2])
assert.ok(Math.abs(lamp[3]*.5-terrain(11.5,.5))<.26)
assert.ok(window[2]>window[0]&&glint[0]>lamp[0])
assert.ok(sample(17,0)[0]<lamp[0])
assert.equal(field.update(1,1),false)
assert.ok(field.update(18,-14))
assert.deepEqual(sample(11,0),lamp)
assert.deepEqual(sample(-29,-19),window)
assert.deepEqual(sample(11,0,field.shine),glint)
field.update(520,510)
assert.deepEqual(sample(520,510).slice(0,3),[0,0,0])

// Compare projection onto a masonry wall, an intervening van and open road.
const wall={l:-4,t:-28,r:4,b:-24,p:[[-4,-28],[4,-28],[4,-24],[-4,-24]]}
const solids={at:()=>[wall]},cars=[],traffic={forEachVisible:fn=>cars.forEach(fn)}
const shadow=lightDepth(solids,traffic)
const center=()=>{
 const {data,width}=shadow.texture.image
 return data[width/2]*shadow.cutoff/255
}
shadow.update(0,0,0)
assert.ok(Math.abs(center()-23.3)<.2)
const van={x:0,z:-12,halfLength:2.6,halfWidth:1,yaw:0,alpha:1}
cars.push(van);shadow.update(0,0,0)
assert.ok(Math.abs(center()-(11.3-2.6*.96))<.2)
van.yaw=Math.PI/2;shadow.update(0,0,0)
assert.ok(Math.abs(center()-(11.3-.97))<.2)
van.x=8;shadow.update(0,0,0)
assert.ok(Math.abs(center()-23.3)<.2)
shadow.update(0,0,Math.PI);assert.equal(center(),shadow.cutoff)
van.x=12;van.z=0;shadow.update(0,0,-Math.PI/2)
assert.ok(center()<10)
van.alpha=0;shadow.update(0,0,-Math.PI/2);assert.equal(center(),shadow.cutoff)

// Exercise the whole toggle without a browser. Include both kinds of lazy
// geometry. Roads are added inside an LOD, shops directly to the scene.
const noop=()=>{},gradient=()=>({addColorStop:noop})
globalThis.document={createElement:()=>{
 const canvas={}
 canvas.getContext=()=>({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  fillRect:noop,save:noop,restore:noop,clip:noop,arc:noop,scale:noop,beginPath:noop,
  drawImage:noop,getImageData:()=>({data:[]}),putImageData:noop})
 return canvas
}}
const scene=new T.Scene(),light=new T.DirectionalLight(0xffeecc,2.15),hemi=new T.HemisphereLight(0xffffef,0xaaabcd,1.9)
const root=new T.Object3D(),cam=new T.PerspectiveCamera(),roads=new T.LOD()
const sky=scene.background=new T.Texture(),env=scene.environment=new T.Texture()
scene.fog=new T.FogExp2(0xffccaa,.001)
scene.userData.water=new T.MeshPhongMaterial({envMap:env})
Object.assign(scene.userData,{streetLights:lamps,shopLights:shops})
scene.add(roads)
const controls=cityNight(scene,{height:terrain,solids},light,hemi,{root},traffic)
controls.set(true)
const dome=scene.background
assert.notEqual(dome,sky)
assert.equal(scene.userData.water.envMap,scene.environment)
assert.ok(light.intensity<.5&&hemi.intensity<.5)
assert.equal(nightMix.value,1)
const mat=new T.MeshLambertMaterial(),shop=new T.MeshStandardMaterial()
let count=0
mat.onBeforeCompile=()=>{count++}
roads.add(new T.Mesh(new T.BufferGeometry(),mat))
roads.add(new T.Mesh(new T.BufferGeometry(),mat))
scene.add(new T.Mesh(new T.BufferGeometry(),shop))
controls.update(cam,true)
function compile(material){
 const shader={fragmentShader:'#include <opaque_fragment>',uniforms:{}}
 material.onBeforeCompile(shader)
 assert.equal(shader.uniforms.bdNight,nightMix)
 assert.equal(shader.uniforms.bdHeadlights.value,1)
 assert.match(shader.fragmentShader,/outgoingLight\+=bdLocal/)
 return shader.uniforms
}
const pavement=compile(mat)
assert.equal(count,1)
assert.equal(compile(shop).bdField,pavement.bdField)
controls.update(cam,false)
assert.equal(pavement.bdHeadlights.value,0)
controls.set(false)
assert.equal(nightMix.value,0)
assert.equal(scene.background,sky)
assert.equal(scene.environment,env)
assert.equal(scene.userData.water.envMap,env)
assert.equal(scene.fog.color.getHex(),0xffccaa)
assert.equal(hemi.intensity,1.9)
assert.equal(light.intensity,2.15)
controls.set(true)
assert.equal(scene.background,dome)
console.log('Verified night, daylight restoration, streamed roads and shops, lamp falloff and moving beam shadows.')
