import {buildNow} from './construction.js'
import {treeBeds} from './woods/beds.js'
import {inventory,hillside} from './woods/woodland.js'
import {treeParts,canopyMaterials,dressLeaves} from './canopy.js'
import {air} from './atmosphere.js'
import {makeLocust} from './locust.js'
import {frontTree} from './bayhouse.js'
import {junctions} from './signals.js'
import {cornerKit} from './streets/assembly.js'
import {furniture} from './furniture.js'
import {luminousGlass,opal,postGlows} from './lanterns.js'
import special from './special.json' with {type:'json'}
import {curbArt} from './traffic/stops.js'
import {nearby} from './nearby.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {texture} from './landscape.js'
import {beaconHill,random,sin,cos,hypot,TAU,PI,atan2} from './roads.js'
const rand=random(7991),C=new T.Color()
function model(draw){
 const parts=[]
 function add(g,x,y,z,col,ax=0,ay=0,az=0){
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  g.rotateX(ax).rotateY(ay).rotateZ(az).translate(x,y,z)
  const count=g.attributes.position.count,arr=new Float32Array(count*3)
  for(let i=0;i<count;i++)C.set(col).toArray(arr,3*i)
  g.setAttribute('color',new T.BufferAttribute(arr,3));parts.push(g)
 }
 const box=(x,y,z,w,h,d,...etc)=>add(new T.BoxGeometry(w,h,d),x,y,z,...etc)
 const rod=(x,y,z,r,R,l,...etc)=>add(new T.CylinderGeometry(r,R,l,7,1,true),x,y,z,...etc)
 draw(box,rod,add)
 return mergeGeometries(parts,false)
}
const lightMetal=0x464747,bronze=0x2c403e,black=0x1c2429
function lamp(){
 return model((box,rod,add)=>{
  rod(0,2.65,0,.053,.112,5.5,bronze);rod(0,.49,0,.14,.21,1.16,bronze)
  for(let y of [1.07,4.92,5.27])rod(0,y,0,.147,.147,.12,lightMetal)
  rod(0,5.57,0,.306,.163,.6,0xfff2c5)
  for(let i=0;i<4;i++)rod(.225*cos(i*PI/2),5.57,.225*sin(i*PI/2),.02,.02,.65,bronze,.22*sin(i*PI/2),0,-.22*cos(i*PI/2))
  add(new T.ConeGeometry(.36,.31,7),0,6,0,bronze);rod(0,6.19,0,.02,.05,.16,bronze)
 })
}
function signal(){
 return model((box,rod,add)=>{
  rod(0,2.35,0,.073,.105,4.95,bronze);rod(0,.24,0,.14,.18,.68,bronze)
  box(0,4.29,0,.47,1.25,.33,0x323538);box(0,4.29,.154,.52,1.32,.038,black)
  for(let i=0;i<3;i++){
   const y=4.29+.38*(1-i)
   rod(0,y,.222,.155,.155,.14,0x101819,PI/2)
   add(new T.CircleGeometry(.14,10),0,y,.299,[0x5a2826,0x674627,0x174939][i])
  }
 })
}
function staticPool(scene,g,mat,all,range,shadows=true){
 const mesh=new T.InstancedMesh(g,mat,Math.min(all.length,2450))
 const grid=nearby(all)
 mesh.name=g.name
 mesh.frustumCulled=false;mesh.castShadow=shadows;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false
 const transform=new T.Object3D()
 scene.add(mesh)
 return (x,z)=>{
  let k=0
  for(const o of grid.within(x,z,range)){
   transform.position.set(o.x,scene.userData.height(o.x,o.z)+(o.y||0),o.z);transform.scale.set(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1);transform.rotation.y=o.a||0;transform.updateMatrix()
   mesh.setMatrixAt(k,transform.matrix)
   if(o.c!=null)mesh.setColorAt(k,C.set(o.c))
   if(++k===mesh.instanceMatrix.count)break
  }
  mesh.count=k;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}
function signs(scene,places){
 // Cache the street names in sight. A fixed atlas for the entire region
 // dropped every sign after the first 1,024 unique streets.
 const grid=nearby(places),ids=new Map(),capacity=512
 const t=texture(2048,1024,()=>{},false),c=t.image.getContext('2d')
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(capacity*8*3),3)
 const tex=new T.BufferAttribute(new Float32Array(capacity*8*2),2),idx=[]
 for(let i=0;i<capacity*8;i+=4)idx.push(i,i+1,i+2,i,i+2,i+3)
 g.setAttribute('position',pos);g.setAttribute('uv',tex);g.setIndex(idx)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map:t}))
 mesh.frustumCulled=false;scene.add(mesh)
 return (X,Z)=>{
  const local=[...grid.within(X,Z,202)]
  // Reuse existing entries until the cache fills, then repack in one pass.
  if(ids.size+new Set(local.filter(o=>!ids.has(o.n)).map(o=>o.n)).size>256)ids.clear()
  let k=0,dirty=false
  for(const {x,z,n,a} of local){
   if(k===capacity*8)break
   if(!ids.has(n)){
    if(ids.size===256)continue
    const i=ids.size
    ids.set(n,i);dirty=true
    const x=i%8*256,y=Math.floor(i/8)*32
    c.fillStyle='#0a584b';c.fillRect(x,y,256,32);c.strokeStyle='#daf4db';c.lineWidth=1.5;c.strokeRect(x+3,y+2,250,28)
    c.fillStyle='white';c.textAlign='center';c.font='bold 22px Arial'
    c.fillText(n.replace(' Street',' St').replace(' Avenue',' Ave').replace(' Drive',' Dr').toUpperCase(),x+128,y+24,234)
   }
   const i=ids.get(n)
   for(const s of [1,-1])for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    pos.setXYZ(k,x+cos(a)*1.15*u*s+sin(a)*.13*s,scene.userData.height(x,z)+3.08+v*.156,z-sin(a)*1.15*u*s+cos(a)*.13*s)
    tex.setXY(k++,((i%8)+(u*.49+.5))/8,1-(Math.floor(i/8)+(.5-v*.486))/32)
   }
  }
  g.setDrawRange(0,k/4*6)
  if(dirty)t.needsUpdate=true
  pos.needsUpdate=tex.needsUpdate=true
 }
}
export function dress(...args){return buildNow(streetSteps(...args))}
export function* streetSteps(scene,graph,data){
 const signals=junctions(graph,data.signals)
 yield .04
 const corners=graph.corners?cornerKit(scene,graph,signals,staticPool):null
 yield .11
 const lamps=[],signposts=[],lights=[],boards=[],trees=graph.forest?inventory(graph):[],objects=new Map,seed=[0xa8b44c,0x759940,0x87af53,0x6b903f,0x55783d,0xeaa934,0xcf6b27,0xc0471c,0xf5bf44,0x98a042]
 function can(x,z,dist){
  return !graph.onRoad(x,z,dist)&&!graph.solids.contains(x,z)&&!graph.water.contains(x,z)
 }
 function tree(x,z,s=1){
  if(!can(x,z,1.2)||graph.beaches?.contains(x,z))return
  // Preserve open grass at the fort and the sight line from Day Boulevard.
  if(x>4850&&x<5360&&z>1647&&z<1834)return
  const k=Math.floor(x/6)*10000+Math.floor(z/6);if(objects.has(k))return
  objects.set(k,1);trees.push({x,z,s:s*(.76+rand()*.52),a:rand()*TAU,c:seed[Math.floor(rand()*seed.length)]})
 }
 if(!graph.lightingMap)for(const [x,z] of data.period)if(can(x,z,-.9))lamps.push({x,z})
 if(!graph.forest){
  for(const [x,z,d,k] of data.trees){
   if(!can(x,z,-.77))continue
   const s=Math.min(1.72,.39+Math.sqrt(d)*.16),c=[0x77954c,0x82ab51,0x638f49,0x89aa56,0xe39734,0xb85323,0xcd631e,0xf1bf43,0xa6b646,0x395e44][k===3?9:k===1?4+Math.floor(rand()*3):k===2?7+Math.floor(rand()*2):Math.floor(rand()*4)]
   const a=rand()*TAU
   if(frontTree(x,z)){graph.addPost(x,z,.19*s);continue}
   trees.push({x,z,s,a,c})
  }
  const [left,top,right,bottom]=graph.bounds
  for(let x=left;x<right;x+=13)for(let z=top;z<bottom;z+=13){
   const X=x+rand()*12,Z=z+rand()*12
   if(graph.parks.contains(X,Z)&&rand()<(graph.cambridge(X,Z)?.13:.66))tree(X,Z,1.08)
  }
  // Mature garden trees along the high side of Mount Vernon Street.
  const yard=graph.segments.find(s=>s.a.x===532.9&&s.a.z===-447.2&&s.road.n==='Mount Vernon Street')
  if(yard)for(const d of [29,56,63,85,96,114,138,154]){
   const D=10+d%6,x=yard.a.x+yard.dx*d+yard.dz*D,z=yard.a.z+yard.dz*d-yard.dx*D
   if(can(x,z,.2))trees.push({x,z,y:.7,s:1.36+d%4*.09,sy:1.49,a:d,c:d%2?0x789c45:0x9eaf50})
  }
 }
 yield .18
 const lampGrid=nearby(lamps,24)
 function addLamp(x,z){
  if(graph.lightingMap)return
  const lamp={x,z}
  lamps.push(lamp);lampGrid.add(lamp)
 }
 for(const s of graph.segments){
  const {a,b,w,road,dx,dz,len,offset}=s
  if(s.bridge)continue
  const bridge=road.b||graph.water.contains(a.x+dx*len*.5,a.z+dz*len*.5)
  const surveyed=graph.cambridge(a.x+dx*len*.5,a.z+dz*len*.5)&&!bridge
  const highway=road.t.includes('motorway')||road.t.includes('trunk')
  if(!road.n||road.t==='service'||road.parkway)continue
  const place=(d,f)=>[a.x+dx*d-dz*f,a.z+dz*d+dx*f]
  for(let side of [-1,1]){
   const spacing=highway?45:beaconHill(a.x,a.z)?21:33
   if(!graph.lightingMap)for(let f=spacing*.5-offset%spacing;f<len;f+=spacing){
    if(surveyed||f<a.cut+1||f>len-b.cut-1)continue
    if(road.n==='Longfellow Bridge'&&side<0)continue
    const [x,z]=place(f,side*(w+.48))
    if((bridge||can(x,z,.23))&&!graph.onRoad(x,z,.26,s))addLamp(x,z)
   }
   if(!graph.forest&&!bridge&&!highway&&!surveyed)for(let f=3-offset%13;f<len;f+=13){
    if(f<a.cut+2||f>len-b.cut-2||rand()<.18)continue
    const [x,z]=place(f,(w+1.8+rand())*side);tree(x,z,road.t==='residential'?.78:.99)
   }
   if(corners)continue
   const n=side===1?a:b
   if(!n.junction||highway||len<n.cut+.7)continue
   const [x,z]=place(side===1?n.cut+.35:len-n.cut-.35,(w+.75)*side)
   if(!can(x,z,.1))continue
   // The split junction would plant two signal poles in front of the
   // same entrance at Chelsea and Porter. Keep the opposite corners.
   if(x>3262&&x<3265&&z>-2088&&z< -2085)continue
   const angle=atan2(-side*dx,-side*dz)
   if(n.light&&w>=2.3){lights.push({x,z,a:angle});signals.add(x,z,angle,n,dx,dz)}
   else if(!surveyed)addLamp(x,z)
   else if(lampGrid.within(x,z,Math.SQRT1_2).next().done)signposts.push({x,z})
   // A continuous-looking cross street can change names at a junction.
   // Use the arm nearest the sign when there are two different names.
   let other,alignment=-Infinity
   for(const e of n.edges){
    if(!e.road.n||e.road.n===road.n)continue
    const dot=(e.a===n?1:-1)*((x-n.x)*e.dx+(z-n.z)*e.dz)
    if(dot>alignment){other=e;alignment=dot}
   }
   if(other)boards.push({x,z,a:angle,n:other.road.n})
  }
 }
 yield .24
 // The theater plaza, Beacon, Hanover and Union frontages have custom fixtures.
 for(const list of [trees,lamps]){
  let n=0
  for(const o of list){
   const {x,z}=o
   const occupied=corners&&!corners.index.within(x,z,list===trees?.63:.782).next().done
   if(occupied||list===trees&&graph.skipTree?.(o)||graph.clearFixture?.(x,z)||x>-3983&&x< -3839&&z> -4796&&z< -4670||
      x>3266&&x<3285&&z>-2085&&z< -2067||
      x>315.5&&x<315.9&&z> -207.4&&z< -205.6||
      x>1469.6&&x<1471.6&&z>-829.7&&z< -829.3||
      x>1710.6&&x<1712.8&&z> -1130.9&&z< -1129.6)continue
   list[n++]=o
  }
  list.length=n
 }
 yield .31
 if(graph.planted)trees.push(...graph.planted)
 const mat=new T.MeshLambertMaterial({vertexColors:true}),[trunkMat,leafMat]=canopyMaterials()
 const leavesStart=scene.children.length
 // Sight lines are evaluated on shop selection, never in the frame loop.
 const sights=nearby([...trees,...lamps,...signposts,...lights,...(corners?.poles||[])],24)
 if(!graph.lightingMap)for(const [x,z] of data.poles)sights.add({x,z})
 for(const [x,z,a] of data.subway)sights.add({x:x+1.16*cos(a)+1.61*sin(a),z:z+1.61*cos(a)-1.16*sin(a),r:.44})
 graph.sightlines=sights
 const gas=lamps.filter(p=>beaconHill(p.x,p.z)).map(p=>({...p,s:.8}))
 // The two original post locations keep their colliders. Their globes
 // and banners belong to the hand-built Harvard Book Store block.
 const tall=lamps.filter(p=>!beaconHill(p.x,p.z)&&!(p.x===-3380&&p.z===-2056.1||p.x===-3395.6&&p.z===-2066.5))
 // Include the two hand-built iron lanterns on Anderson Street.
 for(const [n,x,z,u,v] of special.row)if(n===35||n===41){
  const a=n===35?1.365:-.89
  opal(scene,[x+a*u-1.49*v,3.64,z+a*v+1.49*u],0xffad5d,.57)
 }
 for(const p of gas)opal(scene,[p.x,5.57*p.s,p.z],0xffb161,.69)
 for(const p of tall)opal(scene,[p.x,5.57,p.z],0xffca85,1)
 yield .36
 const pools=[staticPool(scene,lamp(),luminousGlass(0xffb879),gas,188),furniture(scene,graph,data,model,staticPool,mat,leafMat)]
 yield .42
 pools.push(curbArt(scene,graph,staticPool),staticPool(scene,lamp(),luminousGlass(0xffdb9d),tall,240),postGlows(scene))
 yield .49
 let locust
 if(graph.forest)pools.push(yield* hillside(scene,graph,trees,corners))
 else locust=mobileTrees(scene,graph,trees,trunkMat,leafMat,pools)
 yield .87
 const shade=scene.children.slice(leavesStart).filter(m=>m.material===leafMat||locust&&m.material===locust.leaves)
 scene.userData.seasonalShade=shade
 graph.streetTrees=trees
 for(const p of trees)graph.addPost(p.x,p.z,p.r??(.19*p.s))
 for(const p of lamps)graph.addPost(p.x,p.z,.09)
 for(const p of lights)graph.addPost(p.x,p.z,.12)
 if(corners){
  for(const p of corners.poles)graph.addPost(p.x,p.z,.127)
  pools.push(...corners.pools)
 }else{
  pools.push(staticPool(scene,model((box,rod)=>rod(0,1.65,0,.046,.058,3.35,bronze)),mat,signposts,165),
   staticPool(scene,signal(),mat,lights,225),signs(scene,boards))
 }
 const update=(x,z)=>{for(const f of pools)f(x,z);for(const tree of shade)tree.castShadow=air.bdSeason.value<2.5}
 // Very low branches can fall inside the moving van's overhead cut.
 const canopy=scene.children.slice(leavesStart).filter(m=>shade.includes(m)||m.material===trunkMat||locust&&m.material===locust.bark||m.name.startsWith('Urban forest ·'))
 yield .93
 const beds=graph.grove?treeBeds(scene,graph):null
 yield .98
 const sync=signals.prepare(scene)
 update.signals=(dt,x,z)=>{
  for(const part of canopy)part.visible=!graph.job?.s.packing
  beds?.step(x,z)
  sync(dt,x,z)
 }
 return update
}

function mobileTrees(scene,graph,trees,trunkMat,leafMat,pools){
 // Mix the high-branching deciduous canopy into the existing survey.
 // Retain trunk radii, coordinates and random sequence for collision tests.
 const streetTrees=[],ordinary=[],shops=nearby(graph.shops||[],28)
 for(const o of trees){
  if(o.locust){streetTrees.push(o);continue}
  // Tree well outside the old Beacon Hill Pub, by the right-hand bay.
  if(Math.abs(o.x-350.484)<.02&&Math.abs(o.z+714.356)<.02){
   o.x=349.334;o.z=-707.413;o.s=.715
   streetTrees.push({...o,sy:1.211,c:0xc3d183})
   continue
  }
  // The Coop's clock and portico sit directly behind this surveyed trunk.
  // Preserve its footing but lift and thin the crown for the plaza view.
  if(Math.abs(o.x+3643.6)<.05&&Math.abs(o.z+2182.1)<.05){
   streetTrees.push({...o,s:.705,sy:1.15,c:0xf3d982})
   continue
  }
  const x=o.x+2434.4,z=o.z+1224.1,along=-.632*x+.775*z
  const chainage=-.782*(o.x+2340)-.623*(o.z+1243)
  const setback=.623*(o.x+2340)-.782*(o.z+1243)
  if(o.x>540&&o.x<706&&o.z< -447.2-(o.x-533)*.175&&o.z> -470-(o.x-533)*.175){
   streetTrees.push({...o,s:1.4,sy:1.51})
  }else if(chainage>-317&&chainage<241&&setback>-12&&setback<21){
   // Pruned canopies on Mass Ave. Keep surveyed trunk locations and avoid
   // scaling a small tree's lowest branches down to shop-sign height.
   const tint=[0xfbdca0,0xa7da84,0xe7ab5d,0xf5cc75,0xb6ca75][Math.floor(o.a*7)%5]
   streetTrees.push({...o,s:Math.min(o.limit??.94,o.s*.74),sy:o.limit?(.346+o.limit*.706):Math.max(1.1,o.s*.9),c:tint})
  }else if(along>0&&along<1260&&Math.abs(.775*x+.632*z)<22&&o.s>.7&&o.a<2.17){
   const tint=[0xffe898,0x8fdf96,0xcf884a,0xeeba63,0x91dc80][Math.floor(o.a*7)%5]
   streetTrees.push({...o,s:Math.min(1.28,o.s*.89),c:tint})
  }else if(!shops.within(o.x,o.z,11).next().done){
   // Lift the canopy independently of the trunk on retail sidewalks.
   const lift=Math.max(0,4.12-o.s*2.41)
   ordinary.push({...o,y:lift,sy:o.s+lift/4.4})
  }else ordinary.push(o)
 }
 const [bark,crown]=makeLocust(T).children
 const locustMat=dressLeaves(crown.material.clone())
 pools.push(staticPool(scene,bark.geometry,bark.material,streetTrees.map(({x,z,s,sy,a})=>({x,z,s,sy,a})),160),staticPool(scene,crown.geometry,locustMat,streetTrees,165))
 for(let variant=0;variant<2;variant++){
  const growth=treeParts(variant),batch=ordinary.filter(o=>(o.a>Math.PI?1:0)===variant)
  const adjusted=batch.map(o=>({...o,y:0,sy:o.s+(o.y||0)/5.4}))
  pools.push(staticPool(scene,growth.trunk,trunkMat,adjusted.map(({x,z,s,sy,a})=>({x,z,s,sy,a})),205),
   staticPool(scene,growth.leaves,leafMat,adjusted,238))
 }
 return {leaves:locustMat,bark:bark.material}
}
