import * as T from 'three'
import {texture} from '../landscape.js'
import {walkPhase,goTime} from './controls.js'
import {walkY} from './hardware.js'
import {nearby} from '../nearby.js'

const {ceil,floor,min,max}=Math
const paper='#f5ffff',orange='#ff5314'
function digit(c,n,x,y){
 const lines=['abcdef','bc','abged','abgcd','fgbc','afgcd','afegcd','abc','abcdefg','abcdfg']
 c.lineCap='round'
 c.lineWidth=5
 for(const [k,a,b,u,v] of [['a',6,0,24,0],['b',28,4,28,27],['c',28,35,28,58],['d',24,62,6,62],['e',2,58,2,35],['f',2,27,2,4],['g',6,31,24,31]]){
  c.strokeStyle=lines[n].includes(k)?orange:'#292120'
  c.beginPath();c.moveTo(x+a,y+b);c.lineTo(x+u,y+v);c.stroke()
 }
}
function lamp(c,i){
 c.fillStyle='#111517';c.fillRect(0,0,256,128)
 c.strokeStyle='#07090a';c.lineWidth=4
 c.strokeRect(6,6,244,116)
 const red=i===1||i>1&&i%2===0
 if(red){
  c.lineCap='round';c.strokeStyle=c.fillStyle=orange
  c.fillRect(45,54,48,42)
  for(const [x,y,x2,y2,w] of [[50,69,48,29,10],[64,69,63,22,10],[77,66,78,25,10],[89,66,93,35,10],[28,57,54,91,12],[51,89,85,89,15],[56,99,80,99,12]]){
   c.beginPath();c.lineWidth=w;c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
 }else if(i===0){
  c.lineCap='round';c.strokeStyle=c.fillStyle=paper
  c.beginPath();c.arc(124,26,11,0,Math.PI*2);c.fill()
  for(const [x,y,u,v,w] of [[125,48,131,70,18],[126,46,143,48,11],[143,48,153,66,10],[119,47,108,62,11],[108,62,93,68,10],[130,69,114,84,13],[114,84,111,104,12],[133,71,150,102,12]]){
   c.beginPath();c.lineWidth=w;c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
 }
 if(i>1){
  const remaining=ceil((i-1)/2)
  if(remaining>=10)digit(c,1,137,33)
  digit(c,remaining%10,182,33)
 }
 // Printed black mask between individual diodes at close range.
 c.fillStyle='#060b0c66'
 for(let u=11;u<245;u+=4)c.fillRect(u,10,.8,108)
 for(let v=10;v<118;v+=4)c.fillRect(10,v,235,.76)
}
export function caption(q,axis,clock){
 const t=walkPhase(q,axis,clock)
 if(t<goTime)return 0
 if(t>=13.4)return 1
 return min(21,max(2,2*ceil(13.4-t)+floor(t*2)%2))
}
export function displays(scene,g,items){
 const map=texture(1024,1024,c=>{
  for(let i=0;i<22;i++){
   c.save();c.translate(i%4*256,floor(i/4)*128)
   lamp(c,i)
   c.restore()
  }
 },false)
 const mat=new T.MeshBasicMaterial({map})
 const geo=new T.PlaneGeometry(.693,.352)
 const count=512,index=new T.InstancedBufferAttribute(new Float32Array(count),1)
 geo.setAttribute('crosswalk',index)
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute float crosswalk;\n'+s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vMapUv.x=(mod(crosswalk,4.)+.012+.976*uv.x)*.25;
   vMapUv.y=1.-(floor(crosswalk*.25)+.984-.968*uv.y)*.125;
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight*=vec3(2.39,2.06,1.79);
   #include <opaque_fragment>
  `)
 }
 const mesh=new T.InstancedMesh(geo,mat,count)
 mesh.name='Walk and clearance intervals';mesh.count=0;mesh.frustumCulled=false
 scene.add(mesh)
 const grid=nearby(items,54),live=[],obj=new T.Object3D()
 return {
  move(x,z){
   live.length=0
   for(const p of grid.within(x,z,139)){
    if(live.length===count)break
    obj.position.set(p.x,g.height(p.x,p.z)+walkY,p.z)
    obj.rotation.y=p.a
    obj.translateZ(.603)
    obj.updateMatrix()
    mesh.setMatrixAt(live.length,obj.matrix)
    live.push(p)
   }
   mesh.instanceMatrix.needsUpdate=true
   mesh.count=live.length
  },
  light(clock){
   let changed=false
   for(let i=0;i<live.length;i++){
    const item=live[i],value=caption(item.q,item.axis,clock)
    if(index.array[i]!==value){index.array[i]=value;changed=true}
   }
   if(changed)index.needsUpdate=true
  }
 }
}


// Close up, individual LED clusters are visible behind each lens. Blend
// to a solid disc before the grid becomes sub-pixel, including in mirrors.
export function optics(lens){
 const a=new T.InstancedBufferAttribute(new Float32Array(lens.instanceMatrix.count),1)
 lens.geometry.setAttribute('turnArrow',a)
 lens.material.onBeforeCompile=s=>{
  s.vertexShader='attribute float turnArrow; varying vec3 glass;\n'+s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   glass=vec3(uv*2.-1.,turnArrow);
  `)
  s.fragmentShader='varying vec3 glass;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 shape=glass.xy;
   float pixel=max(fwidth(shape.y),fwidth(shape.x));
   float aperture=1.;
   if(abs(glass.z)>.5){
    shape.x*=glass.z;
    float fork=abs(abs(shape.y)-(0.77-shape.x)*.95);
    float line=max(abs(shape.y)-.104,max(-.75-shape.x,shape.x-.64));
    float edge=min(line,max(fork-.123,max(.049-shape.x,shape.x-.803)));
    aperture=1.-smoothstep(-.03,.018+min(.811,pixel*.87),edge);
    if(aperture<.023)discard;
   }
   vec2 cells=fract(8.5*glass.xy)-.5;
   float mask=mix(1.,1.-smoothstep(.32,.475,length(cells)),1.-smoothstep(.025,.087,pixel));
   float bleed=1.-smoothstep(.79,.96,length(shape));
   outgoingLight*=aperture*(1.+.42*bleed)*(.48+mask*.74);
   outgoingLight+=.079*aperture*bleed*mask;
   #include <opaque_fragment>
  `)
 }
 return a
}
