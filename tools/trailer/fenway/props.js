import {T,PI,cos,sin,max,tau,v,group,material,add,oval,lathe,paint,cord,navy,scarlet} from './model.js'
import {basis,ball,ballRadius,barrel} from './flight.js'

function baseball(root){
 const pearl=group(root,'Game ball')
 oval(pearl,material(0xfffbea,{emissive:0x847c68} ),[0,0,0],[ballRadius,ballRadius,ballRadius])
 const leather=material(0x941d25)
 const seam=a=>v(cos(a)+.386*cos(3*a),sin(a)-.386*sin(3*a),1.241*sin(2*a)).setLength(ballRadius)
 cord(pearl,0xbd7765,Array.from({length:160},(_,i)=>seam(i*tau/160).toArray()),.0004,true)
 for(let j=0;j<108;j++){
  const a=j*tau/108,q=seam(a)
  const across=seam(a+.02).sub(q).cross(q).setLength(.0033)
  const tip=seam(a+.019)
  cord(pearl,leather,[tip.clone().sub(across).setLength(ballRadius).toArray(),q.toArray(),tip.clone().add(across).setLength(ballRadius).toArray()],.00049)
 }
 return t=>{
  pearl.position.copy(ball(t));pearl.rotation.set(t*(t<0?-214:208),t*47,.37)
  pearl.visible=t>-.455
 }
}
function lumber(root){
 const shaft=group(root,'Maple 34')
 const grain=paint(256,1024,(c,w,h)=>{
  c.fillStyle='#e2ae6a';c.fillRect(0,0,w,h)
  for(let i=0;i<76;i++){
   c.strokeStyle=i%3?'#6e34132a':'#ffecbb40'
   c.lineWidth=i%4+1
   c.beginPath()
   for(let j=0;j<=64;j++)c.lineTo(w*i/76+7*sin(i*.146+5*j/64)+3*sin(j*.41),j*16)
   c.stroke()
  }
 })
 const timber=material(0xffffff,{map:grain,roughness:.435})
 lathe(shaft,'Hard maple',timber,[
  [-.136,0],[-.136,.021],[-.132,.027],[-.122,.028],[-.117,.024],[-.111,.016],[-.103,.0136],
  [.142,.0136],[.265,.0151],[.361,.019],[.439,.025],[.522,.031],
  [.547,barrel],[.698,barrel],[.714,.031],[.722,.027],[.724,.019],[.714,.017],[.71,0]
 ],56)
 lathe(shaft,'Grip',navy,[[-.111,.0147],[.142,.0147]])
 for(const y of [.145,.149,.158])lathe(shaft,'Tape',scarlet,[[y,.0146],[y+.003,.0146]])
 for(const y of [.378,.391,.416]){
  const r=.021+(y-.378)*.078
  lathe(shaft,'Turned ring',0x512d1b,[[y,r],[y+.008,r+.0008]])
 }
 return p=>{
  shaft.position.copy(p.grip)
  const x=p.sides[0].heel
  shaft.quaternion.copy(basis(x,p.bat,x.clone().cross(p.bat)))
 }
}

// Tiny grains released by the stride and by the trailing cleat, with
// repeatable launch times and a short ballistic arc before settling.
function grit(root){
 let state=441
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const dirt=Array.from({length:126},(_,i)=>{
  const toe=i<74,r=rand()*.094
  return {
   t:toe?-.089+rand()*.126:-.155+rand()*.024,
   start:toe?v(-.9+r*cos(i),.003,.183+r*sin(i)):v(-.987+r*cos(i),.003,-.595+r*sin(i)),
   speed:v(rand()*.88-.32,.21+rand()*.897,toe?.27+rand()*.51:rand()*.68-.52),
   size:.0017+rand()*.0029
  }
 })
 const soil=new T.InstancedMesh(new T.IcosahedronGeometry(),material(0xb47546),dirt.length)
 soil.frustumCulled=false
 root.add(soil)
 const matrix=new T.Matrix4()
 return t=>{
  let count=0
  for(const grain of dirt){
   const h=t-grain.t
   if(h<0||h>grain.speed.y/4.905)continue
   const q=grain.start.clone().addScaledVector(grain.speed,h)
   q.y-=4.905*h*h
   const r=grain.size
   matrix.makeScale(1.16*r,.78*r,r).setPosition(q)
   soil.setMatrixAt(count++,matrix)
  }
  soil.count=count;soil.instanceMatrix.needsUpdate=true
 }
}
function clay(root){
 const contact=paint(128,128,(c,w,h)=>{
  const a=c.createRadialGradient(64,64,3,64,64,64)
  a.addColorStop(0,'rgba(24,12,11,.95)');a.addColorStop(.48,'rgba(24,12,11,.61)');a.addColorStop(1,'rgba(24,12,11,0)')
  c.fillStyle=a;c.fillRect(0,0,w,h)
 })
 function shadow(w,h){
  const mat=new T.MeshBasicMaterial({transparent:true,map:contact,depthWrite:false})
  const s=add(root,new T.PlaneGeometry(w,h),mat,'Contact')
  s.castShadow=s.receiveShadow=false
  s.rotation.order='YXZ';s.rotation.x=-PI/2
  return s
 }
 const soft=shadow(.98,1.49)
 soft.position.set(-1,.008,-.153);soft.material.opacity=.275
 const stamps=[shadow(.305,.496),shadow(.305,.496)]
 return p=>{
  p.sides.forEach(({foot,shoe,theta},i)=>{
   const q=v(0,0,-.068).applyQuaternion(shoe).add(foot)
   const s=stamps[i]
   s.position.set(q.x,.011,q.z);s.rotation.y=theta
   s.material.opacity=max(.15,.84-4.1*q.y)
  })
 }
}
export function equipment(root){
 const ballPose=baseball(root),swing=lumber(root),soil=clay(root),spray=grit(root)
 return (p,t)=>{ballPose(t);swing(p);soil(p);spray(t)}
}
