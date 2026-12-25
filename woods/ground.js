import * as T from 'three'
import {bounds} from '../roads.js'
import {nearby} from '../nearby.js'

// The local field follows absolute 12-metre terrain cells. R reserves
// ground for growing blades. G darkens the ground under crowns and at
// roots. B records litter around deciduous trees. Keep those channels
// independent so one tree can shade both the turf and the adjoining walk.
const side=120,scale=6,half=side/2
export const turf={
 arbMap:{value:null},arbPatch:{value:new T.Vector3()},arbHeights:{value:null},
 arbCar:{value:new T.Vector4()}
}
export const groundUniforms=`
 uniform sampler2D arbMap;
 uniform vec3 arbPatch;
 vec3 groveField(vec2 p){
  vec2 uv=(p-arbPatch.xy)*arbPatch.z;
  vec2 d=abs(uv-.5);
  float k=(1.-smoothstep(.335,.479,max(d.x,d.y)))*step(.001,arbPatch.z);
  return k>0.?mix(vec3(0.,1.,0.),texture2D(arbMap,uv).rgb,k):vec3(0.,1.,0.);
 }
`
export const heightShader=`
 uniform vec3 arbPatch;
 uniform sampler2D arbHeights;
 float landHeight(vec2 p){
  vec2 at=(p-arbPatch.xy)/12.;
  ivec2 i=ivec2(floor(at));
  vec2 u=fract(at);
  vec4 levels=texelFetch(arbHeights,i,0);
  return u.x+u.y<=1.?dot(levels.xyz,vec3(1.-u.x-u.y,u.x,u.y)):
   dot(levels.wyz,vec3(u.x+u.y-1.,1.-u.y,1.-u.x));
 }
`
function brush(color){
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d'),r=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [x,opacity] of [[0,.996],[.214,.837],[.604,.294],[1,0]])r.addColorStop(x,'rgba('+color+','+opacity+')')
 ctx.fillStyle=r;ctx.fillRect(0,0,128,128)
 return c
}
function mapDetail(data,g){
 const surfaces=[]
 function add(p,region,w=0){
  const b=bounds(p)
  const q={x:(b.l+b.r)*.5,z:(b.t+b.b)*.5,r:(b.r-b.l)*.5+w,s:(b.b-b.t)*.5+w,p,region,w}
  surfaces.push(q)
 }
 for(const p of data.parks)add(p,1)
 for(const p of g.pavedPlazas??[])add(p,0)
 for(const p of data.water)add(p,0)
 for(const p of data.beaches||[])add(p,0)
 for(const p of data.paths)add(p,0,(p.width||2)+.143)
 const roads=[]
 for(const {a,b,w,road,tube,bridge,len} of g.segments){
  if(tube||bridge||road.u||!len)continue
  const n=Math.ceil(len/58)
  const l=w+(.42+(road.t==='service'?.24:.84))
  let x=a.x,z=a.z
  for(let k=1;k<=n;k++){
   const X=a.x+(b.x-a.x)*k/n,Z=a.z+(b.z-a.z)*k/n
   roads.push({x:(x+X)*.5,z:(z+Z)*.5,a:x,b:z,u:X,v:Z,w:l})
   x=X;z=Z
  }
 }
 const bed=nearby(roads,104)
 const markers=surfaces.filter(q=>q.r<60&&q.s<60)
 const area=nearby(markers,109)
 const big=surfaces.filter(q=>q.r>=60||q.s>=60)
 function raster(ctx,x,z,u,v){
  const draw=[]
  for(const q of area.within(x,z,171))if(Math.abs(q.x-x)<q.r+half&&Math.abs(q.z-z)<q.s+half)draw.push(q)
  for(const q of big)if(Math.abs(q.x-x)<q.r+half&&Math.abs(q.z-z)<q.s+half)draw.push(q)
  const dark='#00ff00',green='#ffff00'
  ctx.globalCompositeOperation='source-over'
  ctx.setTransform(scale,0,0,scale,-u*scale,-v*scale)
  ctx.fillStyle=dark
  ctx.fillRect(u,v,side,side)
  for(const k of [1,0]){
   ctx.fillStyle=k?green:dark;ctx.strokeStyle=dark
   ctx.lineCap=ctx.lineJoin='round'
   for(const {region,p,w}of draw){
    if(region!==k||!p.length)continue
    ctx.beginPath()
    ctx.moveTo(p[0][0],p[0][1])
    for(let j=1;j<p.length;j++)ctx.lineTo(p[j][0],p[j][1])
    if(w){ctx.lineWidth=w;ctx.stroke()}
    else{ctx.closePath();ctx.fill()}
   }
  }
  ctx.lineCap='round'
  for(const q of bed.within(x,z,148)){
   ctx.lineWidth=q.w*2
   ctx.beginPath();ctx.moveTo(q.a,q.b);ctx.lineTo(q.u,q.v);ctx.stroke()
  }
  return draw.some(q=>q.region===1)
 }
 return raster
}

export function groundField(g,data){
 const page=document.createElement('canvas')
 page.width=page.height=side*scale
 const ctx=page.getContext('2d',{alpha:false})
 const tex=turf.arbMap.value=new T.CanvasTexture(page)
 tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const samples=new Float32Array(400)
 const h=turf.arbHeights.value=new T.DataTexture(samples,10,10,T.RGBAFormat,T.FloatType)
 const shade=brush('255,0,255'),debris=brush('0,0,255')
 const raster=mapDetail(data,g)
 const list=[]
 let prevX=Infinity,prevZ=Infinity,lawns=false
 function paint(x,z){
  const u=x-half,v=z-half
  turf.arbPatch.value.set(u,v,1/side)
  for(let j=0;j<10;j++)for(let i=0;i<10;i++){
   const a=u+12*i,b=v+12*j,k=(i+j*10)*4
   samples[k]=g.height(a,b)
   samples[k+1]=g.height(a+12,b)
   samples[k+2]=g.height(a,b+12)
   samples[k+3]=g.height(a+12,b+12)
  }
  h.needsUpdate=true
  lawns=raster(ctx,x,z,u,v)
  list.length=0
  for(const p of g.grove.grid.within(x,z,95)){
   if(Math.abs(p.x-x)>67||Math.abs(p.z-z)>67)continue
   list.push(p)
  }
  ctx.globalCompositeOperation='multiply'
  for(const p of list){
   const r=p.radius*1.4
   ctx.globalAlpha=.367
   ctx.drawImage(shade,p.x-r,p.z-r,2*r,2*r)
   const b=.432+p.r*1.684
   ctx.globalAlpha=.738
   ctx.drawImage(shade,p.x-b,p.z-b,2*b,2*b)
  }
  ctx.globalCompositeOperation='screen'
  for(const p of list)if(p.form!==8){
   const r=1.434*p.radius+.618
   ctx.globalAlpha=.911
   ctx.drawImage(debris,p.x-r*.906,p.z-r,2*r,2*r)
  }
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='source-over'
  tex.needsUpdate=true
 }
 return {
  step(x,z){
   if(Math.abs(x-prevX)>14||Math.abs(z-prevZ)>14){
    prevX=Math.round(x/12)*12;prevZ=Math.round(z/12)*12
    paint(prevX,prevZ)
   }
  },list,get lawns(){return lawns}
 }
}
