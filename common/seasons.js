import * as T from 'three'
import {air} from '../atmosphere.js'
import {batch,dice} from '../architectural.js'
import {skating,iceSheet} from '../streets/green/rink.js'
import {crowd} from '../crowd/render.js'
import {dresser} from '../pedestrians.js'
import {course} from '../course.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {staticGeometry,staticTexture} from '../staticBuffers.js'
import {pondY} from './plan.js'
import {pond} from './survey.js'
import {offsetLoop} from './masonry.js'

const {sin,cos,PI,min,max,hypot,atan2}=Math
const iceY=pondY+.066

// In summer the thirty-foot flume fans out over the broad eastern lobe.
// Emit droplets on ballistic arcs in the vertex shader. Only time, wind
// and daylight change per frame. Lower jets also serve Brewer Fountain.
export function spray(group,name,x,y,z,rings){
 const positions=[],arcs=[],seed=[],rand=dice(1848)
 for(const [n,foot,height,reach,size,spread,spokes=0,fall=0] of rings){
  for(let i=0;i<n;i++){
   const t=2*PI*(spokes?i%spokes/spokes:rand())+(spokes?.029*(rand()-.5):0)
   const h=height*(1-spread*rand()),l=reach*(1-spread*rand())
   positions.push(foot*cos(t),0,foot*sin(t))
   arcs.push(l*cos(t),h,l*sin(t),1/Math.sqrt((8*h+2*fall)/9.81))
   seed.push(rand(),size*(.55+.85*rand()),fall)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geom.setAttribute('arc',new T.Float32BufferAttribute(arcs,4))
 geom.setAttribute('seed',new T.Float32BufferAttribute(seed,3))
 geom.boundingSphere=new T.Sphere(new T.Vector3(0,4,0),11)
 const mat=new T.ShaderMaterial({
  uniforms:{time:air.bdTime,wind:air.bdWind,dark:air.bdDark},transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 arc;
   attribute vec3 seed;
   uniform float time;
   uniform vec2 wind;
   varying float strength;
   void main(){
    float u=fract(time*arc.w+seed.x);
    vec3 p=position+vec3(arc.x*u,4.*arc.y*u*(1.-u)-seed.z*u*u,arc.z*u);
    p.xz+=wind*arc.y*.052*u*u;
    vec4 v=modelViewMatrix*vec4(p,1.);
    float s=seed.y*860.*projectionMatrix[1][1]/max(.15,-v.z);
    strength=(.71-.28*u)*min(1.,s*.81);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(s,1.,46.);
   }`,
  fragmentShader:`
   uniform float dark;
   varying float strength;
   void main(){
    vec2 d=gl_PointCoord-.5;
    float alpha=strength*(1.-smoothstep(.005,.25,dot(d,d)));
    gl_FragColor=vec4(mix(vec3(.86,.96,1.),vec3(.27,.45,.58),dark),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 mat.userData.nightProvided=true
 const points=new T.Points(geom,mat)
 points.name=name;points.position.set(x,y,z)
 group.add(points)
 return points
}

// The refrigerated area sits inside the pond. The small lobe to the
// west and the strip of basin around the boards stay outside the rink.
function curve(points){
 const line=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true)
 return line.getSpacedPoints(86).slice(0,-1).map(p=>[p.x,p.z])
}
export const rink=curve([[733,-234],[738,-243.65],[752,-249.98],[769,-253.56],
 [786,-252.8],[798.37,-249.2],[805.7,-242.5],[807.18,-231.5],[803.63,-220.12],
 [796,-216.8],[781,-219.92],[763.5,-224.58],[748,-228.03],[738,-228.04]])

function skate(group,g){
 const rand=dice(1224),people=[]
 for(const [lane,n,speed] of [[1.89,16,3.97],[4.764,12,3.122],[7.227,7,2.463]]){
  const loop=offsetLoop(rink,-lane),track=course([...loop,loop[0]])
  for(let i=0;i<n;i++){
   const p={...dresser(rand),beat:3.06+rand()*1.26,phase:rand()*2*PI,track,speed,
    start:track.length*(i+rand()*.316)/n,base:iceY+.016,alpha:1,turn:0,react:0,helmet:true,bag:false}
   if(lane>4&&i%3===1){p.scale*=.761;p.beat*=1.19}
   people.push(p)
  }
 }
 const draw=crowd(group,people.length,{kit:skating,local:true,name:'Frog Pond skaters',contrast:.433})
 return (time,X,Z)=>{
  for(const p of people){
   const l=p.track.length,d=(p.start+time*p.speed)%l
   const before=p.track.sample((d+l-2.26)%l),after=p.track.sample((d+2.26)%l)
   const {x,z}=p.track.sample(d)
   p.x=x;p.z=z;p.range=hypot(x-X,z-Z)
   p.yaw=atan2(after.x-before.x,after.z-before.z)
   const a=hypot(before.x-x,before.z-z),b=hypot(after.x-x,after.z-z)
   p.turn=max(-1,min(1,((x-before.x)*(after.z-z)-(z-before.z)*(after.x-x))*2/(a*b)))
  }
  draw(people,g,time)
 }
}
function boards(group,mat){
 const B=batch(T,mat),f=B.frame(0,0,1,0,iceY),ice=iceSheet()
 staticTexture(ice.map)
 const sheet=batch(T,ice),art=panelAtlas(512,{lit:true,pack:true})
 const sign=art.plate('iceskating',498,82,(c,w,h)=>{
  rect(c,0,0,w,h,'#214744')
  ink(c,'B O S T O N   C O M M O N',w/2,19,19,w-26,'#eac786')
  ink(c,'FROG POND',w/2,55,46,w-26,'#fff9df','bold 46px Georgia')
 })
 // The basin is drained before the rink is installed. Leave only
 // winter concrete visible from the boards out to the pond coping.
 for(const tri of T.ShapeUtils.triangulateShape(pond.map(p=>new T.Vector2(...p)),[])){
  const points=tri.map(i=>[pond[i][0],pondY-.004,pond[i][1]])
  B.poly(points,0xc2c2ba,4,points.flatMap(([x,,z])=>[x*.278,z*.278]))
 }
 // In XZ space reverse earcut's XY winding for the single-sided ice.
 // Assign UVs in world coordinates so skate scratches stay continuous.
 for(const tri of T.ShapeUtils.triangulateShape(rink.map(p=>new T.Vector2(...p)),[])){
  const points=tri.reverse().map(i=>[rink[i][0],iceY,rink[i][1]])
  sheet.poly(points,0xffffff,0,points.flatMap(([x,,z])=>[x*.087,z*.087]))
 }
 const out=offsetLoop(rink,.106)
 for(let i=0;i<rink.length;i++){
  const j=(i+1)%rink.length,[x,z]=rink[i],[a,b]=rink[j],[m,n]=out[i],[o,l]=out[j]
  const quad=(x,z,a,b,y,h)=>[[x,y,z],[a,y,b],[a,h,b],[x,h,z]].map(p=>f.p(...p))
  for(const [X,Z,A,D] of [[x,z,a,b],[o,l,m,n]]){
   B.poly(quad(X,Z,A,D,-.128,.157),0xdfa32e)
   B.poly(quad(X,Z,A,D,.157,1.014),0xeee9da,4)
   B.poly(quad(X,Z,A,D,1.014,1.092),0xb33122)
  }
  B.poly([f.p(x,1.092,z),f.p(a,1.092,b),f.p(o,1.092,l),f.p(m,1.092,n)],0xa83828)
  f.block(m,-.084,n,.052,1.11,.057,0x939796)
  if(i%8===3){
   const d=hypot(a-x,b-z),u=(b-z)/d*.02,v=(x-a)/d*.02
   sign.face(quad(o+u,l+v,m+u,n+v,.315,.862))
   sign.face(quad(x-u,z-v,a-u,b-v,.315,.862))
  }
 }
 const m=sheet.mesh('Frog Pond · refrigerated sheet')
 m.castShadow=false
 group.add(m,B.mesh('Frog Pond · winter boards'))
 art.finish(group,'Frog Pond · winter lettering')
 group.traverse(q=>{if(q.isMesh)staticGeometry(q.geometry)})
}

export function seasons({group,g,mat,animate}){
 const flume=spray(group,'Frog Pond · summer spray',781.6,pondY-.034,-235.8,[
  [3800,.14,9.145,1.86,.129,.47],[1940,.261,4.7,4.63,.098,.43,14],[1500,.49,2.18,6.32,.115,.49]
 ])
 let ice,glide
 animate((x,z,time,season)=>{
  const near=(x-761)**2+(z+232)**2<285**2
  flume.visible=near&&season===1
  if(near&&season===3){
   if(!ice){
    ice=new T.Group();ice.name='Frog Pond · winter skating'
    boards(ice,mat)
    glide=skate(ice,g)
    group.add(ice)
   }
   ice.visible=true
   glide(time,x,z)
  }else if(ice)ice.visible=false
 })
 flume.visible=false
}
