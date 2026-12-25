import * as T from 'three'
import {buildArtery} from './centralBore.js'
import {batch} from './architectural.js'
import {panelAtlas,rect,ink} from './panels.js'
import {staticGeometry} from './staticBuffers.js'

// Materials share longitudinal stationing. This keeps expansion joints,
// lamps, road stripes and the spill on the tiles in phase through bends.
function lining(){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.customProgramCacheKey=()=>'i90-v3'
 mat.onBeforeCompile=s=>{
  const vars='varying vec3 deckUV;\n'
  s.vertexShader=vars+'attribute float finishId;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    deckUV=vec3(uv,finishId);
    #include <begin_vertex>
  `)
  s.fragmentShader=vars+`
    float seam(float d,float w){
     float k=clamp(fwidth(d)*.58,.0003,.48);
     return 1.-smoothstep(w-k,w+k,abs(fract(d+.5)-.5));
    }
    float lane(float d,float w){
     float k=max(fwidth(d)*.55,.0008);
     return 1.-smoothstep(w-k,w+k,abs(d));
    }
  `+s.fragmentShader.replace('#include <emissivemap_fragment>',`
    vec2 q=deckUV.xy;
    float d=q.x,h=q.y,k=floor(deckUV.z+.1);
    float pool=cos(d*1.3659);
    float grit=fract(52.982*fract(dot(floor(q*74.),vec2(.06711,.0058388))));
    float dirt=grit-.5;
    vec3 light=vec3(1.,.875,.695)*(.54+.067*pool+.039*cos(d*.168));
    vec3 rgb=diffuseColor.rgb;
    if(k==1.){
     // Asphalt, lengthwise tire polishing and the grated drains.
     float x=abs(h);
     float wheel=lane(abs(x-1.9)-.819,.211+.073*dirt);
     float side=smoothstep(3.85,5.13,x);
     rgb*=.95+.26*dirt-.16*wheel-.43*side;
     rgb*=1.-.3*seam(d/20.,.003)-.34*lane(x-4.64,.084);
     float dash=seam(d/12.,.137)*lane(x,.071);
     float edge=lane(x-3.9,.077);
     rgb=mix(rgb,h<0.?vec3(.87,.47,.013):vec3(.69),edge);
     rgb=mix(rgb,vec3(.79),dash);
     vec2 ray=normalize(vViewPosition.xz);
     float glint=pow(max(0.,1.-abs(x-3.4+ray.x*.55)*.44),6.);
     light+=(.12+.15*grit)*glint;
    }else if(k==2.){
     // Vitreous tile courses, blue frieze and a line of dirt at the haunch.
     float mortar=max(seam(h*6.5,.027),seam(d*3.25,.021));
     float age=.5+.24*sin(d*1.773)+.2*sin(d*3.792)+.06*grit;
     if(h>2.12&&h<2.6||h>2.745&&h<2.91)rgb=vec3(.037,.188,.292);
     rgb*=1.-.18*mortar-.25*seam(d/10.,.003)-.39*age*(1.-smoothstep(.34,1.49,h));
     light*=.53+.55*smoothstep(.28,3.94,h);
     light+=vec3(.13,.14,.14)*max(0.,cos(d*1.3659))*smoothstep(2.1,4.5,h);
    }else if(k==3.){
     rgb*=.93+.16*dirt-.41*seam(d/2.3,.011)-.23*seam(h/2.1,.012);
     light*=.48+min(abs(h),5.5)*.18;
    }else if(k==4.){
     float on=1.-seam(d/4.6,.119);
     totalEmissiveRadiance+=on*vec3(3.65,3.48,2.81);
    }else if(k==5.){
     totalEmissiveRadiance+=rgb*3.;
    }
    if(k==6.||k==7.){
     float x=abs(h);
     float r=k==6.?abs(mod(h,3.61)-1.805):x;
     float wheel=lane(r-.861,.196+dirt*.058);
     float grit2=fract(sin(dot(floor(q*33.),vec2(1.68,3.84)))*837.43);
     float jointMask=seam(d/23.+.15,.0021);
     rgb*=.965+.18*dirt-.16*wheel-.23*jointMask-.11*grit2;
     float dash=seam(d/12.,.137)*lane(1.805-r,.074)*step(x,6.);
     if(k==6.)rgb=mix(rgb,vec3(.893-.22*grit),dash);
     float glare=pow(1.-min(r*.538,1.),4.);
     light+=vec3(.098,.123,.184)*(.84+glare*.8)*(.7+.3*pool);
     totalEmissiveRadiance+=rgb*light*.745;
    }
    if(k>0.&&k<=4.)totalEmissiveRadiance+=rgb*light*.54;
    diffuseColor.rgb=rgb;
   `)
 }
 return mat
}

function direction(c,w,h,east,tunnel){
 rect(c,0,0,w,h,'#16342d')
 rect(c,3,3,w-6,h-6,'#f7fcf7',11)
 rect(c,8,8,w-16,h-16,'#00674f',7)
 if(tunnel){
  rect(c,w*.27,1,w*.46,43,'#f5bb24')
  ink(c,'CLEARANCE   13′ – 9″',w/2,24,31,w*.43,'#1b1e27')
 }else{
  rect(c,w*.27,3,w*.46,45,'#034537')
  ink(c,east?'EXIT 137     ↗':'I-90     WEST',w/2,26,34,w*.4)
 }
 // Interstate shield and destination block
 const x=106,y=103
 c.save();c.translate(x,y);c.beginPath();c.moveTo(-48,-38);c.quadraticCurveTo(-24,-25,0,-40)
 c.quadraticCurveTo(25,-25,48,-38);c.bezierCurveTo(67,13,30,45,0,52);c.bezierCurveTo(-30,45,-67,13,-48,-38)
 c.fillStyle='#123988';c.fill();c.strokeStyle='white';c.lineWidth=5;c.stroke();c.clip()
 rect(c,-51,-40,102,30,'#c62c32');ink(c,'INTERSTATE',0,-21,14,94);ink(c,'90',0,15,53,72)
 c.restore()
 ink(c,east?'EAST':'WEST',x,y+78,27,108)
 ink(c,tunnel?'Williams Tunnel':east?'Logan Airport':'South Boston',w*.605,h*.415,60,w*.67)
 ink(c,tunnel?(east?'Logan Airport':'Mass Pike'):(east?'Terminals A B C E':'Boston  •  93'),w*.605,h*.722,45,w*.64)
 for(const a of [.205,.797])ink(c,'↓',w*a,h-41,54,50)
}
function shell(t,d,height,art){
 const {x,z,dx,dz}=t.track.sample(d,0,2.5)
 return art.frame(x,z,-dz,dx,height(x,z,d))
}

export function addTunnels(scene,g,levels,finish){
 if(!g.tubes.length)return
 const material=lining(),cover=batch(T,finish)
 const signs=panelAtlas(2048,{brightness:1.12})
 const speed=signs.plate('speed',128,164,(c,w,h)=>{
  rect(c,0,0,w,h,'#dedede',9);rect(c,4,4,w-8,h-8,'#16202d',7);rect(c,8,8,w-16,h-16,'#f5f5ef',4)
  for(const [s,y,n] of [['SPEED',33,28],['LIMIT',62,28],['45',115,73]])ink(c,s,w/2,y,n,w-23,'#121318')
 })
 const box=signs.plate('alarm',124,180,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff');rect(c,5,5,w-10,h-10,'#b12621')
  ink(c,'F I R E',62,40,33,102);ink(c,'☎',62,104,75,92);ink(c,'CALL BOX',62,152,21,102)
 })
 for(const [index,tube] of g.tubes.entries()){
  if(tube.id)continue
  const {length:L}=tube
  const guide=signs.plate('go'+index,634,242,(c,w,h)=>direction(c,w,h,!index,false))
  const head=signs.plate('head'+index,634,242,(c,w,h)=>direction(c,w,h,!index,true))
  function stretch(start,end,up){
   const art=batch(T,material)
   const at=d=>shell(tube,d,up?g.height:(x,z,d)=>tube.level(d),art)
   const count=Math.ceil((end-start)/4.6)
   for(let j=0;j<count;j++){
    const d=start+(end-start)*j/count,D=start+(end-start)*(j+1)/count
    const a=at(d),b=at(D)
    const face=(x,y,X,Y,color,k=0,p=y,q=Y)=>{
     art.poly([a.p(x,y,0),b.p(x,y,0),b.p(X,Y,0),a.p(X,Y,0)],color,k,[d,p,D,p,D,q,d,q])
    }
    const low=up?.066:0
    face(-5.18,low,5.18,low,0x535154,1,-5.18,5.18)
    face(-5.44,5.7,5.44,5.7,0x848078,3,-5.44,5.44)
    for(const s of [-1,1]){
     face(s*4.92,low,s*5.11,.5,0x938c81,3)
     face(s*5.11,.5,s*5.44,.5,0xaaa499,3,5.11,5.44)
     face(s*5.44,.5,s*5.44,5.72,0xc7c5bc,2)
     for(const h of [.78,1.23]){
      face(5.19*s,h,5.19*s,h+.055,0x686461)
      face(5.19*s,h+.055,5.28*s,h+.055,0x9e998e)
     }
     face(3.47*s,5.44,3.95*s,5.44,0x232425,3)
     face(3.47*s,5.44,3.47*s,5.64,0x49494a,3)
     face(3.51*s,5.414,3.9*s,5.414,0x82857e,4)
     face(4.7*s,5.24,5.44*s,5.24,0x524e4d)
     face(4.7*s,5.24,4.7*s,5.43,0x343230)
     face(.42*s,5.37,.42*s,5.66,0x5a5855)
     face(.42*s,5.37,0,5.37,0x474649)
     a.block(s*5.24,.5,0,.084,.78,.046,0x6c6861)
    }
    if(!up){
     const grid=Math.floor(d/4.6)
     if(grid%35===10){
      a.block(5.31,1.4,0,.27,1.97,1.38,0x1b2729)
      a.block(5.12,1.43,0,.21,1.86,1.11,0x27605d)
      a.block(5,2.18,.28,.06,.065,.21,0xb9bbb6)
      a.block(5.17,3.52,0,.49,.138,1,0x25b685,5)
      const F=at(d+1.16)
      box(F,4.95,1.58,0,.48,.64)
     }
     if(grid%89===7)speed(a,4.74,2.42,0,.82,1.13)
     if(grid%23===13){
      for(const s of [-1,1]){
       a.block(2*s,4.83,0,.84,.6,.12,0x151813)
       for(const t of [-1,1])for(let q=0;q<5;q++)a.block(2*s+t*q*.053,4.94+.053*q,.075,.074,.074,.021,0x35f3a7,5)
      }
     }
    }
   }
   if(!up){
    for(const d of [418,L*.5,L-216])if(d>=start&&d<end){
     const f=at(d)
     f.block(0,4.19,0,5.2,1.20,.21,0x25343b)
     guide(f,0,4.213,.113,5.15,1.14)
    }
    // A sunlit or night-colored exit at the end of the overlap hides
    // the render boundary when looking out of a below-grade section.
    for(const d of [-8,L+8])if(d>=start&&d<end)at(d).panel(0,-.1,0,11.1,6.1,0xfff5e3,5)
   }
   const mesh=art.mesh(up?'I-90 • concrete mouth':'Ted Williams • roadway and tiled lining')
   staticGeometry(mesh.geometry);mesh.castShadow=mesh.receiveShadow=false
   scene.add(mesh)
   if(!up)(tube.meshes??=[]).push(mesh)
  }
  for(let i=-12;i<L+12;i+=220)stretch(i,Math.min(L+12,i+220),false)
  stretch(0,23,true);stretch(L-23,L,true)
  for(const gate of levels.doors.filter(k=>k.tube===tube)){
   const {x,z,dx,dz,side}=gate
   const f=cover.frame(x,z,-dz,dx,g.height(x,z))
   f.block(0,5.68,-11.48,12.62,1.35,23.5,0x85857f,5)
   f.block(0,6.94,-11.47,12.97,.33,23.75,0xb7b8ad,4)
   f.block(0,6.84,.32,12.67,.105,.29,0x414748)
   for(const s of [-1,1]){
    f.block(5.87*s,-.23,-11.5,.85,6,23.5,0x908f89,5)
    f.block(5.87*s,1.21,.27,.53,2.02,.115,0xe4b02f)
    for(let i=0;i<5;i++)f.block(s*5.87,1.27+.4*i,.343,.54,.161,.025,0x222224)
    f.beam([s*2.16,5.95,1.2],[s*2.16,7.74,1.2],.084,0x393e3e)
   }
   const end=tube.track.sample(side>0?22.7:L-22.7)
   const rear=cover.frame(end.x,end.z,-end.dz,end.dx,g.height(end.x,end.z))
   rear.block(0,-.22,0,11.54,6.47,.29,0x090d10)
   // Splayed retaining walls tie the narrow connecting ramp into the
   // full-width carriageway. Equipment louvers break up the vent house.
   const access=gate.x<3000
   // Transition apron follows the grade and fills the flare on both sides.
   for(let j=0;j<10;j++){
    const d=j*gate.approach/10,D=d+gate.approach/10
    function paved(t,k,w){
     const a=f.p(k*(5.11-t*.069)+w,0,t)
     a[1]=g.height(a[0],a[2])+.051+(w?.015:0)
     return a
    }
    cover.poly([paved(d,-1,0),paved(d,1,0),paved(D,1,0),paved(D,-1,0)],0x565557,4)
    for(const s of [-1,1])cover.poly([paved(d,s,-.39*s),paved(d,s,-.51*s),paved(D,s,-.51*s),paved(D,s,-.39*s)],s*side>0?0xf7f4df:0xf2b933)
   }
   for(const s of [-1,1]){
    for(let j=0;j<5;j++){
     const wall=(t,y)=>f.p(s*(5.91-t*.073),y,t)
     const d=j*gate.approach/5,D=d+gate.approach/5
     cover.poly([wall(d,-.09),wall(D,-.09),wall(D,1.12),wall(d,1.12)],0x999b91,5)
     cover.poly([wall(d,1.12),wall(D,1.12),f.p(s*(6.25-D*.073),1.12,D),f.p(s*(6.25-d*.073),1.12,d)],0xcecbc0)
     cover.poly([wall(d,-.09),wall(D,-.09),f.p(s*(6.25-D*.073),-.09,D),f.p(s*(6.25-d*.073),-.09,d)],0x48474a)
     f.block(s*(5.82-d*.073),.79,d,.18,.091,.19,0xf3c448,16)
    }
    if(access){
     f.block(s*7.58,-.06,-10,3.33,7.3,20.27,0xb1afa1,5)
     f.block(s*8.54,0,.2,.39,7.3,.43,0x878480,4)
    }
   }
   if(access){
    f.block(0,7.18,-10.1,18.24,4.43,19.83,0xe0d7bf,5)
    f.block(0,11.46,-10,18.53,.26,20.22,0x9a9d9a,6)
    for(let j=-3;j<=3;j++){
     f.block(j*2.44,8.27,-.07,2.25,2.66,.21,0x9b9b92)
     f.panel(j*2.44,8.33,.045,2.08,2.49,0x4e5557,7)
    }
   }
   if(side===1){
    f.block(0,5.39,1.26,7.51,2.5,.18,0x3a4144)
    head(f,0,5.45,1.36,7.4,2.42)
   }else{
    const wrong=signs.plate('out',288,84,(c,w,h)=>{
     rect(c,0,0,w,h,'#eee',8);rect(c,3,3,w-6,h-6,'#b3241a',6);ink(c,'WRONG WAY',144,42,42,w-16)
    })
    for(const s of [-1,1])wrong(f,s*2.51,5.89,.57,2.58,.81)
   }
  }
 }
 const home=cover.mesh('Ted Williams • headwalls')
 staticGeometry(home.geometry);scene.add(home)
 const sheets=signs.finish(scene,'Mass Pike • overhead guides')
 for(const mesh of sheets)staticGeometry(mesh.geometry)
 buildArtery(scene,g,levels,finish,material)
 g.tubeVisibility=()=>{
  const bore=g.under?.main||g.under
  for(const t of g.tubes)for(const m of t.meshes)m.visible=(t.main||t)===bore
 }
 g.tubeVisibility()
 tunnelViews(scene,g,levels)
}

// A second camera looks through the physical overlap. Clip it against the
// other deck's portal, not the camera's usual near plane. This avoids a
// blackout on entry and gives a real view of the street when coming out.
export function tunnelViews(scene,g,levels){
 const cam=new T.PerspectiveCamera(),toward=new T.Vector3()
 const hole=new T.Plane(),point=new T.Vector3(),dir=new T.Vector3()
 const clip=new T.Vector4(),corner=new T.Vector4()
 const target=new T.WebGLRenderTarget(1200,675,{type:T.HalfFloatType})
 const material=new T.ShaderMaterial({
  uniforms:{view:{value:target.texture}},
  vertexShader:`
   varying vec4 axis;
   void main(){
    axis=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_Position=axis;
   }`,
  fragmentShader:`
   uniform sampler2D view;
   varying vec4 axis;
   void main(){
    gl_FragColor=texture2D(view,.5+.5*axis.xy/axis.w);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  side:T.DoubleSide
 })
 const screen=new T.Mesh(new T.PlaneGeometry(10.89,5.7),material)
 screen.visible=false;scene.add(screen)
 g.drawGates=(renderer,view,weather)=>{
  screen.visible=false
  view.getWorldDirection(toward)
  const inside=g.under,sign=inside?-1:1
  let door,score=Infinity
  for(const gate of levels.doors){
   if(inside&&gate.tube!==inside)continue
   const X=view.position.x-gate.x,Z=view.position.z-gate.z
   if(Math.abs(X)>108||Math.abs(Z)>108)continue
   const look=(toward.x*gate.dx+toward.z*gate.dz)*sign
   const cross=Math.abs(X*gate.dz-Z*gate.dx)
   const d=-(X*gate.dx+Z*gate.dz)*sign
   if(look<.24||cross>7+Math.max(0,d)*.67||d< -18||d>106)continue
   const k=d+cross*4-look*38
   if(k<score){score=k;door=gate}
  }
  if(!door)return
  const {tube,side}=door
  const at=inside?2:door.w?12.35:19
  const {x,z,dx,dz}=tube.track.sample(side===1?at:tube.length-at)
  const high=g.height(x,z)+.04,low=tube.level(side===1?at:tube.length-at)
  const next=inside?high:low,here=inside?low:high
  cam.copy(view,false)
  cam.position.y+=next-here
  cam.updateMatrixWorld(true)
  point.set(x,next,z);dir.set(dx*side*sign,0,dz*side*sign)
  if(dir.dot(toward)<.21)return
  hole.setFromNormalAndCoplanarPoint(dir,point).applyMatrix4(cam.matrixWorldInverse)
  if(hole.constant>-.08)return
  const e=cam.projectionMatrix.elements
  clip.set(hole.normal.x,hole.normal.y,hole.normal.z,hole.constant)
  corner.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
  const dot=clip.dot(corner)
  if(dot<.001)return
  clip.multiplyScalar(2/dot)
  e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  const before=renderer.getRenderTarget(),refresh=renderer.shadowMap.needsUpdate
  try{
   g.under=inside?null:tube
   g.tubeVisibility()
   weather.step(0,g.player.x,g.player.z,true)
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(target)
   renderer.render(scene,cam)
  }finally{
   g.under=inside
   g.tubeVisibility()
   weather.step(0,g.player.x,g.player.z,true)
   renderer.shadowMap.needsUpdate=refresh
   renderer.setRenderTarget(before)
  }
  screen.scale.x=door.w?(door.w*2+1.08)/10.89:1
  screen.position.set(x,here+2.85,z)
  screen.rotation.y=Math.atan2(dx,dz)
  screen.visible=true
 }
}
