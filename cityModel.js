// City of Boston Planning and Cambridge GIS. The binary is derived from
// municipal public models. It contains geometry and appearance fields only.
// Preserve map array positions for all existing hand-built destinations.
import * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {staticGeometry} from './staticBuffers.js'
import {cityFinish} from './cityFinish.js'
import {joinery} from './joinery.js'
import {cutShops} from './shops/recess.js'
const {floor,round,min,max,hypot}=Math

export async function urbanLayer(read){
 const [bytes]=await Promise.all([read('metro.bin'),MeshoptDecoder.ready])
 return new Uint8Array(bytes)[0]===31
  ?new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :bytes
}

export function mergeModels(data,stores,buffer){
 if(!buffer)return []
 const bytes=new DataView(buffer)
 const length=bytes.getUint32(0,true)
 const info=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length)))
 if(info.v!==5||data.buildings.length!==info.original)throw Error('Mismatched street and building surveys')
 for(const i of info.retired)data.buildings[i].retired=true
 const blocks=new Map()
 // Separating high and low coordinate bytes makes repeated heights,
 // pitches and wall types inexpensive to transfer. Decode once on load.
 let at=4+length
 function unpack(i,width,Type=Int16Array){
  const n=info.bytes[i]/(width*2),p=new Uint8Array(buffer,at,info.bytes[i])
  const a=new Type(width*n)
  at+=p.length
  for(let k=0;k<width;k++){
   const b=k*n*2
   for(let j=0;j<n;j++)a[j*width+k]=p[b+j]|(p[b+n+j]<<8)
  }
  return a
 }
 const header=unpack(0,12),verts=unpack(1,3)
 let pointer=at
 at+=info.bytes[2]
 const panels=unpack(3,1,Uint16Array),walls=unpack(4,8),rings=unpack(5,1)
 if(at!==buffer.byteLength)throw Error('Invalid city survey length')
 let vertex=0,face=0,plane=0,pt=0,chunk,idx=0,start
 for(let j=0;j<info.count;j++){
  const [X,Z,ground,top,rise,type,seed,nv,nf,nw,np]=header.subarray(j*12,j*12+11)
  const r={X,Z,ground:ground*.01,top:top*.01,step:rise*.01,type,seed,nv,nf,nw,
   id:data.buildings.length,verts:verts.subarray(vertex*3,(vertex+nv)*3)}
  if(!chunk||idx===chunk.length){
   const len=bytes.getUint32(pointer,true),count=bytes.getUint32(pointer+4,true)
   chunk=new Uint16Array(count)
   MeshoptDecoder.decodeIndexBuffer(new Uint8Array(chunk.buffer),count,2,new Uint8Array(buffer,pointer+8,len))
   start=vertex;idx=0;pointer+=8+len
  }
  r.faces=chunk.subarray(idx,idx+3*nf)
  for(let i=0;i<r.faces.length;i++)r.faces[i]-=vertex-start
  r.panels=panels.subarray(face,face+nf)
  r.walls=walls.subarray(plane*8,(plane+nw)*8)
  vertex+=nv;face+=nf;plane+=nw;idx+=3*nf
  const key=floor(X/144)*10000+floor(Z/144)
  if(!blocks.has(key))blocks.set(key,{key,l:Infinity,t:Infinity,r:-Infinity,b:-Infinity,rows:[],facets:0,nv:0,shell:null,trim:null})
  const block=blocks.get(key)
  block.rows.push(r);block.facets+=nf;block.nv+=nv
  for(let k=0;k<np;k++){
   const count=rings[pt++],p=[]
   for(let i=0;i<count;i++){
    const a=(X*10+rings[pt++])/10,b=(Z*10+rings[pt++])/10
    p.push([a,b])
    block.l=min(block.l,a);block.r=max(block.r,a)
    block.t=min(block.t,b);block.b=max(block.b,b)
   }
   data.buildings.push({p,h:max(2.35,r.top-r.ground),handBuilt:true,model:j})
  }

 }
 if(pt!==rings.length||face!==panels.length||plane*8!==walls.length||vertex*3!==verts.length)throw Error('Invalid survey count')
 data.buildings.push(...info.extra)
 for(const [index,id,x,z,X,Z] of info.shops){
  const row=stores.rows[index],b=data.buildings[id]
  if(!data.buildings[row[3]].retired||!b)throw Error('Mismatched shop survey')
  // Retain the original survey id for the hand-drawn street details.
  row.prior=row[3];row.splice(3,5,id,x,z,X,Z)
  stores.keys[id]=[...b.p[0],b.p.length]
 }
 for(const i of info.retired)delete stores.keys[i]
 return [...blocks.values()]
}

// In the close mesh every corner carries the dimensions of its real wall.
// Across the river use the same geometry indexed, with a cheaper finish.
// No new geometry or material is allocated while moving within a cell.
function bank(geometry,name,width,count,Type){
 const array=new Type(width*count)
 geometry.setAttribute(name,new T.BufferAttribute(array,width))
 return array
}
// Photogrammetry sometimes groups separated bays or a sloping gable into
// one coplanar surface. Find the actual eave at both ends. Do not attach a
// single physical cornice across the air between two different houses.
function rooflines(r){
 const {panels,faces,verts:v,walls}=r
 const left=new Int16Array(r.nw),right=new Int16Array(r.nw)
 const area=new Float32Array(r.nw)
 for(let i=0;i<r.nf;i++){
  const k=panels[i]-1,j=k*8
  if(k<0||!(walls[j+7]&1))continue
  let f=3*i
  const a=3*faces[f],b=3*faces[f+1],c=3*faces[f+2]
  const h=v[b+1]-v[a+1],l=v[c+1]-v[a+1]
  const dx=(v[b]-v[a])*l-(v[c]-v[a])*h,dz=(v[b+2]-v[a+2])*l-(v[c+2]-v[a+2])*h
  area[k]+=.0002*Math.sqrt(dx*dx+dz*dz)
  for(let m=0;m<3;m++){
   const q=3*faces[f+m]
   const ax=v[q]-walls[j],az=v[q+2]-walls[j+1],bx=v[q]-walls[j+2],bz=v[q+2]-walls[j+3]
   if(ax*ax+az*az<100)left[k]=max(v[q+1],left[k])
   if(bx*bx+bz*bz<100)right[k]=max(v[q+1],right[k])
  }
 }
 // Reuse two previously unused bits of wall metadata. Keep the source
 // vertices intact for the real slope, dormer or sawtooth roof.
 for(let k=0;k<r.nw;k++){
  const i=k*8
  if(!(walls[i+7]&1))continue
  const w=hypot(walls[i]-walls[i+2],walls[i+1]-walls[i+3])*.02
  const top=walls[i+5],eave=min(left[k],right[k]),lower=walls[i+4]
  const coverage=area[k]/max(.01,w*(top-lower)*.02)
  if(coverage<.91||top-eave>9)walls[i+7]|=4
  if(coverage<.79)walls[i+7]|=8
  if(eave>lower+132&&eave>walls[i+6]*.5+140&&top-eave>11&&coverage>.70)walls[i+5]=eave
 }
 r.eaves=true
}
export function wallPhase(r,k){
 if(!r.eaves)rooflines(r)
 const a=r.walls,i=k*8
 const x=a[i]*.02,z=a[i+1]*.02,dx=(a[i+2]-a[i])*.02,dz=(a[i+3]-a[i+1])*.02
 const w=hypot(dx,dz)||.01
 const u=dx/w,v=dz/w,datum=a[i+6]*.01,high=a[i+5]*.02,low=a[i+4]*.02,flags=a[i+7]
 let t=r.type
 if(t===22){
  if(high>204)t=22
  else if(high>110)t=x<-10?9:10
  else t=x>180?10:9
 }
 if(t===19||t===20){
  // Both survey models include more than one building.
  const along=(r.X+x+dx*.5+192.8)*.93924-(r.Z+z+dz*.5-434.4)*.3433
  if(t===19&&along< -72)t=1
  if(t===20&&along< -105)t=27
 }
 const classic=t<9||t===23||t===25
 const church=t===14||t===15||t===18||t===19
 const glass=t===10||t===11||t===12||t===21||t===22
 const floorPitch=t===27?6.5:t===20?7.05:t===21?4.04:t===22?4.21:r.step
 const base=low>datum+1.86?low:datum
 const h=high-base
 const levels=max(1,round((h-.26)/floorPitch))
 const rise=h>2.81&&classic&&h<39?max(2.73,min(4.72,(h-.23)/levels)):floorPitch
 const pitch=t===20?5.38:church?4.3:t===21?1.54:glass?1.64:t===4?3.02:t===28?2.41:t===9?2.54:t===13||t===16?4.04:classic?2.62:2.92
 const bays=r.entries?.[k]?.n||max(1,round(w/pitch)),tile=w/bays
 const plain=w<(glass?.93:1.39)||h<2.27||t===17||t===18||t===19||t===20||t===27||t===24
 return {x,z,u,v,w,base,high,datum,low,h,flags,type:t,levels,bays,tile,rise,plain,entry:r.entries?.[k]}
}

export function modelGeometry(block,close){
 if(close)cutShops(block)
 const geo=new T.BufferGeometry(),n=close?block.cutSize*3:block.nv
 const p=bank(geo,'position',3,n,Float32Array)
 const wall=bank(geo,'wall',4,n,Int16Array)
 const uv=close&&bank(geo,'bay',4,n,Int16Array)
 const index=close?null:new (n>65535?Uint32Array:Uint16Array)(block.facets*3)
 let t=0,j=0
 for(const r of block.rows){
  if(close&&r.rebuilt)continue
  const {seed,X,Z,nv,type}=r
  const {verts:v,faces:f,panels,nf}=(close&&r.cutGeo)||r
  if(!close){
   for(let k=0;k<3*nf;k++)index[j++]=t+f[k]
   for(let k=0;k<nv;k++,t++){
    p[t*3]=X+v[k*3]*.02;p[t*3+1]=v[k*3+1]*.02;p[t*3+2]=Z+v[k*3+2]*.02
    wall[t*4]=type;wall[t*4+1]=seed;wall[t*4+2]=round(r.ground*100);wall[t*4+3]=round(r.step*100)
   }
   continue
  }
  const planes=[]
  for(let i=0;i<r.nw;i++)planes.push(wallPhase(r,i))
  for(let i=0;i<nf;i++){
   // Open the west porch behind Trinity’s three deep archways.
   if(type===18&&panels[i]===125)continue
   const a=planes[panels[i]-1]
   const base=a?a.base:r.ground,high=a?a.high:r.top
   const w=a&&!a.plain?round(a.tile*100):0,clad=a?a.type:panels[i]===65535?29:type,rise=a?a.rise:r.step
   for(let k=0;k<3;k++,t++){
    const m=f[i*3+k]*3,dx=v[m]*.02,y=v[m+1]*.02,dz=v[m+2]*.02
    p[t*3]=X+dx;p[t*3+1]=y;p[t*3+2]=Z+dz
    wall[t*4]=clad;wall[t*4+1]=seed;wall[t*4+2]=round(base*100);wall[t*4+3]=round(rise*100)
    uv[t*4]=a?round(((dx-a.x)*a.u+(dz-a.z)*a.v)*50):0
    uv[t*4+1]=w;uv[t*4+2]=round(high*100);uv[t*4+3]=a?.entry?-(a.entry.slot+1):0
   }
  }
 }
 if(index)geo.setIndex(new T.BufferAttribute(index,1))
 else if(t<n){
  geo.setDrawRange(0,t)
  for(let i=t;i<n;i++)p.set(p.subarray(0,3),3*i)
 }
 return staticGeometry(geo)
}
export function buildSurvey(scene,blocks,g,atlas){
 if(!blocks.length)return
 const near=cityFinish(true,g.houses?.windows),far=cityFinish(false),lod=new T.LOD()
 lod.name='Surveyed architecture | Boston and Cambridge'
 const add=o=>{lod.add(o);o.updateMatrixWorld(true)}
 const dispose=o=>{lod.remove(o);o.traverse(n=>n.geometry?.dispose())}
 let lastX=1e6,lastZ=1e6
 lod.update=function(camera){
  const m=camera.matrixWorld.elements,x=m[12],z=m[14]
  if((lastX-x)**2+(lastZ-z)**2<6**2)return
  lastX=x;lastZ=z
  for(const b of blocks){
   if(!b.rows.length)continue
   const d=max(0,b.l-x,x-b.r)**2+max(0,b.t-z,z-b.b)**2
   const close=d<(b.close?389:325)**2
   if(b.trim&&d>159**2){dispose(b.trim);b.trim=null}
   if(b.shell&&(d>1510**2||b.close!==close)){dispose(b.shell);b.shell=null}
   if(!b.shell&&d<1360**2){
    const geo=modelGeometry(b,close)
    b.shell=new T.Mesh(geo,close?near:far)
    b.shell.name='Survey | '+b.key+(close?' | Street':' | Skyline')
    b.shell.receiveShadow=close||!!g.solar;b.shell.castShadow=b.close=close
    b.shell.userData.sunCaster=3
    add(b.shell)
   }
   if(!b.trim&&!b.none&&d<108**2){
    b.trim=joinery(b.rows,g,atlas)
    if(b.trim)add(b.trim)
    else b.none=true
   }
   if(b.trim)b.trim.visible=d<124**2
  }
 }
 scene.add(lod)
 return lod
}
