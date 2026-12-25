import * as T from 'three'
import {air} from '../../atmosphere.js'
import {random} from '../../roads.js'
import {side,forward} from '../common.js'
import {point,center} from './lot.js'

const {cos,sin,min,PI}=Math
const W=152,H=180,base=-8
function board({path,gates}){
 const page=document.createElement('canvas'),C=page.getContext('2d')
 page.width=page.height=2048
 C.fillStyle='#d0d9e1';C.fillRect(0,0,2048,2048)
 C.translate(1024,1024);C.scale(2048/W,2048/H);C.translate(1,base)
 const rng=random(52871)
 // Faint parking stall striping remains under the snow.
 C.fillStyle='#f2eacf59'
 for(let x=-73;x<=69;x+=16.3)for(let d=-96;d<=81;d+=2.88)C.fillRect(x,-d,9.16,.168)
 function lane(n,shift,w,tint,frequency){
  C.strokeStyle=tint
  C.lineWidth=w;C.beginPath()
  for(let i=0;i<=n;i++){
   const d=path.length*i/n
   const a=path.sample(d,shift+frequency*(sin(i*.064)+.34*cos(i*.169)),2.1)
   const x=side(a,center),y=-forward(a,center)
   if(!i)C.moveTo(x,y)
   else C.lineTo(x,y)
  }
  C.stroke()
 }
 C.lineCap=C.lineJoin='round'
 for(let k=0;k<13;k++){
  const width=9.7+(rng()-.5)*2.2
  lane(333,(rng()-.5)*.46,width,'#8494a30e',.481)
 }
 for(let k=0;k<25;k++){
  const amount=(rng()-.5)*.844
  const spread=(rng()-.5)*2.71
  for(const v of [-1,1]){
   lane(333,.784*v+spread,.69,'#53657910',amount)
   lane(333,.784*v+spread,.217,'#434f5b28',amount)
  }
 }
 for(let i=0;i<58;i++){
  const x=rng()*W-W/2,y=rng()*H-H/2
  C.beginPath();C.lineWidth=.104+.21*rng();C.strokeStyle='#6a727b1e'
  C.arc(x,y,7+rng()*14,0,.645*PI)
  C.stroke()
 }
 // Stencil the surface in the local direction at each station.
 function station(q,draw){
  C.save()
  C.translate(side(q,center),-forward(q,center));C.rotate(center.yaw-q.yaw)
  draw()
  C.restore()
 }
 for(let d=5;d<path.length-8;d+=9.2){
  if(gates.some(q=>Math.abs(q.d-d)<6+q.box))continue
  station(path.sample(d,0,3),()=>{
   C.fillStyle='#af7820'
   C.beginPath();C.moveTo(-1.07,.823);C.lineTo(0,-.23);C.lineTo(1.07,.823);C.lineTo(1.07,.13)
   C.lineTo(0,-.937);C.lineTo(-1.07,.13);C.closePath();C.fill()
  })
 }
 C.lineCap='butt'
 for(const [i,q] of gates.entries())station(q,()=>{
  const w=q.width
  if(q.box){
   const h=q.box
   C.fillStyle='#2786b5af';C.fillRect(-w,-h,2*w,2*h)
   C.strokeStyle='#f7ffff';C.lineWidth=.327;C.strokeRect(-w,-h,w*2,h*2)
   C.fillStyle='#135578';C.fillRect(-w,-.21,2*w,.42)
   C.fillStyle='#fcfdff'
   C.textAlign='center';C.font='bold 2.21px Arial'
   C.fillText(i===1?'STOP':'FINISH',0,3.7,8.37)
   for(const x of [-1,1])for(const d of [-1,1])C.fillRect(w*x*.76,d*5.5,.162,-2.35*d)
  }else{
   const color=i?'#bd6b15':'#141e2e'
   C.fillStyle=color;C.fillRect(-w,-.263,2*w,.523)
   if(i===0){
    for(let k=0;k<22;k++)for(let j=0;j<2;j++){
     C.fillStyle=(k+j)%2?'#172335':'#fffef1'
     C.fillRect(-w+2*w*k/22,-.645+j*.646,2*w/22,.654)
    }
    C.fillStyle=color;C.textAlign='center';C.font='bold 2.507px Arial'
    C.fillText('BRAKE',0,4.4,8.6)
   }
  }
 })
 for(let i=0;i<49000;i++){
  C.fillStyle=i%2?'#fbffff31':'#39445416'
  C.fillRect(rng()*W-77,rng()*H-82,.041+rng()*.086,.07+rng()*.29)
 }
 const t=new T.CanvasTexture(page);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return t
}

export function snowPad(g,course){
 const material=new T.MeshLambertMaterial({map:board(course)})
 material.onBeforeCompile=s=>{
  s.uniforms.melt=air.bdNoise
  s.fragmentShader='uniform sampler2D melt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
   vec3 a=texture2D(melt,p*.00158).rgb-.5;
   vec3 b=texture2D(melt,p*.023).rgb-.5;
   vec3 ice=texture2D(melt,p*.148).rgb-.5;
   float bare=smoothstep(.14,.45,a.x+.27*ice.b+.43*b.g-.19*a.y);
   float clear=smoothstep(.0,.18,diffuseColor.b-diffuseColor.r);
   float chips=.244*ice.g+.159*a.x+.148*b.b;
   diffuseColor.rgb*=1.+chips-.395*bare*clear;
   diffuseColor.rgb+=.043*smoothstep(.318,.583,b.r+ice.r*.552);
  `)
 }
 const geo=new T.PlaneGeometry(W,H,122,144)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const a=point(pos.getX(i)-1,pos.getY(i)+base)
  pos.setXYZ(i,a.x,g.height(a.x,a.z)+.053,a.z)
 }
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,material)
 mesh.name='South lot · plowed lanes and braking marks'
 mesh.receiveShadow=true
 return mesh
}
