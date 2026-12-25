import {weatherPaving} from './streetscape.js'
import {staticTexture,staticGeometry,drapedGeometry} from './staticBuffers.js'
import {paintMouth,paintIntervals} from './streets/rim.js'
import * as T from 'three'
import {beaconHill,random,sin,cos,TAU,PI,hypot,clamp} from './roads.js'
const rand=random(44241)
export function texture(width,height,draw,repeat=true){
 const c=document.createElement('canvas');c.width=width;c.height=height;draw(c.getContext('2d'),width,height)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function sky(scene){
 const tex=texture(2048,1024,(c,w,h)=>{
  const g=c.createLinearGradient(0,130,0,532)
  ;[[0,'#3274b1'],[.52,'#539bda'],[.86,'#91c4eb'],[1,'#ffe5c2']].forEach(([i,col])=>g.addColorStop(i,col))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const glow=c.createRadialGradient(812,335,6,812,335,320);glow.addColorStop(0,'#fffdf2');glow.addColorStop(.035,'#fffbeb');glow.addColorStop(.08,'#ffe5b6af');glow.addColorStop(1,'#ffd59300');c.fillStyle=glow;c.fillRect(0,0,w,h)
  for(let group=0;group<32;group++){
   const x=rand()*w,y=260+rand()*236,s=.2+rand()
   for(let i=0;i<54;i++){
    const a=rand()*2-1,b=rand(),xx=x+98*a*s,yy=y-20*s*b*(1-a*a),r=(5+17*rand())*s
    for(const shift of [0,...(xx<r*2?[w]:xx>w-r*2?[-w]:[])]){
    c.save();c.translate(xx+shift,yy);c.scale(1.9,.6+b*.35);c.beginPath();c.arc(0,0,r,0,TAU)
    const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,'rgba(255,250,240,.34)');g.addColorStop(1,'rgba(238,244,255,.02)');c.fillStyle=g;c.fill();c.restore()
    }
   }
  }
  c.fillStyle='#82796d';c.fillRect(0,h/2+20,w,h/2)
 },false)
 tex.mapping=T.EquirectangularReflectionMapping;scene.background=tex
 const reflect=texture(1024,512,(c,w,h)=>{
  c.drawImage(tex.image,0,0,w,h)
  for(let i=0;i<130;i++){let top=228+rand()*48,x=rand()*w
   c.fillStyle=['#665a4e','#332f30','#383d47','#726955'][i%4];c.fillRect(x,top,12,310-top)
   c.fillStyle='#b3bcbae0';for(let j=0;j<6;j++)if(rand()<.7)c.fillRect(x+1,top+5+j*8,8,4)
  }
 },false)
 reflect.mapping=T.EquirectangularReflectionMapping;scene.environment=reflect;scene.environmentIntensity=.72
 scene.fog=new T.FogExp2(0xc5d4e2,.00101)
}
function paving(type){
 return texture(512,512,(c,w,h)=>{
  const image=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const c1=type==='road'?118:type==='stone'?209:183,f=(rand()+rand()-1)*(type==='road'?48:38)
   image.data[i*4]=image.data[i*4+1]=image.data[i*4+2]=c1+f;image.data[i*4+3]=255
  }c.putImageData(image,0,0)
  for(let i=0;i<2500;i++){
   const x=rand()*w,y=rand()*h
   c.fillStyle=i%2?'#2825240c':'#f5e8d510'
   c.beginPath();c.ellipse(x,y,1+rand()*8,1+rand()*9,0,0,TAU);c.fill()
  }
  if(type==='stone'){
   for(let i=0;i<512;i+=64){
    c.fillStyle='#4e4e4e50';c.fillRect(i,0,1.4,512);c.fillRect(0,i,512,1.4)
    c.fillStyle='#fbf4ec60';c.fillRect(i+1,0,1,512);c.fillRect(0,i+1,512,1)
   }
  }
  if(type==='road'){
   for(let i=0;i<6;i++){
    let x=rand()*420+46,y=rand()*370+60;c.beginPath();c.moveTo(x,y)
    for(let k=0;k<14;k++){x+=rand()*13-5;y+=rand()*15-4;c.lineTo(x,y)}
    c.lineWidth=.65;c.strokeStyle='#27262869';c.stroke()
   }
  }
 })
}
export function terrain(scene,data,graph){
 const mats={},bins=new Map
 const height=graph.height
 const surface=(id,color,height,map,tile,order,material=T.MeshLambertMaterial)=>{
  if(id!=='water')staticTexture(map)
  mats[id]={height,tile,mat:new material({color,map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-order*.008,polygonOffsetUnits:-order})}
  mats[id].mat.userData.ground=id
 }
 surface('stone',0xf1e4d5,-.062,paving('stone'),12,1)
 surface('curb',0xc7b7a5,-.028,null,1,3)
 surface('edge',0x45444a,-.013,null,1,4)
 surface('road',0xbfc4cf,0,paving('road'),8,5)
 surface('under',0xbfc4cf,-.029,mats.road.mat.map,8,3)
 surface('paint',0xeee9cf,.009,null,1,8)
 surface('gold',0xffc452,.009,null,1,8)
 surface('grass',0x92b263,-.052,paving('grass'),6,2)
 surface('water',0x43889e,-.036,texture(256,256,(c,w,h)=>{
  c.fillStyle='#fafcff';c.fillRect(0,0,w,h)
  for(let i=0;i<1300;i++){
   c.fillStyle='#28689156';c.beginPath()
   c.ellipse(rand()*w,rand()*h,rand()*14+.5,rand()*1.5+.4,(rand()-.5)*.48,0,TAU);c.fill()
  }
 }),15,2.5,T.MeshPhongMaterial)
 graph.pavement=mats
 const water=scene.userData.water=mats.water.mat
 water.specular.set(0xd7eef4);water.shininess=48
 water.envMap=scene.environment;water.combine=T.MixOperation;water.reflectivity=.24
 water.bumpMap=water.map.clone();water.bumpMap.repeat.set(1.31,1.75);water.bumpScale=.068
 surface('riverside',0xe4e5de,-.027,mats.road.mat.map,5,2.88)
 weatherPaving(mats.riverside.mat)
 surface('walk',0xe4ccaa,-.044,paving('grass'),5,2.3)
 surface('sand',0xffdd9d,-.048,mats.grass.mat.map,4,2.2)
 surface('sidewalk',0xebdfcf,-.033,mats.stone.mat.map,11,2.7)
 for(const k of ['road','under','paint','gold','stone','sidewalk'])weatherPaving(mats[k].mat)
 // Oversized ocean extensions are outside the DEM.
 mats.offshore=mats.water
 mats.lawn=mats.grass
 surface('brick',0xf3d4ba,-.032,texture(512,512,(c,w,h)=>{
  const r=random(1939),fill=['#a9614d','#b66655','#bb7863','#bd7160','#935344','#b67160']
  c.fillStyle='#8a7467';c.fillRect(0,0,w,h)
  for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
   c.fillStyle=fill[Math.floor(r()*fill.length)]
   c.fillRect(i*32+(j%2)*16,j*16,31.1,15.1)
   c.fillStyle='#edccae50';c.fillRect(i*32+(j%2)*16,j*16,31,1.2)
  }
 }),3.27,2.8)
 function batch(id){
  let b=bins.get(id);if(!b){b={id,arr:[],idx:[],uv:[]};bins.set(id,b)}
  return b
 }
 function point(buf,x,z){
  const s=mats[buf.id];buf.arr.push(x,s.height,z)
  if(buf.id==='stone'||buf.id==='lawn'||buf.id==='offshore')buf.uv.push(x/s.tile,z/s.tile)
 }
 function quad(id,x,z,dx,dz,l,r,from,to,L=l,R=r){
  const b=batch(id),i=b.arr.length/3
  point(b,x+dx*from-dz*l,z+dz*from+dx*l);point(b,x+dx*to-dz*L,z+dz*to+dx*L)
  point(b,x+dx*to-dz*R,z+dz*to+dx*R);point(b,x+dx*from-dz*r,z+dz*from+dx*r)
  b.idx.push(i,i+2,i+1,i,i+3,i+2)
 }
 function disk(id,x,z,r){
  const b=batch(id),k=b.arr.length/3
  point(b,x,z)
  for(let i=0;i<12;i++){point(b,x+r*cos(i*TAU/12),z+r*sin(i*TAU/12));b.idx.push(k,k+1+(i+1)%12,k+1+i)}
 }
 function poly(id,p){
  if(p.length<3)return
  const shape=p.map(([x,z])=>new T.Vector2(x,z))
  const tr=T.ShapeUtils.triangulateShape(shape,[])
  const b=batch(id),k=b.arr.length/3
  for(const v of shape)point(b,v.x,v.y)
  for(const t of tr)b.idx.push(k+t[0],k+t[2],k+t[1])
 }
 function roadSurface(s,fine){
  const {a,b,w,road,dx,dz,len,offset,paint:mouth,pave:q}=s
  // Taper the asphalt and narrow the shoulders at the same rate.
  // The centre shift is independent of the lane width, so curb
  // markings and the centreline keep a constant thickness.
  const strip=(id,l,r,from=0,to=len,edge=false)=>{
   if(!q)return quad(id,a.x,a.z,dx,dz,l,r,from,to)
   const L=q.a+q.k*from,R=q.a+q.k*to
   const roadbed=id!=='paint'&&id!=='gold'
   const shift=roadbed?1:edge?Math.sign(l+r):0
   const u=shift*(q.w+q.m*from-w),v=shift*(q.w+q.m*to-w)
   return quad(id,a.x,a.z,dx,dz,l+L+(roadbed?-u:u),r+L+u,from,to,l+R+(roadbed?-v:v),r+R+v)
  }
  const x=a.x+dx*len*.5,z=a.z+dz*len*.5
  if(graph.cambridge(x,z)&&!road.b&&!road.u&&!road.slip&&!road.damDrive){
   if(fine)return
   const v=Math.min(w*.92,5.8)
   strip('under',-v,v,-.3,len+.3);return
  }
  if(!fine){strip('road',-w,w);return}
  if(!road.b&&!road.u&&graph.city(x,z)==='Somerville'&&road.t!=='service'&&!/motorway|trunk/.test(road.t))strip('sidewalk',-w-2.15,w+2.15,-.65,len+.65)
  if(!road.b&&!road.u&&beaconHill(x,z)&&road.t!=='service'&&!/motorway|trunk/.test(road.t))strip('brick',-w-2.38,w+2.38,-.48,len+.48)
  strip('curb',-w-.6,w+.6);strip('edge',-w-.17,w+.17)
  if(mouth)paintMouth(mouth,w,len,road.o,strip,s)
  const start=mouth?mouth[2]*.01:a.cut,end=len-(mouth?mouth[5]*.01:b.cut)
  if(end<=start+.2)return
  const paint=(id,y,width,from=start,to=end,mask=null,limit=.319)=>{
   const mark=(a,b)=>{
    if(mouth&&b-a<limit)return
    strip(id,y-width/2,y+width/2,a,b,Math.abs(y)>w-.53)
   }
   const draw=mask?(a,b)=>paintIntervals(mask,a,b,mark):mark
   if(mouth?.gaps)paintIntervals(mouth.gaps,from,to,draw)
   else draw(from,to)
  }
  const dash=y=>{
   for(let i=Math.floor((start+offset)/7)*7-offset;i<end;i+=7)if(i+2.8>start)paint('paint',y,.117,Math.max(i,start),Math.min(i+2.8,end),null,.854)
  }
  if(road.n==='Science Park')return
  if(road.damDrive){
   for(let i of [-1,1]){
    paint('gold',i*.111,.134)
    paint('paint',i*7.468,.119)
    dash(3.626*i)
   }
   return
  }
  if(road.n==='Airport Road'){
   // Upper and lower terminal roads share one surface. Never stack
   // the paint of two parallel ramps over the same drivable strip.
   const opposed=graph.nearest(x,z,s=>s.road!==road&&s.road.n==='Airport Road'&&Math.abs(s.dx*dx+s.dz*dz)>.85)
   if(opposed&&opposed.d<opposed.s.w+w)return
  }
  if(road.parkway){
   if(road.parkway.lanes===3){dash(-1.891);dash(1.891)}
   else dash(0)
   paint('gold',.348-w,.121)
   paint('paint',w-.347,.124)
   return
  }
  // Curb parking on a local street is not a second through lane.
  const local=road.t==='residential'||road.t==='service'||road.t==='living_street'
  const narrow=q?Math.min(q.w,q.W):w
  const bikeR=s.cycle?.right?.strip,bikeL=s.cycle?.left?.strip
  if(road.o&&!local&&narrow>=3.586&&!bikeL&&!bikeR)dash(0)
  if(!road.o&&(!local||narrow>5.12)&&narrow>=3.15){
   paint('gold',-.127,.098);paint('gold',.127,.098)
   if(w>6.25){if(!bikeR)dash(w/2);if(!bikeL)dash(-w/2)}
  }
  if(w>=4.42&&!local&&narrow>3.96){
   if(!bikeR)paint('paint',w-.37,.1,start,end,mouth?.right,1.49)
   if(!bikeL)paint('paint',.37-w,.1,start,end,mouth?.left,1.49)
  }
  if(mouth||road.n==='Airport Road'||road.n==='Terminal B')return
  if(end-start>2.8&&w>2.65&&!['motorway','motorway_link','trunk','trunk_link'].includes(road.t)){
   for(const s of [1,-1]){
    if(!(s===1?a:b).junction||(s===-1&&end-start<7))continue
    const x=s===1?start:end-2.12
    for(let i=-w+.44;i<w-.75;i+=.8)paint('paint',i,.385,x,x+2.12)
    if(s===-1||!road.o)strip('paint',s===1||road.o?-w+.25:.15,s===1?-.15:w-.25,x+(s===1?2.74:-.85),x+(s===1?3.02:-.57))
   }
  }
 }
 // Keep source features in blocks and allocate buffers only inside the view
 // radius. Include complete polygon bounds so long bridges and the harbor
 // remain visible even when the first vertex is across town.
 const grid=new Map(),size=360,root=new T.LOD()
 function tile(x,z,shapes=false){
  const i=Math.floor(x/size),j=Math.floor(z/size),key=i*10000+j+(shapes?1e6:0)
  if(!grid.has(key))grid.set(key,{
   l:i*size,t:j*size,r:(i+1)*size,b:(j+1)*size,
   shapes:[],nodes:[],segments:[],ground:[],meshes:null,near:null
  })
  return grid.get(key)
 }
 function extend(t,x,z){
  t.l=Math.min(t.l,x);t.t=Math.min(t.t,z);t.r=Math.max(t.r,x);t.b=Math.max(t.b,z)
 }
 const [left,top,right,bottom]=data.bounds
 // The offshore clip edge can be closer than the camera's far plane.
 // Carry only its water segments to the horizon beyond the playable map.
 function horizon(p){
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [x,z]=p[j],[X,Z]=p[i]
   if(x===right&&X===right)quad('offshore',right,Math.min(z,Z),1,0,0,Math.abs(z-Z),0,1450)
   if(z===bottom&&Z===bottom)quad('offshore',Math.min(x,X),bottom,1,0,0,1450,0,Math.abs(x-X))
   if(x===right&&z===bottom)quad('offshore',right,bottom,1,0,0,1450,0,1450)
  }
 }
 for(let i=Math.floor(left/240)*240-240;i<right+240;i+=240)for(let j=Math.floor(top/240)*240-240;j<bottom+240;j+=240){
  const t=tile(i,j)
  t.ground.push([i,j]);extend(t,i+240,j+240)
 }
 for(const [id,polys] of [['grass',data.parks],['sand',data.beaches],['water',data.water],['walk',data.paths]]){
  for(const p of polys||[]){
   if(!p.length)continue
   const t=tile(...p[0],true)
   t.shapes.push([id==='walk'&&p.asphalt?'riverside':id,p])
   for(const [x,z] of p)extend(t,x,z)
  }
 }
 for(const n of graph.nodes)if(!n.deck&&n.edges.some(s=>!s.bridge))tile(n.x,n.z).nodes.push(n)
 for(const s of graph.segments){
  if(s.bridge)continue
  const t=tile(s.a.x,s.a.z)
  t.segments.push(s);extend(t,s.b.x,s.b.z)
 }
 function build(t,fine){
  if(!fine)for(const [x,z] of t.ground){
   const town=graph.city(x+120,z+120)
   const b=batch(town==='Cambridge'||town==='Somerville'?'lawn':'stone')
   const k=b.arr.length/3
   for(let j=0;j<=20;j++)for(let i=0;i<=20;i++){
    point(b,x+12*i,z+12*j)
    const n=k+i+j*21
    if(i<20&&j<20)b.idx.push(n,n+21,n+1,n+1,n+21,n+22)
   }
  }
  for(const [id,p] of t.shapes){
   if(id!=='walk'&&id!=='riverside'){poly(id,p);if(id==='water')horizon(p);continue}
   for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,l=hypot(dx,dz)
    if(p.width){
     if(l>.1){
      const w=p.width*.5
      quad(id,x,z,dx/l,dz/l,-w,w,0,l);disk(id,x,z,w)
      if(i===p.length-1)disk(id,x+dx,z+dz,w)
     }
     continue
    }
    if(graph.north?.clip(x+dx*.5,z+dz*.5))continue
    if(l>.1&&!graph.bridges?.some(b=>b.contains(x+dx*.5,z+dz*.5,3.4)&&Math.abs(b.height(x+dx*.5,z+dz*.5)-height(x+dx*.5,z+dz*.5))>1.1&&graph.water.contains(x+dx*.5,z+dz*.5)))quad('walk',x,z,dx/l,dz/l,-1,1,-.3,l+.3)
   }
  }
  for(const n of t.nodes){
   const {x,z,w}=n.asphalt||n
   if(graph.cambridge(n.x,n.z)&&!n.edges.some(s=>s.road.b||s.road.u))continue
   if(fine){disk('curb',x,z,w+.6);disk('edge',x,z,w+.17)}
   else disk('road',x,z,w)
  }
  for(const s of t.segments)roadSurface(s,fine)
  const meshes=[]
  const rooms=[...(graph.foundations||[]),...(graph.railCuts||[])].filter(q=>t.r>=q.l&&t.l<=q.r&&t.b>=q.t&&t.t<=q.b)
  for(const b of bins.values()){
   const {arr:a,id,uv}=b,s=mats[id]
   const cut=t.l<184&&t.r> -331&&t.t< -43&&t.b> -330?graph.cutTerrain:
    t.l<845&&t.r>716&&t.t< -1278&&t.b> -1367?graph.greenCut:null
   let idx=cut&&id!=='offshore'?cut(b,id):b.idx
   if(rooms?.length&&id!=='offshore'){
    for(const q of rooms)idx=q.cut({arr:a,idx,uv},id)
   }
   let g
   if(id==='stone'||id==='lawn'||id==='offshore'){
    if(id!=='offshore')for(let i=0;i<a.length;i+=3)a[i+1]+=(height.underlay||height)(a[i],a[i+2])
    g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(a,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
   }else{
    g=drapedGeometry(split=>{
     for(let j=0;j<idx.length;j+=3){
      const u=3*idx[j],v=3*idx[j+1],w=3*idx[j+2]
      split(a[u],a[u+2],a[v],a[v+2],a[w],a[w+2])
     }
    },height,{lift:s.height,tile:s.mat.map?s.tile:0,level:id==='water'?height.level:null})
   }
   g.computeVertexNormals()
   staticGeometry(g)
   const m=new T.Mesh(g,mats[b.id].mat);m.receiveShadow=true
   meshes.push(m);root.add(m)
  }
  bins.clear()
  return meshes
 }
 function retire(meshes){
  for(const mesh of meshes){root.remove(mesh);mesh.geometry.dispose()}
  return null
 }
 let lastX=Infinity,lastZ=Infinity
 root.update=camera=>{
  const matrix=camera.matrixWorld.elements,x=matrix[12],z=matrix[14]
  const time=performance.now()*.00001
  water.bumpMap.offset.set(time*.39%1,time%1)
  if((x-lastX)**2+(z-lastZ)**2<24**2)return
  lastX=x;lastZ=z
  for(const t of grid.values()){
   const dist=Math.max(0,t.l-x,x-t.r)**2+Math.max(0,t.t-z,z-t.b)**2
   t.dist=dist
   if(t.meshes&&dist>1650**2)t.meshes=retire(t.meshes)
   if(t.near&&dist>560**2)t.near=retire(t.near)
  }
  // Release distant GPU buffers before allocating the destination.
  for(const t of grid.values()){
   if(!t.meshes&&t.dist<1450**2)t.meshes=build(t,false)
   // Road markings and curbs are separate so a distant strip of paint
   // doesn't cost more than a whole street. Never rebuild the base asphalt.
   if(!t.near&&t.dist<438**2&&(t.segments.length||t.nodes.length))t.near=build(t,true)
  }
 }
 root.name='Streets and shoreline';scene.add(root)
}
