// Changeable local atlas. The metal blades extend from the side of the
// post. Their long edges actually run parallel to the named street.
import * as T from 'three'
import {nearby} from '../nearby.js'
import {rect,ink} from '../panels.js'
import {texture} from '../landscape.js'
import {nightMix} from '../nightState.js'

const {max,min,sin,cos,floor,PI}=Math
const white='#fcfcf1',black='#171b1d',red='#c62128'
const endings={Street:'ST',Avenue:'AVE',Square:'SQ',Road:'RD',Drive:'DR',Boulevard:'BLVD',Court:'CT',Place:'PL',Way:'WAY',Parkway:'PKWY',Lane:'LN',Terrace:'TER',Circle:'CIR',Highway:'HWY',Park:'PK',Plaza:'PLZ',Extension:'EXT',Alley:'AL',Highlands:'HTS'}
function title(name,cam){
 // The directional service-road tags belong in the routing data. The
 // street blades on these parallel lanes use the boulevard name.
 const label=name.replace(/^Commonwealth Avenue Frontage Road (East|West)bound$/,'Commonwealth Avenue')
  .replace(/^Soldiers Field Frontage Road (East|West)bound$/,'Soldiers Field Road')
 const words=label.split(' ')
 const suffix=words.length>1&&endings[words.at(-1)]||''
 if(suffix)words.pop()
 const nameplate=words.join(' ').toUpperCase().replace('MARTIN LUTHER KING','M. L. KING')
 const w=cam?.098:.11
 return {nameplate,suffix,width:min(2.387,max(.702,.157+w*(nameplate.length+(suffix?suffix.length*.62+.38:0))))}
}
function nameplate(c,index,name,city){
 const cam=city===0,body=title(name,cam)
 const u=index%8*256,v=floor(index/8)*42
 c.save();c.translate(u,v)
 c.clearRect(0,0,256,42)
 const bg=city===2?'#0b573c':cam?'#084434':'#076342'
 rect(c,1,1,254,40,bg,2)
 rect(c,3,3,250,36,cam?'#4f8678':white,2)
 rect(c,5,5,246,32,bg,1)
 const edge=body.suffix?min(69,8+31*(body.suffix.length*.486+.09)/body.width):0
 c.translate(128-edge*.5,21)
 const chars=Math.max(1,body.nameplate.length)
 c.scale((230-edge)/(chars*14.45),1)
 ink(c,body.nameplate,0,1,29,chars*14.45,white,'bold 29px "Arial Narrow",Arial,sans-serif')
 c.restore()
 if(edge)ink(c,body.suffix,u+243-edge*.42,v+24.5,19,edge*.82,white,'bold')
 return {u:u+3,v:v+3,w:250,h:36,width:body.width}
}
function stock(c){
 const types={}
 function face(id,x,y,w,h,paint){
  c.save();c.translate(x,y)
  paint(w,h);c.restore()
  types[id]={u:x,v:y,w,h}
 }
 function shape(pts,col){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=col;c.fill()
 }
 for(const i of [0,1]){
  face(i?'left':'right',4+i*407,847,398,135,(w,h)=>{
   rect(c,0,0,w,h,white,9)
   rect(c,5,5,w-10,h-10,black,6)
   c.save()
   if(i){c.translate(w,0);c.scale(-1,1)}
   shape([22,31,294,31,294,11,385,67,294,124,294,104,22,104],white)
   c.restore()
   ink(c,'ONE WAY',i?235:163,70,61,245,black,'bold')
  })
 }
 face('stop',831,844,175,175,(w,h)=>{
  const oct=(r,col)=>{
   const pts=[]
   for(let i=0;i<8;i++){
    const a=(.125+i*.25)*PI
    pts.push(87.5+cos(a)*r,87.5+sin(a)*r)
   }
   shape(pts,col)
  }
  oct(93,red);oct(90,white);oct(85,red)
  ink(c,'STOP',87.5,92,73,151,white,'bold')
 })
 face('stopBack',1593,844,175,175,()=>{
  const pts=[]
  for(let i=0;i<8;i++){
   const a=(.125+i*.25)*PI
   pts.push(87.5+cos(a)*93,87.5+sin(a)*93)
  }
  shape(pts,'#828784')
 })
 face('post',1024,845,146,175,(w,h)=>{
  rect(c,0,0,w,h,'#efeee5',6);rect(c,5,5,w-10,h-10,black,6);rect(c,8,8,w-16,h-16,white,5)
  for(const [j,t] of ['NO','TURN','ON RED'].entries())ink(c,t,w/2,39+50*j,41,117,black)
 })
 face('ban',1190,846,174,174,(w,h)=>{
  rect(c,0,0,w,h,'#f9faf4',7)
  c.lineWidth=16;c.strokeStyle=black;c.beginPath()
  c.moveTo(124,129);c.lineTo(124,82);c.arc(88,82,36,0,PI,true)
  c.lineTo(52,106);c.stroke();shape([25,90,79,90,52,131],black)
  c.lineWidth=13;c.strokeStyle='#cb1f26';c.beginPath()
  c.arc(87,87,75,0,PI*2);c.moveTo(31,34);c.lineTo(144,139);c.stroke()
 })
 face('metal',1440,852,87,93,(w,h)=>rect(c,0,0,w,h,'#999b97'))
 return types
}


export function signs(scene,g,records){
 const grid=nearby(records,49),words=new Map()
 let plates
 const map=texture(2048,1024,c=>{plates=stock(c)},false)
 const ctx=map.image.getContext('2d')
 const mat=new T.MeshLambertMaterial({map,alphaTest:.45,emissive:0xffffff,emissiveIntensity:.25})
 mat.onBeforeCompile=s=>{
  s.uniforms.retro=nightMix
  s.fragmentShader='uniform float retro;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   float nearEye=abs(dot(normal,normalize(vViewPosition)));
   float bright=1.-smoothstep(6.,37.,length(vViewPosition));
   totalEmissiveRadiance*=diffuseColor.rgb*(.69+retro*(.365+bright*nearEye*nearEye*.89));
  `)
 }
 const geo=new T.BufferGeometry(),size=3200
 const data=(name,n)=>{
  const b=new T.BufferAttribute(new Float32Array(4*size*n),n).setUsage(T.DynamicDrawUsage)
  geo.setAttribute(name,b)
  return b
 }
 const pos=data('position',3),normal=data('normal',3),uv=data('uv',2)
 const indices=[]
 for(let i=0;i<4*size;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3)
 geo.setIndex(indices);geo.setDrawRange(0,0)
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.name='Street names and one-way blades'
 scene.add(mesh)
 let k
 function panel(x,y,z,a,w,h,d,p){
  if(k>=size*4)return
  const U=cos(a),V=sin(a),X=x+V*d,Z=z+U*d
  for(const [j,l] of [[0,0],[1,0],[1,1],[0,1]]){
   const t=(j-.5)*w
   pos.setXYZ(k,X+U*t,y+(l-.5)*h,Z-V*t)
   normal.setXYZ(k,V,0,U)
   uv.setXY(k++,(p.u+j*p.w)/2048,1-(p.v+(1-l)*p.h)/1024)
  }
 }
 function blade(x,y,z,a,w,h,p,q=p,d=0){
  const X=x+sin(a)*d,Z=z+cos(a)*d
  panel(X,y,Z,a,w,h,.012,p)
  panel(X,y,Z,a+PI,w,h,.012,q)
  if(p===plates.stop)return
  for(const i of [1,-1])panel(X+i*cos(a)*w*.5,y,Z-i*sin(a)*w*.5,a+i*PI*.5,.024,h,0,plates.metal)
 }
 return (x,z)=>{
  const local=[...grid.within(x,z,146)]
  if(words.size+new Set(local.flatMap(p=>p.labels.map(l=>l.id)).filter(id=>!words.has(id))).size>160)words.clear()
  k=0
  let changed=false
  for(const {x,z,a,labels,stop,small,style,city,central,len} of local){
   const y=g.height(x,z),upper=style===2
   if(stop)blade(x,y+2.097,z,a,.765,.765,plates.stop,plates.stopBack,.074)
   if(central&&len>0){
    const u=-len*(len>7.9?.831:.726)
    blade(x+cos(a)*u,y+6.148,z-sin(a)*u,a,.624,.626,plates.ban,plates.metal,.119)
    blade(x,y+3.078,z,a,.585,.691,plates.post,plates.metal,.166)
   }
   let first=true
   for(let j=0;j<labels.length;j++){
    const {id,text,side,arrow,angle}=labels[j]
    if(!words.has(id)){
     if(words.size>=160)continue
     words.set(id,nameplate(ctx,words.size,text,city))
     changed=true
    }
    const face=words.get(id)
    const w=face.width*(upper?1.154:1)
    const y0=upper?(small?3.274:4.026):3.296
    const d=w*.5+(upper?(small?.058:.126):.024)
    const at=y+y0-j*(upper&&!small?.326:.296)
    const U=cos(angle)*side,V=-sin(angle)*side
    blade(x+U*d,at,z+V*d,angle,w,upper&&!small?.298:.255,face)
    panel(x,at,z,angle,.127,.075,.071,plates.metal)
    if(arrow){
     let h=y+(upper?(small?2.023:3.262):2.651)
     if(central&&!small)h=y+4.439
     if(!first)h+=upper?-.338:-.322
     const u=upper||stop&&!first?d:0
     blade(x+U*u,h,z+V*u,angle,.907,.308,arrow>0?plates.right:plates.left,arrow>0?plates.left:plates.right,upper?.024:.069)
     first=false
    }
   }
  }
  if(changed)map.needsUpdate=true
  geo.setDrawRange(0,k*1.5)
  for(const b of [pos,normal,uv]){
   b.clearUpdateRanges()
   if(k)b.addUpdateRange(0,b.itemSize*k)
   b.needsUpdate=true
  }
 }
}
