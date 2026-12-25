import * as T from 'three'
import {batch} from './architectural.js'
import {staticGeometry} from './staticBuffers.js'
import {clamp,cos,sin,PI} from './roads.js'

// Original narrow-body airliner in metres, longitudinal axis toward -Z.
// Loft the fuselage over changing elliptical sections. The aft cone rises
// to meet the horizontal stabilizer. Engines hang underneath swept wings.
export function jetGeometry(livery=0){
 const art=batch(T,null),f=art.frame(0,0)
 const [hull,tail,bar]=[
  [0xe7ecf0,0x14306a,0x61cdea],[0xeaeff0,0x283452,0xd63845],
  [0xcfd8df,0xad1127,0x32548b],[0x25499b,0x224191,0xf1b839]
 ][livery]
 const metal=0xa5adb3,ink=0x131d2a,white=0xe9eae4
 const skin=(vs,c,shade=1)=>art.poly(vs,c,0,null,shade)
 const sections=[[-18.9,2.82,.09,.09],[-18.22,2.97,.97,.76],[-17.06,3.21,1.57,1.26],[-15.1,3.65,1.93,1.86],[-12.34,3.75,1.98,2.03],[9.4,3.75,1.98,2.03],[13.31,4.01,1.71,1.76],[16.22,4.43,1.12,1.24],[19.6,4.94,.16,.21]]
 const N=20
 const at=([z,y,w,h],i)=>[w*sin(2*PI*i/N),y+h*cos(2*PI*i/N),z]
 for(let k=0;k<sections.length-1;k++){
  for(let i=0;i<N;i++){
   const a=sections[k],b=sections[k+1],q=Math.min(i+1,N-i)
   const paint=q>7?(livery===3?0xbb2823:livery===0?0x243872:metal):hull
   skin([at(a,i),at(a,i+1),at(b,i+1),at(b,i)],paint)
  }
 }
 for(const s of [-1,1]){
  const m=vs=>vs.map(([x,y,z])=>[s*x,y,z])
  skin(m([[.052,4.21,-17.38],[1.23,4.02,-16.98],[1.64,4.15,-15.42],[1.32,4.76,-15.86]]),ink)
  skin(m([[.052,4.21,-17.38],[1.32,4.76,-15.86],[.052,4.99,-16.11]]),ink)
  for(let j=0;j<38;j++){
   const z=j*.594-12.54
   if(j===1||j===21||j===22)continue
   skin(m([[1.979,3.87,z],[1.979,3.87,z+.29],[1.929,4.28,z+.29],[1.929,4.28,z]]),ink)
  }
  for(const z of [-12.14,.31,10.2]){
   skin(m([[1.979,3.22,z],[1.979,3.22,z+.88],[1.838,4.78,z+.88],[1.838,4.78,z]]),metal)
   skin(m([[2,3.29,z+.08],[2,3.29,z+.8],[1.888,4.72,z+.8],[1.888,4.72,z+.08]]),hull)
  }
  for(let j=0;j<5;j++)skin(m([[1.83,4.59,-11+j*.91],[1.83,4.59,-10.29+j*.91],[1.69,4.94,-10.29+j*.91],[1.69,4.94,-11+j*.91]]),j===4?bar:tail)
  const wing=m([[1.16,2.81,-4],[17.14,4.14,4.99],[17.14,4.14,6.24],[1.16,2.71,4.67]])
  skin(wing,0xd0d4d4)
  skin(wing.map(([x,y,z])=>[x,y-.21,z]),metal)
  skin(m([[1.12,2.81,-4],[17.14,4.14,4.99],[17.14,3.93,4.99],[1.12,2.6,-4]]),0x737d87)
  skin(m([[1.12,2.71,4.67],[17.14,4.14,6.24],[17.14,3.93,6.24],[1.12,2.5,4.67]]),0x78818b)
  skin(m([[17.1,4,4.96],[17.71,6,6.15],[17.71,6,6.63],[17.1,4,6.3]]),tail)
  skin(m([[.78,4.66,12.32],[6.82,5.29,16.46],[6.82,5.29,17.92],[.78,4.78,16.5]]),0xc4cacc)
  for(const [x,z] of [[5,5.03],[8,5.34],[11,5.67]])f.block(x*s,2.12+x*.09,z,.18,.25,2,0x8b939c)
  f.block(s*5.84,2.13,-2.86,.32,1.22,3.88,metal)
  const engine=(i,r,z)=>[s*5.84+r*sin(i*PI/9),1.78+r*cos(i*PI/9),z]
  const casing=[[-5.01,.04],[-5.19,1.01],[-5.11,1.16],[-4.71,1.2],[-2.42,1.12],[-2,.89],[-.73,.71],[-.13,.06]]
  for(let j=1;j<casing.length;j++)for(let i=0;i<18;i++){
   const a=casing[j-1],b=casing[j]
   skin([engine(i,a[1],a[0]),engine(i+1,a[1],a[0]),engine(i+1,b[1],b[0]),engine(i,b[1],b[0])],
    j===1?ink:j<4?metal:j<6?livery===1?tail:bar:j===6?0x59616b:0x252830)
  }
  f.block(s*3,.34,.85,.15,2.42,.29,metal)
  for(const x of [2.84,3.22])f.block(s*x,.08,.85,.29,.78,.78,ink)
  skin(m([[.18,5.1,10.38],[.13,11.81,15.77],[.13,11.81,17.87],[.22,5.05,17.44]]),tail)
  skin(m([[.26,5.21,11.9],[.19,10.93,17.11],[.19,11.3,17.91],[.26,5.11,14.59]]),bar)
  skin(m([[.26,6.42,14.91],[.19,9.78,17.61],[.19,9.08,17.51],[.26,6.27,16.19]]),white)
 }
 f.block(0,.31,-13.5,.2,2.29,.18,metal)
 f.block(0,.04,-13.5,.47,.57,.57,ink)
 const geo=art.mesh('Jet').geometry
 geo.computeBoundingBox()
 return geo
}
export function airportFlights(scene,airport,g){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.21,side:T.DoubleSide})
 const planes=Array.from({length:4},(_,i)=>staticGeometry(jetGeometry(i)))
 const pose=new T.Object3D()
 for(let k=0;k<4;k++){
  const rows=airport.planes.filter((_,i)=>i%4===k)
  const mesh=new T.InstancedMesh(planes[k],mat,rows.length)
  rows.forEach(([x,z,yaw],i)=>{
   pose.position.set(x,g.height(x,z)+.04,z);pose.rotation.y=yaw;pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix)
  })
  mesh.name='Logan • parked aircraft';mesh.receiveShadow=true;scene.add(mesh)
 }
 // Arrivals and departures follow extended runway centerlines. Alternate
 // the paths. Jets can cross the skyline during a drive far from Logan.
 const flights=[
  [5111,-194,-.973,.232,157,122,true],[4699,-2254,-.694,-.72,207,121,false],
  [5016,-513,-.347,.938,177,64,true],[5111,-194,-.973,.232,157,44,true]
 ].map(([x,z,ux,uz,duration,offset,landing],i)=>{
  const plane=new T.Mesh(planes[i],mat);scene.add(plane)
  plane.name=landing?'Logan • final approach':'Logan • airborne'
  const bulbs=new T.BufferGeometry().setFromPoints([new T.Vector3(-17.25,5,5.67),new T.Vector3(17.25,5,5.67),new T.Vector3(0,11.9,16.52)])
  const strobe=new T.Points(bulbs,new T.PointsMaterial({color:new T.Color(4.1,4.1,3.9),size:1.6,depthWrite:false}))
  plane.add(strobe)
  return {x,z,ux,uz,plane,strobe,duration,offset,landing}
 })
 let time=0
 const sources=g.flights=flights.map(({landing,ux,uz})=>{
  const speed=landing?-78:87
  return {landing,vx:speed*ux,vy:0,vz:speed*uz,x:0,y:0,z:0}
 })
 return function(dt,x,z){
  time+=dt
  g.jetNoise=0
  for(let i=0;i<flights.length;i++){
   const q=flights[i],sound=sources[i]
   const {ux,uz,plane,strobe,landing}=q
   const d=(time+q.offset)%q.duration
   const dist=landing?(q.duration-d)*78-1560:d*87-1000,D=landing?dist+120:dist
   const posX=q.x+ux*dist,posZ=q.z+uz*dist
   const y=Math.max(g.height(posX,posZ)+.05,4.47+Math.max(0,D)*(landing?.055:.108))
   plane.position.set(posX,y,posZ)
   sound.x=posX;sound.y=y+1.79;sound.z=posZ
   sound.vy=D>0?(landing?-4.29:9.396):0
   // The approach and runway roll are time reversed relative to departures.
   const sign=landing?-1:1
   plane.rotation.set(landing?.014:clamp(D/2200,0,.127),Math.atan2(-ux*sign,-uz*sign),0,'YXZ')
   const distance=Math.hypot(x-plane.position.x,z-plane.position.z,y)
   plane.visible=!g.under&&distance<1310
   strobe.visible=d%1.13<.093
   g.jetNoise=Math.max(g.jetNoise,clamp(1-distance/640,0,1)**2)
  }
 }
}
