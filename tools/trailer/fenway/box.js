// High frequency clay is a separate close detail layered over the game's
// stadium-wide texture. Keep all four box edges and the plate in register.
import {T,add,material,paint,tau,PI,sin,cos,min,max} from './model.js'

function dirt(){
 let seed=190318
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 return paint(2048,2048,(c,n)=>{
  const scale=n/8
  c.save();c.translate(n/2,n/2);c.scale(scale,scale)
  c.fillStyle='#935839';c.fillRect(-4,-4,8,8)
  function track(x,z,a,b,width,style){
   c.strokeStyle=style;c.lineWidth=width
   c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke()
  }
  function cloud(x,z,r,tone){
   const grad=c.createRadialGradient(x,z,0,x,z,r)
   grad.addColorStop(0,tone);grad.addColorStop(1,'rgba(139,93,61,0)')
   c.fillStyle=grad;c.fillRect(x-r,z-r,2*r,2*r)
  }
  for(let i=0;i<3100;i++)cloud(8*rand()-4,8*rand()-4,.014+.21*rand(),rand()>.5?'#fdb88f17':'#3b231c23')
  for(let i=0;i<450;i++){
   const x=rand()*8-4,z=rand()*8-4
   for(let j=0;j<8;j++){
    const d=z+j*.019
    track(x,d,x+.433,d+.022,.004+rand()*.012,rand()>.5?'#371e171a':'#ffd6b21c')
   }
  }
  for(const s of [-1,1]){
   track(0,-.044,4.32*s,-4.364,.129,'#eadac5')
   for(const k of [.361,1.554])track(s*k,-1.096,s*k,.677,.058,'#f4e6d0')
   for(const k of [-1.096,.677])track(s*.361,k,s*1.554,k,.056,'#eee1c9')
   for(const z of [.19,-.536]){
    const x=.966*s
    cloud(x,z,.61,'#633524ac')
    for(let j=0;j<31;j++){
     const a=rand()*tau,r=.27*rand(),x0=x+r*sin(a),z0=z+r*cos(a)
     const dx=.16*(rand()-.5),dz=.21*(rand()-.5)
     for(let k=0;k<6;k++){
      track(x0+k*.007,z0,x0+dx+k*.007,z0+dz,.007,k%3?'#67372169':'#d693627c')
     }
    }
   }
   for(let j=0;j<1230;j++){
    const z=-4*rand(),step=(rand()+rand()+rand()-1.5)*.16
    c.fillStyle=rand()<.56?'#ffebca9a':'#6f3a24b0'
    c.fillRect(-z*s+step,z,.012,.009)
   }
  }
  for(let i=0;i<190;i++){
   const x=rand()*3.3-1.65,z=rand()*2.1-1.23
   cloud(x,z,.09*rand()+.023,rand()<.35?'#522816be':'#eea774a5')
  }
  c.restore()
  const pixels=c.getImageData(0,0,n,n)
  const raw=pixels.data
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k+=4){
   const d=((x-n/2)**2+(y-n/2)**2)/(scale*scale)
   const grain=(rand()+rand()+rand()-1.5)*.166
   const factor=1+grain+(rand()>.994?.412:0)
   raw[k]*=factor;raw[k+1]*=factor;raw[k+2]*=factor
   raw[k+3]=255*min(1,max(0,(13.1-d)*.166))
  }
  c.putImageData(pixels,0,0)
 })
}

export function box(root){
 const clay=material(0xffffff,{map:dirt(),transparent:true,roughness:1,envMapIntensity:.08})
 const patch=add(root,new T.PlaneGeometry(8,8),clay,'Scuffed clay and chalk')
 patch.rotation.x=-PI/2;patch.position.y=.018
 patch.castShadow=false;patch.renderOrder=-20
 const pentagon=new T.Shape([[-.216,-.432],[.216,-.432],[.216,-.216],[0,0],[-.216,-.216]].map(([x,z])=>new T.Vector2(x,-z)))
 const rubber=add(root,new T.ExtrudeGeometry(pentagon,{depth:.008,bevelSize:.003,bevelThickness:.001,bevelSegments:3}),material(0xe0d7c5),'Home')
 rubber.rotation.x=-PI/2;rubber.position.y=.021
 const spot=new T.SpotLight(0xffedda,17.5,9,.646,.66,2)
 spot.castShadow=true
 spot.shadow.mapSize.set(1536,1536)
 spot.shadow.bias=-.0001;spot.shadow.normalBias=.0024
 spot.shadow.camera.near=.1;spot.shadow.camera.far=10
 spot.position.set(-3.5,4.74,-1.04)
 spot.target.position.set(-.926,.49,-.1)
 root.add(spot,spot.target)
}
