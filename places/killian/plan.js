import {clamp} from '../../roads.js'

const {abs,cos,sin}=Math
// Killian Court datum on the center line of the ten columns.
// X runs east across the portico, Z to the Charles. The Infinite Corridor
// has its own measured alignment, about a third of a degree different.
export const base={x:-1389.628,z:-606.982,yaw:.428296,y:5.264}
const c=cos(base.yaw),s=sin(base.yaw)
export function at(u,v){return {x:base.x+c*u+s*v,z:base.z-s*u+c*v}}
export function coords(x,z){
 const dx=x-base.x,dz=z-base.z
 return [c*dx-s*dz,s*dx+c*dz]
}
export const mainGroup=[72044,72049,72050,72067,72282,72284]
export const flanks=[
 {sign:-1,first:54.334,inside:102.437,street:121.996,start:84.971,end:144.387,wall:158.171},
 {sign:1,first:53.716,inside:101.284,street:121.49,start:85.067,end:144.819,wall:158.963}
]
export const slab=3.474,crest=5.263,run=3.552,start=4.168
export const level=z=>slab+(crest-slab)*clamp((start-z)/run,0,1)
export const stair=(v,at)=>at+(crest-at)*clamp(1-v/3.13,0,1)
export function approach(x,z){
 if(abs(x)<22.84&&z<=start&&z> -3.449)return level(z)-crest
 for(const b of flanks){
  const w=b.first-b.sign*x
  if(w<-.106||w>5.08)continue
  for(const [i,mid] of [b.start+7.362,b.end+7.222].entries()){
   if(abs(mid-z)<6.409)return stair(w-1.845,i?3.48:3.854)-crest
  }
 }
}
export function linkCourt(corridor){
 const portal=z=>{
  const p=at(0,z),{a,d}=corridor.local(p.x,p.z)
  return [a,d]
 }
 const outside=portal(.774),entrance=at(0,.774)
 const door={id:'killian',name:'Killian Court',outYaw:base.yaw+Math.PI,...at(0,-4.869),face:at(0,-1),icon:'look',level:0,exit:true,outside}
 corridor.menu.splice(-1,0,door)
 corridor.extraDoors=[{entrance,spawn:{...at(0,-6.371),level:0},heading:base.yaw,pitch:.029,sign:'Lobby 10',r:3.205}]
 const entering=corridor.threshold
 corridor.threshold=(a,d)=>{
  if(a<11.216||a>181||d<56||d>192)return entering(a,d)
  const p=corridor.world(a,d)
  return approach(...coords(p.x,p.z))
 }
}
// The collision rings, sidewalks and entrance coordinates stay tied to the
// survey. Only replace the rendered shells, at all distances. Doing this
// before cutShops also keeps trim from crossing the new windows.
export function reserve(blocks,g){
 if(!g?.desktop||!blocks.length)return
 const ids=new Set(mainGroup)
 if(blocks.flatMap(b=>b.rows.filter(r=>ids.has(r.id))).length!==ids.size)return
 for(const b of blocks){
  if(!b.rows.some(r=>ids.has(r.id)))continue
  b.rows=b.rows.filter(r=>{
   if(!ids.has(r.id))return true
   b.nv-=r.nv;b.facets-=r.nf;return false
  })
 }
 g.killian=true
}


// The south stairs are beyond the corridor interior's streaming radius.
export function campusLanding(p,y){
 if(abs(p.x-base.x)>150||abs(p.z-base.z)>184)return y
 const v=approach(...coords(p.x,p.z))
 return v==null?y:Math.max(y,v+base.y)
}
