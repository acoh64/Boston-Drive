import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {MeshoptEncoder as E} from 'meshoptimizer'
import {readCabin,classify} from './source.js'

if(!process.argv[2])throw Error('Expected source path to the cleaned, de-identified GLB')
const src=resolve(process.argv[2])
const sharp=createRequire(src)('sharp')
const groups=classify(await readCabin(src))
const textures=new Map(),chunks=[],rows=[],assets=[]
const {sqrt,round,abs,max,min}=Math
await E.ready
function texture(t){
 if(!t)return -1
 if(!textures.has(t))textures.set(t,textures.size)
 return textures.get(t)
}
const byte=x=>round(min(1,max(0,x))*255)
const fixed=x=>{
 if(!Number.isFinite(x)||abs(x)>32767)throw Error('Fixed-point overflow '+x)
 return round(x)
}
for(const group of groups){
 const {items,mat,motion,kind}=group
 const count=items.reduce((n,p)=>n+p.island.ids.length,0)
 let uvHigh=1
 for(const {b,island}of items)for(const i of island.ids)uvHigh=max(uvHigh,abs(b.uv[2*i]),abs(b.uv[2*i+1]))
 const uvFactor=Math.floor(32765/uvHigh)
 let n=0,used=0
 const bytes=new Uint8Array(count*20),f=new Int16Array(bytes.buffer),index=new Uint32Array(count)
 let b,remap,paint,rough,metal
 for(const part of items){
  if(b!==part.b){
   b=part.b
   remap=new Uint32Array(b.shade.length)
   paint=b.mat.getBaseColorFactor().slice(0,3).map(v=>byte(sqrt(v)))
   rough=byte(b.mat.getRoughnessFactor())
   metal=byte(b.mat.getMetallicFactor())
  }
  const {pos,norm,shade,uv}=b
  for(const i of part.island.ids){
   if(!remap[i]){
    const k=n++,t=k*20
    for(let j=0;j<3;j++){
     f[k*10+j]=fixed(pos[i*3+j]*14320)
     bytes[t+6+j]=round(norm[i*3+j]*127)
     bytes[t+14+j]=paint[j]
    }
    bytes[t+9]=byte(shade[i])
    f[k*10+5]=fixed(uv[i*2]*uvFactor)
    f[k*10+6]=fixed(uv[i*2+1]*uvFactor)
    bytes[t+17]=part.lit;bytes[t+18]=rough;bytes[t+19]=metal
    remap[i]=k+1
   }
   index[used++]=remap[i]-1
  }
 }
 const [order,k]=E.reorderMesh(index,true,false)
 if(k!==n)throw Error('Unused cabin vertex')
 const out=new Uint8Array(n*20)
 for(let i=0;i<n;i++)out.set(bytes.subarray(i*20,i*20+20),20*order[i])
 const pos=E.encodeVertexBuffer(out,n,20),idx=E.encodeIndexBuffer(new Uint8Array(index.buffer),count,4)
 chunks.push(pos,idx)
 const [map,norm,sheen]=(kind==='fittings'||kind==='instruments')?[-1,-1,-1]:[mat.getBaseColorTexture(),mat.getNormalTexture(),mat.getMetallicRoughnessTexture()].map(texture)
 rows.push({motion,kind,n,count,v:pos.byteLength,i:idx.byteLength,map,norm,sheen,strength:mat.getNormalScale(),uvFactor})
}
// Material images only, deduplicated and encoded for the GPU upload.
// Never copy source image tags, node names or identifying extras.
for(const [t,id]of textures){
 const name=t.getName()
 const data=await sharp(t.getImage()).webp({quality:/normal|relief/.test(name)?93:88}).toBuffer()
 assets[id]=data.byteLength;chunks.push(data)
}
const metadata=JSON.stringify({version:1,rows,assets})
if(/user|sticker|inspection|plate|permit|parking|dealer|\/|[.]jpg/i.test(metadata))throw Error('Unexpected source metadata')
const header=Buffer.from(metadata)
const length=Buffer.alloc(4)
length.writeUInt32LE(header.length,0)
const file=Buffer.concat([length,header,...chunks])
writeFileSync('dist/cabin.bin',file)
console.log(rows.length,'meshes,',rows.reduce((n,r)=>n+r.count,0)/3,'triangles,',assets.length,'images',assets.reduce((n,k)=>n+k,0),'bytes')
console.log('Total cockpit bytes',file.byteLength)
