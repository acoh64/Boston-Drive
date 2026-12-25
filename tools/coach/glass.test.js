import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack} from '../../coach/data.js'
import {finish} from '../../coach/joint.js'
import {hardware} from '../../coach/rig.js'

const file=readFileSync(new URL('../../dist/coach.bin',import.meta.url))
const {rows}=await unpack(file,()=>new T.Texture())
const {g,count,tail}=rows.find(a=>a.glass)
const {position,parts,normal,surface}=g.attributes
const input=g.index.array
const read=(a,i)=>new T.Vector3().fromBufferAttribute(a,i)
const pivot=hardware()
pivot.adjust([0,0,0,0,.78])
for(const [first,last] of [[0,count],[count,count+tail]]){
 let glass=0,bad=0
 for(let j=first;j<last;j+=3){
  const ids=[input[j],input[j+1],input[j+2]]
  if(parts.getX(ids[0])!==5||surface.getX(ids[0])!==finish.tint)continue
  const [a,b,c]=ids.map(i=>read(position,i))
  const face=b.sub(a).cross(c.sub(a)),area=face.length()*.5
  if(face.normalize().z<.67)continue // narrow trim around the rim
  const dots=ids.map(i=>{
   const n=read(normal,i)
   assert(Math.abs(n.length()-1)<(n.z>.24?.0001:.007))
   const m=pivot.M[5]
   return face.clone().transformDirection(m).dot(n.transformDirection(m))
  })
  glass+=area
  const worst=Math.min(...dots)
  if(worst<.98)bad+=area
  // A bad bevel normal used to distort the entire reflection on large faces.
  if(area>.0001)assert(worst>.993,'A glass reflection folds on triangle '+j/3)
 }
 assert(glass>.57&&glass<.58)
 assert(bad/glass<.0025)
}
console.log('Liftgate · both detail levels and articulated glass have continuous large-face normals')
