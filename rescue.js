import * as T from 'three'
import {moving} from './daylight/mobility.js'
import {batch} from './architectural.js'
import {panelAtlas,ink,rect} from './panels.js'
import {nightMix} from './nightState.js'
import {vehicle} from './traffic.js'

// Start with the traffic pool's sculpted SUV shell, repainted as a
// two-tone Massachusetts cruiser. No per-pixel lights are needed for
// response vehicles out on the road.
export function plainVehicle(kind,paint,trim,choose){
 const geo=vehicle(kind),body=geo.attributes.position,colors=geo.attributes.color
 const tint=new T.Color(paint),shade=new T.Color(trim??paint),rgb=new Float32Array(body.count*3)
 for(let i=0;i<body.count;i++){
  if(colors.getW(i)===1){
   const c=choose?.(body.getX(i),body.getY(i),body.getZ(i))?shade:tint
   rgb[i*3]=c.r;rgb[i*3+1]=c.g;rgb[i*3+2]=c.b
  }else for(let j=0;j<3;j++)rgb[i*3+j]=colors.array[i*4+j]
 }
 geo.setAttribute('color',new T.BufferAttribute(rgb,3))
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:.14,roughness:.403,side:T.DoubleSide}))
 m.castShadow=m.receiveShadow=true
 return m
}
function glowMap(){
 const n=64,img=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
  const r=((i%n+.5)/n-.5)**2+((Math.floor(i/n)+.5)/n-.5)**2
  img.set([255,255,255,Math.min(255,253*Math.exp(-r*23)+73*Math.exp(-r*134))],i*4)
 }
 const map=new T.DataTexture(img,n,n)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;return map
}
export function lightBar(root,high,palette=[0x247fff,0xff2d23],width=1.244,z=.018){
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const map=glowMap(),strip=new T.Mesh(new T.BoxGeometry(width+.06,.091,.287),new T.MeshStandardMaterial({color:0x161b1e}))
 strip.position.set(0,high,z);root.add(strip)
 const lights=palette.map((color,i)=>{
  const c=new T.Color(color),side=i?1:-1,bar=new T.Mesh(new T.BoxGeometry(width*.465,.094,.224),new T.MeshBasicMaterial({color}))
  bar.position.set(side*.252*width,high+.071,z)
  const lamp=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  lamp.position.set(side*.265*width,high+.142,z);lamp.scale.set(2.94,1.73,1)
  const under=new T.Mesh(new T.PlaneGeometry(6.4,8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,color,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
  under.position.set(side*1.15,.054,z)
  root.add(bar,lamp,under)
  return v=>{
   bar.material.color.copy(c).multiplyScalar(.423+v*5.3)
   lamp.material.opacity=v*(.493+.304*nightMix.value)
   under.material.opacity=v*(.138+.554*nightMix.value)
  }
 })
 return (t,on=true)=>{
  const u=(t*1.67)%1
  lights[0](!on?0:reduced?.62:u<.484?.887:0)
  lights[1](!on?0:reduced?.62:u>.516?1:0)
 }
}
export function patrol(){
 const root=new T.Group()
 root.name='State cruiser'
 const navy=0x21314b,blue=0x839aaf
 root.add(plainVehicle(1,blue,navy,(x,y,z)=>y<.371||y>.882&&y<1.3))
 const B=batch(T,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.215})),f=B.frame(0,0)
 const art=panelAtlas(512,{lit:true})
 const text=art.plate('patrol',279,62,c=>{
  rect(c,0,0,279,62,'#1f344f')
  for(const j of [1,58])rect(c,0,j,279,2,'#f6ce6f')
  ink(c,'STATE POLICE',139,32,41,257,'#f6d984','900')
 })
 for(const s of [-1,1]){
  const q=B.frame(0,0,0,-s)
  f.block(.947*s,.759,0,.038,.241,3.952,navy)
  text(q,.286*s,.766,.97,1.073,.219)
  f.block(.552*s,.356,-2.374,.068,.548,.082,0x14191b)
 }
 f.block(0,.456,-2.372,1.111,.099,.091,0x181c20)
 f.beam([-.39,1.832,.228],[-.39,2.52,.317],.013,0x161720)
 f.block(0,.591,2.316,1.11,.219,.042,navy)
 text(f,0,.592,2.34,1.081,.216)
 root.add(B.mesh('State cruiser · push bar and trim'))
 art.finish(root,'State cruiser · markings')
 const lights=lightBar(root,1.921)
 moving(root)
 return {root,lights}
}
export function cone(f,x,y,z,s=1){
 f.block(x,y,z,.436*s,.052*s,.436*s,0x262528)
 const h=[[.166,0],[.173,.066],[.134,.163],[.111,.278,0xfffae9],[.094,.37],[.066,.518,0xfffae9],[.029,.732],[.018,.74],[.011,.724,0x371814]]
 f.lathe(x,z,h.map(([r,a,c])=>[r*s,y+s*a,c,c===0xfffae9?32:0]),0xf26722,11)
}
