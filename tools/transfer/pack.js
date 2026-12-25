// Lossless transforms for web sidecars only. Treat a changed survey format
// or an ambiguous reference as a reason to skip packing that file.
import {asphaltTiles,metroColumns,pointRef,terrainSamples,terrainWidth} from '../../transfer.js'

function zigzag16(value){
 const delta=value<<16>>16
 return (delta<<1)^(delta>>31)
}

export function encodeTerrain(bytes){
 const n=terrainSamples(bytes)
 const grid=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const out=new Uint8Array(bytes.length)
 for(let row=0;row<n;row+=terrainWidth){
  let west=0,northwest=0
  for(let i=row;i<row+terrainWidth;i++){
   const north=row?grid.getUint16(2*(i-terrainWidth),true):0
   const value=grid.getUint16(2*i,true)
   // Predict the next sample from the two slopes. Zigzag the signed
   // 16-bit residual and keep high bytes together for gzip.
   const code=zigzag16(value-west-north+northwest)
   out[i]=code
   out[n+i]=code>>8
   west=value
   northwest=north
  }
 }
 return out
}

export function encodeMetro(bytes){
 if(!(bytes instanceof Uint8Array))throw Error('Invalid metro input')
 const out=new Uint8Array(bytes)
 const {count,nv,nw,x,y,z,wall}=metroColumns(out)
 let first=0,w=0
 for(let j=0;j<count;j++){
  const end=first+nv.get(j),stop=w+nw.get(j)
  const points=new Map(),heights=new Map(),previous=new Map()
  for(let i=first;i<end;i++){
   const a=x.get(i),b=z.get(i),h=y.get(i)
   if(a===pointRef)throw Error('Reserved metro vertex coordinate')
   const key=(a<<16)|b
   if(!points.has(key))points.set(key,i-first)
   if(!heights.has(h))heights.set(h,i-first)
   const from=previous.get(key)
   if(from!==undefined){
    x.set(i,pointRef)
    z.set(i,i-from)
   }
   previous.set(key,i)
  }
  // Preserve literal wall endpoints when no mesh point matches exactly.
  // Both wall heights must occur in this building's vertex data.
  for(;w<stop;w++){
   for(let e=0;e<2;e++){
    const a=wall[2*e],b=wall[2*e+1],height=wall[4+e]
    if(a.get(w)===pointRef)throw Error('Reserved metro wall coordinate')
    const vertex=points.get((a.get(w)<<16)|b.get(w))
    if(vertex!==undefined){
     a.set(w,pointRef)
     b.set(w,vertex)
    }
    const h=heights.get(height.get(w))
    if(h===undefined)throw Error('Unmatched metro wall height')
    height.set(w,h)
   }
  }
  first=end
 }
 return out
}

export function encodeAsphalt(bytes){
 if(!(bytes instanceof Uint8Array))throw Error('Invalid asphalt input')
 const out=new Uint8Array(bytes)
 asphaltTiles(bytes,(view,offset,n)=>{
  const previous=new Map()
  let x=0,z=0
  for(let i=0;i<n;i++){
   const at=offset+6*i
   const a=view.getUint16(at,true),b=view.getUint16(at+2,true)
   const key=(a<<16)|b,from=previous.get(key)
   let dx,dz,material=view.getUint16(at+4,true)
   if(material&0x8000)throw Error('Reserved asphalt material')
   if(from!==undefined){
    // The same vertex may belong to different surface types. Reference
    // only its coordinates and retain this triangle's own material.
    dx=i-from;dz=0;material|=0x8000
   }else{
    dx=zigzag16(a-x);dz=zigzag16(b-z)
    x=a;z=b
   }
   previous.set(key,i)
   const p=offset+i
   out[p]=dx;out[p+n]=dx>>8
   out[p+2*n]=dz;out[p+3*n]=dz>>8
   out[p+4*n]=material;out[p+5*n]=material>>8
  }
 })
 return out
}

export function encodeCity(bytes){
 if(!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>0xffffffff||bytes.includes(0))
  throw Error('Invalid city input')
 // Latin-1 gives a one-to-one index into the original bytes. Copy literal
 // spans from those bytes, including UTF-8 text, whitespace and escapes.
 const text=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength).toString('latin1')
 const pair=/\[(-?)(0|[1-9]\d{0,4})\.(\d),(-?)(0|[1-9]\d{0,4})\.(\d)\]/g
 const capacity=Math.floor(bytes.length/9),planes=new Uint8Array(6*capacity)
 const out=new Uint8Array(8+bytes.length)
 let count=0,p=8,cursor=0,x=0,z=0
 function store(i,delta){
  const code=(delta<<1)^(delta>>31)
  planes[i]=code
  planes[i+capacity]=code>>8
  planes[i+2*capacity]=code>>16
 }
 for(const m of text.matchAll(pair)){
  const a=(m[1]?-1:1)*(Number(m[2])*10+Number(m[3]))
  const b=(m[4]?-1:1)*(Number(m[5])*10+Number(m[6]))
  // A signed zero has a distinct spelling but no distinct integer code.
  if(Object.is(a,-0)||Object.is(b,-0))continue
  while(cursor<m.index)out[p++]=bytes[cursor++]
  out[p++]=0
  cursor=m.index+m[0].length
  store(count,a-x)
  store(3*capacity+count,b-z)
  count++
  x=a;z=b
 }
 out.set(bytes.subarray(cursor),p)
 p+=bytes.length-cursor
 for(let k=0;k<6;k++){
  out.set(planes.subarray(k*capacity,k*capacity+count),p)
  p+=count
 }
 const header=new DataView(out.buffer)
 header.setUint32(0,bytes.length,true)
 header.setUint32(4,count,true)
 return out.subarray(0,p)
}
