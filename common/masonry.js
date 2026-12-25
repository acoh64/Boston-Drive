// Local architectural details. All frames are +X to the right and +Z out.
// This lets an entrance, column or roof ridge follow the actual building axis.
import {ink,rect} from '../panels.js'

const {sin,cos,hypot,PI}=Math
export const limestone=0xd7cfbc,granite=0xb1ab9e,iron=0x222c2b,moss=0x224838
export const brass=0xc7a665,ivory=0xf2ecdb,bronze=0x4b5047,patina=0x72988b
export function turn(B,f,x,z,angle=0,y=0){
 const [a,b,c]=f.p(x,y,z),[u,,v]=f.p(x+cos(angle),y,z+sin(angle))
 return B.frame(a,c,u-a,v-c,b)
}
export function label(art,title,width=393,height=68,bg='#203733',color='#f9ebcd',font='bold 35px Georgia'){
 return art.plate(title,width,height,(c,w,h)=>{
  rect(c,0,0,w,h,bg);rect(c,4,4,w-8,h-8,'#c3ac76',4);rect(c,6,6,w-12,h-12,bg,3)
  ink(c,title,w/2,h*.536,0,w-23,color,font)
 })
}

// Swept elliptical sections. The orientation is fixed through each turn
// so feet, tails and elbows don't acquire twists between adjacent rings.
export function sweep(B,f,points,color,n=8,up=[0,0,1]){
 let ring
 for(let i=0;i<points.length;i++){
  const [x,y,z,r,w=r]=points[i],a=points[i-1]??points[i],b=points[i+1]??points[i]
  const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1
  const u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,h=(b[2]-a[2])/l
  let [i0,j0,k0]=up
  if(Math.abs(i0*u+j0*v+k0*h)>.992)[i0,j0,k0]=Math.abs(u)>.9?[0,1,0]:[1,0,0]
  const A=v*k0-h*j0,D=h*i0-u*k0,E=u*j0-v*i0,t=hypot(A,D,E)||1
  const U=A/t,V=D/t,W=E/t
  up=[V*h-W*v,W*u-U*h,U*v-V*u]
  const next=[]
  for(let j=0;j<n;j++){
   const e=2*PI*j/n,ca=cos(e)*r,sa=sin(e)*w
   next.push(f.p(x+U*ca+up[0]*sa,y+V*ca+up[1]*sa,z+W*ca+up[2]*sa))
  }
  if(ring)for(let j=0;j<n;j++){
   const k=(j+1)%n
   B.poly([ring[j],next[j],next[k],ring[k]],color)
  }
  ring=next
 }
}

export function oval(B,f,x,y,z,w,h,d,color,n=8,N=5){
 const rings=[]
 for(let k=0;k<=N;k++){
  const a=PI*(k/N-.5)
  rings.push([x,y+sin(a)*h,z,Math.max(.002,w*cos(a)),Math.max(.002,d*cos(a))])
 }
 sweep(B,f,rings,color,n)
}

// Straight mitres at each join. The same normals serve the coping stones,
// tile border, paths and the seasonal rink's dasher boards.
export function offsetLoop(loop,side){
 let d=0
 for(let i=0;i<loop.length;i++){
  const [x,z]=loop[i],[a,b]=loop[(i+1)%loop.length]
  d+=x*b-z*a
 }
 const sign=Math.sign(d)*side
 return loop.map(([x,z],i)=>{
  const [a,b]=loop[(i+loop.length-1)%loop.length],[c,m]=loop[(i+1)%loop.length]
  const l=hypot(x-a,z-b),r=hypot(c-x,m-z)
  const u=(x-a)/l+(c-x)/r,v=(z-b)/l+(m-z)/r
  const f=sign*2/Math.max(.5,u*u+v*v)
  return [x+f*v,z-f*u]
 })
}

// Four clipped roof planes, with ribs and folded metal trim.
export function hip(B,f,w,d,y,h,tone=patina,seam=0x467168,ridge=Math.max(.04,w-d),pitch=.57){
 const W=w/2,D=d/2,L=ridge/2
 const eaves=[[-W,D],[W,D],[W,-D],[-W,-D]],top=[[-L,0],[L,0],[L,0],[-L,0]]
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  const point=(q,t,l)=>[q[i][0]+(q[j][0]-q[i][0])*t,l,q[i][1]+(q[j][1]-q[i][1])*t]
  const e=t=>point(eaves,t,y),peak=t=>point(top,t,y+h)
  B.poly([e(0),e(1),peak(1),peak(0)].map(p=>f.p(...p)),tone,0,null,[.86,.86,1,1])
  f.beam(e(0),peak(0),.055,seam)
  f.beam(e(0),e(1),.052,seam)
  if(pitch>0){
   const n=Math.ceil((i%2?d:w)/pitch)
   for(let k=1;k<n;k++)f.beam(e(k/n),peak(k/n),.014,seam,4)
  }
 }
 f.beam([-L,y+h,0],[L,y+h,0],.067,seam,7)
 f.block(0,y-.14,0,w-.08,.135,d-.08,seam)
}

export function pavement(g,outline){
 const list=g.pavedPlazas??=[]
 list.push(outline)
}
