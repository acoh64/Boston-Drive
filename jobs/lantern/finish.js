import * as T from 'three'
import {air} from '../../atmosphere.js'
import {batch} from '../../architectural.js'
import {staticGeometry} from '../../staticBuffers.js'

// Reuse the city's noise channel. Brick courses, plank seams and stone
// flecks are in metres in the landmark's own coordinate system, so they
// continue across seams and recede into a solid tone at driving distance.
export const clay=1,slate=2,glass=3,brass=4,wood=5,granite=6,lit=7,copper=8,cloth=9,ashlar=10
const materialCode=`
 varying vec3 trPoint,trAxis;
 varying float trFinish;
 varying vec2 trMap;
 uniform sampler2D trNoise;
 uniform float trDark,trSnow,trSite;
 float trProjected(vec2 t,vec2 gap,vec2 area){
  vec2 dx=clamp(area,.001,1.);
  vec2 d=abs(fract(t+.5)-.5);
  vec2 fill=smoothstep(gap-dx*.45,gap+dx*.45,d);
  return mix(fill.x*fill.y,1.,smoothstep(.38,1.,max(dx.x,dx.y)));
 }
 float trEdge(vec2 t,vec2 gap){return trProjected(t,gap,fwidth(t));}
 void trPaint(inout vec4 paint,inout vec3 emission){
  float kind=floor(trFinish+.5);
  vec3 m=trPoint;
  vec3 axis=abs(trAxis);
  vec2 face=axis.x>axis.z?m.zy:m.xy;
  if(axis.y>max(axis.x,axis.z))face=m.xz;
  vec3 noise=texture2D(trNoise,face*.0159).xyz-.5;
  vec3 grain=texture2D(trNoise,face*.389).xyz-.5;
  vec3 base=paint.rgb;
  if(kind==1.||kind==2.){
   vec2 scale=kind==1.?vec2(.213,.078):vec2(.269,.181);
   vec2 grid=face/scale;
   if(kind==2.)grid.x*=1.278;
   vec2 area=fwidth(grid);
   float row=mod(floor(grid.y),2.);
   float heads=kind==1.?1.+row:1.;
   grid.x=grid.x*heads+row*.5;
   vec3 hue=texture2D(trNoise,(floor(grid)+.5)/256.).rgb-.5;
   float edge=trProjected(grid,kind==1.?vec2(.019*heads,.045):vec2(.024,.058),area*vec2(heads,1.));
   float mixin=1.-smoothstep(.28,1.3,length(area));
   base*=1.+noise.b*.17+grain.x*.29+mixin*(.44*hue.x+.15*hue);
   if(kind==1.)base=mix(vec3(.306,.249,.207),base,edge);
   else base*=.48+.52*edge;
  }else if(kind==3.){
   // Recessed fanlights, transoms, and the captain's stern gallery.
   emission+=vec3(.66,.298,.084)*(.38+.09*noise.r+.4*fract(m.y*.196))*trDark;
   emission+=vec3(.034,.06,.083)*(1.-trDark);
  }else if(kind==4.){
   base*=1.+.12*grain.r;
   emission+=base*(.156+.192*trDark);
  }else if(kind==5.){
   vec2 t=vec2(m.z*.58+m.x,axis.y>.67?m.x:m.y)*vec2(.21,6.8);
   base*=.78+.22*trEdge(t,vec2(.001,.024))+.121*grain.r+.121*noise.b;
  }else if(kind==6.||kind==10.){
   if(kind==10.)base*=.46+.54*trEdge(trMap,vec2(.004,.013));
   base*=1.+.159*grain.r+.127*noise.b+.056*grain.g;
  }else if(kind==7.){
   emission+=base*(1.35*trDark+.103);
  }else if(kind==8.){
   base*=.68+.32*trEdge(face*vec2(2.,3.),vec2(.008,.032))+.137*noise.b;
   base+=vec3(.007,.055,.038)*smoothstep(-.23,.42,noise.g);
  }
  float top=smoothstep(.32,.89,trAxis.y);
  if(trSite==1.){
   // Warm uplight falls off at each cornice of the white steeple.
   float white=smoothstep(24.46,25.34,m.y);
   float d=min(abs(m.y-25.4),min(abs(m.y-33.8),abs(m.y-39.1)));
   vec3 wash=vec3(1.,.804,.625)*(.28+.51/(1.+d*.4));
   float lower=.259/(1.+.027*max(m.y,0.)*max(m.y,0.));
   emission+=trDark*base*mix(lower*vec3(1.,.79,.625),wash,white)*(.87-.55*top);
  }else if(trSite==2.){
   // Pier floods wash up the hull. Bronze and copper pick up water bounce.
   float side=.68+.24*sin(m.z*.41+m.y*.04);
   float caustic=.099*sin(noise.y*2.+m.z*4.6-m.y*3.)*(1.-smoothstep(0.,2.,m.y));
   emission+=base*trDark*vec3(.74,.857,1.)*(.24+(1.-smoothstep(6.,38.,m.y))*.369*side+caustic);
   emission+=trDark*vec3(.021,.023,.024)*smoothstep(5.,19.,m.y)*(.39+.61*abs(trAxis.z));
  }else{
   float across=abs(face.x)/(4.65-.035*clamp(m.y,0.,63.5));
   float wash=.157+.55/(1.+m.y*.054);
   float edge=.37+.63*(1.-smoothstep(.46,1.,across));
   emission+=trDark*base*vec3(1.,.827,.687)*wash*edge;
  }
  paint.rgb=mix(base,vec3(.783,.832,.886),trSnow*top*.805);
 }
`
export function facade(kind){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>'Midnight Ride · harbor finishes 1'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{trNoise:air.bdNoise,trDark:air.bdDark,trSnow:air.bdSnow,trSite:{value:kind},trTime:air.bdTime})
  s.vertexShader=`
   attribute float finishId;
   varying vec3 trPoint,trAxis;
   varying float trFinish;
   varying vec2 trMap;
   uniform float trTime;
  `+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   trPoint=position;
   trAxis=normal;
   trFinish=finishId;
   trMap=uv;
   if(finishId==9.){
    transformed.z+=uv.x*(.175*sin(trTime*1.62+position.x*2.59)+.071*sin(trTime*2.89+position.y*3.4+position.x*5.17));
   }
  `)
  s.fragmentShader=materialCode+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   trPaint(diffuseColor,totalEmissiveRadiance);
  `)
 }
 return mat
}

// The main silhouette stays visible from other neighborhoods. Only nearby
// cameras pay for the second pass of small fittings, spars, lettering, etc.
export function createSite(scene,place,id,name,build,far=235){
 const solid=facade(id)
 const main=batch(T,solid,true),trim=batch(T,solid,true)
 const details=new T.Group()
 const lod=new T.LOD()
 lod.name=name
 lod.position.set(place.x,place.y,place.z)
 lod.rotation.y=place.yaw
 build(main,trim,details)
 const silhouette=main.mesh(name+' · silhouette'),detail=trim.mesh(name+' · detail')
 details.add(detail)
 details.traverse(q=>{
  if(q.isMesh){q.castShadow=false;staticGeometry(q.geometry)}
 })
 staticGeometry(silhouette.geometry)
 lod.add(silhouette,details)
 const eye=new T.Vector3()
 lod.update=cam=>{
  cam.getWorldPosition(eye)
  const d=(eye.x-place.x)**2+(eye.z-place.z)**2
  details.visible=d<far*far
  silhouette.visible=d<2210*2210
 }
 scene.add(lod)
 return lod
}
