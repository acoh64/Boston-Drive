// Run with node tools/staticBuffers.test.js. Exercise Three's upload, vertex
// array binding and disposal code. Only the WebGL device itself is stubbed.
import assert from 'node:assert/strict'
import {resolveObjectURL} from 'node:buffer'
import {crc32,deflateSync} from 'node:zlib'
import * as T from 'three'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {WebGLBindingStates} from 'three/src/renderers/webgl/WebGLBindingStates.js'
import {WebGLGeometries} from 'three/src/renderers/webgl/WebGLGeometries.js'
import {streetsideCells,staticGeometry,staticTexture,sealArtwork,drapedGeometry} from '../staticBuffers.js'

const buffers=new Set(),arrays=new Set()
let uploads=0,pointers=0
const gl={
 FLOAT:5126,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123,UNSIGNED_INT:5125,
 ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,
 getParameter:()=>16,
 createBuffer(){const b={};buffers.add(b);return b},
 bindBuffer(_,b){assert(buffers.has(b))},
 bufferData(_,data){assert(data.byteLength>0);uploads++},
 deleteBuffer(b){assert(buffers.delete(b))},
 createVertexArray(){const a={};arrays.add(a);return a},
 bindVertexArray(a){assert(!a||arrays.has(a))},
 deleteVertexArray(a){assert(arrays.delete(a))},
 enableVertexAttribArray(){},
 vertexAttribPointer(location,size,type,normalized,stride){
  assert.equal(stride,size*(type===gl.FLOAT?4:1))
  pointers++
 }
}
const attrs=WebGLAttributes(gl),bindings=WebGLBindingStates(gl,attrs),info={memory:{geometries:0}}
const geometries=WebGLGeometries(gl,attrs,info,bindings)
for(const size of [24,2050]){
 const geo=drapedGeometry(split=>split(0,0,0,size,size,0,1),()=>3,
  {colors:[null,new T.Color(0x7485a2)],lift:[0,.25],tile:4})
 geo.computeVertexNormals()
 const mesh=new T.Mesh(staticGeometry(geo))
 assert.equal(geo.boundingBox.max.y,3.25)
 assert(geo.boundingSphere.radius>=size/2)
 const names=Object.keys(geo.attributes)
 const inputs=Object.fromEntries(names.map((n,i)=>[n,{location:i,locationSize:1}]))
 const attrsAndIndex=[...Object.values(geo.attributes),geo.index]
 const counts=attrsAndIndex.map(a=>a.count)
 assert(attrsAndIndex.every(a=>a.array.length))
 const before=uploads,initialPointers=pointers
 // Reuse the same program, then bind another one (e.g. the shadow pass).
 for(const id of [1,1,2]){
  geometries.update(geometries.get(mesh,geo))
  bindings.setup(mesh,mesh.material,{id,getAttributes:()=>inputs},geo,geo.index)
  assert.equal(attrs.get(geo.index).type,size===24?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT)
  assert(attrsAndIndex.every(a=>a.array===null))
  assert.deepEqual(attrsAndIndex.map(a=>a.count),counts)
  assert.equal(uploads-before,attrsAndIndex.length)
 }
 assert.equal(pointers-initialPointers,names.length*2)
 assert.equal(arrays.size,2)
 assert.equal(info.memory.geometries,1)
 geo.dispose()
 assert.equal(info.memory.geometries,0)
 assert.equal(buffers.size,0)
 assert.equal(arrays.size,0)
 assert(attrsAndIndex.every(a=>attrs.get(a)===undefined))
}
// Partitioning preserves complete triangles, one upload per attribute,
// and bounds containing each entire face (even multi-cell ones).
{
 const geo=new T.BoxGeometry(36.74,22,208,40,40,67)
 const cells=streetsideCells(new T.Mesh(geo),31)
 assert(cells.length>=7)
 const idx=geo.index.array,seen=new Set()
 for(let i=0;i<idx.length;i+=3)seen.add(idx[i]+','+idx[i+1]+','+idx[i+2])
 for(const mesh of cells){
  const g=staticGeometry(mesh.geometry),indices=g.index.array
  for(let i=0;i<indices.length;i+=3){
   assert(seen.delete(indices[i]+','+indices[i+1]+','+indices[i+2]))
   for(let j=0;j<3;j++)assert(g.boundingBox.containsPoint(new T.Vector3().fromBufferAttribute(g.attributes.position,indices[i+j])))
  }
 }
 assert.equal(seen.size,0)
 const before=uploads
 for(const mesh of [...cells,...cells.toReversed()]){
  const g=mesh.geometry
  geometries.update(geometries.get(mesh,g))
  bindings.setup(mesh,mesh.material,{id:3,getAttributes:()=>({position:{location:0,locationSize:1}})},g,g.index)
  assert.equal(g.attributes.position.array,null)
 }
 assert.equal(uploads-before,cells.length+Object.keys(geo.attributes).length)
 for(const m of cells)m.geometry.dispose()
 assert.equal(buffers.size,0)
 assert.equal(arrays.size,0)
}
bindings.dispose()

function canvas(w=1024,h=512){
 return new T.CanvasTexture({width:w,height:h})
}
function uploaded(map){
 const version=map.version
 map.onUpdate(map)
 assert.equal(map.image.width,0)
 assert.equal(map.onUpdate,null)
 assert.equal(map.version,version)
}
const direct=canvas()
assert.equal(staticTexture(direct),direct)
assert.equal(direct.image.width,1024)
uploaded(direct)

// Generate a valid, solid gray PNG for the sheet. The mock Image reads
// dimensions from IHDR and follows the asynchronous load/error contract.
function chunk(name,payload){
 const body=Buffer.concat([Buffer.from(name),payload])
 const part=Buffer.alloc(body.length+8)
 part.writeUInt32BE(payload.length)
 body.copy(part,4)
 part.writeUInt32BE(crc32(body),body.length+4)
 return part
}
const ihdr=Buffer.alloc(13)
ihdr.writeUInt32BE(1024);ihdr.writeUInt32BE(512,4);ihdr[8]=8
const png=new Blob([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),
 chunk('IDAT',deflateSync(Buffer.alloc(1025*512))),chunk('IEND',Buffer.alloc(0))],{type:'image/png'})
const urls=[],encodes=[]
let result='ok',loading=0,peak=0
class MockImage{
 set src(url){
  urls.push(url);peak=Math.max(peak,++loading)
  const blob=resolveObjectURL(url)
  blob.arrayBuffer().then(bytes=>{
   assert.equal(blob.type,'image/png')
   const view=new DataView(bytes)
   this.naturalWidth=view.getUint32(16)+(result==='wrong width'?1:0)
   this.naturalHeight=view.getUint32(20)+(result==='wrong height'?1:0)
   loading--
   if(result==='error')this.onerror()
   else this.onload()
  })
 }
}
function sheet(){
 const map=canvas()
 map.image.toBlob=(done,type)=>{encodes.push(type);done(png)}
 return map
}
function art(...maps){
 const group=new T.Group()
 for(const map of maps)group.add(new T.Mesh(undefined,new T.MeshBasicMaterial({map})))
 return group
}
const original=globalThis.Image
try{
 globalThis.Image=MockImage
 const shared=sheet(),dynamic=sheet(),skip=new T.Texture(),tiny=canvas(1024,511),plain=sheet()
 const handler=()=>{}
 dynamic.onUpdate=handler
 tiny.image.toBlob=plain.image.toBlob
 await sealArtwork([art(plain,shared,dynamic,skip)],shared,false)
 assert.equal(encodes.length,0)
 assert.equal(plain.image.width,1024)
 uploaded(plain)

 const a=sheet(),b=sheet(),before=a.version,backing=a.image
 a.colorSpace=T.SRGBColorSpace;a.anisotropy=4
 await sealArtwork([art(a,tiny,shared,dynamic),art(a,b,skip)],shared,true)
 assert.deepEqual(encodes,['image/png','image/png'])
 assert.equal(peak,1)
 assert.equal(shared.onUpdate,null)
 assert.equal(dynamic.onUpdate,handler)
 assert.equal(skip.onUpdate,null)
 assert.equal(tiny.image.width,1024)
 uploaded(tiny)
 assert.equal(backing.width,0)
 assert(a.image instanceof MockImage)
 assert.equal(a.image.naturalWidth,1024);assert.equal(a.image.naturalHeight,512)
 assert.equal(a.image.onload,null);assert.equal(a.image.onerror,null)
 assert(a.version>before)
 assert.equal(a.colorSpace,T.SRGBColorSpace);assert.equal(a.anisotropy,4)
 uploaded(a);uploaded(b)
 assert.equal(a.image,backing)

 // An unavailable encoder, blocked load or resized image must leave the
 // original artwork available until Three has uploaded its pixels.
 for(result of ['unavailable','throw','null','error','wrong width','wrong height']){
  const map=sheet(),source=map.image,version=map.version
  if(result==='unavailable')delete source.toBlob
  if(result==='throw')source.toBlob=()=>{throw Error('Unavailable encoder')}
  if(result==='null')source.toBlob=done=>done(null)
  await sealArtwork([art(map)],shared,true)
  assert.equal(map.image,source,result)
  assert.equal(source.width,1024,result)
  assert.equal(map.version,version,result)
  uploaded(map)
 }
 assert.equal(urls.length,5)
 for(const url of urls)assert.equal(resolveObjectURL(url),undefined,'Blob URL leaked')
}finally{
 if(original===undefined)delete globalThis.Image
 else globalThis.Image=original
}
console.log('Passed static buffer upload, rebinding, disposal, canvas release and lossless artwork handling.')
