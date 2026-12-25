import {aprons} from './aprons.js'

// Append to the existing municipal ground buffers. Sharing one material
// and coordinate frame keeps the brick courses and wear continuous. These
// infills sit a centimetre below the survey and use its stairwell cuts.
export function connectShops(tiles){
 const grouped=new Map(tiles.map(t=>[t.x+' '+t.z,t]))
 for(const [x,z,patch] of aprons){
  let t=grouped.get(x+' '+z)
  if(!t){
   t={x,z,N:0,v:new Int16Array(0)}
   tiles.push(t)
  }
  const n=t.N+patch.length*3/7
  const v=new Int16Array(3*n)
  v.set(t.v)
  let p=t.v.length
  for(let i=0;i<patch.length;i+=7){
   for(let j=1;j<7;j+=2){
    v[p++]=patch[i+j]
    v[p++]=patch[i+j+1]
    v[p++]=patch[i]
   }
  }
  t.N=n;t.v=v
 }
}
