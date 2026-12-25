import {bench,shrub} from '../../publicWorks.js'
import {random} from '../../roads.js'
import {base,at,flanks,coords} from './plan.js'
import {iron,bronze,brass,granite,concrete,stone,pale} from './limestone.js'

const {PI,sin,cos,abs,max,ceil,floor,hypot}=Math
const dark=0x343638,top=0x66645a,conduit=0x58605a,gravel=0xb9b09e
const concreteWalk=0xd3cabe
const allees=[
 [47.467,3.651,47.509,142.691,3.986],[47.479,5.041,21.146,5.041,4.164],
 [46.91,102.364,100.273,102.355,2.294],[99.748,102.605,99.728,142.651,2.409],
 [99.541,142.315,69.673,142.32,2.6],[47.141,142.233,34.888,142.227,2.671],
 [34.993,141.476,35.183,171.741,2.503],[35.627,172.53,133.116,172.909,2.46]
]
function ways(){
 const paths=[
  [0,139.846,0,179.486,5.008],[-47,142.292,46.97,142.293,4.592],
  [-45.766,92.646,45.766,92.646,2.041],[-23.682,6.323,23.682,6.323,4.53],
  [-34.924,172.51,34.874,172.62,2.321],
  [46.925,113.684,72.687,140.913,2.235]
 ]
 for(const s of [-1,1])for(const [x,z,X,Z,w] of allees)paths.push([x*s,z,X*s,Z,w])
 return paths
}
export function walks(data,g){
 if(!g.killian)return
 for(const [u,v,l,r,w] of ways()){
  const path=[[u,v],[l,r]].map(([x,z])=>{const p=at(x,z);return [p.x,p.z]})
  path.width=w
  data.paths.push(path)
 }
}
function path(S,x,z,X,Z,w){
 const d=hypot(X-x,Z-z),n=ceil(d/2.431),v=(Z-z)/d,u=(X-x)/d
 const wide=w>3.64
 S.path(x,z,X,Z,w,concreteWalk,4,.016)
 for(let i=0;i<=n;i++){
  const k=i/n,a=x+d*k*u,b=z+d*k*v
  S.path(a-v*w*.5,b+u*w*.5,a+v*w*.5,b-u*w*.5,i%4?.018:.042,gravel,4,.019)
 }
 if(wide)S.path(x,z,X,Z,.027,gravel,4,.022)
 for(const s of [-1,1]){
  const a=v*s*(w-.224)*.5,b=-u*s*(w-.224)*.5
  S.path(x+a,z+b,X+a,Z+b,.171,concrete,4,.018)
 }
}
function light(V,x,z,n=1){
 const {S}=V
 const f=S.ground(x,z)
 f.lathe(0,0,[[.243,-.062],[.237,.137],[.181,.242],[.148,.378],[.127,.918],[.118,.932],
  [.094,1.221],[.084,1.263],[.074,3.327],[.119,3.439],[.134,3.609],[.071,3.711],[.075,3.779]],dark,9)
 S.post(x,z,.134)
 for(let j=0;j<n;j++){
  const a=PI*2*j/n+.365,t=S.ground(x,z,cos(a),sin(a))
  const w=n>1?.436:0,h=n>1?3.365:3.724
  if(n>1){
   t.beam([0,h-.237,0],[w,h+.196,0],.033,dark)
   t.beam([w,h+.139,0],[w,h+.247,0],.048,dark)
   t.block(w*.5,h+.593,0,w,.066,.079,dark)
  }
  t.lathe(w,0,[[.053,h-.094],[.167,h],[.182,h+.052],[.17,h+.601,0xfff4d6,16],[.19,h+.656,iron],[.084,h+.751],[.054,h+.775],[.027,h+.839],[0,h+.854]],dark,8)
  t.block(w,h+.598,0,.359,.029,.359,top)
  for(const i of [-1,1])for(const k of [-1,1])t.block(w+i*.133,h+.036,k*.133,.021,.581,.023,dark)
 }
 S.light(V.scene,x,z,n>1?3.711:4.028,n>1?0xffedd2:0xffe7c3,n>1?.96:.64)
}
function grove(V,g){
 const {B,S}=V
 const r=random(191617)
 const prior=g.skipTree
 g.skipTree=p=>{
  if(prior?.(p))return true
  if(abs(p.x-base.x)>230||abs(p.z-base.z)>247)return false
  const [u,v]=coords(p.x,p.z)
  return (abs(u)<53.85&&v> -3&&v<165)||(abs(u)<124&&v>154&&v<171)
 }
 function tree(x,z,h,w,kind){
  const p=at(x,z)
  if(g.solids.contains(p.x,p.z)||g.onRoad(p.x,p.z,-.24))return
  const scale=h/9.82
  ;(g.planted??=[]).push({...p,kind,park:true,s:scale,a:0,h,radius:w,r:.142+scale*.169,well:0,source:0})
  const f=S.ground(x,z)
  const n=13
  for(let j=0;j<n;j++){
   const y=PI*j*2/n,b=PI*(j+1)*2/n,R=1.076*scale
   B.poly([f.p(0,.035,0),f.p(cos(y)*R,-.009,sin(y)*R),f.p(cos(b)*R,-.009,sin(b)*R)],0x65523c,4,[.5,.5,.5+.5*cos(y),.5+.5*sin(y),.5+.5*cos(b),.5+.5*sin(b)])
  }
 }
 for(const s of [-1,1]){
  // Two ranks on either side of the central lawn. Keep a clear
  // corridor at the center and do not close off the crossing paths.
  for(let j=0;j<6;j++){
   const z=14.407+j*12.953
   tree(s*(24.338+r()*2.931),z+.918*s,17.426+3.39*r(),7.837+r()*1.06,j%3===2?2:7)
   tree(s*(38.486+r()*2.189),z+1.629+2*r(),16.612+r()*4.417,7.441+r()*1.451,j%3===0?5:2)
  }
  for(const [x,z,h,w,kind]of [[33.937,111.27,21.63,9.317,7],[40.721,129.61,17.83,7.874,2],[23.73,107.49,16.26,7.692,2],
   [39.8,151.974,15.924,6.178,5],[44.317,161.511,12.413,5.867,4],[64.695,165.661,19.942,8.332,7],
   [84.93,165.516,18.302,7.414,7],[103.916,166.219,18.775,7.825,7],[117.86,166.178,8.673,3.844,3]]){
   tree(s*x,z+.91*s,h+r()*1.247,w,kind)
  }
  for(const [a,z]of [[23,9],[44.603,21.861],[44.638,53.596],[44.62,82.134],[44.721,99.819],[44.519,132.118],
   [40.912,146.866],[64.672,104.27],[88.548,141.734],[8.086,168.485],[72.628,169.197],[103.31,169.883]]){
   light(V,a*s,z)
  }
  light(V,s*27.21,150.846,3)
  for(const d of [18,33.46,62,80.53,113.74,126.211]){
   const x=s*44.384
   bench(S.ground(x,d,0,-s),0,0,2.738,0x9a7652,0x374338)
   S.post(x,d,.266)
  }
  for(const u of [18.44,31.432])bench(S.ground(s*u,138.533,-1,0),0,0,2.708,0x987049)
  for(let i=0;i<26;i++){
   const x=50.91+r()*1.777,z=6.473+i*2.796
   const f=S.ground(x*s,z)
   shrub(B,f,0,0,0,2.387+r()*1.3,.976+.69*r(),i%2?0x4a6331:0x4b602c,i,6)
  }
  for(const [x,z,n] of [[52.341,105.221,17],[72.859,161.546,16],[71.286,141.807,13]]){
   for(let i=0;i<n;i++){
    const u=(x+(n===17?0:2.69*i))*s,v=z+(n===17?1.86*i:0)
    const f=S.ground(u,v)
    shrub(B,f,0,0,0,2.383+r()*1.718,.72+r()*.898,i%3===0?0x536c38:0x466032,i+47,6)
   }
  }
 }
}
export function courtGround(V,g){
 for(const row of ways())path(V.S,...row)
 grove(V,g)
}
