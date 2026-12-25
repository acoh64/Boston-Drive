// Bridge and ramp builders sample smooth profiles at intervals and raise
// the asphalt above the structure. The resulting triangles can differ from
// the physics profile by several centimetres, especially around landings.
// Index only those road faces, once, and only within their own deck.
const tiles=new WeakMap()
const cell=v=>Math.floor(v/12)
const key=(i,j)=>i+j*4096

export function recordPavement(deck,points){
 let grid=tiles.get(deck)
 if(!grid){
  grid=new Map()
  tiles.set(deck,grid)
  deck.pavementHeight=(x,z)=>sample(deck,grid,x,z)??deck.height(x,z)
  deck.pavementHeight.contains=(x,z)=>sample(deck,grid,x,z)!==undefined
  deck.pavementHeight.faces=(x,z,r,found)=>{
   found.clear()
   for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
    const list=grid.get(key(i,j))
    if(list)for(const panel of list)found.add(panel)
   }
  }
 }
 // Match the Float32 positions and diagonal used by architectural.batch.
 const q=new Float32Array(12)
 for(let i=0;i<4;i++)q.set(points[i],3*i)
 const left=cell(Math.min(q[0],q[3],q[6],q[9])),right=cell(Math.max(q[0],q[3],q[6],q[9]))
 const top=cell(Math.min(q[2],q[5],q[8],q[11])),bottom=cell(Math.max(q[2],q[5],q[8],q[11]))
 for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
  const id=key(i,j)
  if(!grid.has(id))grid.set(id,[])
  grid.get(id).push(q)
 }
}

function sample(deck,grid,x,z){
 const faces=grid.get(key(cell(x),cell(z)))
 let y
 if(faces)for(const q of faces){
  const dx=x-q[0],dz=z-q[2],ax=q[6]-q[0],az=q[8]-q[2]
  for(let k=3;k<=9;k+=6){
   const bx=q[k]-q[0],bz=q[k+2]-q[2],det=ax*bz-az*bx
   if(Math.abs(det)<1e-8)continue
   const u=(dx*bz-dz*bx)/det,v=(ax*dz-az*dx)/det
   if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue
   const h=q[1]+u*(q[7]-q[1])+v*(q[k+1]-q[1])
   // Favor the upper skin at a merge. If arms cross at different
   // elevations, keep the one closest to the active driving level.
   if(y===undefined)y=h
   else if(Math.abs(h-y)<.1)y=Math.max(h,y)
   else{
    const base=deck.height(x,z)
    if(Math.abs(h-base)<Math.abs(y-base))y=h
   }
   break
  }
 }
 return y
}

export function vehicleSurface({over,driveHeight}){
 return over&&over.height===driveHeight&&over.pavementHeight||driveHeight
}
