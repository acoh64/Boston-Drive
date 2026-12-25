import * as T from 'three'
import {telltale} from './ride/feedback.js'
import {atlasLayers,mapLabels} from './atlas.js'
import {chart} from './transit/chart.js'
import {locationSearch} from './destinations.js'
import {viewpoints} from './common/walks.js'
import {parkMap} from './common/footways.js'
import {atViewpoint,parkRoute} from './common/directions.js'
import {PI,TAU,sin,cos,hypot,clamp} from './roads.js'
const $=id=>document.getElementById(id),white='#fff',gold='#ffca36',cyan='#60edff',ink='#112233'
const fmt=v=>v>0.095*1609?(v/1609).toFixed(1)+' mi':Math.round(v*3.28084)+' ft'
// Approximate destinations in local metres. Each snaps to a mapped street.
const boston=[
 ['Copley Square','Boylston Street',-280,468],['Public Garden','Charles Street',550,-17],['Harvard Bridge','Harvard Bridge',-1390,-190,1],
 ['Beacon Hill','Beacon Street',797,-346],['Louisburg Square','Mount Vernon Street',519,-445],['Newbury Street','Newbury Street',104,222],
 ['Longfellow Bridge','Longfellow Bridge',-280,-855],['Commonwealth Mall','Commonwealth Avenue',-607,391],['Esplanade','Storrow Drive',-986,199],
 ['South Station','Atlantic Avenue',1601,203],['North End','Hanover Street',1690,-1185],
 ['Fenway Park','Lansdowne Street',-1830,758],['South End','Tremont Street',-119,1401],
 ['Charlestown','Monument Square',1140,-2500]
]
const cambridge=[
 ['Central Square','Massachusetts Avenue',-2335,-1241],['Harvard Square','Brattle Street',-3630,-2174],
 ['Cambridgeport','Magazine Street',-2872,-681,1],['MIT','Massachusetts Avenue',-1547,-584],
 ['Kendall Square','Main Street',-872,-927],['Inman Square','Cambridge Street',-2028,-2190],
 ['MIT Great Dome','Memorial Drive',-1311,-436],['MIT Building 66','Ames Street',-1091,-769],
 ['City Hall','Massachusetts Avenue',-2540,-1460],['Memorial Drive','Memorial Drive',-2639,62],
 ['Porter Square','Massachusetts Avenue',-3628,-3779],['Alewife','Steel Place',-5563,-4623],
 ['Fresh Pond','Fresh Pond Parkway',-5635,-3188],['Mount Auburn','Mount Auburn Street',-6066,-2334],
 ['Huron Village','Huron Avenue',-4877,-3073],['North Cambridge','Massachusetts Avenue',-4568,-4871],
 ['West Cambridge','Huron Avenue',-6512,-2978],['East Cambridge','Cambridge Street',-363,-1845]
]
const somerville=[
 ['Davis Square','Holland Street',-3928,-4751],['Union Square','Union Square',-1679,-2851],
 ['Assembly Row','Grand Union Boulevard',-470,-4337],['Ball Square','Broadway',-2972,-5043],
 ['Magoun Square','Broadway',-2289,-4765],['Teele Square','Holland Street',-4189,-5211],
 ['Powder House','Broadway',-3437,-5210],['Gilman Square','Medford Street',-1617,-3639],
 ['East Somerville','Broadway',-674,-3738],['City Hall','Highland Avenue',-1903,-3651],
 ['Tufts','Powder House Boulevard',-3984,-5612],['Foss Park','Broadway',-1267,-4122]
]
const southBoston=[
 ['Castle Island','Castle Island',5010,1736],['Pleasure Bay','William J. Day Boulevard',4218,1951],
 ['Carson Beach','William J. Day Boulevard',2159,3096],['M Street Beach','William J. Day Boulevard',3442,2682],
 ['East Broadway','East Broadway',2981,2029],['West Broadway','West Broadway',1938,1655],
 ['Dorchester Heights','Thomas Park',2395,2432],['Andrew Square','Dorchester Avenue',1484,2641],
 ['Seaport','Seaport Boulevard',2521,280],['Fort Point','Congress Street',2071,306],
 ['Fan Pier','Marina Park Drive',2504,68],['Convention Center','Summer Street',2439,693]
]
const groups={Cambridge:cambridge,Somerville:somerville,Boston:boston,'South Boston':southBoston}
export const places=Object.values(groups).flat()

export function destinations(g){
 const pts=Object.entries(groups).flatMap(([area,entries])=>entries.map(([name,n,x,z,reverse])=>{
  let hit=g.nearest(x,z,s=>s.road.n===n,true)
  // A street can change names across city limits or be missing from a tile.
  // Never jump across the city to an unrelated road of the same name.
  if(!hit||hit.d>120)hit=g.nearest(x,z,s=>s.road.n&&s.road.t!=='service',true)
  const preset={
   'Harvard Square':[-3637,-2164.5,.743,.169,58],
   'Davis Square':[-3917.8,-4758,2.039,.152,54],
   'Louisburg Square':[519.5,-444.8,-1.389,.073,61]
  }[name]
  if(preset){
   const [x,z,yaw,pitch,fov]=preset
   return {...hit,name,area,reverse,shopView:{x,z,yaw,pitch,fov}}
  }
  return {...hit,name,area,reverse}
 }))
 const east=g.nearest(3253.4,-2084.9,s=>s.road.n==='Chelsea Street')
 if(east){
  pts.push({...east,name:'East Boston',area:'Boston'})
  const maverick=g.nearest(2893,-1667,s=>s.road.n==='Maverick Square')
  if(maverick)pts.push({...maverick,name:'Maverick Square',area:'Boston'})
 }
 if(g.tubes?.length){
  for(const [name,x,z,street] of [
   ['Logan Airport · Terminal B',4612,-961,'Terminal B'],
   ['Ted Williams Tunnel',2472,660,'I-90'],
   ['Edward Everett Square',1110,3725,'Boston Street']
  ]){
   const hit=g.nearest(x,z,s=>s.road.n===street,true)
   if(hit?.d<45)pts.push({...hit,name,area:'Boston'})
  }
 }
 return pts
}
function path(ctx,ps,w){
 if(!ps.length)return
 ctx.beginPath();for(const p of ps)ctx.lineTo(p.x,p.z)
 ctx.lineCap='round';ctx.lineJoin='round'
 ctx.strokeStyle='#102e46';ctx.lineWidth=w*1.6;ctx.stroke();ctx.strokeStyle=cyan;ctx.lineWidth=w;ctx.stroke()
}
function dot(c,x,z,r,color){
 c.beginPath();c.arc(x,z,r,0,TAU);c.fillStyle=color;c.fill()
}
function marker(ctx,x,z,yaw,k){
 ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);ctx.scale(k,k)
 ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(17,17);ctx.lineTo(0,11);ctx.lineTo(-17,17);ctx.closePath();ctx.lineWidth=5;ctx.strokeStyle=ink;ctx.lineJoin='round';ctx.stroke();ctx.fillStyle=gold;ctx.fill();ctx.restore()
}
export function speed(mph,dist,v,transmission){
 const m=$('ticks').getContext('2d'),t=clamp(mph/100,0,1),start=.768*PI,span=1.464*PI
 m.clearRect(0,0,460,460);m.save();m.translate(230,230)
 function arc(r,w,col,to=1){
  m.lineWidth=w;m.strokeStyle=col;m.beginPath();m.arc(0,0,r,start,start+span*to);m.stroke()
 }
 arc(209,10,'#475361');arc(209,10,gold,t)
 if(transmission){
  const rev=transmission.rpm/6600
  arc(219,4,'#445367')
  arc(219,5,rev>.852?'#ff6047':'#cbdce7',rev)
 }
 for(let i=0;i<=50;i++){
  const a=start+i/50*span,p=i%5===0,r=p?172:183
  m.strokeStyle=p?white:'#a2adb6';m.lineWidth=p?4:2;m.beginPath();m.moveTo(cos(a)*r,sin(a)*r);m.lineTo(cos(a)*195,sin(a)*195);m.stroke()
  if(i%10===0){
   m.font='700 26px Barlow';m.textAlign='center';m.textBaseline='middle';m.fillStyle='#d8e3eb';m.fillText(i*2,cos(a)*145,sin(a)*145)
  }
 }
 telltale(m,transmission?.feedback)
 m.rotate(start+span*t)
 m.beginPath();m.moveTo(138,0);m.lineTo(209,-9);m.lineTo(214,9);m.fillStyle=gold;m.fill()
 m.restore()
 $('velocity').textContent=Math.round(mph);$('trip').textContent=(dist/1609.344).toFixed(1)+' MI';$('gear').textContent=v<-.05?'R':transmission?'D'+transmission.gear:'D'
}
export function navigatorUI(scene,data,g,car,warp,show,notify,visit,locate=()=>car,drive=()=>{}){
 const base=atlasLayers(data),{W,H,left,top}=base
 const m=$('mini').getContext('2d'),atlas=$('atlas'),big=atlas.getContext('2d')
 const pts=destinations(g)
 g.starts=pts.map(p=>[p.x,p.z]);g.starts.push([-164,424])
 let target=null,pick=pts[0],route=[],last=-1000
 const streetView=(pt,yaw)=>'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+(42.354-pt.z/111150).toFixed(6)+'%2C'+(-71.075+pt.x/82290).toFixed(6)+'&heading='+((360-yaw*180/PI)%360).toFixed(1)+'&pitch=0&fov=79'
 const trail=new T.InstancedMesh(new T.PlaneGeometry(.46,1),new T.MeshBasicMaterial({color:0x24dfff,transparent:true,opacity:.77,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-15,depthWrite:false}),320)
 trail.frustumCulled=false;trail.count=0;scene.add(trail)
 function guidance(){
  if(route.length<2)return ''
  let lastHeading,dist=0
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz)
   if(len<.1)continue
   const yaw=Math.atan2(-dx,-dz)
   if(lastHeading==null){
    if(cos(yaw-car.yaw)<-.48&&len>3)return 'Turn around'
    lastHeading=yaw
   }
   const delta=Math.atan2(sin(yaw-lastHeading),cos(yaw-lastHeading))
   if(Math.abs(delta)>.69){
    const action=Math.abs(delta)>2.65?'Turn around':delta>0?'Left':'Right'
    return action+(dist<8?' now':' in '+fmt(dist))
   }
   dist+=len
   if(dist>350)break
  }
  return ''
 }
 function drawWorld(){
  let k=0,total=0;const obj=new T.Object3D
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],len=hypot(a.x-b.x,a.z-b.z)
   if(len<.002)continue
   total+=len
   const below=a.deck||b.deck||a.s?.tube||b.s?.tube
   if(!!below!==!!g.under)continue
   const edge=a.s||b.s||a.edges?.find(k=>k.a===b||k.b===b)
   const height=edge?.bridge?.height||(g.over?g.height:g.driveHeight)||g.height
   if(k<320&&total-len<350){
    const yaw=Math.atan2(b.x-a.x,b.z-a.z),n=Math.ceil(len/2.5)
    let x=a.x,z=a.z,y=height(x,z)
    for(let j=1;j<=n&&k<320;j++){
     const X=a.x+(b.x-a.x)*j/n,Z=a.z+(b.z-a.z)*j/n,Y=height(X,Z)
     obj.position.set((x+X)/2,.049+(y+Y)/2,(z+Z)/2)
     obj.rotation.set(-PI/2-Math.atan2(Y-y,len/n),yaw,0,'YXZ')
     obj.scale.y=hypot(len/n,Y-y)+.06;obj.updateMatrix();trail.setMatrixAt(k++,obj.matrix)
     x=X;z=Z;y=Y
    }
   }
  }
  trail.count=k;trail.instanceMatrix.needsUpdate=true
  if(target){
   const next=route.fallback?'Free drive':guidance()
   $('distance').textContent=next||fmt(total)
  }
 }
 function roadworks(ctx,k){
  const site=g.dispatch?.streets?.closure||g.dispatch?.day?.site
  if(!site)return
  const {x,z,u,v,half}=site
  ctx.save()
  ctx.translate(x,z);ctx.rotate(Math.atan2(v,u))
  for(const [color,width] of [['#242026',11],['#ff943d',7]]){
   ctx.strokeStyle=color;ctx.lineWidth=width/k
   ctx.beginPath();ctx.moveTo(-half,0);ctx.lineTo(half,0);ctx.stroke()
  }
  ctx.fillStyle='#fff0d5'
  for(let i=-1;i<=1;i++)ctx.fillRect(i*half*.74-1.68/k,-3.5/k,3.36/k,7/k)
  ctx.restore()
 }
 function mini(rider){
  const {x,z,yaw}=rider||car
  m.save();m.fillStyle='#152333';m.fillRect(0,0,432,432);m.translate(216,216);m.rotate(yaw);const k=rider?2.41:g.aboard?.zoom||1.24;m.scale(k,k);m.translate(-x,-z)
  base.mini(m,x,z);trains?.mini(m,k,x,z);if(!rider)path(m,route,9);roadworks(m,k);g.aboard?.chart?.(m);g.job?.chart?.(m)
  if(rider){
   for(const s of g.bikeStations.stations){
    if(Math.abs(s.x-x)>100||Math.abs(s.z-z)>100)continue
    dot(m,s.x,s.z,6.3,ink);dot(m,s.x,s.z,4.8,'#69cbff');dot(m,s.x,s.z,2.56,'#1355a8')
   }
   dot(m,car.x,car.z,7.6,ink);dot(m,car.x,car.z,5.6,'#ffcb48')
  }
  if(target){dot(m,target.x,target.z,14,white);dot(m,target.x,target.z,10,cyan)}
  m.restore()
  const nx=216+185*sin(yaw),nz=216-185*cos(yaw)
  dot(m,nx,nz,24,ink);m.font='700 32px Barlow';m.fillStyle=white;m.textAlign='center';m.textBaseline='middle';m.fillText('N',nx,nz)
  dot(m,216,216,49,'#ffca361f');marker(m,216,216,0,1.45)
 }
 const maxZoom=32,search=$('streetSearch'),matches=$('matches')
 let stroll=null,here=false
 // A Common landmark has both a pedestrian viewpoint and legal road
 // geometry for directions. Never place an SUV on the water or the lawn.
 const walks=g.common?viewpoints.map(q=>{
  const stop=g.nearest(q.x,q.z,s=>s.road.n===q.street,true)
  if(!stop)return null
  return {...stop,name:q.id==='pond'?'Boston Common · Frog Pond':q.name,
   area:'Boston',parkWalk:q}
 }).filter(Boolean):[]
 const lookup=locationSearch(g,[...pts,...walks])
 const featured=pts.slice()
 if(walks.length)featured.splice(pts.findIndex(p=>p.name==='Public Garden')+1,0,walks[0])
 const tabs=Array.from($('cities').children)
 let zoom=1,cx=left+W/2,cz=top+H/2,activeArea='Cambridge',drag,preview=[],frame
 const trains=chart(g,select,locate,point=>{
  matches.hidden=true;search.value=''
  if(!point){zoom=1;return}
  if(!Array.isArray(point)){
   cx=point.x;cz=point.z;zoom=Math.max(zoom,5.3)
   return
  }
  const xs=point.map(p=>p.x),zs=point.map(p=>p.z)
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
  cx=(l+r)/2;cz=(t+b)/2
  zoom=clamp(Math.min(W/(r-l+1850),H/(b-t+2110)),1,maxZoom)
 },visit,pts[0])
 atlas.style.aspectRatio=W+'/'+H
 function draw(){
  const width=atlas.clientWidth,height=atlas.clientHeight
  if(!width||!height)return
  const dpr=Math.min(window.devicePixelRatio||1,2)
  const pixelWidth=Math.round(width*dpr),pixelHeight=Math.round(height*dpr)
  if(atlas.width!==pixelWidth||atlas.height!==pixelHeight){
   atlas.width=pixelWidth;atlas.height=pixelHeight
  }
  const w=W/zoom,h=H/zoom,scale=width/w
  cx=clamp(cx,left+w/2,left+W-w/2);cz=clamp(cz,top+h/2,top+H-h/2)
  big.save();big.scale(atlas.width/w,atlas.height/h);big.translate(w/2-cx,h/2-cz)
  const local=base.atlas(big,cx,cz,w,h)
  if(trains?.active){
   path(big,preview,Math.max(3,3.65/scale))
   trains.draw(big,scale,cx,cz,w,h,zoom)
  }else drawStreetPins(local,scale,w,h)
  roadworks(big,scale)
  const pos=trains?.active||g.onFoot?locate():car
  if(g.onFoot&&hypot(pos.x-car.x,pos.z-car.z)*scale>20){
   dot(big,car.x,car.z,9/scale,ink);dot(big,car.x,car.z,6/scale,gold)
  }
  marker(big,pos.x,pos.z,pos.yaw??car.yaw,.64/scale);big.restore()
  const length=[1609,805,402,152.4,76.2,30.48].find(v=>v*scale<=88)||30.48
  $('mapScale').style.width=Math.round(length*scale)+'px'
  $('mapScale').textContent=length===402?'¼ mi':length===805?'½ mi':length===1609?'1 mi':fmt(length)
  $('more').disabled=zoom>=maxZoom;$('less').disabled=zoom<=1
 }
 function drawStreetPins(local,scale,w,h){
  const radius=zoom<1.6?2.4:3.5
  const point=pick.parkWalk||pick
  const pins=[{x:point.x,z:point.z,r:11},{x:car.x,z:car.z,r:12}]
  if(g.onFoot)pins.push({x:g.onFoot.x,z:g.onFoot.z,r:16,reserved:true})
  if(walks.length&&zoom>=4){
   parkMap(big,scale,cx,cz,w,h)
   for(const spot of walks){
    const {x,z,name}=spot.parkWalk
    if(Math.abs(x-cx)>w/2||Math.abs(z-cz)>h/2)continue
    if(spot===pick)pins[0].label=name
    else pins.push({x,z,r:7,label:name})
   }
  }
  path(big,stroll?.points||preview,Math.max(3,4/scale))
  for(const p of pts){
   if(p===pick||Math.abs(p.x-cx)>w/2||Math.abs(p.z-cz)>h/2)continue
   if(pins.some(o=>hypot(p.x-o.x,p.z-o.z)*scale<o.r+radius+2))continue
   pins.push({x:p.x,z:p.z,r:radius})
  }
  for(const p of mapLabels(big,local,scale,zoom,cx,cz,w,h,pins)){
   if(p.reserved)continue
   const r=p.label?4.5:radius
   dot(big,p.x,p.z,(r+1.5)/scale,ink);dot(big,p.x,p.z,r/scale,p.label?'#97f5c6':white)
  }
  dot(big,point.x,point.z,11/scale,ink);dot(big,point.x,point.z,9/scale,cyan);dot(big,point.x,point.z,3/scale,ink)
 }
 function redraw(){
  if(frame)return
  frame=requestAnimationFrame(()=>{frame=null;draw()})
 }
 new ResizeObserver(redraw).observe(atlas)
 $('city').addEventListener('close',()=>{base.release();drag=null})
 function areaButtons(area){
  if(!groups[area])area='Boston'
  const changed=activeArea!==area
  activeArea=area
  for(const btn of tabs){
   const active=btn.dataset.area===area
   btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',active)
  }
  const list=$('places')
  for(const [i,b] of [...list.children].entries()){
   const active=featured[i]===pick||!!(featured[i].parkWalk&&pick.parkWalk)
   b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
   b.hidden=featured[i].area!==area
  }
  if(changed)list.scrollTop=0
  const chosen=list.querySelector('.active')
  if(chosen){
   if(chosen.offsetTop<list.scrollTop)list.scrollTop=chosen.offsetTop
   if(chosen.offsetTop+chosen.offsetHeight>list.scrollTop+list.clientHeight)
    list.scrollTop=chosen.offsetTop+chosen.offsetHeight-list.clientHeight
  }
 }
 function select(spot,center=false){
  if(!spot)return
  pick=g.dispatch?.day?.goal(spot)||spot
  const area=pick.area||g.city(pick.x,pick.z)
  trains?.sync(pick)
  if(!pick.pin)areaButtons(area)
  $('selected').textContent=pick.name||pick.s.road.n||'Local road'
  $('clear').hidden=!target
  const viewpoint=pick.parkWalk||pick.shopView
  $('streetView').href=streetView(viewpoint||pick,viewpoint?.yaw??(pick.yaw+(pick.reverse?PI:0)))
  if(center){
   const aim=pick.parkWalk||pick
   cx=aim.x;cz=aim.z
   if(pick.parkWalk)zoom=Math.max(zoom,10)
  }
  const walking=pick.parkWalk&&g.walkTrip&&g.onFoot&&!g.cyclist&&!g.transit?.rider?.active
  here=!!walking&&atViewpoint(g.onFoot,pick.parkWalk)
  preview=here?[]:g.route((g.under?g.underground(car.x,car.z,g.under):g.nearest(car.x,car.z,null,true)),pick,car.yaw)
  let distance=0
  for(let i=1;i<preview.length;i++)distance+=hypot(preview[i].x-preview[i-1].x,preview[i].z-preview[i-1].z)
  // The two sides of Boston Harbor have separate street networks.
  // Only offer navigation when the graph actually reaches the destination.
  const connected=preview.length>1
  const where=locate()
  stroll=walking&&!here?parkRoute(g,g.onFoot,pick.parkWalk):null
  if(stroll&&center){
   const xs=stroll.points.map(p=>p.x),zs=stroll.points.map(p=>p.z)
   cx=(Math.min(...xs)+Math.max(...xs))/2;cz=(Math.min(...zs)+Math.max(...zs))/2
   zoom=Math.min(zoom,W/(Math.max(...xs)-Math.min(...xs)+162),H/(Math.max(...zs)-Math.min(...zs)+168))
  }
  $('walkRoute').hidden=!stroll
  $('setnav').textContent=where.rapid||where.rail||g.onFoot?'Drive route':'Set route'
  const jumpLabel=here?'Back to walk':pick.pin?'Drive here':pick.parkWalk&&!stroll?'Start on foot':'Start here'
  $('jump').textContent=jumpLabel
  $('setnav').hidden=!connected
  $('setnav').classList.toggle('accent',!stroll)
  $('jump').classList.toggle('accent',!stroll&&!connected)
  $('routeInfo').textContent=here?'You’re here · Pick another landmark':stroll?fmt(stroll.metres)+' on foot · Hold Space to follow':pick.parkWalk?'Park on '+pick.parkWalk.street+' or start on foot':connected?area+' · '+fmt(distance)+(preview.fallback?' · Free drive':''):
   'Separate road network · Choose '+jumpLabel
  draw()
 }
 for(const p of featured){
  const b=document.createElement('button');b.textContent=p.parkWalk?'Boston Common':p.name
  b.onclick=()=>{search.value='';matches.hidden=true;zoom=p.parkWalk?10:Math.max(zoom,4);select(p,true)}
  $('places').append(b)
 }
 for(const tab of tabs)tab.onclick=()=>{
  search.value='';matches.hidden=true
  const area=tab.dataset.area,items=pts.filter(p=>p.area===area)
  const xs=items.map(p=>p.x),zs=items.map(p=>p.z)
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
  cx=(l+r)/2;cz=(t+b)/2
  zoom=clamp(Math.min(W/(r-l+1200),H/(b-t+1200)),1,maxZoom)
  select(pick.area===area?pick:items[0])
 }
 $('mapcredits').append($('sources').cloneNode(true));$('mapcredits').lastElementChild.removeAttribute('id')
 function changeZoom(f,x=.5,z=.5){
  const next=clamp(zoom*f,1,maxZoom)
  if(next===zoom)return
  cx+=(x-.5)*W*(1/zoom-1/next);cz+=(z-.5)*H*(1/zoom-1/next)
  zoom=next;draw()
 }
 $('more').onclick=()=>{
  if(zoom===1){cx=pick.x;cz=pick.z}
  changeZoom(1.75)
 }
 $('less').onclick=()=>changeZoom(1/1.75)
 $('fitMap').onclick=()=>{zoom=1;draw()}
 atlas.onwheel=e=>{
  e.preventDefault()
  const r=atlas.getBoundingClientRect()
  changeZoom(e.deltaY<0?1.26:.79,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 atlas.onpointerdown=e=>{
  if(drag||e.button!==0)return
  atlas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cz}
 }
 atlas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  if(hypot(drag.x-e.clientX,drag.y-e.clientY)>5)drag.moved=true
  if(!drag.moved)return
  cx=drag.cx+(drag.x-e.clientX)*W/(atlas.clientWidth*zoom);cz=drag.cz+(drag.y-e.clientY)*H/(atlas.clientHeight*zoom);redraw()
 }
 atlas.onpointercancel=atlas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
 atlas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const moved=drag.moved;drag=null
  if(moved)return
  const r=atlas.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*W/zoom+cx,z=((e.clientY-r.top)/r.height-.5)*H/zoom+cz
  if(trains?.active){
   const s=trains.find(x,z,18*W/(zoom*r.width))
   if(s){search.value='';matches.hidden=true;select(s)}
   else changeZoom(1.75,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
   return
  }
  let nearest=11*W/(zoom*r.width),pin
  for(const p of pts){
   const d=hypot(p.x-x,p.z-z)
   if(d<nearest){nearest=d;pin=p}
  }
  if(zoom>=4)for(const stop of walks){
   const p=stop.parkWalk,d=hypot(p.x-x,p.z-z)
   if(d<nearest){nearest=d;pin=stop}
  }
  search.value='';matches.hidden=true
  select(pin||g.nearest(x,z,s=>s.len>6,true))
 }
 function suggest(){
  matches.replaceChildren()
  const {results,hint}=lookup(search.value,activeArea)
  if(trains){
   const options=trains.suggest(search.value)
   if(trains.active||/green line|red line|station$|^mbta|^t stop/i.test(search.value.trim()))results.unshift(...options)
   else results.splice(Math.min(1,results.length),0,...options)
  }
  matches.hidden=!hint&&!results.length
  if(hint&&!results.length)matches.textContent=hint
  for(const {name,area,get} of results){
   const b=document.createElement('button'),region=document.createElement('span')
   b.textContent=name;region.textContent=area;b.append(region)
   b.onclick=()=>{matches.hidden=true;search.value=name;zoom=8;select(get(),true);search.blur()}
   matches.append(b)
  }
 }
 search.oninput=suggest;search.onfocus=()=>search.select()
 search.onkeydown=e=>{
  if(matches.hidden)return
  if(e.key==='Enter'){e.preventDefault();matches.firstElementChild?.click()}
  if(e.key==='ArrowDown'){e.preventDefault();matches.firstElementChild?.focus()}
  if(e.key==='Escape'){e.preventDefault();matches.hidden=true}
 }
 matches.onkeydown=e=>{
  if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
  if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||search).focus()}
 }
 $('city').addEventListener('pointerdown',e=>{if(!e.target.closest('#searchBox'))matches.hidden=true})
 function setTarget(goal){
  target=g.dispatch?.day?.goal(goal)||goal;last=-1000;route=[];trail.count=0
  $('nav').hidden=!target
  if(target)$('goal').textContent=target.name||target.s.road.n||'Route'
 }
 function open(){
  zoom=1;search.value='';matches.hidden=true;show('city')
  const line=trains?.view(),pedestrian=g.onFoot
  const onRoute=pedestrian&&walks.find(p=>p.parkWalk===g.walkTrip?.target?.parkWalk)
  let dest=line||onRoute||target||pick
  if(onRoute&&!line){
   cx=(onRoute.parkWalk.x+pedestrian.x)/2;cz=(onRoute.parkWalk.z+pedestrian.z)/2;zoom=10
  }else if(!line&&!target&&pedestrian){
   const {x,z}=pedestrian
   const poi=walks.find(item=>hypot(item.parkWalk.x-x,item.parkWalk.z-z)<5)
   dest=poi||g.nearest(x,z,s=>s.road.n&&s.road.t!=='service',true)||pick
   zoom=10;cx=x;cz=z
  }
  if(dest.pin)trains.fit(dest.branch)
  select(dest,!dest.pin&&!onRoute&&(!pedestrian||!!target))
 }
 for(const id of ['street','radar','openmap','nav'])$(id).onclick=open
 $('walkRoute').onclick=()=>{
  if(!stroll||!g.walkTrip)return
  const parkWalk=stroll.goal
  g.walkTrip.start({parkWalk,name:parkWalk.name,share:parkWalk.walkKey},stroll)
  show();notify('Hold Space to follow the path  ·  Shift to run')
 }
 $('setnav').onclick=()=>{const goal=pick;drive();setTarget(goal);show();notify('Follow the blue line')}
 $('clear').onclick=()=>{setTarget(null);show();notify('Route cleared')}
 $('jump').onclick=()=>{
  if(here){show();return}
  setTarget(null)
  if(pick.parkWalk)g.visitCommon(pick.parkWalk)
  else{warp(pick);show()}
  notify(pick.name||pick.s.road.n||'Boston')
 }
 return {open,streetView,footMap:base.mini,cycling:()=>mini(g.cyclist),guide:setTarget,road:()=>$('road').textContent,
  direction:()=>$('distance').textContent,hasRoute:()=>!!target,destination(){return target?[target.x,target.z,target.name]:null},
 restore(a){if(a){const h=g.nearest(a[0],a[1],null,true);setTarget({...h,name:a[2]})}},
 update(now,hit){
  if(target&&now-last>250){
   last=now
   if(g.dispatch?.day?.offLimits(target.s))setTarget(target)
   if(!target.challenge&&hypot(car.x-target.x,car.z-target.z)<14){notify('Arrived at '+(target.name||target.s.road.n||'destination'));setTarget(null)}
   else {route=g.route(hit||(g.under?g.underground(car.x,car.z,g.under):g.nearest(car.x,car.z,null,true)),target,car.yaw);drawWorld()}
  }
  mini()
 }}
}
