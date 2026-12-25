import * as T from 'three'
import {dice} from '../../../architectural.js'
import {smooth,HALF} from './impact.js'

const {min,max,abs,sin,cos,PI}=Math
// Cross sections of fractured trim. These are actual folded sheets, so
// glancing sunlight can catch a flange as it tumbles edge-on.
function scrap(length,width,rail){
 const g=new T.BufferGeometry(),a=[],ix=[]
 for(let j=0;j<6;j++){
  const t=j/5
  const w=width*(rail?1:.24+.72*sin(t*PI))
  const bend=length*(.183*abs(t-.4)-.074)
  for(let k=0;k<3;k++){
   a.push(bend+(k===2?.473:k-.5)*w,length*(t-.5)+(j===0?-.044:j===5?.037:0)*length*k,
    (k===2?-.318:.02)*width+.17*width*sin(k*2.38+3*t))
   const i=a.length/3-1
   if(j&&k)ix.push(i-4,i-1,i,i,i-3,i-4)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 g.setIndex(ix)
 g.computeBoundingSphere()
 return g
}

// Integrate from release, even for a single selected proof frame. Test
// the rotated vertices, not the centre, against the plate and pavement.
export function flight(piece,age,site){
 let [x,y,z]=piece.start,[vx,vy,vz]=piece.velocity
 let spin=piece.spin,angle=0,bounces=0
 const q=new T.Quaternion(),v=new T.Vector3()
 const {vertices,radius,axis}=piece
 for(let t=0;t<age-1e-9;){
  const h=min(1/240,age-t)
  x+=vx*h
  y+=h*(vy-4.905*h)
  z+=vz*h
  vy-=9.81*h
  angle+=spin*h
  t+=h
  q.setFromAxisAngle(axis,angle)
  if(y>radius+.17&&z>radius&&abs(x)>HALF+radius)continue
  let wall=-Infinity,ground=-Infinity,side=-Infinity
  for(let i=0;i<vertices.count;i++){
   v.fromBufferAttribute(vertices,i).applyQuaternion(q)
   wall=max(wall,-z-v.z)
   if(y<radius+.17)ground=max(ground,site.road(x+v.x,z+v.z)-v.y-y)
   side=max(side,HALF-abs(x+v.x))
  }
  if(wall>0)z+=wall
  if(side>0)x+=Math.sign(x)*side
  if(ground>0){
   y+=ground
   if(vy<-.39){
    bounces++
    vy*=-.29
    vx*=.6;vz*=.6
    spin*=-.41
   }else if(vy<0){
    vy=0
    spin*=.83
    vx*=.98;vz*=.98
   }
  }
 }
 return {x,y,z,vx,vy,vz,q,bounces}
}

function powder(root,r){
 // A few small, backlit puffs of road grime and panel dust at the cut.
 // World-space billows fade without hiding the shape of the torn edge.
 const a=new Uint8Array(64*64*4)
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  const u=(i-31.5)/32,v=(j-31.5)/32,k=4*(j*64+i)
  const d=.11*sin(9*u+6*v)*cos(12*v-5*u)+.062*sin(29*v+3*u)
  a[k]=a[k+1]=a[k+2]=255
  a[k+3]=212*smooth(1-u*u-v*v+d)*(.74+.26*r())
 }
 const map=new T.DataTexture(a,64,64)
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 const puffs=[]
 for(let i=0;i<23;i++){
  const mat=new T.SpriteMaterial({map,color:i%3?0xd9d5c8:0x8f8574,transparent:true,depthWrite:false,rotation:PI*r()})
  const sprite=new T.Sprite(mat)
  root.add(sprite)
  const side=i%4?-1:1,birth=.012+.423*r()**2,life=.36+.26*r()
  const h=3.57+.544*r(),vx=.44+2.75*r(),vz=1.3+2.01*r(),vy=2.4*r()-.48
  const size=.819+1.61*r()
  puffs.push(time=>{
   const t=(time-birth)/life
   sprite.visible=t>0&&t<1
   if(!sprite.visible)return
   const s=life*(1-Math.exp(-1.44*t))
   const w=.24+size*(.36*t+.64*s)
   sprite.position.set(side*(1.34+s*vx),h+s*vy,.09+s*vz)
   sprite.scale.set(w,w*.97,1)
   mat.opacity=.16*smooth(t/.18)*(1-smooth(t))
  })
 }
 return time=>{for(const pose of puffs)pose(time)}
}

export function shatter(root,site){
 const r=dice(65024)
 const pieces=[]
 function add(side,birth,length,width,color,vx,vy,vz,spin,rail=false){
  const g=scrap(length,width,rail)
  const mat=new T.MeshStandardMaterial({color,metalness:rail?.49:.28,roughness:rail?.24:.43,
   side:T.DoubleSide,flatShading:true})
  const mesh=new T.Mesh(g,mat)
  mesh.name=rail?'Sheared channel':'Lens and aluminum shards'
  mesh.castShadow=mesh.receiveShadow=true;mesh.userData.sunCaster=4
  root.add(mesh)
  const axis=new T.Vector3(r()*1.9-.95,.76-r()*1.8,.456+.51*r()).normalize()
  const start=[side*(HALF+.072),3.716+.287*r(),.068]
  pieces.push({mesh,vertices:g.attributes.position,radius:g.boundingSphere.radius+g.boundingSphere.center.length(),
   birth,start,axis,velocity:[side*vx,vy,vz],spin})
 }
 add(-1,.039,.846,.084,0xb4b7b2,3.19,-3.57,1.75,-13.3,true)
 add(-1,.097,.386,.085,0xe5e4dc,2.61,2.08,3.12,17.4,true)
 add(1,.126,.703,.061,0xa3a5a7,2.08,.37,2.68,-13.7,true)
 add(-1,.214,.483,.168,0xdce1de,3.75,-2.13,1.32,14.1)
 add(-1,.369,.419,.049,0xa5a9a9,2.38,-1.12,2.37,-11.4,true)
 for(let i=0;i<41;i++){
  const l=.029+.16*r()**2
  const color=[0xe1e3dc,0xacaeac,0xe28b21,0x5b584a,0xe2e2da,0x737b7c][i%6]
  add(i%4?-1:1,.009+.471*r()**2,l,.021+.338*l,color,1.34+r()*5.04,9.96*r()-5.58,
   .77+3.37*r(),(i%2?-1:1)*(12.7+24*r()))
 }
 const dust=powder(root,r)
 function pose({time}){
  for(const p of pieces){
   const age=time-p.birth
   p.mesh.visible=age>=0
   if(!p.mesh.visible)continue
   const {x,y,z,q}=flight(p,age,site)
   p.mesh.position.set(x,y,z)
   p.mesh.quaternion.copy(q)
  }
  dust(time)
 }
 return {pose,pieces}
}
