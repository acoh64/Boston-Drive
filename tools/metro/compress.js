// Compress the city stream without changing any surveyed point or wall id.
// Input is meter-based survey v4 from the municipality converters.
import {MeshoptEncoder as encoder} from 'meshoptimizer/encoder'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
const raw=gunzipSync(readFileSync(process.argv[2]))
const n=raw.readUInt32LE(),m=JSON.parse(raw.toString('utf8',4,n+4))
if(m.v!==4)throw Error('Expected raw survey v4')
await encoder.ready
const head=[],points=[],faces=[],panels=[],walls=[],rings=[]
let off=n+4+(n&1),total=0
function small(len,small){
 const a=new (small?Uint8Array:Uint16Array)(raw.buffer,raw.byteOffset+off,len)
 off+=a.byteLength+(a.byteLength&1)
 return a
}
const signed=(count)=>{const a=new Int16Array(raw.buffer,raw.byteOffset+off,count);off+=count*2;return a}
for(let j=0;j<m.count;j++){
 const h=signed(12),[,,,,,,,nv,nf,nw,np]=h
 head.push(h)
 const p=signed(3*nv)
 const ind=small(nf*3,nv<=256),group=small(nf,nw<256)
 const W=signed(8*nw)
 const first=new Uint32Array(nv),v=new Int16Array(p.length)
 const f=new Uint32Array(nf*3)
 let next=1
 for(let i=0;i<ind.length;i++){
  const w=ind[i]
  if(!first[w]){
   v[next*3-3]=p[w*3];v[next*3-2]=p[w*3+1];v[next*3-1]=p[w*3+2]
   first[w]=next++
  }
  f[i]=total+first[w]-1
 }
 if(next!==nv+1)throw Error('Unused point')
 total+=nv
 points.push(v);faces.push(f);panels.push(group);walls.push(W)
 for(let i=0;i<np;i++){
  const N=raw.readUInt16LE(off)
  rings.push(signed(1+2*N))
 }
}
if(off!==raw.length)throw Error('Corrupt raw model')
function join(Type,arrays){
 const dst=new Type(arrays.reduce((a,b)=>a+b.length,0))
 let at=0
 for(const a of arrays){dst.set(a,at);at+=a.length}
 return dst
}
function channels(src,n){
 const a=new Uint8Array(src.byteLength),b=src.length/n
 for(let k=0;k<n;k++)for(let i=0;i<b;i++){
  const v=src[i*n+k]
  a[i+b*(k*2)]=v;a[i+b*(k*2+1)]=v>>8
 }
 return a
}
// Cap each decoder invocation so its WASM heap stays small during play.
const batches=[]
let first=0,base=0,cursor=0
for(let j=0;j<head.length;j++){
 cursor+=head[j][7]
 if(j+1===head.length||cursor+head[j+1][7]-base>64000){
  const index=join(Uint32Array,faces.slice(first,j+1))
  for(let i=0;i<index.length;i++)index[i]-=base
  const packed=encoder.encodeIndexBuffer(new Uint8Array(index.buffer),index.length,4)
  const h=Buffer.alloc(8);h.writeUInt32LE(packed.length);h.writeUInt32LE(index.length,4)
  batches.push(h,packed)
  base=cursor;first=j+1
 }
}
const pack=Buffer.concat(batches)
const items=[channels(join(Int16Array,head),12),channels(join(Int16Array,points),3),pack,channels(join(Uint16Array,panels),1),channels(join(Int16Array,walls),8),channels(join(Int16Array,rings),1)]
m.v=5;m.bytes=items.map(a=>a.byteLength)
const meta=Buffer.from(JSON.stringify(m))
const prefix=Buffer.alloc(4);prefix.writeUInt32LE(meta.length)
const buf=gzipSync(Buffer.concat([prefix,meta,...items]),{level:8})
console.log('Compressed',m.bytes,buf.length)
writeFileSync(process.argv[3],buf)
