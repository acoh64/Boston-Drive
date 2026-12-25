import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {connectShops} from './thresholds.js'
import {mass} from './headhouses.js'
import {aprons} from './aprons.js'

// Rebuild the same centring and short offsets as civic.js. The source
// meshes must survive byte-for-byte even in tiles intersecting many shops.
const data=gunzipSync(readFileSync(new URL('../dist/asphalt.bin',import.meta.url)))
const raw=Buffer.from(data),tiles=[],N=data.readUInt32LE(0)
let offset=4
for(let i=0;i<N;i++){
 const x=data.readInt16LE(offset),z=data.readInt16LE(offset+2)
 const n=data.readUInt32LE(offset+4)*3
 offset+=8
 const v=new Int16Array(data.buffer,data.byteOffset+offset,n*3)
 offset+=n*6
 tiles.push({x,z,v,N:n})
}
assert.equal(offset,data.length)
const before=tiles.map(t=>({...t}))
connectShops(tiles)
assert(raw.equals(data))
const along=[],fills=new Set()
let triangles=0,area=0
for(const [i,t] of tiles.entries()){
 const initial=before[i]
 assert(initial,'New commercial tile without any municipal paving')
 assert.equal(t.N*3,t.v.length)
 assert.equal(t.N%3,0)
 if(t.N===initial.N){assert.equal(t.v,initial.v);continue}
 assert.deepEqual(t.v.subarray(0,initial.v.length),initial.v)
 const key=t.x+' '+t.z
 assert(!fills.has(key));fills.add(key)
 for(let j=initial.v.length;j<t.v.length;j+=9){
  const [x,z,a,X,Z,b,P,Q,c]=t.v.subarray(j,j+9)
  assert(a===b&&b===c&&(a===8||a===9))
  const square=Math.abs((X-x)*(Q-z)-(Z-z)*(P-x))/20000
  assert(square>0&&square<75)
  triangles++;area+=square
  if(Math.hypot(t.x+2300,t.z+1200)<188)
   along.push([x,z,X,Z,P,Q].map((v,k)=>v*.01+(k%2?t.z:t.x)))
 }
}
assert.equal(fills.size,aprons.length)
assert(triangles>1000&&area>1950&&area<3600)
function inside(x,z,[a,b,c,d,e,f]){
 const orient=(u,v,U,V)=>(U-u)*(z-v)-(V-v)*(x-u)
 const sides=[orient(a,b,c,d),orient(c,d,e,f),orient(e,f,a,b)]
 return Math.min(...sides)>=-1e-7||Math.max(...sides)<=1e-7
}
// A continuous gap behind the Pearl St shelter used to expose the lawn.
const [a,b,t]=mass,c=Math.cos(t),s=Math.sin(t)
for(let u=123;u<144;u+=.15)for(let v=15.32;v<16.54;v+=.16){
 const x=a+c*u-s*v,z=b+s*u+c*v
 assert(along.some(tri=>inside(x,z,tri)),u+' '+v)
}
console.log('Cambridge thresholds · '+fills.size+' tiles, '+triangles+' triangles, '+Math.round(area)+' m² and Pearl St clear')
