import * as T from 'three'
import {coffeeMap} from '../places/coffee.js'
import {marketAxis,marketRow} from './marketRow.js'
import {dotBlocks} from './bostonRow.js'
import {parkSquare,bayRow} from './parkSquareRow.js'
import {charlesRow,upperRow} from './charlesRow.js'
import {fenwayRow} from './fenwayRow.js'
import {gardenRow,pianoRow} from './gardenRow.js'
import {arlingtonRow} from './arlingtonRow.js'
import {boylston,backBay} from './backBay.js'
import {staticGeometry,releaseCanvas} from '../staticBuffers.js'
import {batch} from '../architectural.js'
import {compose,shopBlock} from './windows.js'
import {greenFronts} from '../streets/green/fronts.js'

const {cos,sin,hypot,abs,min,max,floor}=Math
function shopPlan(g,blocks,def,rows){
 const [X,Z,a,b]=def.origin,c=a/hypot(a,b),s=b/hypot(a,b)
 const shops=[]
 for(const [id,left,right,setback,number,name,kind,colors,opt={}] of rows){
  const from=left+.5*(right-left),sign=Math.sign(setback)
  // A return frontage, passage or plaza can be perpendicular to the
  // street axis. Use its surveyed endpoints, in left-to-right order.
  const edge=opt.edge
  const along=edge?(edge[0]+edge[2])/2:from
  const d=edge?-(edge[1]+edge[3])/2:setback
  const x=X+along*c+d*s,z=Z+along*s-d*c
  const roll=opt.tilt||0
  let u=sign*(c*cos(roll)-s*sin(roll)),v=sign*(s*cos(roll)+c*sin(roll))
  let width=(right-left)/cos(roll)
  if(edge){
   const dx=edge[2]-edge[0],dz=edge[3]-edge[1]
   width=hypot(dx,dz)
   u=(dx*c-dz*s)/width;v=(dx*s+dz*c)/width
  }
  const height=opt.height||3.91,depth=opt.room||3.89,cut=opt.flat?0:opt.cut??height-.412
  const [frame,bg,ink]=colors.split(' ').map(v=>parseInt(v,16))
  if(!Number.isInteger(ink)||width<1.52||!sign)throw Error('Invalid storefront '+name)
  const datum=g.height(x,z),street=opt.street||def.street
  const store={x,z,u,v,width,height,frame,bg,ink,number:String(number),name,kind,street,depth,cut,datum,opt,id,axis:from}
  if(g.sojuba&&id===58820&&name===g.sojuba.name){
   store.opt={...opt,fixedSite:true,entry:.892};store.cut=0
  }
  const host=blocks.get(id)
  if(host){
   const tenants=host.outlets??=[]
   tenants.push(store)
  }else store.cut=0
  shops.push(store)
 }
 return shops
}

export function businessDistricts(data,catalog,blocks,g){
 if(!blocks.length)return []
 // A small legacy prism was embedded in the real Stuart Street return.
 data.buildings[1313].handBuilt=true
 // Single-storey brick pharmacy at Charles Circle.
 Object.assign(data.buildings[6587],{handBuilt:true,h:5.68})
 for(const [id,h] of [[3461,16.126],[3463,14.035]])Object.assign(data.buildings[id],{handBuilt:true,h})
 const addresses=new Map()
 for(const block of blocks)for(const r of block.rows)addresses.set(r.id,r)
 const fronts=shopPlan(g,addresses,boylston,backBay.concat(arlingtonRow))
 function run(origin,stations,street='Boylston Street'){
  const [x,z,a]=origin
  fronts.push(...shopPlan(g,addresses,{origin:[x,z,cos(a),sin(a)],street},stations))
 }
 run([354,233,-.264],gardenRow)
 run([619,165,.076],pianoRow)
 run([-1878,1048,Math.atan2(-64.4,176.2)],fenwayRow)
 const first=fronts.length
 run([454.8,-253,Math.atan2(85,34)],charlesRow,'Charles Street')
 const split=fronts.length
 run([354,-505,Math.atan2(115,5.99)],upperRow,'Charles Street')
 const lowerLots=new Set()
 for(let i=first;i<fronts.length;i++){
  const q=fronts[i]
  q.hill=i>=split?2:1
  if(q.id!==13072)lowerLots.add(q.id)
 }
 run([620,166,1.28],parkSquare,'Charles Street South')
 run([664,322,1.435],bayRow,'Charles Street South')
 for(const [origin,rows]of dotBlocks)run(origin,rows,'Boston Street')
 run(marketAxis,marketRow)
 if(g.desktop)greenFronts(data,catalog,run,blocks)
 // Keep the ordinary map and search index. Only change the entries on the
 // specific frontages covered by the large-scale street survey.
 catalog.rows=catalog.rows.filter(([name,kind,num,id,x,z,X,Z,flag,street])=>{
  if(id===58766||id===58641)return false
  if(id===58186&&['Old Town Trolley Welcome Center','CVS Pharmacy'].includes(name)||id===58767&&name==='Ostra')return false
  if(id===60311||id===58357&&name.startsWith('Rebel'))return false
  if(id===6587&&name==='CVS Pharmacy')return false
  if(lowerLots.has(id)&&(street==='Charles Street'||['Starbucks','Tatte','Charles Street Cleaners'].includes(name)))return false
  if(street==='Boylston Street'&&([58219,58468,58777,802,54549,54605,54635,58547,60573,59623,59657,58647,58729,58668,61132,60680,54504,58489].includes(id)))return false
  if(street==='Boylston Street'&&[58089,58332,59786,58212,58446,54598,54538].includes(id))return false
  if(street==='Boylston Street'&&[58444,58474,58799,58186,59267,59261,1672].includes(id))return false
  if(id===58186&&(name==='Boston Piano'||name==='Burg & Shaw'))return false
  if(id===58233&&name==='CVS Pharmacy')return false
  if(id===58334||id===58991||id===58390||id===58242&&name==='CB2')return false
  if(id===58212&&name==='Bank of America')return false
  if(id===58547&&name==='T-Mobile')return false
  if(id===58668&&(name==='Lee & Alma Berk Recital Hall'||name==='Oliver Colvin Recital Hall'))return false
  return true
 })
 for(const storefront of catalog.rows)if(storefront[3]===59623&&storefront[0]==='City Table')storefront[0]='Willow & Ivy'
 for(const shop of fronts){
  const {id,name,kind,number,x,z,u,v,width,street,opt}=shop
  const host=data.buildings[id]
  if(!host||host.retired)throw Error('Missing lot for '+name+' '+id)
  if(!name||opt.unlisted)continue
  const a=width*.5
  catalog.keys[id]=[...host.p[0],host.p.length]
  const row=[name,kind,number,id,x-a*u,z-a*v,x+a*u,z+a*v,0,street,'custom']
  row.frontage=shop
  catalog.rows.push(row)
 }
 const sunoco=fronts.find(q=>q.id===61757)
 if(sunoco){
  const {x,z,u,v}=sunoco
  for(const a of [-8.51,8.51])for(const D of [-1.92,-3.188,-4.661,-6.012,-7.401,-8.487])
   g.addPost(x+u*a-v*D,z+v*a+u*D,.604)
 }
 coffeeMap(catalog,data)
 g.outlets=fronts
 return fronts
}

function clearCell(lod,group,atlas){
 lod.remove(group)
 const owned=new Set()
 group.traverse(o=>{
  if(o.geometry)o.geometry.dispose()
  if(o.material&&o.material!==atlas)owned.add(o.material)
 })
 for(const m of owned){
  if(m.map){releaseCanvas(m.map.image);m.map.dispose()}
  m.dispose()
 }
}

function range2(c,x,z){
 const dx=max(0,abs(x-c.x)-31),dz=max(0,abs(z-c.z)-31)
 return dx*dx+dz*dz
}

export function streetscape(scene,g,fronts,atlas){
 if(!fronts.length)return
 const blocks=new Map(),lod=new T.LOD()
 lod.name='Shopping streets | Boston'
 // The unlit side of a display still gets a dark recessed plane at
 // skyline distance. It is hidden behind the full room on close approach.
 for(const q of fronts){
  if(q.opt.fixedSite)continue
  const key=floor(q.x/62)*1e4+floor(q.z/62)
  if(!blocks.has(key))blocks.set(key,{x:62*floor(q.x/62)+31,z:62*floor(q.z/62)+31,list:[]})
  blocks.get(key).list.push(q)
 }
 const dark=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 for(const cell of blocks.values()){
  const mesh=batch(T,dark)
  for(const q of cell.list){
   const {x,z,u,v,datum,width}=q,cut=q.opt.market?q.height:q.cut
   if(!cut)continue
   const wall=mesh.frame(x,z,u,v,datum)
   wall.panel(0,-.25,.13,width,(q.opt.replaceHeight||cut)+.35,0x2b3335)
   wall.panel(0,cut-.35,.156,width-.059,.68,q.bg)
  }
  const shutter=mesh.mesh('Shop windows | Distance')
  if(!shutter.geometry.index.count){shutter.geometry.dispose();continue}
  shutter.castShadow=false;staticGeometry(shutter.geometry)
  lod.add(shutter);cell.far=shutter
 }
 const cells=Array.from(blocks.values()),running=new Set()
 // Prepare a single approaching block off-scene. Reflections and shadow
 // passes may revisit the LOD in one frame, so share one animation callback.
 const warm=g.desktop&&typeof requestAnimationFrame==='function'&&typeof cancelAnimationFrame==='function'
 let xx=1e6,zz=1e6,lastCamera,pending
 function release(activate=false){
  const job=pending
  pending=null
  clearTimeout(job.timer)
  if(job.frame!=null)cancelAnimationFrame(job.frame)
  if(activate)return job.block.finish()
  job.block.cancel()
  clearCell(lod,job.block.group,atlas)
 }
 function advance(){
  const job=pending
  if(!job)return
  job.frame=null
  // One shop or mesh conversion is indivisible. Allow a little more time
  // when covering several metres per frame.
  const end=performance.now()+min(7,max(1.5,job.step*2))
  try{
   do job.done=job.block.advance()
   while(!job.done&&performance.now()<end)
  }catch(error){
   // Discard partial work. Entry can retry through the ordinary loader.
   release()
   console.warn('Shop preparation interrupted',error)
  }
 }
 function approach(x,z){
  const job=pending,d=Math.sqrt(range2(job.cell,x,z))
  if(d>job.best+4){release();return}
  if(d<job.best-.5){
   job.best=d
   clearTimeout(job.timer)
   job.timer=setTimeout(()=>{if(pending===job)release()},2200)
  }
  if(job.done||job.frame!=null)return
  job.step=job.x==null?0.1:hypot(x-job.x,z-job.z)
  if(job.step<.03)return
  job.x=x;job.z=z
  job.frame=requestAnimationFrame(advance)
 }
 lod.addEventListener('removed',()=>{if(pending)release()})
 lod.update=cam=>{
  const m=cam.matrixWorld.elements,x=m[12],z=m[14]
  for(const c of running)for(const tick of c.userData.clocks)tick()
  if(pending?.cam===cam)approach(x,z)
  const moved=(xx-x)**2+(zz-z)**2
  if(moved<6**2)return
  const predict=warm&&cam.isPerspectiveCamera&&cam===lastCamera&&moved<24**2
  let next,soon=Infinity
  for(const c of cells){
   const range=range2(c,x,z)
   if(range>248**2&&c.near){running.delete(c.near);clearCell(lod,c.near,atlas);c.near=null}
   if(range<196**2&&!c.near){
    c.near=pending?.cell===c?release(true):compose(c.list,atlas,g)
    lod.add(c.near)
    if(c.near.userData.clocks){
     for(const tick of c.near.userData.clocks)tick()
     running.add(c.near)
    }
    c.near.updateMatrixWorld(true)
   }else if(predict&&!c.near&&range<224**2){
    // Choose the first expected crossing of the normal 196 m boundary.
    const d=Math.sqrt(range),gain=Math.sqrt(range2(c,xx,zz))-d
    if(gain>.5&&(d-196)/gain<soon){next=c;soon=(d-196)/gain}
   }
   if(c.far)c.far.visible=!c.near
   if(c.near)c.near.userData.detail.visible=range<98**2
  }
  if(next&&!pending){
   pending={cell:next,cam,block:shopBlock(next.list,atlas,g),best:Infinity}
   approach(x,z)
  }
  xx=x;zz=z;lastCamera=cam
 }
 scene.add(lod)
 return lod
}
