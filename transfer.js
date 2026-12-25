// Optional web transfers. These restore the survey bytes after gunzip.
// The normal terrain and city readers still consume their original format.
export const terrainWidth=1200
export function terrainSamples(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length!==terrainWidth*1024*2)throw Error('Invalid terrain size')
 return bytes.length/2
}

export function restoreTerrain(bytes){
 const n=terrainSamples(bytes)
 const out=new Uint8Array(bytes.length),grid=new DataView(out.buffer)
 // Undo the split low/high bytes and signed residuals. Wrap at 16 bits,
 // just as the encoder does, even across a large change in elevation.
 for(let row=0;row<n;row+=terrainWidth){
  let west=0,northwest=0
  for(let i=row;i<row+terrainWidth;i++){
   const north=row?grid.getUint16(2*(i-terrainWidth),true):0
   const code=bytes[i]|bytes[n+i]<<8
   const value=(west+north-northwest+((code>>>1)^-(code&1)))&65535
   grid.setUint16(2*i,value,true)
   west=value
   northwest=north
  }
 }
 return out
}

// Survey v5 stores each column as consecutive low and high byte planes.
// Work on those planes directly so a second full city buffer isn't needed.
export function metroColumns(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<4)throw Error('Invalid metro header')
 const size=new DataView(bytes.buffer,bytes.byteOffset,4).getUint32(0,true)
 if(size>bytes.length-4)throw Error('Truncated metro header')
 const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+size)))
 const lengths=meta?.bytes,count=meta?.count
 if(meta?.v!==5||!Number.isSafeInteger(count)||count<=0||!Array.isArray(lengths)||lengths.length!==6)
  throw Error('Unsupported metro survey')
 // Header, vertices, encoded faces, panels, walls, footprint rings.
 const strides=[24,6,1,2,16,2],offsets=[]
 let end=4+size
 for(let i=0;i<lengths.length;i++){
  const len=lengths[i]
  if(!Number.isSafeInteger(len)||len<0||len>bytes.length-end||len%strides[i])
   throw Error('Invalid metro section size')
  offsets.push(end)
  end+=len
 }
 if(end!==bytes.length||lengths[0]/24!==count)throw Error('Invalid metro survey length')
 function column(section,index){
  const n=lengths[section]/strides[section]
  const start=offsets[section]+2*n*index
  const lo=bytes.subarray(start,start+n),hi=bytes.subarray(start+n,start+2*n)
  return {
   get(i){return lo[i]|hi[i]<<8},
   set(i,value){lo[i]=value;hi[i]=value>>8}
  }
 }
 const nv=column(0,7),nf=column(0,8),nw=column(0,9)
 let vertices=0,faces=0,walls=0
 for(let j=0;j<count;j++){
  const v=nv.get(j),f=nf.get(j),w=nw.get(j)
  if(!v||v>32767||f>32767||w>32767)throw Error('Invalid metro building size')
  vertices+=v;faces+=f;walls+=w
 }
 if(vertices*6!==lengths[1]||faces*2!==lengths[3]||walls*16!==lengths[4])
  throw Error('Invalid metro building totals')
 return {count,nv,nw,x:column(1,0),y:column(1,1),z:column(1,2),
  wall:Array.from({length:6},(_,i)=>column(4,i))}
}

// The reserved X value is -32768 when interpreted as a signed coordinate.
// Vertex references are backward distances. Wall references are indices
// relative to the first vertex of this building, never to a different one.
export const pointRef=0x8000
export function restoreMetro(bytes){
 const {count,nv,nw,x,y,z,wall}=metroColumns(bytes)
 let first=0,w=0
 for(let j=0;j<count;j++){
  const end=first+nv.get(j),stop=w+nw.get(j)
  for(let i=first;i<end;i++){
   if(x.get(i)!==pointRef)continue
   const from=i-z.get(i)
   if(from<first||from>=i)throw Error('Invalid metro vertex reference')
   x.set(i,x.get(from))
   z.set(i,z.get(from))
  }
  for(;w<stop;w++){
   for(let e=0;e<2;e++){
    const a=wall[2*e],b=wall[2*e+1],height=wall[4+e]
    if(a.get(w)===pointRef){
     const vertex=first+b.get(w)
     if(vertex>=end)throw Error('Invalid metro wall reference')
     a.set(w,x.get(vertex))
     b.set(w,z.get(vertex))
    }
    const h=first+height.get(w)
    if(h>=end)throw Error('Invalid metro height reference')
    height.set(w,y.get(h))
   }
  }
  first=end
 }
 return bytes
}

// Pavement tiles have an 8-byte header followed by triangle vertices
// (X, Z, material). Reference distances are 16-bit and tile-local.
export function asphaltTiles(bytes,visit){
 if(!(bytes instanceof Uint8Array)||bytes.length<4)throw Error('Invalid asphalt header')
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const count=view.getUint32(0,true)
 if(!count||count>(bytes.length-4)/8)throw Error('Invalid asphalt tile count')
 // Check every extent before an in-place decode can overwrite any tile.
 const sizes=new Uint16Array(count)
 let offset=4
 for(let t=0;t<count;t++){
  if(offset+8>bytes.length)throw Error('Truncated asphalt tile')
  const n=3*view.getUint32(offset+4,true)
  offset+=8
  if(!n||n>65535||6*n>bytes.length-offset)throw Error('Invalid asphalt tile size')
  sizes[t]=n
  offset+=6*n
 }
 if(offset!==bytes.length)throw Error('Invalid asphalt survey length')
 offset=4
 for(const n of sizes){
  visit(view,offset+8,n)
  offset+=8+6*n
 }
}

export function restoreAsphalt(bytes){
 // Only the current tile needs scratch space to interleave the planes.
 let p=new Uint8Array(0)
 asphaltTiles(bytes,(view,offset,n)=>{
  if(p.length<6*n)p=new Uint8Array(6*n)
  p.set(bytes.subarray(offset,offset+6*n))
  let x=0,z=0
  for(let i=0;i<n;i++){
   const at=offset+6*i
   const dx=p[i]|p[n+i]<<8,dz=p[2*n+i]|p[3*n+i]<<8
   const material=p[4*n+i]|p[5*n+i]<<8
   if(material&0x8000){
    if(!dx||dx>i||dz)throw Error('Invalid asphalt point reference')
    view.setUint32(at,view.getUint32(at-6*dx,true),true)
   }else{
    // Only literal points advance the two coordinate predictors.
    x=(x+((dx>>>1)^-(dx&1)))&65535
    z=(z+((dz>>>1)^-(dz&1)))&65535
    view.setUint16(at,x,true)
    view.setUint16(at+2,z,true)
   }
   view.setUint16(at+4,material&0x7fff,true)
  }
 })
 return bytes
}

// City JSON has many [x.x,z.z] pairs. Each zero byte in the literal stream
// stands for one pair, with its integer tenths stored in six delta planes.
// Recreate the exact ASCII spelling directly into the final byte array.
export function restoreCity(bytes,originalLength){
 if(!(bytes instanceof Uint8Array)||bytes.length<8)throw Error('Invalid city header')
 const header=new DataView(bytes.buffer,bytes.byteOffset,8)
 const size=header.getUint32(0,true),count=header.getUint32(4,true)
 const end=bytes.length-6*count,literals=end-8
 // A marker replaces between 9 and 19 bytes. Bound the allocation by
 // data actually received, even when called without a manifest length.
 if(!size||count>literals||size<literals+8*count||size>literals+18*count||
    (originalLength!==undefined&&size!==originalLength))throw Error('Invalid city length')
 const out=new Uint8Array(size)
 let p=0,point=0,x=0,z=0
 function delta(i){
  const code=bytes[i]|bytes[i+count]<<8|bytes[i+2*count]<<16
  return (code>>>1)^-(code&1)
 }
 function coordinate(value){
  if(value<0){out[p++]=45;value=-value}
  if(value>999999)throw Error('Invalid city coordinate')
  for(let place=100000;place>10;place/=10){
   if(value>=place)out[p++]=48+Math.floor(value/place)%10
  }
  out[p++]=48+Math.floor(value/10)%10
  out[p++]=46
  out[p++]=48+value%10
 }
 for(let i=8;i<end;i++){
  if(bytes[i]){out[p++]=bytes[i];continue}
  if(point>=count)throw Error('Unexpected city marker')
  x+=delta(end+point)
  z+=delta(end+3*count+point)
  point++
  out[p++]=91
  coordinate(x)
  out[p++]=44
  coordinate(z)
  out[p++]=93
 }
 if(point!==count||p!==size)throw Error('Incomplete city data')
 return out
}
