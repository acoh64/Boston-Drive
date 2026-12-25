import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {sculpture} from '../forms.js'
import {panelAtlas,rect} from '../panels.js'
import {disposeObject} from '../raceMarks.js'
import {air} from '../atmosphere.js'

const {sin,cos,PI}=Math

// Small tabletop objects use millimetres, so a 1.5 mm straw or plate rim
// can be built without reworking the architectural grid. Surface noise is
// locked to each object, including while it is being picked up.
export function serving(name,seed=62){
 const root=new T.Group()
 root.scale.setScalar(.001)
 root.name=name
 const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{grit:air.bdNoise},vertexShader:`
  varying vec3 p,n,tint,sight;
  void main(){
   p=position;n=normal;tint=color;
   sight=normalize((cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)*1000000.-position);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying vec3 p,n,tint,sight;
  uniform sampler2D grit;
  void main(){
   vec3 N=normalize(n),V=normalize(sight);
   if(dot(N,V)<0.)N=-N;
   vec3 ray=normalize(vec3(-.486,.939,.62));
   vec2 at=vec2(p.x-.47*p.y,p.z+.6*p.y);
   float s=texture2D(grit,at*.00283).x-.5;
   float grain=texture2D(grit,at*.0193).x-.5;
   float factor=.86+.149*s+.107*grain+.092*texture2D(grit,at*.000998).x;
   float edge=1.-max(0.,dot(N,V));
   vec3 bounce=vec3(.493,.413,.358)+N.y*.25;
   float spot=pow(max(0.,dot(reflect(-V,N),ray)),32.);
   float sheen=pow(edge,3.49);
   vec3 color=tint*factor*(bounce+max(0.,dot(N,ray))*.684+vec3(.123,.147,.166)*max(0.,N.x));
   color+=vec3(1.,.906,.794)*(.097*spot+.037*sheen)*(.798+s);
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const B=batch(T,mat,true),f=B.frame(0,0),forms=sculpture(B,f),rand=dice(seed)
 function finish(){
  const mesh=B.mesh(name)
  mesh.castShadow=mesh.receiveShadow=false
  root.add(mesh)
  return root
 }
 function wrap(x,z,profile,n=36,fn=null){
  for(let i=1;i<profile.length;i++){
   const s=profile[i]
   const ring=(k,a)=>{
    const [r,y]=profile[k]
    const p=[x+r*sin(a),y,z+r*cos(a)]
    return fn?.(p,k,a,r)||p
   }
   for(let j=0;j<n;j++){
    const a=PI*2*j/n,b=PI*2*(j+1)/n
    const pts=[ring(i-1,a),ring(i-1,b),ring(i,b),ring(i,a)]
    const light=(s[3]||1)*(.963+.074*rand())
    B.poly(pts,s[2],0,null,light)
   }
  }
 }
 // Rounded return lips on food trays, serving paper and tins.
 function box(w,d,r,y,h,col,x=0,z=0){
  const pts=[]
  for(let k=0;k<4;k++){
   for(let i=0;i<=6;i++){
    const a=(k+i/6)*PI*.5
    pts.push([x+(k<2?1:-1)*(w/2-r)+sin(a)*r,z+((k+1)%4<2?1:-1)*(d/2-r)+cos(a)*r])
   }
  }
  const at=(i,k=0)=>[pts[i][0],y+k*h,pts[i][1]]
  for(let i=0;i<pts.length;i++){
   const j=(i+1)%pts.length
   B.poly([[x,y+h,z],at(i,1),at(j,1)],col)
   B.poly([[x,y,z],at(j),at(i)],col)
   B.poly([at(i),at(j),at(j,1),at(i,1)],col,0,null,.851)
  }
 }
 function patch(w,d,x,y,z,paint,key=name){
  const art=panelAtlas(512)
  const a=art.plate(key,498,Math.min(495,Math.round(d/w*498)),paint)
  a.face([[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]])
  art.finish(root,name+' · paper')
 }
 return {root,B,f,...forms,rand,finish,patch,box,wrap}
}
export function liner({patch},w,d,y,stains=[]){
 patch(w,d,0,y,0,(c,W,H)=>{
  rect(c,0,0,W,H,'#f9ecdb')
  const rand=dice(19)
  for(let i=0;i<80;i++){
   const x=rand()*W,z=rand()*H
   c.beginPath();c.moveTo(x,z)
   c.quadraticCurveTo(x+24,z-12,x+73*rand(),z-4)
   c.strokeStyle='#a4735530';c.lineWidth=rand();c.stroke()
  }
  for(const [x,z,r,t,k=1] of stains){
   c.save();c.translate((.5+x/w)*W,(.5+z/d)*H);c.scale(1,t/r)
   const R=r*W/w,g=c.createRadialGradient(0,0,0,0,0,R)
   g.addColorStop(0,'#4c2619dc');g.addColorStop(.618,'#582a1cb3')
   g.addColorStop(.781,'#663d2f96');g.addColorStop(1,'#7a543600')
   c.globalAlpha=k;rect(c,-R,-R,2*R,2*R,g);c.restore()
  }
 })
}
export function basket(){
 const m=serving('Red tray and wax paper'),{box}=m
 box(448,315,27,.21,8.24,0xbe111b)
 box(442,309,22,8.41,6.29,0xef2b36)
 box(427,294,18,14.68,.68,0xb52029)
 liner(m,415,281,15.916,[[-108,27,77,74,.726],[14,22,73,68,.669],[127,-47,52,49,.548]])
 return m.finish()
}
// A card label follows the taper of a cup, in two opposite arcs.
export function sleeve(m,x,y,z,r,R,h,paint,w=351,H=132,span=2.385){
 const art=panelAtlas(512)
 const plate=art.plate('Cup',w,H,paint)
 const n=24
 for(const t of [0,PI])for(let i=0;i<n;i++){
  const p=(a,k)=>{
   const u=t+(a-.5)*span,v=(k?R:r)+.386
   return [x+sin(u)*v,y+k*h,z+cos(u)*v]
  }
  const u=i/n,v=(i+1)/n
  plate.strip([p(u,0),p(v,0),p(v,1),p(u,1)],u,v)
 }
 art.finish(m.root,'Printed paper cup')
}
export function straw(m,a,b,r,color=0xe52129){
 m.f.beam(a,b,r,color,16)
 m.f.beam([b[0],b[1]-.32,b[2]],[b[0],b[1]+.44,b[2]],r*.75,0x711326,15)
}
export function moveable(group,o,x,y,z,turn=0){
 group.add(o)
 o.rotation.y=turn;o.position.set(x,y,z)
 return o
}
export function discard(root){
 if(root)disposeObject(root)
}
