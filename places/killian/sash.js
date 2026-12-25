import * as T from 'three'
import {batch} from '../../architectural.js'
import {air} from '../../atmosphere.js'
import {nightMix} from '../../nightState.js'
import {film} from '../../glazing/film.js'

// One glass wall crosses several floors. The steel grid stays in the
// opening, with blinds just behind it and a room projected behind each
// sash. The mullions pick up the real directional light and shadows.
const glass=(decor,trim)=>`
 uniform sampler2D bdNoise;
 uniform vec3 bdSun,bdHaze;
 uniform float bdSeason,bdTwilight,bdOvercast,uNight;
 varying vec2 paneUv;
 varying vec4 sash;
 varying float siteSeed;
 float dice(float x){return fract(sin(x*87.31)*143.17);}
 float paneLine(float d,float blur,float thick){
  return 1.-smoothstep(max(0.,thick-blur),thick+blur,d);
 }
 vec3 pane(vec3 n,vec3 sight,vec3 enamel){
  vec2 extent=sash.xy;
  vec2 here=paneUv*extent;
  vec2 axis=vec2(n.z,-n.x);
  vec3 ray=reflect(-sight,n);
  vec2 glare=ray.xz*vec2(1.2,.796)+vec2(dot(axis,n.xz),ray.y)*1.32;
  vec2 coord=vec2(dot(vOrigin.xz,axis),vOrigin.y);
  vec2 samplePt=glare+coord*.031;
  vec2 speck=texture2D(bdNoise,here*.031).rg-.5;
  float view=abs(dot(n,sight));
  vec2 dir=vec2(dot(ray.xz,axis),ray.y)/max(.189,view);
  float a=length(fwidth(here));
  float gridY=here.y/sash.y*sash.z;
  float gridX=paneUv.x*max(1.,floor(extent.x/${trim.w}+.6));
  vec2 steel=abs(fract(vec2(gridX,gridY)+.5)-.5);
  vec2 lip=min(here,extent-here);
  float edge=min(lip.x,lip.y);
  float f=max(.0,1.-smoothstep(.04,.23,a));
  float rim=paneLine(edge,.55*a,.066);
  float frame=paneLine(min(steel.x,steel.y),.628*a,.024);
  vec2 shimmer=vec2(.012*speck.x,.011*speck.y)+.005*fract(gridY)*cos(floor(gridX+gridY*137.));
  samplePt+=shimmer;
  vec3 sky=mix(bdHaze,vec3(.097,.233,.368),smoothstep(.026,.81,ray.y));
  float thin=texture2D(bdNoise,samplePt*.064).b;
  sky=mix(sky,vec3(.69,.719,.765),.42*smoothstep(.42,.81,thin)+.3*bdOvercast);
  sky+=vec3(1.,.59,.183)*pow(max(0.,dot(bdSun,ray)),101.)*2.316*(1.-bdOvercast);
  vec2 foliage=(coord+20.*dir+shimmer*37.)*vec2(.008,.011);
  float crown=texture2D(bdNoise,foliage).r+.49*texture2D(bdNoise,foliage*4.).g+.215*texture2D(bdNoise,foliage*11.).r;
  float tops=smoothstep(9.7,12.8,coord.y+22.*dir.y+(crown-.933)*8.8);
  vec3 trees=mix(vec3(.061,.086,.046),vec3(.26,.108,.024),step(1.5,bdSeason));
  if(bdSeason>2.5)trees=vec3(.244,.211,.191);
  vec3 outside=mix(trees*(.28+.734*crown),sky,tops);
  bool suite=sash.w<.0;
  float sections=abs(sash.w);
  float floorId=floor(paneUv.y*sections);
  float height=extent.y/sections;
  float seed=siteSeed+43.73*floorId;
  vec2 local=vec2(here.x,fract(paneUv.y*sections)*height);
  vec2 room=vec2(extent.x+.814,height-.638);
  vec2 q=vec2(local.x+.407,local.y-.32);
  // Intersect the walls, ceiling or rear wall in local coordinates.
  vec2 farSide=mix(vec2(0.),room,step(vec2(0.),dir));
  vec2 dist=(farSide-clamp(q,vec2(0.),room))/(mix(vec2(-1.),vec2(1.),step(vec2(0.),dir))*max(abs(dir),vec2(.0003)));
  float depth=max(.0,min(6.36,min(dist.x,dist.y)));
  vec2 wall=q+dir*depth;
  float lampY=step(room.y-.024,wall.y);
  vec3 reflection=bwReflect(vOrigin,n,ray,mix(outside*vec3(.69,.875,1.),vec3(.031,.042,.063),uNight))*(.44+.48*pow(1.-view,3.));
  ${decor}
  float clear=smoothstep(.0,.216,edge);
  vec3 color=(inner*ev+reflection)*(.59+.41*clear);
  return mix(color,enamel,max(rim,frame)*f+.09*(1.-f));
 }
`
const laboratory=`
  vec2 strips=abs(fract(vec2(wall.x*.634,depth*.42))-.5);
  float lamp=step(strips.x,.372)*step(strips.y,.102)*lampY;
  vec3 interior=vec3(.277,.239,.174)*(.728+.28*wall.y/max(1.,room.y));
  if(wall.y<.071)interior=vec3(.103,.063,.045);
  if(depth>6.35&&wall.y<1.984&&wall.x<room.x*.64){
   float books=dice(floor(wall.x*27.)+seed+floor(wall.y*3.)*61.);
   interior=mix(vec3(.032,.049,.057),vec3(.233,.127,.073),books)*(.42+.58*smoothstep(.0,.14,fract(wall.y*3.)));
  }
  if(length(wall-vec2(2.4,1.24))<.36&&depth>5.084)interior=vec3(.037,.14,.192);
  vec2 rolled=local+dir*.135;
  float drop=(.053+.79*pow(dice(seed+18.19),1.51))*height;
  float blind=smoothstep(.0,.037,rolled.y+drop-height);
  float folds=.87+.059*sin(rolled.y*166.)*(1.-smoothstep(.011,.073,a));
  interior=mix(interior,vec3(.521,.491,.422)*folds,blind);
  float lit=smoothstep(.396,.49,dice(seed+11.));
  float slab=smoothstep(.22,.31,min(local.y,height-local.y));
  float ev=mix(.235,.012+.998*lit,uNight);
  vec3 roomLight=interior*mix(vec3(1.,.678,.374),vec3(.766,.914,1.),dice(seed+1.))*(.911+.204*speck.y);
  roomLight+=vec3(2.13,1.921,1.574)*lamp*lit*(1.-blind);
  vec3 inner=mix(vec3(.037,.042,.043),roomLight,slab);
`
export function classrooms(group,name='Laboratory windows · rolled steel and brass',decor=laboratory,trim={w:'.552',base:0xb7b5a1}){
 const material=new T.MeshLambertMaterial({color:trim.base,side:T.DoubleSide})
 material.customProgramCacheKey=()=>name
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,air,{uNight:nightMix})
  const io='varying vec2 paneUv; varying vec4 sash; varying float siteSeed;\n'
  s.vertexShader='attribute vec4 layoutData; attribute float roomNumber; varying vec3 vOrigin;'+io+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   paneUv=uv;sash=layoutData;siteSeed=roomNumber;vOrigin=position;
  `)
  s.fragmentShader=film(s)+'varying vec3 vOrigin;'+glass(decor,trim)+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=pane(normal*mat3(viewMatrix),normalize(vViewPosition)*mat3(viewMatrix),outgoingLight);
   #include <opaque_fragment>
  `)
 }
 const B=batch(T,material),layout=[],index=[]
 function open(f,x,y,z,w,h,panes=16,floors=3){
  const corner=f.p(x,y,z),id=Math.abs(corner[0]*.419+corner[2]*1.79+y*.567)%241
  const a=x-w*.5,b=x+w*.5
  B.poly([f.p(a,y,z),f.p(b,y,z),f.p(b,y+h,z),f.p(a,y+h,z)],0xffffff)
  for(let i=0;i<4;i++){layout.push(w,h,panes,floors);index.push(id)}
 }
 function finish(){
  const mesh=B.mesh(name)
  const geo=mesh.geometry
  geo.setAttribute('layoutData',new T.Float32BufferAttribute(layout,4))
  geo.setAttribute('roomNumber',new T.Float32BufferAttribute(index,1))
  mesh.castShadow=false
  group.add(mesh)
 }
 return {open,finish}
}
