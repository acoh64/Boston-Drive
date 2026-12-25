import * as T from 'three'
import {dice} from '../architectural.js'
import {plaza,circle} from './plan.js'
import {pavement,brass,bronze,label} from './masonry.js'

const {PI,sin,cos,hypot,min}=Math

// An original, low-poly study of the interlocking arms in Hank Willis
// Thomas's The Embrace. A parallel-transport frame keeps the elliptical
// profiles attached to the wrists as they turn around the opposite arm.
function cast(){
 const positions=[],indices=[],tones=[]
 function sweep(pts,count,edges,metal=0xb47b52,axis=[0,1,0]){
  const path=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y,z)))
  const up=new T.Vector3(...axis),cross=new T.Vector3(),p=new T.Vector3(),tan=new T.Vector3()
  const shade=new T.Color(metal),base=positions.length/3
  for(let i=0;i<=count;i++){
   const t=i/count,section=t*(pts.length-1),j=min(pts.length-2,Math.floor(section)),v=section-j
   const a=pts[j],b=pts[j+1],width=(1-v)*a[3]+v*b[3],depth=(1-v)*(a[4]??a[3])+v*(b[4]??b[3])
   path.getPoint(t,p);path.getTangent(t,tan)
   cross.crossVectors(tan,up).normalize();up.crossVectors(cross,tan).normalize()
   for(let k=0;k<edges;k++){
    const theta=k*2*PI/edges,m=width*cos(theta),n=depth*sin(theta),u=.82+.085*cos(theta*3+t)+.11*t
    positions.push(p.x+up.x*m+cross.x*n,p.y+up.y*m+cross.y*n,p.z+up.z*m+cross.z*n)
    tones.push(shade.r*u,shade.g*u,shade.b*u)
    if(!i)continue
    const lo=base+(i-1)*edges,l=lo+k,r=lo+(k+1)%edges
    indices.push(l,r,l+edges,r,r+edges,l+edges)
   }
  }
 }
 // One bent elbow forward, two shoulders behind it. Leave the centre
 // clear so a walker can move through all three openings of the piece.
 sweep([[-2.69,-.131,.071,.947,.969],[-2.727,.66,.115,1.009,.973],
  [-2.863,1.875,.319,1.008,1.041],[-2.671,3.28,.899,1.056,.982],
  [-1.758,3.997,1.629,.954,.842],[-.586,4.209,2.071,.838,.728],
  [.388,4.381,2.193,.666,.609],[1.187,4.569,2.117,.481,.493]],32,22,0x935a33,[1,0,0])
 sweep([[2.529,-.149,.11,.939,1.129],[2.614,.875,.072,1.126,1.134],
  [2.78,2.412,.136,1.077,1.071],[2.439,3.639,.214,1.181,1.216],
  [1.844,4.507,.637,1.088,1.033],[.893,4.978,1.013,.863,.866],
  [-.202,5.125,1.154,.674,.69],[-1.101,5.018,1.421,.517,.489]],32,22,0xae7345,[1,0,0])
 sweep([[.686,-.093,-2.851,.932,1.116],[.518,.956,-2.738,1.144,1.094],
  [.501,2.082,-2.699,1.077,1.146],[.164,3.531,-2.59,1.102,1.113],
  [-.884,4.436,-2.243,.932,.898],[-1.965,4.563,-1.649,.816,.852],
  [-2.644,4.211,-.708,.561,.624],[-2.896,4.026,-.21,.491,.485]],32,22,0x99623e,[1,0,0])
 sweep([[1.899,2.81,-.197,.911],[2.561,3.29,-.829,.981],
  [2.414,3.753,-1.653,.948],[1.764,4.245,-2.32,.798],
  [.866,4.456,-3.16,.672],[.129,4.417,-3.413,.534]],24,20,0xad7145)
 // Model the palm, thumb and four independently curving fingertips in
 // the hand's own frame. A small gap delineates each knuckle at car scale.
 function hand(x,y,z,angle,s,size,ring){
  const a=cos(angle),b=sin(angle),coat=0xa1704c
  const at=(l,h,d,r,w)=>[x+size*(a*l-b*d),y+h*s*size,z+size*(b*l+a*d),r*size,(w??r)*size]
  // Rolled sleeve, seam and a narrower inner shirt cuff at the wrist.
  sweep([at(-.323,-.036,.006,.55,.554),at(-.217,-.018,.009,.555,.549),
   at(-.181,-.017,.01,.532,.529),at(-.131,-.016,.01,.527,.528),
   at(-.082,-.008,.01,.549,.554),at(-.042,0,.011,.548,.551)],10,18,0x92603f)
  sweep([at(-.041,-.008,.019,.528,.528),at(.051,-.002,.021,.521,.522),
   at(.084,.016,.027,.467,.451)],5,17,0xb48058)
  sweep([at(-.23,0,0,.48,.48),at(.11,.043,.063,.514,.427),at(.512,.043,.104,.588,.334),
   at(.862,.006,.089,.539,.311),at(1.11,-.019,.053,.468,.242)],18,17,coat)
  for(let j=0;j<4;j++){
   const offset=.375-j*.251,reach=[1.941,2.046,1.923,1.681][j]
   const F=(l,h,d,r)=>at(l,offset+h,d,r)
   sweep([F(.811,.047,.056,.143),F(1.13,.015,.083,.154),F(1.439,-.028,.019,.142),
    F((reach+1.431)*.5,-.068,-.114,.121),F(reach-.053,-.109,-.263,.109),
    F(reach,-.138,-.307,.059),F(reach+.011,-.139,-.32,.004)],18,9,coat)
   if(ring&&j===2)sweep([F(1.161,.013,.082,.163),F(1.248,.002,.067,.165)],2,10,0xd8a975)
  }
  sweep([at(.217,.235,-.048,.257),at(.509,.519,-.059,.203),
   at(.74,.711,-.103,.158),at(1.016,.82,-.187,.136),at(1.17,.807,-.264,.068),
   at(1.212,.788,-.29,.006)],16,10,coat)
 }
 hand(1.122,4.545,2.126,-.368,1,.934,true)
 hand(-1.045,5.006,1.414,PI+.106,-1,1.014,false)
 hand(-2.814,4.111,-.381,PI*.624,1,.879,false)
 hand(.211,4.456,-3.434,PI-.223,1,.884,true)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xc58e63,shininess:25})
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 casting;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n casting=position;')
  shader.fragmentShader='varying vec3 casting;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 line=casting*vec3(23.,19.,27.);
   float grain=sin(line.y+sin(line.x+line.z))*cos(line.z-sin(line.y));
   diffuseColor.rgb*=.93+.054*grain+.043*sin(casting.y*6.+sin(casting.x*4.9));
  `)
 }
 const mesh=new T.Mesh(geometry,material)
 mesh.name='The Embrace · bronze study'
 mesh.receiveShadow=mesh.castShadow=true
 return mesh
}

function quilt(B,f){
 // A diamond motif in six granite tones over a circular stone bed.
 const colors=[0x938784,0xbeb2a3,0xd3cabd,0x8a8178,0xbbb5ac,0xa29990],rng=dice(1965)
 for(let i=-22;i<=22;i++)for(let j=-19;j<=19;j++){
  const x=.776*(j+(i%2)*.5),z=.549*i
  if(hypot(x,z)>12.131)continue
  const v=Math.floor(rng()*4)+(i%3===0?2:0)
  const pts=[[x-.38,z],[x,z+.532],[x+.38,z],[x,z-.532]]
  B.poly(pts.map(p=>f.p(p[0],.039,p[1])),colors[v],4,pts.flatMap(([a,b])=>[a,b]))
 }
}
export function freedomPlaza({B,S,scene,g,group,art}){
 const [x,z]=plaza,f=S.ground(x,z),outer=circle(x,z,13.839,72)
 pavement(g,outer)
 S.surface(outer,0xb9ac9d,5,.021,2.157)
 quilt(B,f)
 const sculpture=cast()
 sculpture.position.set(x,S.Y(x,z),z)
 group.add(sculpture)
 for(const [a,b,r] of [[-2.738,.223,1.122],[2.657,.119,1.129],[.527,-2.775,1.148]]){
  S.post(x+a,z+b,r)
 }
 // Three open paths, faceted granite seating and 69 inlaid markers.
 const paths=[.573,2.744,4.895,.573+PI*2]
 for(let k=0;k<3;k++){
  const start=paths[k]+.221,end=paths[k+1]-.221
  const point=(a,r,y)=>f.p(cos(a)*r,y,sin(a)*r)
  for(let i=0;i<23;i++){
   const a=start+(end-start)*i/23,b=start+(end-start)*(i+1)/23
   const p=(t,r,h)=>point(a+(b-a)*t,r,h)
   B.poly([p(0,12.697,.028),p(1,12.697,.028),p(1,12.697,.534),p(0,12.697,.534)],0x76736e,4)
   B.poly([p(0,13.625,.016),p(1,13.625,.016),p(1,13.625,.534),p(0,13.625,.534)],0x8f877f,4)
   B.poly([p(.011,12.621,.537),p(.994,12.621,.537),p(.994,13.669,.537),p(.011,13.669,.537)],0xbeb4a8,4)
   B.poly([p(.107,11.782,.053),p(.893,11.782,.053),p(.893,12.308,.053),p(.107,12.308,.053)],bronze)
   B.poly([p(.186,11.998,.055),p(.815,11.998,.055),p(.815,12.043,.055),p(.186,12.043,.055)],brass)
   const [u,,v]=p(.5,13.115,0)
   S.post(u,v,.543)
  }
  for(const a of [start,end]){
   B.poly([point(a,12.627,.021),point(a,13.671,.021),point(a,13.671,.536),point(a,12.627,.536)],0x868179,4)
   S.light(scene,x+cos(a)*5.17,z+sin(a)*5.17,.313,0xffd7ab,.344)
  }
 }
 const marker=label(art,'1965 FREEDOM PLAZA',371,64,'#554334')
 for(const [u,v] of [[895.6,-101.19],[856.7,-78.83],[871.88,-125.64]]){
  const a=Math.atan2(x-u,v-z),q=S.ground(u,v,cos(a),sin(a))
  q.block(0,-.126,0,.074,1.418,.072,bronze)
  q.block(0,.981,0,1.25,.429,.072,bronze)
  marker(q,0,1.078,.045,1.19,.219)
  S.post(u,v,.188)
 }
}
