// Process only the already de-identified garage model. Each vertex
// stores a part id, so all the moving mechanical parts can share just
// two draws. The chase and detail views share one vertex buffer.
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {Matrix3,Matrix4,Vector3} from 'three'
import {MeshoptEncoder as E,MeshoptSimplifier as S} from 'meshoptimizer'
import {pieces} from '../cockpit/source.js'
import {joint,finish} from '../../coach/joint.js'

if(!process.argv[2])throw Error('Supply the cleaned Highlander master')
const file=resolve(process.argv[2])
const req=createRequire(file)
const {NodeIO}=req('@gltf-transform/core')
const {ALL_EXTENSIONS}=req('@gltf-transform/extensions')
const sharp=req('sharp')
const doc=await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(file)
const {sqrt,min,max,round,PI}=Math
const byte=x=>round(255*min(max(0,x),1))
const fixed=x=>{
 if(!Number.isFinite(x)||Math.abs(x)>32767)throw Error('Vertex out of range '+x)
 return round(x)
}
const paint={
 Bonnet:[0,0,1024,736],Hatch:[0,736,1024,608],Roof:[1112,0,936,1544],
 Fascia:[0,1616,1464,432],iron:[0,1344,272,272],alloy:[1520,1544,504,504]
}
const images=new Map()
function uvBox(mat){
 const tex=mat.getBaseColorTexture()
 if(!tex)return
 const name=tex.getName()
 const key=name.includes('Aluminum')?'alloy':name.includes('Receiver')?'iron':name
 const box=paint[key]
 if(!box)throw Error('Unexpected paint layer')
 images.set(key,mat)
 return box
}
function surface(m,wheel,part){
 const n=m.getName()
 if(n.includes('Demister'))return 'trim'
 if(n.includes('Privacy'))return 'tint'
 if(n.includes('moonroof'))return 'roof'
 if(n.includes('Solar'))return 'glass'
 if(n.includes('Fog'))return 'fog'
 if(n.includes('Turn |'))return 'amber'
 if(n.includes('patinated'))return 'lens'
 if(n.includes('Headlamp |'))return 'bulb'
 if(n.includes('Tail | ruby'))return 'ruby'
 if(n.includes('Tail | reflector'))return part==='H'?'lid':'tail'
 if(n.includes('Tail | clear'))return 'band'
 if(n.includes('worn finish'))return 'paint'
 if(n.includes('Scratch'))return 'rough'
 if(n==='mirror')return 'mirror'
 if(/Tire|Rubber/.test(n))return 'rubber'
 if(/Brakes/.test(n))return 'brake'
 if(m.getBaseColorTexture())return 'texture'
 if(wheel&&m.getMetallicFactor()>.7)return 'alloy'
 if(m.getMetallicFactor()>.7)return 'chrome'
 if(/202 enamel|Piano black/.test(n))return 'enamel'
 return 'trim'
}

const R=new Matrix4().makeRotationY(-PI/2),M=new Matrix4(),N=new Matrix3(),v=new Vector3()
const batches=[[],[]]
for(const q of doc.getRoot().listNodes()){
 const extra=q.getExtras(),b=extra.assembly
 if(!b||b==='cabin'||b==='lining')continue
 const parent=q.getParentNode()?.getExtras().joint
 M.fromArray(q.getWorldMatrix()).premultiply(R)
 N.getNormalMatrix(M)
 for(const p of q.getMesh()?.listPrimitives()||[]){
  const m=p.getMaterial(),name=m.getName()
  if(b==='roof'&&/^(Interior \||Cabin_)/.test(name))continue
  const wheel=extra.wheel_group
  const type=surface(m,wheel,parent)
  const part=wheel?wheel+(/Brackets|dull cast iron|guard/.test(name)?'_fix':''):
   b.startsWith('spring')?b:b==='rollglass'?parent+'_glass':parent||'shell'
  const id=joint.indexOf(part)
  if(id<0)throw Error('Unknown moving part '+part)
  const color=m.getBaseColorFactor(),rough=m.getRoughnessFactor(),metal=m.getMetallicFactor()
  const P=p.getAttribute('POSITION'),normal=p.getAttribute('NORMAL'),C=p.getAttribute('COLOR_0')
  const n=P.getCount(),U=p.getAttribute('TEXCOORD_0'),box=uvBox(m)
  const index=new Uint32Array(p.getIndices().getArray()),count=index.length
  const bytes=new Uint8Array(n*20),f=new Int16Array(bytes.buffer),u=new Uint16Array(bytes.buffer)
  const positions=new Float32Array(n*3),normals=new Float32Array(n*3)
  const read=[]
  for(let k=0;k<n;k++){
   v.fromArray(P.getElement(k,read)).applyMatrix4(M).toArray(positions,k*3)
   v.fromArray(normal.getElement(k,read)).applyNormalMatrix(N).toArray(normals,k*3)
   const t=k*20
   if(C)C.getElement(k,read)
   for(let i=0;i<3;i++){
    f[k*10+i]=fixed(positions[k*3+i]*12620)
    bytes[t+6+i]=round(normals[k*3+i]*127)
    bytes[t+10+i]=byte(sqrt(color[i]*(C?read[i]:1)))
   }
   bytes[t+9]=id;bytes[t+13]=finish[type]
   bytes[t+14]=byte(rough);bytes[t+15]=byte(metal)
   if(box){
    let [x,y]=U.getElement(k,read)
    if(box===paint.iron){x=(x-2)*.5;y=(y+7)*.5}
    if(x<-.001||y<-.001||x>1.001||y>1.001)throw Error('UV outside the clean atlas '+name)
    u[k*10+8]=round((box[0]+6+x*(box[2]-12))*65535/2048)
    u[k*10+9]=round((box[1]+6+y*(box[3]-12))*65535/2048)
   }
  }
  // Use the actual blade and arm islands. The broad cowl behind
  // them is also black but remains fixed under both pivots.
  if(name==='black'&&b==='body'&&part==='shell'){
   let found=0
   for(const island of pieces({pos:positions,index})){
    const {x,y,z,hi,lo}=island
    if(y<1.085||y>1.184||z>-.95||hi[0]-lo[0]>.62)continue
    const code=joint.indexOf(x<0?'leftblade':'rightblade')
    for(const i of island.ids)bytes[20*i+9]=code
    found++
   }
   if(found!==4)throw Error('Expected four connected Highlander blade parts')
  }
  const transparent=m.getAlphaMode()==='BLEND'
  batches[+transparent].push({type,n,count,bytes,index,positions,normals})
 }
}

await Promise.all([E.ready,S.ready])
const rows=[],chunks=[]
for(const [glass,items]of batches.entries()){
 const count=items.reduce((n,p)=>n+p.count,0),n=items.reduce((n,p)=>n+p.n,0)
 const all=new Uint8Array(n*20),index=new Uint32Array(count),far=new Uint32Array(count)
 let start=0,j=0,tail=0
 for(const a of items){
  all.set(a.bytes,start*20)
  for(let i=0;i<a.count;i++)index[j++]=a.index[i]+start
  const keep=['glass','roof','tint','mirror','paint','enamel','lens'].includes(a.type)
  const w=.00092
  const [short]=S.simplifyWithAttributes(a.index,a.positions,3,a.normals,3,[w,w,w],
   null,3*Math.floor(a.count*(keep?.29:.135)/3),keep?.00121:.00255,['ErrorAbsolute','Permissive'])
  for(let i=0;i<short.length;i++)far[tail++]=short[i]+start
  start+=a.n
 }
 const [order,k]=E.reorderMesh(index,true,false)
 const out=new Uint8Array(k*20)
 for(let i=0;i<n;i++)if(order[i]<k)out.set(all.subarray(i*20,i*20+20),20*order[i])
 for(let i=0;i<tail;i++)far[i]=order[far[i]]
 const vertices=E.encodeVertexBuffer(out,k,20)
 const encoded=E.encodeIndexBuffer(new Uint8Array(index.buffer),count,4)
 const lod=E.encodeIndexBuffer(new Uint8Array(far.buffer,0,tail*4),tail,4)
 chunks.push(vertices,encoded,lod)
 rows.push({glass,n:k,count,tail,v:vertices.length,i:encoded.length,l:lod.length})
}
async function sheet(kind){
 const parts=[],k=kind?2:1
 for(const [key,m]of images){
  const t=kind?m.getMetallicRoughnessTexture():m.getBaseColorTexture()
  if(!t)continue
  const [x,y,w,h]=paint[key]
  const width=w/k,height=h/k,pad=6/k
  const tile=key==='iron'?2:1
  const patch=await sharp(t.getImage()).resize((width-2*pad)/tile,(height-2*pad)/tile,{fit:'fill'}).png().toBuffer()
  const data=await sharp(patch).extend({bottom:(height-2*pad)*(1-1/tile),right:(width-2*pad)*(1-1/tile),left:0,top:0,extendWith:'repeat'}).png().toBuffer()
  const expanded=await sharp(data)
   .extend({top:pad,left:pad,bottom:pad,right:pad,extendWith:'copy'}).png().toBuffer()
  parts.push({input:expanded,left:x/k,top:y/k})
 }
 return sharp({create:{width:2048/k,height:2048/k,channels:3,background:kind?'#ff54ff':'#1b1b1f'}})
  .composite(parts).webp({quality:kind?89:93}).toBuffer()
}
const ink=await sheet(0),rough=await sheet(1)
const metadata=Buffer.from(JSON.stringify({version:1,rows,ink:ink.length,rough:rough.length}))
const table=Buffer.alloc(4)
table.writeUInt32LE(metadata.length)
const buf=Buffer.concat([table,metadata,...chunks,ink,rough])
console.log('Exterior',rows,'\n',buf.length,'bytes,',ink.length+rough.length,'in material maps')
writeFileSync('dist/coach.bin',buf)
