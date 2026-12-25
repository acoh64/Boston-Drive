// A slow machine can reproject a previous capture while another view
// renders. Validate the real pass scheduling with a deterministic clock.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {reflections} from '../reflections.js'
import {viewProbe} from '../coach/probe.js'
import {canvas} from './river/map.js'

canvas()
function setup(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,16/9,.22,5400)
 camera.position.set(0,3,-6);camera.lookAt(0,1,0);camera.updateMatrixWorld()
 const water=new T.Group()
 scene.userData.water=water
 const car={root:new T.Group()},home={},events=[]
 const renderer={
  target:home,shadowMap:{needsUpdate:true},
  setRenderTarget(t){this.target=t},getRenderTarget(){return this.target},
  render(s,c){
   assert.equal(s,scene)
   assert.equal(this.shadowMap.needsUpdate,false)
   assert.ok(c.userData.reflection)
   const surface=this.target.width===640
   assert.equal(water.visible,!surface)
   assert.equal(car.root.visible,surface)
   assert.equal(this.target.height,surface?384:512)
   events.push(surface?'surface':'paint')
  }
 }
 const graph={segments:[],height:()=>0,water:{contains:()=>true}}
 const fx={active:true}
 const reflect=reflections(scene,renderer,graph,fx)
 const probe=viewProbe(scene,renderer,car,fx)
 function step(t,limited){
  events.length=0
  const wet=reflect(camera,car.root.position,false,limited)
  const body=probe.begin(camera,t,true,limited,wet)
  probe.end()
  assert.equal(renderer.target,home)
  assert.ok(renderer.shadowMap.needsUpdate&&water.visible&&car.root.visible)
  assert.equal(Boolean(wet),events.includes('surface'))
  assert.equal(body,events.includes('paint'))
  return [Number(wet||0),Number(body)]
 }
 return {step,camera,car,probe}
}
test('slow frames spread captures out while preserving mirrors on new views',t=>{
 let now=0
 const old=Object.getOwnPropertyDescriptor(globalThis,'performance')
 Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now}})
 try{
  const trials=[false,true].map(limited=>{
   const {step,camera,car,probe}=setup()
   let surfaces=0,paint=0,both=0
   for(let i=0;i<180;i++){
    now=i*1000/30
    const [road,body]=step(now,limited)
    surfaces+=road;paint+=body;both+=road*body
    if(i>=6)assert.ok(probe.faces.every(f=>f.origin.w>0))
   }
   // Even under pressure, translate or turn to invalidate old images.
   camera.position.x=car.root.position.x=25
   now+=33
   assert.deepEqual(step(now,limited),[1,1])
   camera.rotateY(.3);now+=33
   assert.equal(step(now,limited)[0],1)
   return {surfaces,paint,both}
  })
  const [normal,paced]=trials
  assert.equal(normal.surfaces,90)
  assert.ok(paced.surfaces>=44&&paced.surfaces<=46)
  assert.ok(paced.paint>40&&paced.paint<normal.paint)
  assert.ok(paced.both<normal.both/3)
  t.diagnostic(JSON.stringify({normal,paced}))
 }finally{Object.defineProperty(globalThis,'performance',old)}
})
