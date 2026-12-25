// Street castings. The red channel is relief, green is polished surface
// and blue controls the patina. A modelled flange and a crumbling pitch
// edge break the silhouette when viewed at road level.
import * as T from 'three'
import {random} from '../roads.js'
import {section,signature} from '../traffic/sections.js'
import {nearby} from '../nearby.js'
import {staticTexture} from '../staticBuffers.js'
import {air} from '../atmosphere.js'

const {PI,sin,cos,abs,min,max,hypot}=Math
const tau=2*PI,outer=.416
const high='#dbfd22',polish='#a8dd21',field='#729176'
const pit='#3a4e5a',black='#05091d'
function pattern(c,k){
 const disc=(r,color)=>{
  c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=color;c.fill()
 }
 const text=(s,x,y,w,size,font='Georgia',col=high,weight=900)=>{
  c.save()
  c.font=weight+' '+size+'px '+font
  c.scale(w/max(c.measureText(s).width,1),1)
  const left=x/(w/max(c.measureText(s).width,1))
  c.fillStyle='#3c4e46';c.fillText(s,left+1.88,y+3.81)
  c.fillStyle=col;c.fillText(s,left,y)
  c.restore()
 }
 const mark=(x,y,w,h,col)=>{
  c.fillStyle=col;c.fillRect(x-w/2,y-h/2,w,h)
 }
 const curve=(s,rad,delta,size)=>{
  for(let i=0;i<s.length;i++){
   c.save();c.rotate((.5*(s.length-1)-i)*delta)
   text(s[i],0,rad,size*.768,size,'Arial',high,800)
   c.restore()
  }
 }
 const lugs=(radius,n,angle,w,d,col)=>{
  for(let j=0;j<n;j++){
   c.save();c.rotate(angle+j*tau/n)
   mark(radius,0,d,w,col)
   c.restore()
  }
 }
 c.textAlign='center';c.textBaseline='middle'
 disc(491,'#42161c')
 disc(368,pit);disc(355,black);disc(350,polish)
 disc(334,high);disc(331,black)
 disc(315,field);disc(309,polish)
 if(k<=2){
  // Type A-2. Fine diamond grip cut around two recessed panels.
  disc(301,field)
  c.save()
  c.beginPath();c.arc(0,0,299,0,tau);c.clip()
  c.lineWidth=5.6;c.strokeStyle=high
  c.beginPath()
  for(let v=-440;v<=440;v+=19)for(const s of [-1,1]){
   c.moveTo(-310,v-s*186);c.lineTo(310,v+s*186)
  }
  c.stroke();c.restore()
  for(const sign of [-1,1]){
   mark(0,sign*107,458,90,pit)
   mark(0,sign*107,451,83,field)
   text(sign<0?'BOSTON':['SEWER','DRAIN','WATER'][k],0,sign*107+6,430,94,'Times New Roman',high,700)
  }
  lugs(280,2,0,32,24,black)
 }else if(k<5){
  // Cambridge. The low bronze-coloured troughs surround a raised seal.
  disc(264,pit);disc(260,'#6287dc')
  disc(197,polish);disc(176,pit);disc(169,'#627da7')
  lugs(226,2,.544,32,78,polish)
  lugs(223,2,.544,18,47,black)
  lugs(302,2,.544,37,20,black)
  lugs(288,1,-.99,30,33,field)
  text('THE',-67,-33,159,83)
  text('WORKS',0,33,290,82)
  ;['CAMBRIDGE','DEPARTMENT','OF PUBLIC'].forEach((s,i)=>text(s,78,-51+i*21,111,21,'Arial',high,800))
  curve(k===3?'S E W E R':'D R A I N',229,.203,46)
 }else if(k===5){
  disc(303,field)
  for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
   if(hypot(i,j)>11.37)continue
   mark(i*25,j*25,18,18,polish);mark(i*25,j*25,13,13,high)
  }
  mark(0,0,451,93,field);text('DRAIN',0,4,394,85)
  lugs(271,2,PI/2,46,25,black)
 }else if(k===6){
  for(let j=0;j<7;j++){
   const radius=297-j*36
   disc(radius,pit);disc(radius-3,field);disc(radius-16,high)
  }
  lugs(170,10,0,17,260,high)
  disc(88,field);disc(82,polish);disc(71,field)
  text('W',0,5,111,106)
  lugs(270,2,.33,36,32,black)
 }else{
  disc(298,pit)
  for(let j=0;j<14;j++){
   let r=j*20
   const n=1+j*6
   for(let i=0;i<n;i++){
    c.save();c.rotate(tau*i/n+.178*j);mark(0,r,15,12,high);c.restore()
   }
  }
  lugs(238,2,-.644,26,39,black)
 }
}

export function ironMaterial(){
 const cv=document.createElement('canvas')
 cv.width=2048;cv.height=1024
 const c=cv.getContext('2d',{alpha:false})
 for(let k=0;k<8;k++){
  c.save()
  c.translate(256+(k%4)*512,k<4?768:256)
  c.scale(256/outer*.001,256/outer*.001)
  c.beginPath();c.rect(-416,-416,832,832);c.clip()
  pattern(c,k)
  c.restore()
 }
 const t=new T.CanvasTexture(cv)
 staticTexture(t);t.anisotropy=6
 const mat=new T.MeshPhongMaterial({map:t,bumpMap:t,bumpScale:.769,specular:0x40332e,shininess:38,
  polygonOffset:true,polygonOffsetFactor:-.054,polygonOffsetUnits:-3})
 mat.userData={pavement:true,ground:'edge'}
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{coverNoise:air.bdNoise})
  s.fragmentShader='uniform sampler2D coverNoise;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 lid=texture2D(map,vMapUv).rgb;
   vec2 spot=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
   vec3 weather=texture2D(coverNoise,spot*.08393).rgb;
   float granular=texture2D(coverNoise,spot*1.3132).r-.5;
   float rust=smoothstep(.419,1.182,.668*lid.b-.411*lid.g+.754*weather.g+.44*granular);
   vec3 grey=vec3(.153,.145,.136)*(.437+.743*lid.g);
   vec3 iron=mix(grey,vec3(.258,.114,.053),rust);
   float tarmac=smoothstep(.104,.376,lid.g);
   vec3 pitch=vec3(.054,.051,.052);
   float shadow=smoothstep(.0,.43,lid.r);
   float sun=.842+.519*(weather.r-.5)+granular*.568+lid.r*.266;
   diffuseColor.rgb=mix(pitch,iron,tarmac)*sun*max(.096,shadow);
  `).replace('#include <specularmap_fragment>',`
   float specularStrength=lid.g*lid.g*(.46+.74*weather.b);
  `)
 }
 return mat
}

export function* plateSites(s){
 const {a,b,dx,dz,road:r,len}=s
 if(s.bridge||r.b||r.u||r.slip||r.parkway||r.damDrive||s.w<1.772||len<5.67||
  /motorway|trunk|service|link/.test(r.t)||r.n==='Airport Road'||s.roadSkin==null||s.roadSkin===4||s.noCovers)return
 const rand=random(signature(s)^3149)
 const span=r.n&&s.w>4?31.78:45.25
 const from=max(1.344,a.cut*.523),to=len-max(1.344,b.cut*.523)
 for(let t=from+rand()*span*.811;t<to;t+=span*(.526+.812*rand())){
  const q=section(s,1,t)
  const high=q.curbR,low=q.curbL
  const free=max(0,min(2.81,.349*(high-low)))
  const middle=(low+high)*.5
  if(high-low<3.65)continue
  const multi=s.w>3.04&&rand()<.292
  const turn=rand()<.5?-1:1
  const style=rand(),angle=tau*rand()
  for(let i=0;i<=(multi?1:0);i++){
   const along=t+(i?(rand()-.5)*1.878:0)
   const side=turn*(i?-1:1)
   const off=middle+side*free*(.262+.687*rand())
   if(q.median>.12&&abs(q.center-off)<q.median+.721)continue
   const x=a.x+dx*along-dz*off,z=a.z+dz*along+dx*off
   yield {x,z,i,style,angle,t,drop:rand()}
  }
 }
}
export function castings(g){
 const field=nearby([],47),rows=[]
 for(const s of g.segments)for(const {x,z,i,style,angle,t,drop} of plateSites(s)){
  if(g.water.contains(x,z)||g.solids?.contains(x,z))continue
  if(!field.within(x,z,1.455).next().done)continue
  let clear=true
  for(const p of g.damageField.within(x,z,3.828)){
   if(hypot(p.x-x,p.z-z)<max(p.along,p.across)+.71){clear=false;break}
  }
  if(!clear)continue
  const city=g.city(x,z),boston=city==='Boston'||city==='South Boston'
  const k=i?6:style>.91?7:boston?style<.49?0:style<.764?1:2:
   city==='Cambridge'?style<.5?3:4:style<.52?5:6
  const rot=angle+.471*i
  const obj={x,z,u:cos(rot),v:sin(rot),k,scale:k===6?.681:k===7?1.067:1,
   depth:drop*.0124+.003,seed:angle+t*13.416}
  rows.push(obj);field.add(obj)
 }
 return {rows,within:field.within}
}

// Match the fan to the grade, including the shallow annular channel
// between the lid and its seat. Refill only after moving 14 metres.
export function coverPlates(scene,g){
 const grid=castings(g)
 const cap=15760
 const geom=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(3*cap),3)
 const nrm=new T.BufferAttribute(new Float32Array(3*cap),3)
 const uv=new T.BufferAttribute(new Float32Array(2*cap),2)
 const index=new T.BufferAttribute(new Uint16Array(6*cap),1)
 geom.setAttribute('position',pos);geom.setAttribute('normal',nrm)
 geom.setAttribute('uv',uv);geom.setIndex(index)
 for(const a of [pos,nrm,uv,index])a.setUsage(T.DynamicDrawUsage)
 const mesh=new T.Mesh(geom,ironMaterial())
 mesh.name='Street cast iron and inset rims'
 mesh.frustumCulled=false;mesh.receiveShadow=true
 scene.add(mesh)
 let X=1e5,Z=1e5,last,n,m
 function plate(q,d2){
  const {x,z,u,v,k,scale}=q
  const N=d2<22**2?40:d2<49**2?22:13
  const fine=d2<46**2
  if(n>cap-1-N*6)return
  const b=n++
  const y=g.height(x,z)
  const ax=(y-g.height(x+.14,z))/.14,az=(y-g.height(x,z+.14))/.14
  const U=(k%4+.5)*.25,V=k<4?.25:.75
  const l=1/hypot(ax,az,1)
  const h=.021-.54*q.depth
  pos.setXYZ(b,x,y+h,z);nrm.setXYZ(b,ax*l,l,az*l);uv.setXY(b,U,V)
  let inner=b
  function band(r,raise,slope){
   const a=n
   for(let i=0;i<N;i++){
    const t=tau*i/N,c=cos(t),s=sin(t)
    const du=u*c-v*s,dv=v*c+u*s
    const R=(r<.37?r:(r+.011*sin(q.seed+t*5)+.008*cos(t*8-q.seed*1.43)))*scale
    const px=x+R*du,pz=z+R*dv,h=g.height(px,pz)+raise
    const sx=ax+slope*du,sz=az+slope*dv,A=1/hypot(sx,sz,1)
    pos.setXYZ(n,px,h,pz)
    nrm.setXYZ(n,sx*A,A,sz*A)
    uv.setXY(n++,U+c*r/(8*outer),V-s*r/(4*outer))
    const j=(i+1)%N
    if(inner===b){index.setXYZ(m,b,a+j,a+i);m+=3}
    else{
     index.setXYZ(m,inner+i,inner+j,a+i);m+=3
     index.setXYZ(m,a+i,inner+j,a+j);m+=3
    }
   }
   inner=a
  }
  if(fine){
   band(.309,h,.017);band(.317,h-.0036,.33)
   band(.326,.0061,0);band(.334,.019,-.72)
  }
  band(.35,.019,.063)
  band(.392,.0044,.41)
 }
 function update(x,z){
  const pits=g.job?.pits
  if((X-x)**2+(Z-z)**2<14**2&&last===pits)return
  last=pits;X=x;Z=z;n=m=0
  for(const q of grid.within(x,z,102)){
   if(pits&&!pits.within(q.x,q.z,1.9).next().done)continue
   plate(q,(q.x-x)**2+(q.z-z)**2)
  }
  geom.setDrawRange(0,m)
  for(const a of [pos,nrm,uv,index]){
   a.clearUpdateRanges()
   if(n){a.addUpdateRange(0,a===index?m:n*a.itemSize);a.needsUpdate=true}
  }
 }
 return {...grid,update,mesh}
}
