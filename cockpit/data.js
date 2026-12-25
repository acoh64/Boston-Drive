import {asset} from '../downloads.js'
import * as T from 'three'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'

async function load(png){
 const url=URL.createObjectURL(new Blob([png],{type:'image/webp'}))
 try{
  const img=await new T.TextureLoader().loadAsync(url)
  img.flipY=false
  img.wrapS=img.wrapT=T.RepeatWrapping
  img.anisotropy=6
  return img
 }finally{URL.revokeObjectURL(url)}
}
function mesh(row,take){
 const {n,count,v,i,uvFactor}=row
 const bytes=new Uint8Array(n*20),index=n<65536?new Uint16Array(count):new Uint32Array(count)
 decoder.decodeVertexBuffer(bytes,n,20,take(v))
 decoder.decodeIndexBuffer(new Uint8Array(index.buffer),count,index.BYTES_PER_ELEMENT,take(i))
 const f=new Int16Array(bytes.buffer),b=new Int8Array(bytes.buffer)
 const xyz=new Float32Array(n*3),uv=new Float32Array(n*2),norm=new Int8Array(n*3)
 const col=new Uint8Array(n*3),extra=new Uint8Array(n*4)
 for(let j=0;j<n;j++){
  const off=j*20
  for(let k=0;k<3;k++){
   xyz[3*j+k]=f[j*10+k]/14320
   norm[3*j+k]=b[off+6+k]
   col[3*j+k]=bytes[off+14+k]
  }
  uv[j*2]=f[10*j+5]/uvFactor;uv[j*2+1]=f[10*j+6]/uvFactor
  extra[4*j]=bytes[off+9]
  for(let k=1;k<=3;k++)extra[4*j+k]=bytes[off+16+k]
 }
 const g=new T.BufferGeometry()
 g.setIndex(new T.BufferAttribute(index,1))
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.BufferAttribute(norm,3,true))
 g.setAttribute('color',new T.BufferAttribute(col,3,true))
 g.setAttribute('cabin',new T.BufferAttribute(extra,4,false))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 return g
}
export async function unpackCabin(raw,loader=load){
 await decoder.ready
 const bytes=new Uint8Array(raw)
 let pos=0
 function take(n){
  if(n<0||pos+n>bytes.length)throw Error('Incomplete cabin download')
  return bytes.subarray(pos,pos+=n)
 }
 const n=new DataView(bytes.buffer).getUint32(0,true)
 pos=4
 const table=JSON.parse(new TextDecoder().decode(take(n)))
 if(table.version!==1)throw Error('Cabin version mismatch')
 const {rows,assets}=table
 for(const r of rows)r.geo=mesh(r,take)
 const textures=await Promise.all(assets.map(size=>loader(take(size))))
 if(pos!==bytes.length)throw Error('Inconsistent cabin buffer')
 for(const r of rows)if(r.map>=0)textures[r.map].colorSpace=T.SRGBColorSpace
 return {rows,textures}
}
export async function cabinData(){
 return unpackCabin(await asset('cabin.bin'))
}
