import * as T from 'three'
import cage from './cage.json' with {type:'json'}

// One Catmull-Clark pass in grip space. Use the same weights for position,
// colour and thumb influence so that the release never exposes a seam.
function read(encoded,Type=Uint8Array){
 const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))
 return new Type(bytes.buffer)
}
export function* surface(){
 const p=read(cage.points,Int16Array),faces=read(cage.quads,Uint16Array)
 const pigment=read(cage.pigment),thumb=read(cage.thumb)
 const n=thumb.length,f=faces.length/4
 const edge=new Map(),centres=[],valence=new Uint8Array(n),total=n+f
 const rows=new Float32Array((total+faces.length)*7)
 const index=[],boundary=new Set()
 for(let i=0;i<n;i++){
  for(let k=0;k<3;k++){
   rows[7*i+k]=p[3*i+k]/100
   rows[7*i+k+3]=pigment[3*i+k]
  }
  rows[7*i+6]=thumb[i]/255
 }
 const add=(array,i,j,w)=>{
  for(let k=0;k<7;k++)array[i*7+k]+=rows[j*7+k]*w
 }
 const sum=new Float32Array(n*7)
 for(let i=0;i<f;i++){
  for(let k=0;k<4;k++)add(rows,n+i,faces[i*4+k],.25)
  for(let k=0;k<4;k++){
   const a=faces[i*4+k],b=faces[i*4+(k+1)%4]
   const key=a<b?a*n+b:b*n+a
   let id=edge.get(key)
   if(id===undefined){
    id=total+edge.size
    edge.set(key,id)
    add(rows,id,a,.25);add(rows,id,b,.25)
    boundary.add(key)
   }else boundary.delete(key)
   add(rows,id,n+i,.25)
   centres.push(id)
   add(sum,a,a,1);add(sum,a,b,1);add(sum,a,n+i,1);valence[a]++
  }
 }
 yield
 // The only open loop is the end inside the sleeve.
 for(const key of boundary){
  const a=Math.floor(key/n),b=key%n,id=edge.get(key)
  valence[a]=valence[b]=0
  for(let k=0;k<7;k++)rows[id*7+k]=.5*(rows[a*7+k]+rows[b*7+k])
 }
 for(let i=0;i<n;i++){
  const degree=valence[i]
  if(!degree)continue
  for(let k=7*i;k<7*i+7;k++)rows[k]=(sum[k]/degree+(degree-3)*rows[k])/degree
 }
 const length=total+edge.size,points=new Float32Array(length*3)
 const shade=new Float32Array(length*3),pad=new Float32Array(length)
 for(let i=0;i<length;i++){
  for(let k=0;k<3;k++){
   points[i*3+k]=rows[i*7+k]
   shade[i*3+k]=rows[i*7+k+3]
  }
  pad[i]=rows[i*7+6]
 }
 for(let i=0;i<f;i++)for(let k=0;k<4;k++){
  const a=faces[i*4+k],b=centres[i*4+k],c=n+i,d=centres[i*4+(k+3)%4]
  index.push(a,b,c,a,c,d)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(points,3))
 geo.setIndex(index)
 return {geo,shade,pad}
}
