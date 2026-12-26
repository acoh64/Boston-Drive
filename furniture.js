import * as T from 'three'
import {PI,sin,cos,hypot,atan2,random} from './roads.js'
import {standardsOnStreet} from './streets/lighting.js'
import {privet} from './hedges.js'
import {nearby} from './nearby.js'
import {luminousGlass} from './lanterns.js'
import {atCentralPortal} from './centralStation.js'
const iron=0x303637,steel=0xa4a4a0,black=0x202628,blue=0x304857
export function furniture(scene,g,data,model,staticPool,mat,leafMat){
 const rand=random(43143)
 const beside=(x,z,margin=.45)=>!g.solids.contains(x,z)&&!g.onRoad(x,z,margin)
 const streetYaw=(x,z)=>{
  const h=g.nearest(x,z);if(!h)return 0
  return atan2(h.x-x,h.z-z)
 }
 const meshes=[],obstacles=nearby([],10)
 const radii={'Parking meters':.157,'Park benches':.774,'Bicycle hoops':.368,'Parked bicycles':.675,
  'Cambridge lights':.135,'Timber utilities':.151,Hydrants:.248,'Subway entrances':1.91}
 g.pedBlocked=(x,z,margin=.273)=>{
  for(const q of obstacles.within(x,z,margin+1.92)){
   if(!q.gone&&(x-q.x)**2+(z-q.z)**2<(margin+q.clearance)**2)return true
  }
  return false
 }
 function place(name,items,draw,distance=175,material=mat){
  if(!items.length)return
  if(radii[name])for(const p of items){p.clearance=radii[name];obstacles.add(p)}
  const mesh=model(draw);mesh.name=name
  meshes.push(staticPool(scene,mesh,material,items,distance))
 }
 const points=(a,s=1)=>a.filter(p=>beside(p[0],p[1],-.91)).map(([x,z,a])=>({x,z,a:a??streetYaw(x,z),s}))
 const hydrants=g.newInventory?[]:points(data.hydrants)
 place('Hydrants',hydrants,(box,rod,add)=>{
  const paint=0xb23218
  rod(0,.435,0,.147,.154,.87,paint)
  for(const y of [.17,.68,.85])rod(0,y,0,.18,.18,.058,0xda4932)
  for(const s of [1,-1]){
   rod(.166*s,.587,0,.085,.085,.18,paint,0,0,PI/2)
   box(.26*s,.587,0,.06,.08,.08,0xab3020)
  }
  rod(0,.548,.147,.109,.109,.12,black,PI/2)
  add(new T.SphereGeometry(.166,8,5),0,.86,0,paint)
  box(0,1.022,0,.074,.08,.074,black)
 },118)
 const lines=[]
 if(g.lightingMap)meshes.push(standardsOnStreet(scene,g,obstacles))
 else oldLighting()
 function oldLighting(){
  const poles=points(data.poles)
  place('Timber utilities',poles,(box,rod)=>{
   rod(0,5.75,0,.103,.167,11.67,0x70523f)
   box(0,10.94,0,2.6,.14,.13,0x8a684c)
   for(const i of [-1,-.63,.63,1])rod(i,11.17,0,.067,.062,.31,0x4a5b52)
   box(0,9.62,0,1.8,.11,.1,0x584637)
   box(0,1.1,.15,.12,.24,.02,0xffad09)
   rod(.32,8.21,0,.24,.24,.82,0x909c99)
   rod(.32,8.65,0,.26,.26,.08,steel)
  },235)
  // Span adjacent wooden poles along the street, omitting spans
  // that cut across a facade. Wire sag is modeled, not a surveyed height.
  const spans=new Map(),poleGrid=nearby(poles,64)
  for(const p of poles){
   for(const dir of [1,-1]){
    const u=cos(p.a)*dir,v=-sin(p.a)*dir
    let best,score=51
    for(const q of poleGrid.within(p.x,p.z,51)){
     const dx=q.x-p.x,dz=q.z-p.z
     const d=dx*u+dz*v,e=Math.abs(dx*v-dz*u)
     if(d<7||e>Math.min(6,d*.23)||d+e*1.2>=score)continue
     if([.2,.4,.6,.8].some(t=>g.solids.contains(p.x+dx*t,p.z+dz*t)))continue
     score=d+e*1.2;best=q
    }
    if(!best||p.x>best.x||(p.x===best.x&&p.z>best.z))continue
    const k=Math.floor(p.x/240)*10000+Math.floor(p.z/240)
    if(!spans.has(k))spans.set(k,[])
    const segments=spans.get(k)
    for(const offset of [-.83,.83,0]){
     const sag=score*.017,base=offset?11.17:9.7
     for(let n=0;n<8;n++)for(let j=n;j<=n+1;j++){
      const t=j/8
      segments.push(p.x+(best.x-p.x)*t+sin(p.a)*offset,base+g.height(p.x,p.z)*(1-t)+g.height(best.x,best.z)*t-4*sag*t*(1-t),p.z+(best.z-p.z)*t+cos(p.a)*offset)
     }
    }
   }
  }
  const wire=new T.LineBasicMaterial({transparent:true,opacity:.61,color:0x1e2329,depthWrite:false})
  wire.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=1.-smoothstep(25.,116.,vFogDepth);\n#include <opaque_fragment>')}
  for(const vertices of spans.values()){
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.computeBoundingSphere()
   const part=new T.LineSegments(geom,wire)
   lines.push(part);scene.add(part)
  }
  const lamps=points(data.lamps),arms=[],lights=scene.userData.streetLights??=[]
  // The mast foot sits on the terrain. Its diffuser is two metres out
  // above the lane, at the elevation of the mast even on sloping streets.
  function emitter({x,z,a}){
   return {x:x+2.08*sin(a),y:g.height(x,z)+8.432,z:z+2.08*cos(a),color:0xffe6c4,power:1.34}
  }
  for(const p of lamps)lights.push(emitter(p))
  // Some stretches of Cambridge have utility poles but no light inventory.
  // Prioritize those poles for a matching arm, then fill long gaps only.
  const lit=nearby(lights,40)
  function supplement(item,target){
   const bulb=emitter(item)
   if(!lit.within(bulb.x,bulb.z,23).next().done||g.solids.contains(bulb.x,bulb.z))return false
   lights.push(bulb);lit.add(bulb);target.push(item)
   return true
  }
  for(const p of poles)if(g.onRoad(p.x,p.z,3))supplement(p,arms)
  for(const {road,a,dx,dz,w,len,offset} of g.segments){
   if(!road.n||road.b||road.t==='service'||!g.cambridge(a.x,a.z))continue
   for(let d=16-offset%32;d<len;d+=32){
    if(d<0)continue
    const X=a.x+d*dx,Z=a.z+d*dz
    if(!lit.within(X,Z,25).next().done)continue
    for(const s of [1,-1]){
     const x=X+s*dz*(w+.62),z=Z-s*dx*(w+.62)
     if(!beside(x,z,.35)||g.water.contains(x,z)||!g.sightlines.within(x,z,1.2).next().done)continue
     if(supplement({x,z,a:atan2(-s*dz,s*dx)},lamps)){
      g.sightlines.add({x,z})
      break
     }
    }
   }
  }
  function arm(box,rod){
   rod(0,8.26,.89,.048,.048,2.1,steel,1.25)
   rod(0,7.94,.58,.03,.03,1.72,steel,.85)
   box(0,8.54,2.08,.47,.162,.93,0x879197)
   box(0,8.432,2.08,.36,.063,.72,0xfff4d2)
  }
  const led=luminousGlass(0xffedd1)
  place('Cambridge lights',lamps,(box,rod)=>{
   rod(0,4.0,0,.061,.129,8.1,0x767d83)
   rod(0,.45,0,.143,.18,.91,0x4a525a)
   arm(box,rod)
  },243,led)
  place('Utility pole lights',arms,arm,230,led)
 }
 const benches=g.newInventory?[]:points(data.benches)
 place('Park benches',benches,(box)=>{
  for(const s of [-1,1]){
   box(0,.29,s*.69,.44,.5,.085,iron)
   box(-.226,.63,s*.69,.067,.96,.087,iron)
   box(.023,.72,s*.69,.52,.07,.068,iron)
  }
  for(let j=0;j<5;j++){
   box(.23-j*.104,.505,0,.094,.054,1.79,0x815132)
   box(-.206,.642+j*.103,0,.057,.085,1.79,0x976441)
  }
 },126)
 const racks=g.newInventory?[]:points(data.racks)
 // Central's custom hoops replace only the hardware. Keep the existing
 // bicycle placements and the seeded layout everywhere else.
 place('Bicycle hoops',racks.filter(({x,z})=>!atCentralPortal(x,z)),(box,rod,add)=>{
  for(const i of [-1,1])rod(.343*i,.27,0,.026,.026,.55,steel)
  add(new T.TorusGeometry(.343,.026,5,10,PI),0,.545,0,steel)
 },97)
 const cycles=racks.filter(()=>rand()<.27)
 place('Parked bicycles',cycles,(box,rod,add)=>{
  for(const s of [-1,1]){
   add(new T.TorusGeometry(.326,.033,5,15),s*.54,.38,.118,0x181e24)
   for(let j=0;j<3;j++)box(s*.54,.38,.118,.012,.63,.013,0xb5b7b8,0,0,j*PI/3)
  }
  for(const [x,y,l,a] of [[0,.62,.62,0],[-.327,.385,.455,1.58],[-.417,.51,.39,-.72],[.09,.54,.55,-1.09],[-.177,.603,.56,.23],[.431,.72,.796,.32]])rod(x,y,.119,.031,.03,l,0x34688f,0,0,a)
  box(-.239,.918,.12,.219,.079,.134,iron)
  box(.292,1.071,.12,.081,.052,.61,iron)
 },76)
 place('Subway entrances',data.subway.filter(([x,z])=>!atCentralPortal(x,z)).map(([x,z,a])=>({x,z,a})),(box,rod,add)=>{
  for(const s of [-1,1]){
   box(1.16*s,.62,0,.19,1.19,3.9,0x646465)
   box(1.16*s,1.23,0,.22,.1,4.05,steel)
  }
  box(0,.64,-1.95,2.44,1.24,.18,0x555c5d);box(0,.11,0,2.24,.07,3.85,0x353638)
  rod(1.16,2.05,1.61,.072,.072,3,black)
  add(new T.CylinderGeometry(.64,.64,.12,36),1.16,3.64,1.61,black,PI/2)
  add(new T.CylinderGeometry(.55,.55,.14,36),1.16,3.64,1.61,0xf7fcff,PI/2)
  box(1.16,3.86,1.61,.726,.177,.15,black);box(1.16,3.59,1.61,.173,.696,.15,black)
  box(1.16,2.73,1.61,1.23,.353,.174,0xd01c28)
 },230)
 const meters=[]
 if(!g.newInventory)for(const [x,z] of g.parking){
  const h=g.nearest(x,z);if(!h||h.d<1.5||h.d>13)continue
  const xx=x+(x-h.x)*1.39/h.d,zz=z+(z-h.z)*1.39/h.d
  if(!g.clearFixture?.(xx,zz)&&beside(xx,zz,-.35))meters.push({x:xx,z:zz,a:streetYaw(x,z)})
 }
 place('Parking meters',meters,(box,rod)=>{
  rod(0,.66,0,.045,.048,1.33,0x7b7c7b)
  box(0,1.37,0,.253,.41,.163,iron);box(0,1.412,.08,.196,.139,.025,0x90abb0)
  box(0,1.23,.088,.127,.059,.021,0x0d1213)
  rod(0,1.549,0,.129,.129,.162,iron,PI/2)
 },110)
 // Reuse mesh buffers for several kilometres of surveyed railings and hedges.
 const fences=g.siteHedges?.slice()||[]
 for(const line of data.fences){
  for(let i=3;i<line.length;i+=2){
   const x=line[i-2],z=line[i-1],dx=line[i]-x,dz=line[i+1]-z,L=hypot(dx,dz)
   if(L<.75)continue
   const count=Math.ceil(L/3.75)
   for(let j=0;j<count;j++){
    const X=x+dx*(j+.5)/count,Z=z+dz*(j+.5)/count
    if(g.removeArrowHedge?.(X,Z)||g.tennisFence?.(X,Z)||g.onRoad(X,Z,-.08)||g.north?.clip(X,Z)||g.skipPierFence?.(X,Z)||g.bridges?.some(b=>b.contains(X,Z,7)))continue
    if(g.brothers?.apron(X,Z))continue
    const width=L/count,axis=atan2(-dz,dx)
    if(g.houses){
     // A survey line may continue across a porch or a new stair flight.
     // Trim just that part, retaining the return beside the property.
     const n=Math.ceil(width/.241)
     let first=0
     for(let k=0;k<=n;k++){
      const along=((k+.5)/n-.5)/count
      if(k<n&&!g.houses.blocks(X+dx*along,Z+dz*along,.189))continue
      if(width*(k-first)/n>.388){
       const d=((first+k)*.5/n-.5)/count
       fences.push({x:X+dx*d,z:Z+dz*d,a:axis,width:width*(k-first)/n,k:line[0]})
      }
      first=k+1
     }
    }else fences.push({x:X,z:Z,a:axis,width,k:line[0]})
   }
  }
 }
 const fenceGeo=model(box=>{
  for(const j of [.23,1.04])box(0,j,0,1.02,.068,.068,iron)
  box(.5,.603,0,.038,1.256,.129,blue)
  for(let j=0;j<12;j++)box((j-5.5)/12,.633,0,.009,.973,.033,0x404449)
 })
 const hedge=privet(leafMat.map)
 const railGeo=model(box=>{box(0,.593,0,1.01,.27,.076,0x909997);box(.47,.42,0,.046,.88,.144,0x747b79)})
 const slots=[fenceGeo,hedge.geometry,railGeo].map(geom=>{
  const mesh=new T.InstancedMesh(geom,geom===hedge.geometry?hedge.mat:mat,2100)
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh
 })
 const p=new T.Object3D(),fenceGrid=nearby(fences)
 return (x,z)=>{
  for(const fn of meshes)fn(x,z)
  for(const part of lines){
   const {center,radius}=part.geometry.boundingSphere
   part.visible=(x-center.x)**2+(z-center.z)**2<(radius+180)**2
  }
  for(const mesh of slots)mesh.count=0
  for(const f of fenceGrid.within(x,z,105)){
   const mesh=slots[f.k];if(mesh.count>=2100)continue
   p.position.set(f.x,g.height(f.x,f.z),f.z);p.rotation.y=f.a;p.scale.x=f.width;p.updateMatrix();mesh.setMatrixAt(mesh.count++,p.matrix)
  }
  for(const mesh of slots)mesh.instanceMatrix.needsUpdate=true
 }
}
