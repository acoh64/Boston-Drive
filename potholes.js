import * as T from 'three'
import {random,clamp} from './roads.js'
import {staticTexture} from './staticBuffers.js'
import {drape} from './relief.js'
import {nearby} from './nearby.js'
import {air} from './atmosphere.js'

const {PI,sin,cos,abs,max,min,hypot}=Math
function piece(c,r,k){
 const pit=k<4
 function slab(L,n=84){
  c.beginPath()
  for(let j=0;j<n;j++){
   const a=j*PI*2/n,f=.957+.091*sin(a*5+k)+.073*sin(a*7+k*3)+.038*sin(a*13)+r()*.074
   c.lineTo(cos(a)*f*L,sin(a)*f*L)
  }
  c.closePath()
 }
 function crack(x,z,a,len,depth,width){
  c.lineWidth=width
  const line=[[x,z]]
  for(let i=0;i<len;i++){
   x+=cos(a)*6+r()*3;z+=sin(a)*5
   a+=r()*.995-.527
   line.push([x,z])
   if(depth&&r()<.119)crack(x,z,a+(r()<.5?-1:1)*(.67+r()*.8),6+r()*9,depth-1,width*.677)
  }
  for(const h of [2,0]){
   c.beginPath()
   for(const [x,z]of line)c.lineTo(x,z+h)
   c.strokeStyle=h?'rgba(193,183,164,.28)':'rgba(18,19,23,.81)'
   c.lineWidth=width;c.stroke()
  }
 }
 const angle=2*PI*r()
 for(let i=0;i<7;i++){
  const a=angle+i*2.399
  crack(77*cos(a),77*sin(a),a,10+r()*18,2,r()*3.5+1.526)
 }
 if(pit){
  for(let i=0;i<440;i++){
   const a=r()*2*PI,m=83+89*r()**3,R=1.7+r()*5.2
   c.fillStyle=i%2?'#231e1c98':'#716d67b5'
   c.fillRect(m*cos(a),m*sin(a),R,R*.87)
  }
 }
 function coat(l,col){
  if(pit)slab(l)
  else{
   c.beginPath()
   for(let j=0;j<4;j++)for(let i=0;i<49;i++){
    const s=i/49*2-1,t=1+r()*.033+.011*sin(s*42+j)
    c.lineTo(l*[s,t,-s,-t][j],l*[-t,s,t,-s][j])
   }
   c.closePath()
  }
  c.fillStyle=col;c.fill()
 }
 if(pit){
  coat(131,'#3a3839bb');coat(121,'#636062')
  coat(112,'#4c4642')
  coat(101,'#262428')
  const sun=c.createLinearGradient(-14,-99,19,93)
  sun.addColorStop(0,'#1a191a');sun.addColorStop(.3,'#252329')
  sun.addColorStop(.78,'#403b38');sun.addColorStop(1,'#807466')
  coat(93,sun)
  c.save()
  slab(88);c.clip()
  c.fillStyle='#413b376c';c.fillRect(-103,-44,206,166)
  for(let j=0;j<370;j++){
   const x=r()*177-89,z=r()*164-71,w=1+r()**4*14
   c.fillStyle=r()<.5?'#13111488':'#9d8f783c';c.fillRect(x,z,w,r()*w)
  }
  c.restore()
  for(let j=0;j<169;j++){
   const a=2*PI*r(),L=90+r()*39,x=cos(a)*L,y=sin(a)*L
   c.fillStyle=['#938b7b','#696360','#423d39','#202023'][j%4]
   c.beginPath();c.moveTo(x,y);c.lineTo(x-r()*17,y+r()*13);c.lineTo(x+r()*5,y+r()*10);c.fill()
  }
 }else{
  coat(143,'#2e2e30');coat(139,'#212026');coat(134,['#4a494c','#49484b','#3b3c40','#666362'][k-4])
  for(let j=0;j<12;j++)crack(-137+272*r(),-132+(j%2)*264,(j%2?-1:1)*1.7,3+r()*9,1,r()*1.6+.625)
 }
 for(let j=0;j<5700;j++){
  const x=r()*326-163,z=r()*326-163
  if(pit&&x*x+z*z>148**2)continue
  c.fillStyle=j%3?'#1a171529':'#eccfa82d'
  c.fillRect(x,z,1.1+r()*3.688,r()*4)
 }
}
function atlas(){
 const page=document.createElement('canvas')
 page.width=1536;page.height=768
 const c=page.getContext('2d')
 const r=random(31742)
 for(let k=0;k<8;k++){
  c.save();c.translate(192+384*(k%4),192+(k>3?384:0))
  c.beginPath();c.rect(-187,-187,374,374);c.clip()
  piece(c,r,k)
  c.restore()
 }
 const m=new T.CanvasTexture(page)
 m.colorSpace=T.SRGBColorSpace;m.anisotropy=8
 staticTexture(m);return m
}
function field(rows){
 const cells=nearby(rows,34)
 let X=1e6,Z=1e6,list=[]
 function local(x,z){
  if((X-x)**2+(Z-z)**2>16){
   list=[...cells.within(x,z,14)]
   X=x;Z=z
  }
  return list
 }
 return {rows,local,within:cells.within}
}
// Recipe shared by the low spots, shocks and challenge physics. Real street
// centerlines, fictional pavement defects. Never place one on a rail deck.
export function streetPits(g){
 const items=[],r=random(424850)
 for(const {a,b,len,dx,dz,w,road,bridge}of g.segments){
  if(bridge||road.b||road.u||road.slip||road.subway||w<2.27||len<13||road.t==='motorway'||road.n==='Airport Road')continue
  const density=/^residential|unclassified|tertiary/.test(road.t)?1:.746
  const spacing=49/density
  for(let t=4+a.cut+r()*spacing*1.867;t<len-b.cut-5;t+=spacing*(.45+r()*2.27)){
   const shift=(r()-.5)*(w*2-2.962)
   const x=a.x+dx*t-dz*shift,z=a.z+dz*t+dx*shift
   const pit=r()<.268,radius=pit?.184+r()**2*.281:.34+r()*.531
   items.push({x,z,u:dx,v:dz,across:radius,along:radius*(pit?.653+.643*r():.94+r()**2*1.863),
    kind:(pit?0:4)+Math.floor(r()*4),depth:pit?.036+.074*r():.008+.012*r()})
  }
 }
 return field(items)
}
export function brokenStreets(root,g){
 const base=streetPits(g)
 const mat=new T.MeshLambertMaterial({map:atlas(),alphaTest:.293,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-.091,polygonOffsetUnits:-4})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.bdRain=air.bdRain;shader.uniforms.bdSnow=air.bdSnow
  shader.vertexShader='varying vec2 pitMap;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   pitMap=uv;
  `)
  shader.fragmentShader='varying vec2 pitMap; uniform float bdRain,bdSnow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float hollow=step(.5,pitMap.y)*(1.-smoothstep(.132,.237,length(fract(pitMap*vec2(4.,2.))-.5)));
   float shine=.22+.04*sin(pitMap.y*5213.)+.018*sin(402.*pitMap.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(shine*.68,shine*.92,shine),bdRain*hollow*.88);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.43,.54),bdSnow*(.79-hollow*.508));
  `)
 }
 // Only the active neighborhood is tessellated. The source rows stay
 // queryable so that a wheel never needs to read from the GPU.
 const geo=new T.BufferGeometry(),limit=32000
 const pos=new T.BufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage)
 const uv=new T.BufferAttribute(new Float32Array(limit*2),2).setUsage(T.DynamicDrawUsage)
 const up=new T.BufferAttribute(new Float32Array(limit*3),3)
 for(let i=0;i<limit;i++)up.setY(i,1)
 geo.setAttribute('position',pos);geo.setAttribute('uv',uv);geo.setAttribute('normal',up)
 geo.setDrawRange(0,0)
 const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;mesh.frustumCulled=false
 mesh.name='Street repairs · loose aggregate, subsidence and frost heaves'
 root.add(mesh)
 let q,n=0,x0=1e6,z0=1e6,last=null
 function vertex(x,z){
  const dx=x-q.x,dz=z-q.z
  const U=.5+.243*(dx*q.u+dz*q.v)/q.along,V=.5+.243*(dx*q.v-dz*q.u)/q.across
  pos.setXYZ(n,x,g.height(x,z)+(q.gold?.023:q.kind>3?.002:.016),z)
  uv.setXY(n++,(q.kind%4+U)/4,(q.kind>3?V:1+V)*.5)
 }
 const split=drape((p,size)=>{
  for(let j=4;j<size;j+=2){
   if(n>limit-3)return
   vertex(p[0],p[1]);vertex(p[j-2],p[j-1]);vertex(p[j],p[j+1])
  }
 },g.height.level)
 function stamp(p){
  q=p
  const ax=p.u*p.along*2,az=p.v*p.along*2,bx=p.v*p.across*2,bz=-p.u*p.across*2
  const A=[p.x-ax-bx,p.z-az-bz],B=[p.x+ax-bx,p.z+az-bz],
   C=[p.x+ax+bx,p.z+az+bz],D=[p.x-ax+bx,p.z-az+bz]
  split(...A,...B,...C);split(...C,...D,...A)
 }
 function sync(x,z){
  const bonus=g.job?.pits
  if((x0-x)**2+(z0-z)**2<18**2&&last===bonus)return
  x0=x;z0=z;last=bonus;n=0
  for(const k of base.within(x,z,183))stamp(k)
  if(bonus)for(const k of bonus.within(x,z,183))stamp(k)
  for(const attr of [pos,uv]){
   attr.clearUpdateRanges()
   if(n){attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true}
  }
  geo.setDrawRange(0,n)
 }
 g.damageField=base
 return sync
}
export {field as pitField}
export function depression(q,x,z,tire=.084){
 const a=x-q.x,b=z-q.z
 if(abs(a)>3.27||abs(b)>3.27)return 0
 const k=((a*q.u+b*q.v)/(q.along+tire))**2+((a*q.v-b*q.u)/(q.across+tire))**2
 return k<1?min(1,(1-k)*2.637):0
}
