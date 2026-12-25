import assert from 'node:assert/strict'
import * as T from 'three'
import {wardrobe,extras} from '../body.js'
import {animator,width} from '../pose.js'
import {crowd} from '../render.js'
import {jersey,teams,supporter} from '../jerseys.js'
import {commuterKit,phoneKit} from '../prints.js'
import {sidewalkKit} from '../streetwear.js'
import {fanKit} from '../sweaters.js'
import {dresser} from '../../pedestrians.js'
import {random} from '../../roads.js'
import {canvas} from '../../tools/river/map.js'

// A jersey must replace the correct torso, keep its colours through a
// weather change, and stay printed when its row is reused for a new LOD.
canvas()
const g={height:()=>0,weather:{},player:{x:0,z:18}}
const data=new Float32Array(width*4),pose=animator(data,sidewalkKit)
const rand=random(51622)
const actor=()=>({...dresser(rand),base:0,x:2,z:5,yaw:0,phase:0,role:'local',motion:1,
 range:5,alpha:1,react:0,pause:0,rainGear:true,cup:true,shades:true})
const color=(slot,rgb)=>{
 const c=new T.Color(rgb).toArray()
 for(const [i,value] of c.entries())assert(Math.abs(data[slot*4+i]-value)<.00001)
}
let styles=0,checks=0
for(const [i,t] of teams.entries()){
 assert.equal(new Set(t.numbers).size,12)
 for(const [k,palette] of t.colors.entries())for(const n of t.numbers){
  const p=actor()
  jersey(p,i,k,n)
  assert.equal(p.team,t.name)
  assert.equal(p.number,String(n))
  assert.equal(p.print,(i+1)*100+n)
  styles++
  for(const weather of [{season:1},{season:0,wet:1},{season:3},{season:2,condition:'snow'}]){
   g.weather=weather
   const cold=weather.season===3||weather.condition==='snow'
   for(const phase of [0,1.93,4.01]){
    p.phase=phase
    pose(p,g,phase,0)
    const flags=data[252]
    assert.equal(data[255],p.print)
    assert(flags&extras.jersey)
    assert(!(flags&(extras.pack|extras.scarf|extras.hood)))
    assert.equal(!!(flags&extras.tee),!cold&&p.team!=='Bruins')
    if(cold)assert(!(flags&extras.shorts))
    assert.equal(!!(flags&extras.umbrella),!!weather.wet)
    assert.equal(!!(flags&extras.cup),!weather.wet)
    color(47,palette[0]);color(55,palette[4])
    for(let j=0;j<3;j++)color(57+j,palette[j+1])
    assert(data.every(Number.isFinite))
    checks++
   }
  }
 }
}
for(const protect of [{print:1},{print:12},{uniform:0},{role:'work'},{role:'tourist'},{role:'cyclist'}]){
 const p={...actor(),...protect},initial={...p}
 supporter(p,881,1126,-1285,2)
 assert.deepEqual(p,initial)
}
for(const k of [sidewalkKit,commuterKit,phoneKit,fanKit]){
 for(const level of [0,1,2]){
  const geo=wardrobe(level,k),b=geo.getAttribute('bindInfo')
  let chest=0,zip=0
  for(let i=0;i<b.count;i++){
   if(b.getX(i)!==0)continue
   if(!b.getZ(i)&&b.getY(i)===3)chest++
   if(b.getZ(i)===-(extras.tee|extras.jersey))zip++
  }
  assert(chest>40)
  assert.equal(zip>0,level<2)
  geo.dispose()
 }
}

// Feed real Lambert shader templates through each crowd material. Texture
// allocation is lazy and shared across recompiles and independently loaded
// stations. Dropping one material must leave the other groups drawable.
function stage(kit){
 const scene=new T.Scene(),paint=crowd(scene,3,{kit})
 const people=[2,25,79].map((range,i)=>{
  const p=actor();p.range=range
  jersey(p,i,0,teams[i].numbers[0])
  return p
 })
 paint(people,g,0)
 const [close,mid,far,feet]=scene.children
 assert.equal(scene.children.length,4)
 assert.equal(feet.count,3)
 for(const pool of [close,mid,far]){
  assert.equal(pool.count,1)
  assert.equal(pool.material,close.material)
 }
 const compile=()=>{
  const shader={...T.ShaderLib.lambert,uniforms:{}}
  close.material.onBeforeCompile(shader)
  const {town,poses}=shader.uniforms
  for(let i=0;i<3;i++)assert.equal(poses.value.image.data[i*width*4+255],people[i].print)
  return town.value
 }
 const sheet=compile()
 assert.equal(sheet,compile())
 return {sheet,dispose(){close.material.dispose();for(const o of scene.children)o.geometry.dispose();feet.material.dispose()}}
}
const desktop=stage(sidewalkKit),fenway=stage(fanKit),t=stage(commuterKit),phone=stage(phoneKit)
assert.equal(desktop.sheet,fenway.sheet)
assert.equal(desktop.sheet,t.sheet)
assert.equal(t.sheet.image.width,1024)
assert.equal(phone.sheet.image.width,512)
let cleaned=0
desktop.sheet.addEventListener('dispose',()=>cleaned++)
phone.sheet.addEventListener('dispose',()=>cleaned++)
desktop.dispose();fenway.dispose();assert.equal(cleaned,0)
t.dispose();assert.equal(cleaned,1)
phone.dispose();assert.equal(cleaned,2)
console.log('Jerseys · '+styles+' colour and number combinations, '+checks+' poses, three mesh levels and two shared print sheets')
