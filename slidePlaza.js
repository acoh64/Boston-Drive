// City Hall Plaza, in metres. u runs downhill and v crosses the slope.
import * as T from 'three'
import {random} from './roads.js'

const {sin,cos,PI,hypot,sqrt,exp,min,max}=Math,diag=Math.SQRT1_2,L=10.5*diag
export const groundY=(x,z)=>2.95*min(1,max(0,1-(x+z)/10.5))
const uv=(u,y,v)=>[(u+v)*diag,y,(u-v)*diag]
const add=([x,y,z],[a,b,c])=>[x+a,y+b,z+c]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const color=new T.Color
const tint=(c,k)=>color.set(c).multiplyScalar(k).getHex()
const TAU=PI*2

// One draw per finish, even for the hundreds of rods and concrete fins.
function batch(scene,name,material,cast=false){
 const pos=[],rgb=[],norm=[],index=[],tex=[]
 const n=new T.Vector3,p=new T.Vector3
 function vertex(point,c,normal,s=0,t=0){
  pos.push(...point)
  color.set(c);rgb.push(color.r,color.g,color.b)
  norm.push(normal.x,normal.y,normal.z)
  if(material.map)tex.push(s,t)
 }
 function face(c,a,b,d,e){
  n.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  n.cross(p.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize()
  const k=pos.length/3
  vertex(a,c,n);vertex(b,c,n);vertex(d,c,n)
  index.push(k,k+1,k+2)
  if(e){vertex(e,c,n);index.push(k,k+2,k+3)}
 }
 function box(c,[x,y,z],w,h,d,yaw=0){
  const X=cos(yaw),Z=sin(yaw)
  const point=(a,b,l)=>[x+(X*w*a+Z*d*l)/2,y+h*b/2,z+(X*d*l-Z*w*a)/2]
  const a=point(-1,-1,1),b=point(1,-1,1),j=point(1,1,1),k=point(-1,1,1)
  const e=point(-1,-1,-1),f=point(1,-1,-1),g=point(1,1,-1),i=point(-1,1,-1)
  face(c,a,b,j,k);face(c,f,e,i,g);face(c,k,j,g,i);face(c,e,f,b,a)
  face(c,e,a,k,i);face(c,b,f,g,j)
 }
 function rod(c,a,b,r,R=r,sides=8){
  const t=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  const h=new T.Vector3(0,1,0)
  if(Math.abs(t.y)>.97)h.set(1,0,0)
  h.cross(t).normalize()
  const w=new T.Vector3().crossVectors(t,h)
  const k=pos.length/3
  for(let j=0;j<sides;j++){
   const angle=j*TAU/sides
   n.copy(h).multiplyScalar(cos(angle)).addScaledVector(w,sin(angle))
   vertex([a[0]+n.x*r,a[1]+n.y*r,a[2]+n.z*r],c,n)
   vertex([b[0]+n.x*R,b[1]+n.y*R,b[2]+n.z*R],c,n)
   const lo=k+2*j,hi=k+2*((j+1)%sides)
   index.push(lo,hi,hi+1,hi+1,lo+1,lo)
   if(j>0&&j<sides-1)index.push(k,hi,lo,k+1,lo+1,hi+1)
  }
 }
 function finish(){
  const g=new T.BufferGeometry
  for(const [key,data,size] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',tex,2]])
   if(data.length)g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setIndex(index)
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.castShadow=cast
  mesh.receiveShadow=material.isMeshStandardMaterial
  scene.add(mesh)
 }
 return {box,face,rod,finish,index,vertex}
}

// Mipmapped flecks in the poured rubber. Keep fine detail under the player
// without aliasing across the plaza in the establishing shot.
function grains(rng){
 const size=256,data=new Uint8Array(size*size*4)
 for(let i=0;i<data.length;i+=4){
  const n=rng(),v=n<.036?60:n>.95?255:141+83*rng()
  data[i]=data[i+1]=data[i+2]=v;data[i+3]=255
 }
 const tex=new T.DataTexture(data,size,size)
 tex.generateMipmaps=true
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter
 tex.anisotropy=4;tex.needsUpdate=true
 return tex
}

function sky(scene,rng){
 scene.background=new T.Color(0x101e32)
 scene.fog=new T.FogExp2(0x27394e,.008)
 const dome=new T.SphereGeometry(1,128,64)
 const a=dome.getAttribute('position'),colors=[]
 const tint=new T.Color
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i),h=a.getY(i),q=max(.025,h)
  const cloud=.44+.12*sin(x*8+z*3+h*13)+.18*sin(z*14-x*4+h*19)+.12*cos(x*25+z*33+h*69)+.1*rng()
  tint.set(0x495d70).lerp(color.set(0x061124),1-exp(-q*6)).multiplyScalar(.53+cloud*cloud)
  colors.push(tint.r,tint.g,tint.b)
 }
 dome.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const mesh=new T.Mesh(dome,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false,fog:false}))
 mesh.name='Boston after dark'
 mesh.renderOrder=-100
 mesh.scale.setScalar(1)
 // Sky at the far plane for every view, including the inside of the tube.
 mesh.material.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=vec4(mat3(viewMatrix)*position,1.);
   gl_Position=(projectionMatrix*mvPosition).xyww;`)
 }
 mesh.frustumCulled=false
 scene.add(mesh)
}

function ground(scene,rng){
 const b=batch(scene,'Granulated rubber and paving',new T.MeshStandardMaterial({
  map:grains(rng),vertexColors:true,roughness:.91
 }))
 const n=new T.Vector3
 let cursor=0
 const strip=(lo,hi,left,right,c,step=.56)=>{
  const y=u=>groundY(u/diag,0)
  const slope=(y(hi)-y(lo))/(hi-lo)
  n.set(-slope*diag,1,-slope*diag).normalize()
  const m=Math.ceil((hi-lo)/step),count=Math.ceil((right-left)/step)
  const start=cursor;cursor+=(m+1)*(count+1)
  for(let i=0;i<=m;i++){
   const u=lo+(hi-lo)*i/m
   for(let j=0;j<=count;j++){
    const v=left+(right-left)*j/count
    // Baked pools from the stair lights, lamp posts and street furniture.
    const light=.77+.11*rng()+1.38*exp(-((v-5.9)**2)/2-((u-4)**2)/55)+.45*exp(-((u-17)**2)/25)
    const x=(u+v)*diag,z=(u-v)*diag
    const contact=(a,b,w,d)=>exp(-((Math.max(0,Math.abs(x-a)-w))**2+(Math.max(0,Math.abs(z-b)-d))**2)*14)
    const blocks=.47*(contact(5.83,12.34,.61,.48)+contact(-2.51,14.02,.69,.52)+contact(-4.35,13.32,.69,.52))
    const shade=blocks+.46*exp(-((v-1.1)**2)/.81-((u-5.3)**2)/14)+.27*exp(-((u-5)**2)/3-((v+7.7)**2)/4)
    b.vertex(uv(u,y(u),v),tint(c,max(.18,light-shade)),n,u*.64,v*.64)
    if(i<m&&j<count){
     const a=start+i*(count+1)+j,d=a+count+1
     b.index.push(a,d,d+1,a,d+1,a+1)
    }
   }
  }
 }
 for(const [lo,hi,c] of [[-12,-8,0x9c5f4e],[-8,0,0xaa4d3b],[0,L,0xb45142],
  [L,L+.85,0xc15b48],[L+.85,L+2.05,0xd6c9b0],[L+2.05,16.5,0xd67a5e],
  [16.5,18.25,0xd8ccb7],[18.25,23,0xc06958]]){
  strip(lo,hi,-19,11.4,c)
  strip(lo,hi,11.4,15,0xd7c7b7)
 }
 for(const [a,d] of [[-130,-12],[23,130]])strip(a,d,-130,130,0x795046,8)
 for(const [a,d] of [[-12,0],[0,L],[L,23]]){
  strip(a,d,-130,-19,0x966253,7)
  strip(a,d,15,130,0x966253,7)
 }
 b.finish()
}

// Window rows have independent occupied offices, mullions, lowered shades and
// ceiling strips. Instancing keeps the whole skyline to two draws.
function skyline(scene,rng){
 const lit=[],walls=[]
 const block=(c,x,y,z,w,h,d,a=0,glow=false)=>(glow?lit:walls).push([c,x,y,z,w,h,d,a])
 const lamps=[0xffdea0,0xffefc4,0xb3c9d6,0xe4e1c1,0x94c4d6]
 function building(x,z,w,d,floors,base,stone,litRatio,style='slab'){
  const tower=style==='glass',brick=style==='brick',fh=tower?3.05:3.55
  const roof=base+fh*floors,sill=tower?.37:brick?1.26:1.46
  block(stone,x,(roof-2)/2,z,w,roof+2,d)
  block(tint(stone,.6),x,roof+1.2,z,w*.48,2.45,d*.51)
  block(0x4e555a,x+.16*w,roof+2.6,z,.115,5,.115)
  block(0xff3721,x+.16*w,roof+5.1,z,.17,.21,.17,0,true)
  for(let i=0;i<4;i++){
   const a=i*PI/2,X=cos(a),Z=sin(a)
   const width=i%2?d:w,front=(i%2?w:d)*.5
   if(-x*Z-z*X<front-19)continue
   const local=(c,dx,y,dz,sx,sy,sz,glow)=>block(c,x+X*dx+Z*(front+dz),y,z-Z*dx+X*(front+dz),sx,sy,sz,a,glow)
   const count=Math.round(width/(tower?1.8:2.58)),panel=width/count
   const windowW=panel-(tower?.064:brick?.61:.19)
   if(!tower)local(stone,0,roof+.24,.17,width,.52,.36)
   for(let m=0;m<=count;m++){
    const left=m*panel-width*.5
    local(tower?0x475564:stone,left,roof*.5,.21,tower?.068:.35,roof+1,tower?.24:.54)
    if(m===count)continue
    const cx=left+panel/2
    for(let j=0;j<floors;j++){
     const y=base+j*fh+fh*.5+.06
     const active=rng()<litRatio
     const h=fh-sill,power=.31+rng()*.67
     const c=active?tint(lamps[Math.floor(rng()*lamps.length)],power):
      tint(tower?0x24364b:0x27313b,(.3+.6*j/floors)*(.42+.65*rng()))
     local(c,cx,y,.047,windowW,h,.07,true)
     if(active){
      local(tint(c,1.45),cx,y+h*.32,.09,windowW*.86,.115,.014,true)
      if(rng()<.42){
       const drop=h*(.17+rng()*.55)
       local(tint(c,.52),cx,y+(h-drop)/2,.097,windowW,drop,.015,true)
      }
      if(rng()<.5)local(tint(c,.13),cx-.14*windowW,y-.31*h,.103,.52*windowW,.38*h,.02,true)
     }
     if(!tower||active)local(0x2d3439,cx,y,.13,.055,h,.07)
    }
   }
   if(!tower)for(let j=0;j<floors;j++)local(tint(stone,1.07),0,base+j*fh+.62,.16,width,.18,.38)
   if(tower)for(const y of [roof-1,roof-.63,roof-.27])local(0xbacbe1,0,y,.23,width,.081,.18,true)
  }
 }
 // Ribbed federal block, dark high-rise and stepped brick podium.
 building(-24,-38,66,18,4,3.45,0xb5ad9f,.216)
 building(-32,-63,20,19,17,4,0x17222d,.118,'glass')
 building(-62,-11,22,48,10,4,0x77736e,.21)
 building(41,-48,29,23,9,1,0x536573,.16,'glass')
 building(23,-32,24,9,3,1,0x9e6351,.17,'brick')
 building(51,-5,27,33,5,3,0x847d71,.24)
 building(36,42,36,16,5,1,0x914837,.42,'brick')
 building(-13,49,41,18,7,2,0x9c8572,.21)
 building(-51,33,27,35,12,3,0x15293b,.27,'glass')
 building(66,72,27,32,21,3,0x3f525e,.27,'glass')
 building(0,77,18,24,14,1,0x293341,.25,'glass')
 for(let i=0;i<19;i++){
  const a=i*TAU/19
  block(0x233348,105*cos(a),8,105*sin(a),29,18+rng()*44,30,a)
 }
 for(const group of [lit,walls]){
  const on=group===lit
  const mat=on?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.87})
  if(on)mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 pane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npane=uv;')
   s.fragmentShader='varying vec2 pane;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float trim=smoothstep(0.,.083,min(min(pane.x,1.-pane.x),min(pane.y,1.-pane.y)));
    float slats=smoothstep(.1,.19,abs(fract(pane.y*16.)-.5));
    diffuseColor.rgb*=mix(.37,1.,trim)*(.67+.42*pane.y)*(.935+.065*slats);
   `)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry,mat,group.length)
  const m=new T.Matrix4,s=new T.Vector3
  group.forEach(([c,x,y,z,w,h,d,a],i)=>{
   m.makeRotationY(a).scale(s.set(w,h,d)).setPosition(x,y,z)
   mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))
  })
  mesh.name=on?'Office lights':'Government Center façades'
  scene.add(mesh)
 }
}

// Warm lamp cores and soft, depth-tested bloom. All glow quads billboard in
// the vertex shader. The falloff is independent of device pixel density.
function halos(scene,lights){
 const geo=new T.BufferGeometry,P=[],corners=[],idx=[]
 for(const [i,[[x,y,z],r]] of lights.entries()){
  for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   P.push(x,y,z);corners.push(s,t,r)
  }
  const j=4*i
  idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('corner',new T.Float32BufferAttribute(corners,3))
 geo.setIndex(idx)
 const m=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`attribute vec3 corner;
   varying vec2 p;
   void main(){
    p=corner.xy;
    vec4 point=modelViewMatrix*vec4(position,1.);
    point.xy+=p*corner.z;
    point.z+=min(.26,corner.z*.21);
    gl_Position=projectionMatrix*point;
   }`,
  fragmentShader:`varying vec2 p;
   void main(){
    float d=length(p);
    float ray=exp(-200.*min(abs(p.x+p.y),abs(p.x-p.y)));
    float strength=max(0.,1.-d)*(exp(-5.*d)*.53+exp(-15.*d)+ray*.29);
    gl_FragColor=vec4(1.,.846,.59,strength);
   }`
 })
 const mesh=new T.Mesh(geo,m)
 mesh.name='Lamp diffusion';scene.add(mesh)
}

// The stairs parallel the lower chute. Every riser and nosing has its own
// profile, so the stepped silhouette remains visible up close from the rail.
function stairs(stone,steel,emit,lights){
 const count=18,run=L/count,rise=2.95/count,turn=PI/4
 const center=5.75,width=3.18
 const low=u=>2.95*(1-u/L)
 const slab=(c,u,v,y,w,h,d)=>stone.box(c,uv(u,y,v),w,h,d,turn)
 const edge=(v,offset,c,r)=>steel.rod(c,uv(0,low(0)+offset,v),uv(L,offset,v),r)
 for(let i=0;i<count;i++){
  const u=(i+.5)*run,h=low((i+1)*run)+rise*1.27
  slab(0xd3c1aa,u,center,h-rise, width,2*rise,run+.002)
  slab(0xe6d4b9,u+run*.39,center,h+.003,width,.011,run*.19)
  slab(0x716860,u+run*.26,center,h+.004,width,.011,.015)
  if(i%2===0){
   for(const side of [-1,1]){
    const l=uv(u,h+.134,center+side*(width*.5-.055))
    emit.box(0xffedba,l,.029,.088,.147,turn)
    lights.push([l,.42])
   }
  }
 }
 // Concrete cheek walls and a smooth ramp beside the flight.
 for(const v of [center-width*.5,center+width*.5,9.57]){
  const a=uv(0,3.3,v),b=uv(L,.35,v)
  for(const s of [-1,1]){
   const e=uv(0,0,s*.082),p=add(a,e),q=add(b,e)
   stone.face(0xe5d2b7,p,q,add(q,[0,-.44,0]),add(p,[0,-.44,0]))
  }
  const w=uv(0,0,.082),k=uv(0,0,-.082)
  stone.face(0xf0dec4,add(a,k),add(b,k),add(b,w),add(a,w))
  slab(0xcab9a0,L+.26,v,.175,.164,.35,.54)
  if(v>8)continue
  edge(v,1.02,0xc1b8ab,.036)
  edge(v,.78,0xdbd1b9,.023)
  for(let i=0;i<=6;i++){
   const u=i*L/6
   steel.rod(0xcbc5b5,uv(u,low(u)+.35,v),uv(u,low(u)+1.02,v),.034)
  }
  for(const end of [0,L]){
   const u=end+(end===0?-.34:.34),h=low(end)+1.02
   steel.rod(0xbbb7ae,uv(end,h,v),uv(u,h,v),.035)
   steel.rod(0xbcb9b1,uv(u,h,v),uv(u,h-.24,v),.035)
  }
 }
 stone.face(0xd6bf9e,uv(0,3,7.32),uv(L,.05,7.32),uv(L,.05,9.55),uv(0,3,9.55))
 for(const [start,end] of [[-5.4,-2.47],[2.5,4.1],[9.65,17.4]]){
  const rail=(y,v)=>uv(-.57,2.95+y,v)
  steel.rod(0xc3cac9,rail(1.125,start),rail(1.125,end),.04)
  steel.rod(0x938f8c,rail(.093,start),rail(.093,end),.025)
  for(let j=start;j<end;j+=.129)steel.rod(0x8f8b87,rail(.09,j),rail(1.115,j),.011,.011,5)
  for(let j=start;j<=end;j+=1.1)steel.rod(0xadab9f,rail(0,j),rail(1.15,j),.027)
 }
 for(let k=0;k<5;k++){
  const v=2.44+.356*k
  for(const s of [-1,1])steel.rod(0xe4dece,uv(.12,2.95,v+s*.083),uv(.12,3.68,v+s*.083),.023)
  for(let i=0;i<6;i++){
   const p=t=>uv(.12,3.68+.083*sin(t*PI/6),v+.083*cos(t*PI/6))
   steel.rod(0xeee4d6,p(i),p(i+1),.024)
  }
 }
}

function canopies(scene,steel){
 const sail=batch(scene,'Tensioned shade sails',new T.MeshStandardMaterial({
  vertexColors:true,side:T.DoubleSide,roughness:.71,metalness:.12
 }))
 function stretch(a,b,c,base){
  // Scallop each unsupported edge toward the interior of the triangle.
  function at(i,j){
   const u=i/16,v=j/16,w=1-u-v
   const p=a.map((x,k)=>x*u+b[k]*v+c[k]*w)
   const edge=u*v+v*w+w*u-9*u*v*w
   return p.map((x,k)=>k===1?x-.93*edge-.31*u*v*w:
    x+.34*edge*((a[k]+b[k]+c[k])/3-x))
  }
  for(let i=0;i<16;i++){
   for(let j=0;j<16-i;j++){
    const A=at(i,j),B=at(i+1,j),C=at(i,j+1)
    const c=tint(base,1.16-(i+j)*.019)
    sail.face(c,A,B,C)
    if(j+i<15)sail.face(c,B,at(i+1,j+1),C)
    if(i===0)steel.rod(0x3e616b,A,C,.017)
    if(j===0)steel.rod(0x3e616b,A,B,.017)
    if(i+j===15)steel.rod(0x456775,B,C,.022)
   }
  }
 }
 const a=[-2.44,6.68,-4.12],b=[4.84,5.89,-6.05],c=[10.2,3.98,2.85],d=[13.15,5.47,-3.88]
 for(const [x,y,z] of [a,b,c,d]){
  const h=groundY(x,z)
  steel.rod(0x979797,[x,h-.085,z],[x,y+.088,z],.122,.11,16)
  steel.rod(0x747473,[x,h-.02,z],[x,h+.087,z],.206,.189,16)
  steel.rod(0x6c6e69,[x,y-.13,z],[x,y+.114,z],.137,.138,16)
 }
 stretch(a,b,c,0x14425d);stretch(add(b,[.09,.024,0]),d,add(c,[.09,0,0]),0x2c556e)
 sail.finish()
}

function playground(stone,steel){
 // Cast concrete blocks with circular and rectangular insets.
 const chalk=0xd9c8aa
 for(const [x,z,c] of [[-2.51,14.02,0xff6314],[-4.35,13.32,0x137ccc]]){
  stone.box(chalk,[x,.265,z],1.39,.53,1.06)
  if(x<-3)stone.box(c,[x,.265,z+.531],1.33,.47,.01)
  else stone.rod(c,[x+.252,.265,z+.528],[x+.252,.265,z+.539],.178,.178,32)
 }
 // Square block with an actual crawl-through hole.
 const ring=(j,r,z)=>{
  const a=j*PI/20
  return [5.83+r*cos(a),.615+r*sin(a),z]
 }
 const outer=(j,z)=>ring(j,.616/max(Math.abs(cos(j*PI/20)),Math.abs(sin(j*PI/20))),z)
 for(let j=0;j<40;j++){
  for(const z of [11.85,12.82])
   stone.face(chalk,outer(j,z),outer(j+1,z),ring(j+1,.446,z),ring(j,.446,z))
  stone.face(0x978778,ring(j,.446,11.85),ring(j+1,.446,11.85),ring(j+1,.446,12.82),ring(j,.446,12.82))
  stone.face(chalk,outer(j,12.82),outer(j+1,12.82),outer(j+1,11.85),outer(j,11.85))
 }
 // Half-buried climbing spheres and a knotted line up the mound.
 for(const [u,v,r,c] of [[6.7,-13,.31,0x238ca5],[6,-10.6,.39,0x3573a0],[5,-12.35,.45,0xe2683f],
  [3.84,-11.41,.28,0x3782ac],[2.76,-12.55,.4,0x3c97b0],[2.66,-10.56,.29,0xde5129]]){
  const h=groundY(u/diag,0)
  function on(t,a){return uv(u+r*cos(a)*cos(t),h+r*sin(t)-.034,v+r*sin(a)*cos(t))}
  for(let j=0;j<16;j++)for(let k=-2;k<6;k++){
   const a=j*TAU/16,b=(j+1)*TAU/16,t=k*PI/12,s=t+PI/12
   stone.face(c,on(t,a),on(s,a),on(s,b),on(t,b))
  }
 }
 for(const side of [-1,1]){
  const pos=u=>uv(u,groundY(u/diag,0)+.65-.38*sin(PI*u/L),-11.5+side*(.4+.16*u))
  for(let i=0;i<16;i++){
   const a=pos(i*L/16),b=pos((i+1)*L/16)
   steel.rod(0x242332,a,b,.025)
   if(i%2===1)steel.rod(0x26212a,a,mix(a,b,.22),.073,.063,10)
  }
  steel.rod(0x25252f,pos(L),add(pos(L),[0,-.71,0]),.029)
 }
}

// Winter trees, timber seats and light poles wrap around the two levels.
// Keep furniture outside the flight and landing strip along the diagonal.
function surround(stone,steel,wood,emit,lights,rng){
 function post(x,y,z,r=1){
  const base=groundY(x,z)
  steel.rod(0x54565a,[x,base-.1,z],[x,y-.11,z],.082,.048,12)
  steel.rod(0x30363b,[x,base-.01,z],[x,base+.19,z],.129,.114,12)
  steel.rod(0x555656,[x,y+.048,z],[x,y+.12,z],.222,.164,16)
  emit.rod(0xfff4cd,[x,y-.121,z],[x,y+.048,z],.073,.171,16)
  lights.push([[x,y,z],1.51*r])
 }
 post(-2.7,6,.4,1.37)
 post(10.2,3.94,2.64,.7)
 for(const [x,z] of [[-16,-4],[17,-13],[-1,-15],[-18,11],[12,21],[25,11],[25,-8],[-9,21]]){
  post(x,groundY(x,z)+4.42,z,.92)
 }
 function tree(x,z,h,near=false){
  const base=groundY(x,z)
  stone.box(0x696154,[x,base+.227,z],2.33,.54,2.33)
  stone.box(0x35291e,[x,base+.495,z],2.18,.05,2.18)
  function limb(p,a,d,len,r,depth){
   const end=add(p,[cos(a)*sin(d)*len,cos(d)*len,sin(a)*sin(d)*len])
   wood.rod(0x624638,p,end,r,r*.66,r<.04?4:8)
   if(depth===0){
    if(rng()<.22){
     const c=rng()<.5?0xc0732f:0xa05c28
     wood.face(c,end,add(end,[.12,.09,.06]),add(end,[.13,.007,-.016]))
    }
    return
   }
   const f=()=>rng()-.5
   limb(end,a+f()*.74,min(1.4,d+f()*.61),len*(.58+.27*rng()),r*.69,depth-1)
   limb(mix(p,end,.56+.4*rng()),a+f()*3.2,.47+rng()*.91,len*(.54+.25*rng()),r*.56,depth-1)
  }
  const root=[x,base+.36,z],split=[x+.081,base+h*.45,z]
  wood.rod(0x594233,root,split,h*.022,h*.015,10)
  for(let i=0;i<5;i++)limb(mix(root,split,.7+.075*i),i*2.38,.25+rng()*.61,h*.22,h*.0115,near?5:3)
  for(let i=0;i<28;i++){
   const a=i*2.4,r=.55+.39*rng()
   const p=[x+r*cos(a),base+.49,z+r*sin(a)]
   const c=tint(0xaca06a,.46+rng()*.6)
   wood.face(c,add(p,[-.12,0,0]),add(p,[.09,0,.02]),add(p,[.21*cos(a),.14+.36*rng(),.21*sin(a)]))
  }
 }
 for(const [x,z] of [[-18,-11],[-9,-13],[1,-10],[10,-15],[-19,6],[-9,20],[11,27],[15,24],[24,9],[25,-4],[23,-17]]){
  tree(x,z,4.6+2.98*rng())
 }
 tree(-5.76,17.8,5.24,true)
 tree(17.2,6.1,4.8,true)
 for(const [x,z] of [[-13,-9],[-4,-10],[13,-9],[-13,2],[16,2],[20,4],[8,20],[11,20],[14,20]]){
  const y=groundY(x,z)
  for(const s of [-1,1])stone.box(0x908272,[x+s*1.01,y+.218,z],.188,.456,.53)
  for(let i=0;i<6;i++)wood.box(tint(0xb87a49,.84+rng()*.26),[x,y+.464,z-.275+i*.11],2.52,.087,.099)
 }
 // Scattered sycamore leaves across the rubber and the edge of the path.
 for(let i=0;i<260;i++){
  const x=rng()*25-10,z=rng()*14+3
  if(x+z<11||Math.abs(z-x)<1.24)continue
  const a=rng()*TAU,l=.03+.059*rng(),c=tint(rng()<.48?0xcb853a:0x7b4622,.48+.52*rng())
  const p=(u,v,h=0)=>[x+l*(u*cos(a)+v*sin(a)),.009+l*h,z+l*(v*cos(a)-u*sin(a))]
  for(const s of [-1,1])wood.face(c,p(-1,0),p(-.3,s*.63,.1),p(1,0),p(.2,0,.27))
 }
 // Brick terrace with inset path lights visible on exit.
 for(const k of [-1,1]){
  const u=k===1?25:-15,y=k===1?0:2.95
  for(let i=-23;i<=23;i++){
   const pos=uv(u,y+.39,i*1.08)
   stone.box(i%2?0x885647:0x805443,pos,1.075,.79,.91,PI/4)
   stone.box(0xc9beac,add(pos,[0,.43,0]),1.075,.093,1,PI/4)
   if(i%3===0){
    const bulb=uv(u-k*.465,y+.34,i*1.08)
    emit.box(0xffda9d,bulb,.33,.089,.033,PI/4)
    lights.push([bulb,.63])
   }
  }
 }
}

export function plaza(scene){
 const rng=random(326)
 sky(scene,rng)
 ground(scene,rng)
 skyline(scene,rng)
 const lights=[]
 const stock=(name,roughness,metalness=0)=>batch(scene,name,new T.MeshStandardMaterial({
  vertexColors:true,side:T.DoubleSide,roughness,metalness
 }),true)
 const stone=stock('Precast concrete',.86),steel=stock('Metalwork',.35,.32),wood=stock('Planting and benches',.87)
 const emit=batch(scene,'Stair and pole lights',new T.MeshBasicMaterial({vertexColors:true}))
 stairs(stone,steel,emit,lights)
 playground(stone,steel)
 canopies(scene,steel)
 surround(stone,steel,wood,emit,lights,rng)
 for(const b of [stone,steel,wood,emit])b.finish()
 halos(scene,lights)
}
