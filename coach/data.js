import {glassNormals} from './glass.js'
import {asset} from '../downloads.js'
import * as T from 'three'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'

async function webp(bytes){
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
 try{
  const map=await new T.TextureLoader().loadAsync(url)
  map.flipY=false;map.anisotropy=4
  return map
 }finally{URL.revokeObjectURL(url)}
}
function build(row,read){
 const {n,count,tail,v,i,l}=row
 const bytes=new Uint8Array(n*20),index=new Uint32Array(count+tail)
 decoder.decodeVertexBuffer(bytes,n,20,read(v))
 decoder.decodeIndexBuffer(new Uint8Array(index.buffer,0,count*4),count,4,read(i))
 decoder.decodeIndexBuffer(new Uint8Array(index.buffer,count*4,tail*4),tail,4,read(l))
 // Both index ranges use the same compact attributes.
 const g=new T.BufferGeometry()
 g.setIndex(new T.BufferAttribute(index,1))
 const signed=new Int16Array(bytes.buffer)
 const u8=new T.InterleavedBuffer(new Uint8Array(n*8),8)
 const normal=new Int8Array(n*3),pos=new Float32Array(n*3),uv=new Uint16Array(n*2)
 const u16=new Uint16Array(bytes.buffer)
 for(let k=0;k<n;k++){
  for(let j=0;j<3;j++){
   pos[3*k+j]=signed[k*10+j]/12620
   normal[3*k+j]=bytes[k*20+6+j]
  }
  for(let j=0;j<7;j++)u8.array[8*k+j]=bytes[k*20+9+j]
  uv[k*2]=u16[k*10+8];uv[k*2+1]=u16[k*10+9]
 }
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 g.setAttribute('parts',new T.InterleavedBufferAttribute(u8,4,0))
 g.setAttribute('surface',new T.InterleavedBufferAttribute(u8,3,4))
 if(row.glass)glassNormals(g)
 g.setDrawRange(0,count)
 g.computeBoundingSphere()
 g.boundingSphere.radius+=1.34
 return g
}
export async function unpack(raw,loader=webp){
 await decoder.ready
 const bytes=new Uint8Array(raw)
 let cursor=4
 function read(length){
  if(!Number.isSafeInteger(length)||length<0||length+cursor>bytes.length)throw Error('Incomplete vehicle surface')
  return bytes.subarray(cursor,cursor+=length)
 }
 const n=new DataView(bytes.buffer).getUint32(0,true)
 const {version,rows,ink,rough}=JSON.parse(new TextDecoder().decode(read(n)))
 if(version!==1||rows.length!==2)throw Error('Exterior version mismatch')
 for(const r of rows)r.g=build(r,read)
 const maps=await Promise.all([ink,rough].map(n=>loader(read(n))))
 if(cursor!==bytes.length)throw Error('Trailing vehicle data')
 maps[0].colorSpace=T.SRGBColorSpace
 return {rows,maps}
}
export async function coachData(){
 return unpack(await asset('coach.bin'))
}
