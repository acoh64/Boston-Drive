// Projecting clocks, the South Station pediment and Andrew's tower all
// tell the same local time as the weather controls and Central Square.
import * as T from 'three'
import {ink} from '../../panels.js'
import {brass,frame,bright} from './kit.js'
const {PI,sin,cos}=Math
const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
function dialArt(K,roman){
 return K.art.plate('dial '+roman,233,233,(c,w,h)=>{
  c.translate(w/2,h/2)
  const circle=(r,color)=>{
   c.beginPath();c.arc(0,0,r,0,2*PI);c.fillStyle=color;c.fill()
  }
  const text='#1d2826'
  circle(116,text)
  circle(112,'#fff9df')
  circle(91,text)
  circle(89,'#fff8e1')
  for(let j=0;j<60;j++){
   const bold=j%5===0
   c.fillStyle=text;c.fillRect(bold?-2.3:-1.2,-107,bold?4.6:2.4,bold?14:6)
   c.rotate(PI/30)
  }
  circle(54,text);circle(52,'#fcf1d5')
  for(let j=0;j<12;j++){
   const a=PI*j/6
   ink(c,roman?numerals[j]:String(j||12),71*sin(a),-71*cos(a),24,33,text,
    roman?'bold 26px Georgia, serif':'bold 27px Arial, sans-serif')
  }
 })
}
export function install(K,hands,color=0x151d1d){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color}),hands.length*2)
 mesh.name=K.stop.name+' · clock hands'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const update=clockwork(K.g,mesh,hands);K.tick.push(update)
 update()
 mesh.computeBoundingSphere()
 mesh.boundingSphere.radius+=Math.max(...hands.map(a=>a.r))
 K.detail.add(mesh)
}
function clockwork(g,mesh,hands){
 const matrix=new T.Matrix4()
 let last
 return ()=>{
  const hour=g.weather?.hour??14.75
  if(hour===last)return
  last=hour
  let i=0
  for(const {x,y,z,u,v,r} of hands)for(const minute of [false,true]){
   const a=hour*(minute?2*PI:PI/6)
   const L=(minute?1:.731)*r,d=(minute?.39:.246)*r
   const w=(minute?.047:.071)*r,t=.026*r,depth=(minute?.062:.025)*r
   matrix.set(
    u*cos(a)*w,u*sin(a)*L,-v*t,x+u*d*sin(a)-v*depth,
    -sin(a)*w,cos(a)*L,0,y+d*cos(a),
    v*cos(a)*w,v*sin(a)*L,u*t,z+v*d*sin(a)+u*depth,
    0,0,0,1
   )
   mesh.setMatrixAt(i++,matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
export function clocks(K,roman=true){
 const hands=[]
 const art=dialArt(K,roman)
 function face(f,a,h,b,r,iron=frame){
  const depth=r*.278
  const pt=(j,R,Z)=>f.p(a+r*R*sin(j*PI/20),h+r*R*cos(j*PI/20),b+depth*Z)
  const profile=[[1.182,-.137,iron],[1.219,.27,iron],[1.187,.491,iron],
   [1.156,.588,brass],[1.099,.622,iron],[1.039,.574,iron],[1.003,.451,bright]]
  for(let k=1;k<profile.length;k++){
   const [R,Z]=profile[k-1],[U,V,tint]=profile[k]
   for(let j=0;j<40;j++)K.T.poly([pt(j,R,Z),pt(j+1,R,Z),pt(j+1,U,V),pt(j,U,V)],tint)
  }
  const d=b+.16*r
  art(f,a,h-r,d,2*r,2*r)
  f.block(a,h-r*.067,d+r*.082,r*.137,r*.134,r*.034,brass)
  const [x,y,z]=f.p(a,h,d),[X,,Z]=f.p(a+1,h,d)
  hands.push({x,y,z,u:X-x,v:Z-z,r})
 }
 return {face,finish:()=>install(K,hands)}
}
