// A separate silent walking tour. Both reels start at the outdoor carts.
// Each camera mark is eye (a, height, depth), target (a, height, depth)
// and vertical field of view. Distances use the shop’s local metres.
export const stops=[
 ['West',88,'West Street',
  [2.62,3.28,-10.04,1.72,5.54,0.44,66],[5.85,3.112,-9.631,2.49,5.337,0.381,65]],
 ['Pencil',78,'The pencil & hanging sign',
  [9.08,2.248,-3.907,1.418,4.161,0.43,54],[7.232,1.994,-3.279,0.811,4.302,0.29,58]],
 ['Five',63,'Five-dollar books',
  [8.51,1.42,-0.64,7.48,1.03,0.91,42],[7.72,1.23,-0.54,7.47,1.05,0.91,40]],
 ['Sale',91,'The outdoor sale lot',
  [9.36,1.52,-2.21,9.48,1.8,7.31,69],[9.03,1.427,4.38,8.46,1.08,8.41,65]],
 ['Welcome',111,'No. 9',
  [-1.505,1.53,-2.717,-1.545,1.52,2.8,62],[-1.41,1.456,2.421,-0.449,1.275,7.316,64]],
 ['New',77,'New arrivals',
  [-1.491,1.549,2.236,1.244,1.21,3.355,54],[-1.412,1.255,3.313,1.52,1.33,3.51,52]],
 ['Fiction',66,'Fiction',
  [-1.571,1.586,4.87,-1.241,1.337,7.283,63],[-1.547,1.535,8.067,-1.615,1.241,10.741,58]],
 ['Stairs',75,'The print gallery',
  [-4.101,1.48,10.67,-4.74,3.11,13.916,69],[-4.028,3.197,14.06,-4.86,4.826,17.22,62]],
 ['Atlas',78,'Maps & prints',
  [-0.648,5.23,3.37,0.225,5.141,1.491,55],[0.26,5.204,3.373,0.206,5.132,1.441,53]],
 ['Rare',81,'Rare Book Room',
  [-0.92,9.04,8.944,0,8.72,5.98,54],[0.44,8.914,7.533,0.075,8.71,5.99,51]],
 ['Windows',99,'West Street after dark',
  [8.992,1.917,-3.451,2.159,3.103,0.292,67],[11.134,2.01,-4.677,4.083,3.226,1.71,66]]
]
const parts={street:stops.slice(0,-1),windows:stops.slice(-1)}
export const tour=Object.fromEntries(Object.entries(parts).map(([id,p])=>[
 id,['?season=fall&time='+(id==='street'?15.4:21.4)+'#enter=brattle/yard',p.reduce((n,s)=>n+s[1],0)/30]
]))
export function sample(id){
 if(!Object.hasOwn(parts,id))return
 let i=0
 return parts[id].flatMap(([,n])=>{
  const start=i
  i+=n
  return [start,start+Math.floor(n/2),i-1]
 })
}
export async function record(ctx,unit,send,lerp,step){
 const {renderer,canvas,g,cam,rooms}=ctx,q=rooms.room,foot=g.onFoot
 const {name,proof,selected}=window.film
 const gl=renderer.getContext()
 if(!q||q.id!=='brattle'||!foot)throw Error('Expected the book shop at 9 West St')
 const records=[]
 let i=0
 for(const [id,frames,,inPoint,outPoint] of parts[name]){
  for(let n=0;n<frames;n++,i++){
   const u=n/(frames-1)
   const [A,H,D,X,Y,Z,F]=lerp(inPoint,outPoint,u-.16*Math.sin(2*Math.PI*u)/(2*Math.PI))
   const eye=q.world(A,D),look=q.world(X,Z)
   const level=id==='Rare'?2:id==='Atlas'||id==='Stairs'&&D>=14.27?1:0
   const pawn=q.world(A,Math.max(D,-1.97))
   Object.assign(foot,pawn,{level})
   unit.lens=()=>{
    cam.near=.044;cam.fov=F
    cam.position.set(eye.x,q.y+H,eye.z)
    cam.lookAt(look.x,q.y+Y,look.z)
    cam.updateProjectionMatrix()
   }
   if(!i){
    for(let tick=0;tick<32;tick++){unit.show=tick>=29;step()}
   }
   unit.show=selected.includes(i)
   step()
   if(!unit.show)continue
   if(gl.isContextLost())throw Error('Graphics device lost')
   const frame=Uint8Array.fromBase64(canvas.toDataURL(proof?'image/jpeg':'image/png',.97).split(',')[1])
   records.push({id,i,eye:cam.position.toArray(),fov:cam.fov})
   await send('frame',frame,i)
  }
 }
 const next=await send('done',JSON.stringify({records}))
 if(next)location.replace('./?previous='+name+(next.startsWith('?')?'&'+next.slice(1):next))
}
