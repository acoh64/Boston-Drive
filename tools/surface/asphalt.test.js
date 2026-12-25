import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {parkingPlan} from '../../traffic.js'
import {imprint,streetMask} from '../../surface/field.js'
import {aggregate} from '../../surface/gravel.js'
import {reflections,surfaceShader} from '../../reflections.js'

canvas()
const {scene,g}=await world({bands:true})
const load=file=>gunzipSync(readFileSync(new URL('../../dist/'+file+'.bin',import.meta.url)))
g.parking=JSON.parse(load('details')).parking
g.traffic={parking:parkingPlan(g)}
const meters=Array(6).fill(0)
let fresh=0,old=0
for(const s of g.segments){
 if(s.roadSkin==null)continue
 assert.ok(s.roadAging>=0&&s.roadAging<=1)
 meters[s.roadSkin]+=s.len
 if(s.roadAging<=.27)fresh+=s.len
 if(s.roadAging>=.73)old+=s.len
}
assert.ok(meters.every(d=>d>240)&&meters[0]>1e6&&fresh>76000&&old>87000)
const material=load('aggregate')
assert.throws(()=>aggregate(material.subarray(0,-1)),/Incomplete/)
const [chips,damage]=aggregate(material)
for(const m of [chips,damage]){
 const {width:w,height:h,data:d}=m.image
 assert.equal(w,h);assert.equal(d.byteLength,w*h*4)
 let lo=[255,255,255,255],hi=[0,0,0,0]
 for(let i=0;i<d.length;i+=4)for(let j=0;j<4;j++){
  lo[j]=Math.min(lo[j],d[i+j]);hi[j]=Math.max(hi[j],d[i+j])
 }
 for(let j=0;j<4;j++)assert.ok(hi[j]-lo[j]>97)
 assert.equal(m.generateMipmaps,true)
 m.onUpdate();assert.equal(m.image.data,null)
}
const im=imprint(g)
let peak=0,count=0
for(let x=-8100;x<8100;x+=157)for(let z=-8300;z<6200;z+=157){
 const {vertices:n,count:m}=im.fill(x,z)
 peak=Math.max(n,peak)
 count+=m/3
 for(let i=0;i<m;i++)if(im.index[i]>=n)assert.fail('Out of bounds triangle')
 for(let i=0;i<20*n;i++)if(!Number.isFinite(im.data[i]))assert.fail('Non-finite road')
 for(let i=0;i<20*n;i+=40){
  const d=im.data
  if(!(d[i+5]<d[i+6]&&d[i+6]<d[i+7]&&d[i+7]<d[i+25]))assert.fail('Inverted section')
 }
}
assert.ok(peak<im.data.length/40&&count>500000)

function program(kind){
 const q={uniforms:{},fragmentShader:T.ShaderLib.lambert.fragmentShader}
 surfaceShader(q,kind)
 assert.doesNotMatch(q.fragmentShader,/BD_ROAD|BD_MARK/)
 return q.fragmentShader
}
assert.doesNotMatch(program('road'),/bdChips/)
let target='final',alpha=.9,color=new T.Color(.3,.6,.9),updates=0,seen=0
const renderer={autoClear:true,shadowMap:{needsUpdate:true},
 getRenderTarget:()=>target,setRenderTarget:q=>target=q,
 getClearAlpha:()=>alpha,getClearColor:c=>c.copy(color),
 setClearColor:(q,a)=>{alpha=a;color.set(q)},
 render(root){
  assert.equal(target.textures.length,2)
  assert.equal(alpha,0)
  assert.equal(root.children[0].material.glslVersion,T.GLSL3)
  updates++;seen=root.children[0].geometry.drawRange.count
 }}
const inputs={bdWheelMask:{},bdStreetOrigin:{value:new T.Vector3()}}
const step=streetMask(g,renderer,inputs,material)
step(-1905,-1035);step(-1909,-1039)
assert.equal(updates,1);assert.ok(seen>72)
step(-1943,-1039)
assert.equal(updates,2);assert.equal(target,'final')
assert.equal(alpha,.9);assert.ok(color.equals(new T.Color(.3,.6,.9)))
assert.equal(renderer.shadowMap.needsUpdate,true)
assert.equal(1/inputs.bdStreetOrigin.value.z,224)
reflections(scene,renderer,g,{active:false},material)
for(const kind of ['city','paint','gold','road','under']){
 const code=program(kind)
 assert.match(code,/texelFetch\(bdRoadRepair/)
 assert.match(code,/texture2D\(bdCracks/)
 assert.match(code,/bpRipple/)
}
for(const kind of ['brick','water','grass'])assert.doesNotMatch(program(kind),/bdChips/)
console.log('Pavement metres',meters.map(Math.round),'verification triangles',count,'peak vertices',peak)
