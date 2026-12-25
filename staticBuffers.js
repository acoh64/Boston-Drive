import * as T from 'three'
import {drape} from './relief.js'

// Upload once to the single game renderer. Only immutable, non-raycast
// geometry is eligible. Rebuild the scene after WebGL context loss.
function dropArray(){this.array=null}
export function staticGeometry(geometry){
 if(!geometry.boundingBox)geometry.computeBoundingBox()
 if(!geometry.boundingSphere)geometry.computeBoundingSphere()
 for(const attr of Object.values(geometry.attributes)){
  if(!attr.isInterleavedBufferAttribute)attr.onUpload(dropArray)
 }
 geometry.index?.onUpload(dropArray)
 return geometry
}

// Release the backing store explicitly. On WebKit a detached canvas may
// otherwise still count against the page's canvas budget until the next GC.
export function releaseCanvas(canvas){
 if(canvas?.width)canvas.width=0
}
function afterUpload(map){
 releaseCanvas(map.image)
 map.onUpdate=null
}
export function staticTexture(map){
 // Do not use for editable maps, cloned sources or environment textures.
 if(map?.isCanvasTexture&&!map.onUpdate)map.onUpdate=afterUpload
 return map
}

// A single shoreline tile can exceed 250,000 vertices. Count the clipped
// polygons once, then write straight into the final GPU upload buffers.
// This avoids growing several large arrays of JS numbers and copying each.
export function drapedGeometry(visit,height,{x=0,z=0,lift=0,tile=0,level,colors}){
 let count=0,size=0
 visit(drape((p,n)=>{count+=n/2;size+=3*(n/2-2)},level))
 const geo=new T.BufferGeometry()
 function attr(name,Type,width,norm=false){
  const array=new Type(width*count)
  geo.setAttribute(name,new T.BufferAttribute(array,width,norm))
  return array
 }
 const pos=attr('position',Float32Array,3)
 const uv=tile&&attr('uv',Float32Array,2)
 const col=colors&&attr('color',Uint8Array,3,true)
 const code=colors&&attr('surface',Uint8Array,1)
 const idx=count>65535?new Uint32Array(size):new Uint16Array(size)
 let vertex=0,index=0,kind=0
 const split=drape((p,n)=>{
  const base=vertex,c=colors&&colors[kind],dy=colors?lift[kind]:lift
  for(let i=0;i<n;i+=2){
   const X=p[i],Z=p[i+1],a=vertex*3
   pos[a]=X-x;pos[a+1]=height(X,Z)+dy;pos[a+2]=Z-z
   if(uv){
    uv[vertex*2]=(X-x)/tile;uv[vertex*2+1]=(Z-z)/tile
   }
   if(c){
    col[a]=255*c.r;col[a+1]=255*c.g;col[a+2]=255*c.b
    code[vertex]=kind
   }
   if(i>=4){
    idx[index++]=base;idx[index++]=vertex-1;idx[index++]=vertex
   }
   vertex++
  }
 },level)
 visit(colors?(a,b,c,d,e,f,k)=>{kind=k;split(a,b,c,d,e,f)}:split)
 geo.setIndex(new T.BufferAttribute(idx,1))
 return geo
}

// A landmark's painted signs can sit outside the camera for an entire
// session. Keep their original pixels in a lossless, browser-managed image
// on small devices so the canvas store can go away even *before* upload.
// Encode one sheet at a time. No new request or change to sampler settings.
async function packSheet(map){
 const canvas=map.image
 if(!canvas.toBlob)return
 let url
 try{
  const png=await new Promise(done=>canvas.toBlob(done,'image/png'))
  if(!png)return
  url=URL.createObjectURL(png)
  const image=new Image()
  const ok=await new Promise(done=>{
   image.onload=()=>done(true)
   image.onerror=()=>done(false)
   image.src=url
  })
  image.onload=image.onerror=null
  if(!ok||image.naturalWidth!==canvas.width||image.naturalHeight!==canvas.height)return
  map.image=image
  map.needsUpdate=true
  releaseCanvas(canvas)
  // The app uses one context. Once uploaded, the decoded PNG and compressed
  // data can both go. Leave the empty source in place for Three's type checks.
  map.onUpdate=()=>{map.onUpdate=null;map.image=canvas}
 }catch{
  // A blocked blob URL or unsupported encoder leaves the artwork intact.
 }finally{
  if(url)URL.revokeObjectURL(url)
 }
}

// Only call after the landmark builder has finished painting its atlas.
// The shared finishes map is managed separately by the renderer.
export async function sealArtwork(objects,shared,compact){
 const maps=new Set()
 for(const obj of objects)obj.traverse(mesh=>{
  const map=mesh.material?.map
  if(map?.isCanvasTexture&&map!==shared&&!map.onUpdate)maps.add(map)
 })
 for(const map of maps){
  staticTexture(map)
  if(compact&&map.image.width*map.image.height>=512*1024)await packSheet(map)
 }
}
// Keep the vertex buffers and all shading shared. Partition only triangle
// indices so even a shadow camera can cull the far end of a long block.
// Use on solid, static, single-material geometry with a shared lifetime.
export function streetsideCells(mesh,span=32){
 const geo=mesh.geometry,idx=geo.index?.array,pos=geo.attributes.position.array
 if(!idx||idx.length<66000||mesh.material?.transparent)return [mesh]
 if(!geo.boundingBox)geo.computeBoundingBox()
 const b=geo.boundingBox
 const nx=Math.ceil((b.max.x-b.min.x)/span),nz=Math.ceil((b.max.z-b.min.z)/span)
 if(nx<=1&&nz<=1)return [mesh]
 const dx=(b.max.x+b.min.x-span*nx)*.5,dz=(b.max.z+b.min.z-span*nz)*.5
 const n=idx.length,grid=new Map(),bin=new Uint16Array(n/3)
 const groups=[]
 for(let i=0;i<n;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
  const x=(pos[a]+pos[b]+pos[c])/3,z=(pos[a+2]+pos[b+2]+pos[c+2])/3
  const key=Math.floor((x-dx)/span)+Math.floor((z-dz)/span)*(nx+1)
  let q=grid.get(key)
  if(!q){
   q={id:groups.length,count:0,lo:0,box:new T.Box3()}
   groups.push(q);grid.set(key,q)
  }
  bin[i/3]=q.id
  q.count+=3
 }
 if(groups.length<2)return [mesh]
 for(const g of groups)g.array=new idx.constructor(g.count)
 const point=new T.Vector3()
 for(let i=0;i<n;i+=3){
  const g=groups[bin[i/3]]
  for(let j=0;j<3;j++){
   const k=idx[i+j]
   g.array[g.lo++]=k
   // Include every corner even if a canopy crosses a cell boundary.
   g.box.expandByPoint(point.fromArray(pos,k*3))
  }
 }
 return groups.map(({box,array})=>{
  const cell=new T.BufferGeometry()
  cell.attributes={...geo.attributes}
  cell.setIndex(new T.BufferAttribute(array,1))
  cell.boundingBox=box
  cell.boundingSphere=box.getBoundingSphere(new T.Sphere())
  const m=mesh.clone(false)
  m.geometry=cell
  return m
 })
}
