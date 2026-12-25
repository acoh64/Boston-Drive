import * as T from 'three'
import {random,clamp} from '../roads.js'
import {styles} from './spec.js'

const {PI,sin,cos,abs,hypot,max,min,ceil,exp}=Math
const chip=[
 [-.65,0,-.18],[-.48,.04,.33],[.43,0,.29],[.58,.17,-.31],[-.02,.09,-.48],
 [.48,-.141,-.176],[-.148,-.072,-.077]
]
const faces=[[0,1,2],[0,2,4],[2,3,4],[2,5,3],[4,3,5],[5,2,6],[6,2,1],[1,0,6],[0,4,6],[6,4,5]]

// Each flake has its own rebound, sliding drag, angular velocity and
// settling angle. Keep a bounded pool through consecutive pileups.
export function fragments(scene,g,quiet=false){
 const r=random(63279),flecks=[],limit=246
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(faces.flatMap(face=>face.flatMap(i=>chip[i])),3))
 geo.computeVertexNormals()
 const surface=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.247,metalness:.44,envMapIntensity:1.735})
 const mesh=new T.InstancedMesh(geo,surface,limit)
 mesh.name='Scattered trim and broken lenses'
 mesh.count=0;mesh.visible=mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const actor=new T.Object3D()
 const glass=[0xb2d6d3,0xacc2d2,0xd5e0e1,0x6b8391,0xc63017,0xdd2112,0x912216,0xb42a0b].map(col=>new T.Color(col))
 const trim=[0x241f22,0x464541,0x879398,0x0e181b,0xb9c5c8].map(col=>new T.Color(col))
 const gravel=[0x6a6255,0xafaa9d,0x3d3832].map(col=>new T.Color(col))
 function cast(x,y,z,height,count,energy,towards,across,u,v,skin,length=.09,thin=.31,bounce=.49){
  if(flecks.length>=limit)flecks.splice(0,count)
  for(let i=0;i<count&&flecks.length<limit;i++){
   const size=length*(.272+r()**2*1.538)
   const h=energy*(r()*1.31-.42)*.386,k=energy*(r()-.5)*1.12
   const dx=u+h*towards-k*across,dz=v+h*across+k*towards
   const o={x,y,z,dx,dz,dy:.57+energy*(.184+.379*r()),height,size,scale:.367+r()*.59,
    a:6.283*r(),b:r()*5.21,c:r()*4.2,spin:energy*(2.731+4.811*r()),thin,
    vSpin:r()*1.6-.8,wSpin:r()-.44,drag:1.68+r()*1.886,bounce:bounce*(.574+.672*r()),
    age:0,life:10+7*r(),ground:false,rgb:skin[Math.floor(r()*skin.length)]}
   flecks.push(o)
  }
 }
 function panel(c,h,X,Z,strength){
  if(quiet||strength<.169)return
  const body=styles[c.kind]
  if(!body)return
  const head=Z<0,outer=abs(X)>body.W*.3&&abs(Z)>body.L-.771
  const toward=Z>0?-1:1,side=X>0?1:-1
  const forward=clamp(-Z,-body.L,body.L),across=clamp(X,-body.W,body.W)
  const x=c.x+forward*c.fx-across*c.fz,z=c.z+forward*c.fz+across*c.fx
  const height=g.under?.height||c.deck?.height||g.height
  const floor=height(x,z)
  const u=(c.vx||0)*.569,v=(c.vz||0)*.569
  const nx=-side*c.fz*.703+c.fx*toward*.71,nz=side*c.fx*.703+c.fz*toward*.71
  const n=ceil(strength*12),power=2.4+strength*6.66
  const paint=trim.concat([c.rgb,c.rgb,c.rgb]).filter(Boolean)
  cast(x,floor+.49,z,height,n,power,nx,nz,u,v,paint,.114,.85,.42)
  if(outer||strength>.51){
   const tint=outer&&!head?glass.slice(4):glass.slice(0,4)
   const y=outer?(head?body.nose:body.tail)-.139:body.belt+.134
   cast(x,floor+y,z,height,n*2+1,power,nx,nz,u*.87,v*.87,tint,.074,.267,.514)
  }
  if(strength>.424){
   cast(x,floor+.231,z,height,2,power*.73,nx,nz,u,v,paint,.249,.381,.318)
  }
 }
 function strike({kind,speed,x,z,nx=0,nz=1}){
  if(quiet||speed<5||!Number.isFinite(x+z)||kind==='parked'||kind==='car')return
  const height=g.driveHeight||g.height
  if(!height)return
  const density=min(1,speed/18)
  cast(x,height(x,z)+.466,z,height,ceil(11*density),density*7.44,nx,nz,nx*.84,nz*.84,
   kind==='wall'?gravel:trim,.079,.987,.368)
 }
 function step(dt){
  if(!flecks.length&&!mesh.count)return
  mesh.count=0
  for(let i=flecks.length-1;i>=0;i--){
   const o=flecks[i]
   o.age+=dt
   if(o.age>o.life){flecks.splice(i,1);continue}
   const steps=ceil(dt*70),q=dt/steps
   if(!o.ground)for(let j=0;j<steps;j++){
    o.x+=o.dx*q;o.z+=o.dz*q
    o.y+=o.dy*q-4.905*q*q;o.dy-=9.81*q
    o.a+=o.spin*q;o.b+=o.vSpin*o.spin*q;o.c+=o.wSpin*o.spin*q
    o.spin*=1-q*.71
    const floor=o.height(o.x,o.z)+.025+o.size*.121
    if(o.y<floor){
     o.y=floor
     o.dy=max(0,-o.bounce*o.dy-.243)
     const factor=o.dy>.3?.641:exp(-o.drag*q*3.228)
     o.dx*=factor;o.dz*=factor;o.spin*=.739
     if(o.dy<.152&&hypot(o.dx,o.dz)<.148){o.ground=true;break}
    }
   }
   const scale=o.size*min(1,(o.life-o.age)*2.2)
   actor.position.set(o.x,o.y,o.z)
   actor.rotation.set(o.ground?0:o.a,o.b,o.ground?0:o.c)
   actor.scale.set(scale,scale*o.thin,scale*o.scale);actor.updateMatrix()
   mesh.setMatrixAt(mesh.count,actor.matrix);mesh.setColorAt(mesh.count++,o.rgb)
  }
  mesh.visible=mesh.count>0
  if(mesh.count)for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
   a.clearUpdateRanges();a.addUpdateRange(0,mesh.count*a.itemSize);a.needsUpdate=true
  }
 }
 function reset(){mesh.visible=false;mesh.count=flecks.length=0}
 return {panel,strike,step,reset,get count(){return flecks.length}}
}
