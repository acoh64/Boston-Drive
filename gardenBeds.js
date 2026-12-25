import * as T from 'three'
import {batch,dice} from './architectural.js'
import {air} from './atmosphere.js'
import {staticTexture} from './staticBuffers.js'
import {areaDetail} from './publicWorks.js'
import {bounds} from './roads.js'

const {PI,cos,sin,abs,floor,max,min}=Math
// Perennials. Green leaves, stems and flower heads share one cutout.
// Only petals inherit the bloom colour, so mixed plantings cost one draw.
function rosettes(){
 const cv=document.createElement('canvas')
 const n=cv.width=cv.height=256
 const c=cv.getContext('2d'),r=dice(754)
 function petal(x,y,a,w,l,col){
  c.save();c.translate(x,y);c.rotate(a)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w,-l*.469,-w,-l*.976,0,-l)
  c.bezierCurveTo(.71*w,-l,.95*w,-l*.45,0,0)
  c.fillStyle=col;c.fill();c.restore()
 }
 for(let i=0;i<38;i++){
  const a=(r()-.5)*2.65,m=55+r()*108
  const x=128+sin(a)*m*.59,y=n-cos(a)*m
  c.strokeStyle='#1c390e';c.lineWidth=4
  c.beginPath();c.moveTo(128,n);c.lineTo(x,y);c.stroke()
  petal(x,y,a,8+22*r(),15+r()*43,['#576d19','#5b751c','#718e23','#354f17','#739c29','#3c6a21'][i%6])
 }
 for(let i=0;i<10;i++){
  const y=34+r()*129,x=33+r()*189
  c.strokeStyle='#546718';c.lineWidth=2
  c.beginPath();c.moveTo(124+r()*14,n);c.quadraticCurveTo(x,n*.483,x,y);c.stroke()
  const m=.609+r()*.475
  for(let j=0;j<11;j++){
   const a=j*2.4
   petal(x,y,a,m*(9+r()*9),m*(15+r()*12),['#e9e9e9','#fdfdfd','#f2f2f2','#cfcfcf'][j%4])
  }
  for(let j=0;j<15;j++){
   const a=j*2.4,s=m*(3+r()*5)
   c.beginPath();c.arc(x+s*cos(a),y+s*sin(a),m*(2+r()*2),0,2*PI)
   c.fillStyle=j%2?'#f8c452':'#ab6316';c.fill()
  }
 }
 const map=staticTexture(new T.CanvasTexture(cv))
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,map,alphaTest:.405})
 mat.customProgramCacheKey=()=> 'Garden beds 1'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,air)
  s.vertexShader='uniform float bdSeason,bdTime;uniform vec2 bdWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec2 anchor=instanceMatrix[3].xz;
    transformed.xz+=bdWind*position.y*position.y*.096*sin(bdTime*3.+dot(anchor,vec2(2.009,1.451)));
    if(bdSeason>2.5)transformed.y*=.169;
   `)
  s.fragmentShader='uniform float bdSeason,bdSnow;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    vec3 flower=vColor.rgb;
    if(bdSeason<.5)flower=mix(flower,vec3(.94,.56,.61),.36);
    if(bdSeason>1.5)flower=mix(flower,vec3(1.,.397,.024),.148);
    float tint=step(.51,diffuseColor.b);
    diffuseColor.rgb*=mix(vec3(1.),flower,tint);
    if(bdSeason>2.5)diffuseColor.rgb=mix(vec3(.159,.106,.025),vec3(.758,.791,.86),bdSnow);
   `)
 }
 return mat
}
export function instanceSet(group,geometry,material,rows,name,cast=true){
 if(!rows.length)return
 const mesh=new T.InstancedMesh(geometry,material,rows.length)
 const a=new T.Object3D(),col=new T.Color()
 rows.forEach(([x,y,z,angle=0,s=1,h=s,d=s,tone],i)=>{
  a.position.set(x,y,z);a.rotation.y=angle;a.scale.set(s,h,d)
  a.updateMatrix();mesh.setMatrixAt(i,a.matrix)
  if(tone!=null)mesh.setColorAt(i,col.set(tone))
 })
 mesh.castShadow=cast;mesh.receiveShadow=true;mesh.name=name
 mesh.computeBoundingSphere();group.add(mesh)
 return mesh
}
export function flowers(scene,S,patches){
 const random=dice(1867),material=rosettes()
 const B=batch(T,material)
 for(let j=0;j<3;j++){
  const t=j*PI/3
  const f=B.frame(0,0,cos(t),sin(t))
  B.poly([f.p(-.278,-.043,0),f.p(.278,-.043,0),f.p(.353,.451,-.069),f.p(-.353,.463,-.069)],0xffffff)
 }
 const mesh=B.mesh('Groundcover')
 const colors=[0xc02745,0xff9654,0xffeda7,0xe0476f,0xffcc2d,0xfffce7,0x844dce,0xb4275e,0xf6adee]
 const bins=new Map(),spacing=.323
 for(const [i,p]of patches.entries()){
  if(p.length<3)continue
  S.surface(p,0x6d4c30,4,.027,1.731)
  const {l,r,t,b}=bounds(p),cx=(l+r)*.5,cz=(t+b)*.5
  const key=100*floor(cx/67)+floor(cz/67)
  if(!bins.has(key))bins.set(key,{x:cx,z:cz,rows:[]})
  const {rows}=bins.get(key)
  const palette=i<9?i%3+3:i%9
  // Odd/even scan conversion avoids testing every flower against the
  // intricate outline of each curved parterre.
  for(let z=t+.125;z<b;z+=spacing*.831){
   const ends=[]
   for(let j=0,k=p.length-1;j<p.length;k=j++){
    const [x,a]=p[j],[u,v]=p[k]
    if(a>z!==v>z)ends.push(x+(z-a)*(u-x)/(v-a))
   }
   ends.sort((a,b)=>a-b)
   for(let j=1;j<ends.length;j+=2){
    const a=ends[j-1],b=ends[j]
    for(let x=a+.077+.182*random();x<b;x+=spacing){
     const X=x+.086*(random()-.5),Z=z+.071*(random()-.5)
     const m=.769+random()*.381
     const edge=min(x-a,b-x)<.296
     const shade=colors[edge&&i%2?5:(palette+(random()<.85?0:1))%colors.length]
     const low=(r-l>11||i<8)&&random()<.71
     rows.push([X,S.Y(X,Z)+.041,Z,PI*random(),m,low?.431*m:m,m,low?0x769e27:shade])
    }
   }
  }
 }
 for(const {x,z,rows}of bins.values()){
  const group=new T.Group()
  instanceSet(group,mesh.geometry,material,rows,'Perennials',false)
  areaDetail(scene,'Public Garden beds',x,z,143,group)
 }
 return Array.from(bins.values()).reduce((n,q)=>n+q.rows.length,0)
}
