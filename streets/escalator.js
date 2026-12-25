import {commuterKit} from '../crowd/prints.js'
import {commuter} from '../crowd/jerseys.js'
import * as T from 'three'
import {mass} from './headhouses.js'
import {batch} from '../architectural.js'
import {clamp,random} from '../roads.js'
import {dresser} from '../pedestrians.js'
import {crowd} from '../crowd/render.js'

const {sin,cos,PI,abs,ceil,floor,min,max,hypot,atan2}=Math
const cream=0xd1ccc2,zinc=0xa9b7b5,copper=0x517668,bronze=0x46473a,iron=0x3b4748
const glass=0x8cb3b5,silver=0x8d9b9b,rose=0xaa887a,black=0x212526
const sides=[-1,1]
function roof({B,G},f,d){
 const {p,beam,block}=f
 // Straight barrel vault section and a radial fan of glazing bars returning
 // to the ridge over each half-round end.
 const height=k=>3.523-.508*k*k
 const point=(x,z,k,s)=>[x+s*sin(z)*1.44*k,height(k),cos(z)*1.44*k]
 const segments=ceil(2*d/.726)
 for(let i=0;i<=segments;i++){
  const x=d*(2*i/segments-1)
  for(const s of sides){
   for(let j=0;j<4;j++){
    const q=j/4,r=q+.25
    const spot=(a,b)=>[a,height(b),s*b*1.44]
    beam(spot(x,q),spot(x,r),i===0||i===segments?.046:.023,cream,6)
    const X=x+2*d/segments
    if(i<segments){
     G.poly([p(...spot(x,q)),p(...spot(x,r)),p(...spot(X,r)),p(...spot(X,q))],glass)
    }
   }
  }
 }
 for(const s of sides){
  block(0,2.729,s*1.368,d*2,.241,.132,cream)
  block(0,2.961,s*1.389,d*2,.101,.134,copper)
  block(0,2.938,s*1.448,d*2,.035,.047,bronze)
  block(0,2.791,s*1.112,d*2,.101,.063,iron)
  const m=16
  for(let i=0;i<m;i++){
   const a=i*PI/m,b=(i+1)*PI/m,pt=(z,r,y)=>p(s*(d+sin(z)*r),y,cos(z)*r)
   for(const [r,y,Y,c] of [[1.422,2.739,2.959,cream],[1.318,2.739,2.959,cream],[1.47,2.957,2.989,bronze],[1.461,2.988,3.054,copper]]){
    B.poly([pt(a,r,y),pt(b,r,y),pt(b,r,Y),pt(a,r,Y)],c)
   }
   B.poly([pt(a,1.422,2.739),pt(b,1.422,2.739),pt(b,1.318,2.739),pt(a,1.318,2.739)],cream)
   for(let j=0;j<4;j++){
    const r=.25*j,R=r+.25
    const q=(angle,k)=>point(s*d,angle,k,s)
    if(i%2===0&&i)beam(q(a,r),q(a,R),.026,cream,6)
    const pts=[q(a,r),q(a,R),q(b,R)]
    if(j)pts.push(q(b,r))
    G.poly(pts.map(t=>p(...t)),glass)
   }
  }
  f.lathe(s*d,0,[[.406,3.499],[.423,3.553],[.332,3.601],[.096,3.623],[0,3.681]],copper,24)
 }
 block(0,3.419,0,2*d,.174,.731,copper)
 block(0,3.318,0,2*d,.109,.373,cream)
 for(let j=0;j<segments/2;j++){
  const a=-d+(2*j+1)*2*d/segments
  if(a<d)block(a,3.291,0,1.169,.047,.166,0xfff6df,16)
 }
}
function walls({B,G},f,d){
 const {block,p}=f,from=-d-.057,to=d-1.414,n=ceil((to-from)/1.212)
 for(const s of sides){
  for(let j=0;j<n;j++){
   const a=from+(to-from)*j/n,b=from+(to-from)*(j+1)/n
   block((a+b)/2,-.069,1.081*s,b-a-.011,.542,.377,j%2?rose:0xb19180,4)
   block((a+b)/2,.467,1.081*s,b-a-.009,.054,.387,0xcfac97,4)
   block((a+b)/2,.506,1.157*s,b-a,.104,.095,iron)
   const q=(x,y)=>p(x,y,1.161*s)
   G.poly([q(a,.58),q(b,.58),q(b,2.858),q(a,2.858)],glass)
   block(a,.542,1.164*s,.019,2.254,.027,pearl)
   for(const x of [a+.094,b-.094]){
    for(const y of [.665,2.631])block(x,y,1.158*s,.039,.041,.052,bronze)
   }
  }
  for(const x of [to,from+.516,(to+from)*.5]){
   block(x,.51,1.112*s,.093,2.564,.108,silver)
   f.beam([x,2.729,s*1.108],[x,3.317,s*.346],.041,zinc,7)
  }
  block((from+to)/2,1.207,1.154*s,to-from,.054,.021,0xbec6b7)
  block((from+to)/2,2.704,1.126*s,to-from,.094,.111,silver)
 }
 block(from,.023,0,.418,.49,2.029,rose,4)
 block(from,2.648,0,.119,.174,2.21,iron)
 G.poly([p(from,.498,-1.109),p(from,.498,1.109),p(from,2.743,1.109),p(from,2.743,-1.109)],glass)
 block(from,.451,0,.092,2.291,.073,zinc)
 // The single support is flared above a circular stone seat.
 f.lathe(d,0,[[.489,-.089],[.498,.417],[.517,.437],[.497,.491],[.126,.492]],rose,24,4)
 for(const x of [-d,d]){
  f.lathe(x,0,[[.177,.426],[.168,.546],[.142,.597],[.134,2.488],[.188,2.773],[.189,3.493]],cream,12)
  for(const s of sides){
   f.beam([x,2.463,0],[x,2.917,1.368*s],.071,cream,6)
   f.beam([x,2.583,0],[x+s*1.369,2.893,0],.053,cream,6)
  }
 }
}
const pearl=0xc8d4ce,depth=.377,speed=.472
function rail(f,B,d,s,height){
 const {p,beam}=f,z=s*.638
 const top=d-1.473
 let a
 for(let i=0;i<=36;i++){
  const x=-d+.671+i*(top+d-.671)/36,y=height(x)
  const b=[x,y+1.015,z]
  if(a){
   const q=(pt,h,l=0)=>p(pt[0],pt[1]-h,pt[2]+l*s)
   for(const [dx,dy,l,c] of [[0,.143,0,silver],[.152,.426,0,0x6e7875],[.428,1.576,0,iron],[0,.789,.084,0x82918c]]){
    B.poly([q(a,dx,l),q(b,dx,l),q(b,dy,l),q(a,dy,l)],c)
   }
   B.poly([q(a,.028,-.051),q(b,.028,-.051),q(b,.043,.098),q(a,.043,.098)],silver)
   beam(a,b,.055,black,7)
  }
  a=b
 }
 const q=t=>[top+.214*sin(t),height(top)+.801+.214*cos(t),z]
 for(let i=0;i<12;i++)beam(q(i*PI/12),q((i+1)*PI/12),.052,black,8)
 beam(q(PI),[top-.528,.565,z],.051,black)
 f.block(top-.096,.062,z,.224,.986,.213,silver)
 f.block(top+.027,.311,z,.093,.158,.184,black)
 f.block(top+.071,.365,z,.031,.062,.064,0xd02a21)
}


export function upEscalator(K,id,x,z,u,d){
 const {B,S,group,scene}=K,f=S.ground(x,z,u),{block}=f
 const y=S.Y(x,z)
 roof(K,f,d)
 walls(K,f,d)
 S.post(x+u*d,z,.482)
 S.light(scene,x,z,3.095,0xffefd2,1.21)
 const start=-d+.931,top=d-1.084,run=top-start
 const height=t=>{
  const k=t-top+1.381
  return .073+(k<0?k*.524:k<.67?.524*k-.262*k*k/.67:.262*.67)-.262*.67
 }
 const h=height(start)
 block(0,h-.654,0,2*d,.616,2.223,0x26262b)
 block(-d+1.24,h,0,.295,.096-h,2.218,black)
 block(-d+.496,-.149,0,1.664,.329,2.175,iron)
 block(d-.412,-.107,0,1.387,.189,2.019,silver)
 block(top,.083,0,.229,.012,1.231,0xe8af42)
 for(const s of sides){
  block(-.474,h,1.009*s,d*2-1.27,.239-h,.322,iron)
  block(-.474,.046,.931*s,d*2-1.594,.237,.349,pearl)
  block(-.474,.237,.93*s,d*2-1.589,.092,.378,pewter)
  block(top+.18,-.342,s*.614,.683,.418,.163,iron)
  rail(f,B,d,s,height)
 }
 const M=batch(T,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 const step=M.frame(0,0)
 step.block(0,-.241,0,depth-.008,.239,1.176,0x424e56)
 step.block(0,-.02,0,depth-.006,.021,1.161,0x5c6567)
 step.block(-depth/2+.029,.001,0,.053,.005,1.143,0xe2a932)
 for(const s of sides)step.block(0,0,s*.552,depth,.004,.027,0xf3af35)
 for(let i=-14;i<=14;i++)step.block(.019,.001,i*.036,.283,.003,.014,0x858886)
 const treads=M.mesh('Escalator step'),n=ceil(run/depth)+1
 const mesh=new T.InstancedMesh(treads.geometry,treads.material,n)
 mesh.name='Central · up escalator '+id;mesh.receiveShadow=true
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const m=new T.Matrix4().makeRotationY(-mass[2]+(u===1?0:PI))
 mesh.frustumCulled=false
 group.add(mesh)
 const move=t=>{
  const r=(t*speed)%depth
  for(let j=0;j<n;j++){
   const a=start+r+j*depth,q=f.p(a,height(a),0)
   m.setPosition(...q)
   // Pass under the comb plate at the top of the travel.
   if(a>=top)m.elements[13]-=.067
   mesh.setMatrixAt(j,m)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 move(0)
 return {move,u,x,z,y,d,start,top,height,run}
}
const pewter=0x718287
export function commuters({group,S},g,belts){
 const seed=random(344662),cast=[]
 // Give the riders an integer number of treads of separation so that,
 // even at a low frame rate, the shoes stay planted on a moving step.
 for(const belt of belts){
  const count=4,spacing=belt.u===1?14:12
  for(let j=0;j<count;j++){
   const bias=j%2?1:-1
   cast.push({...dresser(seed),belt,offset:spacing*j+(bias<0?1:0),period:count*spacing,bias,
    phone:seed()<.274,phase:seed()*6,alpha:1,look:0,pause:1,react:0,range:2,motion:0})
  }
 }
 cast.forEach(commuter)
 const paint=crowd(group,cast.length,{name:'Red Line arrivals',kit:commuterKit,local:true})
 return (dt,t,X,Z)=>{
  for(const p of cast){
   const {belt,bias}=p,{u,x,z,y,top,height,start}=belt
   const a=start+(t*speed+p.offset*depth)%(p.period*depth)
   const depart=max(0,(a-top+.134)/speed),l=min(a,top-.134)+depart*1.267
   // Leave the centre clear of the column, then fan out to the nearest
   // sidewalk segment on either side of the canopy.
   const b=bias*clamp(depart*1.037,0,1.627)
   const pos=S.world(x+u*l,z+u*b)
   p.x=pos[0];p.z=pos[1]
   p.range=hypot(X-p.x,Z-p.z)
   p.base=depart?y+.072+(g.height(p.x,p.z)-y-.024)*clamp(depart,0,1):y+height(a)
   p.motion=clamp(6.22*depart,0,1);p.pause=1-p.motion
   p.phase+=dt*p.motion*6.111/p.scale
   p.look=sin(.714*t+p.offset)*.347
   p.yaw=atan2(u,u*bias*(depart<1.611?p.motion*.823:max(0,2.15-depart)*1.51))-mass[2]
   p.alpha=clamp(min((a-start)*1.816,(2.988-depart)*1.817,(83-p.range)*.073),0,1)
  }
  paint(cast,g,t)
 }
}
