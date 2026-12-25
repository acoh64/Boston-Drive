import * as T from 'three'
import {batch,dice} from './architectural.js'
import {air} from './atmosphere.js'
import {staticTexture} from './staticBuffers.js'

const {PI,cos,sin}=Math
// A drooping branch has its own canopy silhouette, not a circular crown.
// Paint individual leaf blades in four directions around each whip, then
// suspend strips of these cutouts along each fork of a trunk.
function leaflets(){
 const cv=document.createElement('canvas')
 cv.width=512;cv.height=1024
 const c=cv.getContext('2d'),r=dice(7195)
 for(let j=0;j<22;j++){
  const k=j*2.399,a=sin(k)*(.51+.49*r())
  const x=257+56*a,y=r()*57,l=948-268*r()-168*a*a
  const reach=108*a,phase=6.28*r()
  const point=t=>[x+reach*(1-(1-t)**6)+13*sin(t*7+phase)+4*cos(t*26),y+l*t]
  c.beginPath();c.moveTo(256,7)
  for(let i=0;i<=25;i++)c.lineTo(...point(i/25))
  c.strokeStyle=j<14?'#8d8071':'#aea087';c.lineWidth=1.793;c.stroke()
  for(let i=0;i<=82;i++){
   const t=i/82,[x,y]=point(t)
   const length=(21+r()*43)*(1-.61*t**4)
   const width=(.114+r()*.206)*length
   const h=Math.floor((79+175*r())*(j<8?.762:1))
   c.save();c.translate(x,y);c.rotate((i%2?-1:1)*(.168+r()*.858)-a*.132)
   c.fillStyle='rgb('+h+','+h+','+h+')'
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(width*.724,length*.44,1,length)
   c.quadraticCurveTo(-width,length*.365,0,0);c.fill()
   c.fillStyle='#ffffee38';c.fillRect(-.3,0,1.35,length*.73);c.restore()
  }
 }
 const t=new T.CanvasTexture(cv)
 t.anisotropy=4
 staticTexture(t)
 const mat=new T.MeshLambertMaterial({map:t,alphaTest:.35,side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=> 'Weeping willow 2'
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,air)
  shader.vertexShader='uniform float bdTime,bdSeason;uniform vec2 bdWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float angle=dot(position.xz,vec2(.421,.35))+position.y*.11;
   vec2 drift=bdWind*(1.-uv.y)*.054;
   transformed.xz+=drift*(sin(bdTime*2.02+angle)+.436*sin(bdTime*3.06+angle*1.713));
   if(bdSeason>2.5)transformed*=0.;
  `)
  shader.fragmentShader='uniform float bdSeason;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(bdSeason>1.5)diffuseColor.rgb*=vec3(1.35,1.,.804);
    if(bdSeason<.5)diffuseColor.rgb*=vec3(1.1,1.34,1.44);
  `)
 }
 return mat
}
export function willows(group,g,rows){
 const leaf=leaflets(),bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const B=batch(T,bark),sprays=batch(T,leaf),r=dice(421931)
 function limb(a,b,r0,r1,n=6){
  const dir=b.clone().sub(a).normalize()
  const u=new T.Vector3(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u)
  const P=(a,s,t)=>a.clone().addScaledVector(u,cos(t)*s).addScaledVector(v,sin(t)*s).toArray()
  for(let j=0;j<n;j++){
   const l=2*PI*j/n,h=2*PI*(j+1)/n
   B.poly([P(a,r0,l),P(a,r0,h),P(b,r1,h),P(b,r1,l)],0x615449,0,null,.66+.65*r())
  }
 }
 const pt=(x,y,z)=>new T.Vector3(x,y,z)
 function spray(x,y,z,L,u,t,w,shade){
  const a=u+r()*.67-.34
  const dx=cos(a),dz=sin(a)
  const end=.553+r()*.294
  let low
  for(let [l,d,radius,h,p]of [[0,0,.56,0,1],[.077,.455,.821,.109,1.14],[.184,.78,1,.241,1.277],[.354,1,.954,.396,1.095],[.57,1,.876,.615,.942],[.764,.91,.89,.792,.829],[1,end,.879,1,.735]]){
   const q=u+.236*sin(h*3.71+l*L*.532)
   const X=x+t*d*cos(q),Y=y-l*L,Z=z+t*d*sin(q)
   const v=w*radius*.5,A=[X+dz*v,Y,Z-dx*v],D=[X-dz*v,Y,Z+dx*v]
   if(low)sprays.poly([A,D,low.b,low.a],shade,0,[0,1-h,1,1-h,1,1-low.h,0,1-low.h],[p,p,low.p,low.p])
   low={a:A,b:D,h,p}
  }
 }
 const trunk=pt(.243,2.313,-.297)
 limb(pt(0,-.216,0),pt(.064,.59,-.024),.706,.509,14)
 limb(pt(.064,.583,-.024),trunk,.523,.393,14)
 for(let j=0;j<13;j++){
  const a=j*2.396
  const end=trunk.clone().add(pt(cos(a)*1.646,1.653+r()*1.92,sin(a)*1.645))
  limb(pt(.041,.506,-.012),pt(cos(a)*1.29,-.113,sin(a)*1.26),.186,.111,5)
  limb(trunk.clone().add(pt(0,-r()*.678,0)),end,.266,.153,8)
  for(let k=0;k<4;k++){
   const u=a+k*.244-.36
   const reach=2.127+r()*2.85
   const top=end.clone().add(pt(cos(u)*reach*.446,1.618+r()*1.844,sin(u)*reach*.446))
   const leaf=top.clone().add(pt(cos(u)*reach*.554,.241-r()*1.682,sin(u)*reach*.554))
   limb(end,top,.123,.06);limb(top,leaf,.071,.027,5)
   spray(top.x-.321*cos(u),top.y+.673,top.z-.321*sin(u),3.37,u,1.2,2.426,0x9eaf54)
   spray(top.x,top.y+.417,top.z,3.028,u-1.2,1.39,2.618,0x91aa43)
   for(let l=0;l<5;l++){
    const q=l===4?end.clone().lerp(top,.754):top.clone().lerp(leaf,l*.312)
    const length=q.y*(l===4?.754:.913)-.727*r()-.83
    const color=[0x82964e,0x869849,0xa1a953,0xadc968,0x939b47,0x7e944e][Math.floor(r()*6)]
    spray(q.x,q.y,q.z,length,u,.49+r()*1.13,.976+r()*1.617,color)
    if(l===2||l===4){
     const b=q.clone().add(pt(cos(u)*.767,-length*.726,sin(u)*.767))
     limb(q,b,.025,.005,3)
     spray(q.x,q.y+.076,q.z,length*.79,u+PI/2,.542,1.634,color)
    }
   }
  }
 }
 const transform=new T.Object3D()
 for(const m of [B.mesh('Pollarded willow'),sprays.mesh('Leaf curtains')]){
  const mesh=new T.InstancedMesh(m.geometry,m.material,rows.length)
  rows.forEach(([x,z,s,a=0],i)=>{
   transform.position.set(x,g.height(x,z),z);transform.scale.setScalar(s)
   transform.rotation.y=a;transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix)
  })
  mesh.name=m.name;mesh.castShadow=mesh.receiveShadow=true
  if(m.material===leaf){
   mesh.onBeforeRender=()=>{mesh.castShadow=air.bdSeason.value<2.5}
  }
  mesh.computeBoundingSphere()
  group.add(mesh)
 }
 for(const [x,z,s]of rows)g.addPost(x,z,.395*s)
}
