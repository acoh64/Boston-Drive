import * as T from 'three'
import {batch} from '../../architectural.js'
import {nightMix} from '../../nightState.js'
import {courseNoise} from './surface.js'

// Surface coordinates are in meters from midfield, home plate or the
// center of a practice field. Integrate the narrow lines over a pixel to
// keep distant hash marks from blinking as the camera moves.
const source=`
 varying vec2 field;
 varying float sport;
 uniform sampler2D grains;
 uniform float afterDark;
 float painted(float d,float w,float span){
  return clamp((min(.5*span,d+.5*w)-max(-.5*span,d-.5*w))/span,0.,1.);
 }
 float line(float d,float w){return painted(d,w,max(.0001,fwidth(d)));}
 float every(float d,float period,float w,float g){
  float offset=abs(fract(d/period+.5)-.5)*period;
  return mix(painted(offset,w,g),w/period,smoothstep(.4,.98,g/period));
 }
 float outer(vec2 p){return max(p.x,p.y);}
 vec3 chalk(vec3 rgb,float val){return mix(rgb,vec3(.836,.865,.809),clamp(val,0.,.943));}
`

const layout=`
 vec2 p=field,U=abs(p),g=max(vec2(.001),fwidth(p));
 float blade=texture2D(grains,p*.337).r-.5;
 float band=texture2D(grains,p*.01884).r-.5;
 float tuft=texture2D(grains,p*vec2(2.22,.488)).r-.5;
 float stripe=.5+.5*sin(.687*p.x);
 vec3 color=vec3(.051,.221,.125)*(.967+.084*stripe+.266*band);
 float lighting=0.;
 if(sport<.5){
  // A four-hundred-meter lap measured 30 cm from the rail. The
  // sprint straight crosses the turn and shares the finish line.
  float rad=length(vec2(max(0.,U.x-45.72),U.y));
  float R=rad-34.23268;
  float px=max(.0001,fwidth(R));
  float straight=min(64.5-p.x,61.55+p.x);
  float tangent=min(straight,U.y-34.23268);
  float apron=max(R,tangent);
  if(apron>0.){
   float lane=every(R,1.22,.05,px)*step(R,9.813);
   float finish=step(0.,tangent)*step(U.y,44.026);
   float s=every(U.y-34.23268,1.22,.05,g.y);
   float curve=atan(U.y,max(.00001,U.x-45.72));
   float sector=1.5707963-curve;
   float slot=floor(R/1.22);
   float stagger=sector*rad-6.2831853*max(0.,slot*1.22-.10);
   float start=painted(stagger,.054,px+.007);
   float ticks=step(.481,abs(mod(R,1.22)-.61))*step(43.,U.y+U.x)*step(U.x,44.)*every(p.x,.91,.081,g.x);
   float dots=max(lane,max(start*step(45.72,U.x),ticks*.887));
   dots=max(dots,finish*max(s,line(U.x-45.72,.061)));
   float wear=.146*sin(R*5.15-.931)*step(0.,R)*step(R,9.781);
   color=vec3(.39,.081,.055)*(.893-.15*step(2.418,R)+wear*.395+blade*.264+band*.393);
   color=chalk(color,max(dots,line(R-9.751,.084)));
  }else if(U.x>56.33||U.y>30.671){
   color=vec3(.314,.064,.046)*(.928+blade*.225+band*.29);
  }else{
   // Yard lines and hashes under two more sets of field paint.
   vec2 ends=U-vec2(54.864,24.384);
   float foot=outer(ends);
   float yard=every(U.x,.9144,.099,g.x);
   float stripe5=every(U.x,4.572,.107,g.x);
   float mark=painted(U.y-5.682,.596,g.y);
   float hash=max(mark,painted(U.y-23.824,.65,g.y))*yard;
   float white=max(line(foot,.216),step(foot,0.)*step(U.x,45.783)*max(stripe5,hash));
   float box=outer(abs(vec2(U.x,U.y-26.901))-vec2(23.114,1.69));
   white=max(white,line(box,.096));
   float fieldHockey=outer(U-vec2(50.27,27.35));
   float crease=length(vec2(U.x-36.576,U.y))-2.741;
   float restr=max(line(crease,.091),line(fieldHockey,.117));
   restr=max(restr,max(line(U.x-18.288,.092)*step(U.y,27.41),line(U.y-9.148,.106)*step(U.x,18.29)));
   color=mix(color,vec3(.011,.023,.038),restr*.923);
   float area=outer(U-vec2(53.04,29.274));
   float penalty=outer(vec2(36.584-U.x,U.y-20.13));
   float goal=outer(vec2(47.548-U.x,U.y-9.128));
   float arc=length(vec2(U.x-42.067,U.y))-9.143;
   float yellow=max(line(area,.114),max(max(line(goal,.112),line(penalty,.112)),line(arc,.095)*step(U.x,36.584))*step(area,0.));
   yellow=max(yellow,max(line(length(p)-9.15,.108),line(p.x,.119)*step(U.y,29.31)));
   color=mix(color,vec3(.837,.594,.109),yellow*.847);
   color=chalk(color,white);
  }
  lighting=.42+.32*smoothstep(6.,42.,U.y)+.117*cos(p.x*.086);
 }else if(sport<2.5){
  // The two diamonds use different baseline lengths. Foul territory,
  // apron, warning track, base arcs, chalk and batter's boxes.
  bool softball=sport>1.5;
  float side=softball?18.288:27.432;
  float foul=min(p.x,p.y);
  float diag=dot(p,vec2(.707107)),crosswise=abs(p.x-p.y)*.707107;
  float mound=softball?13.106:18.44;
  float radius=length(vec2(diag-mound,crosswise));
  vec2 nearest=round(p/side)*side;
  float bag=distance(p,nearest);
  float baseCut=(softball?2.45:3.55)-bag;
  float inner=length(p-mound*.707107)-(softball?18.29:29.02);
  float grass=min(foul-1.104,side-max(p.x,p.y)-1.12);
  float clay=max(step(length(p),softball?2.93:3.72),step(abs(foul),1.462)*step(max(p.x,p.y),side+1.912)*step(-1.43,foul));
  float basepaths=max(step(0.,baseCut)*step(length(nearest),side*1.45),step(inner,0.)*step(-.05,foul));
  clay=max(clay,basepaths*(1.-step(0.,grass)*step(baseCut,0.)*(softball?0.:1.)));
  clay=max(clay,step(radius,softball?2.407:2.822));
  color=mix(vec3(.059,.252,.102)*(1.+.074*sin((p.x+p.y)*.996)),vec3(.459,.182,.089),clay);
  float batter=line(outer(vec2(crosswise-.152-1.219,abs(diag-.314)-.9144)),.078)*step(.151,crosswise);
  float nearEdge=line(crosswise-.152,.078)*step(abs(diag-.314),.957);
  float box=max(batter,nearEdge);
  float stripes=line(foul,.112)*step(.71,diag);
  color=chalk(color,max(max(stripes,box),softball?line(radius-2.438,.085):0.));
  color*=.963+.124*band;
 }else{
  color=vec3(.143,.322,.082)*(1.+.446*band+.113*stripe);
  if(sport<4.5){
   bool small=sport<3.5;
   vec2 edge=U-(small?vec2(43.274,28.61):vec2(50.02,22.366));
   float box=outer(edge);
   float end=outer(vec2(-16.48-edge.x,U.y-20.137));
   float goal=outer(vec2(-5.46-edge.x,U.y-9.15));
   float soccer=max(line(box,.091),step(box,0.)*max(line(length(p)-9.15,.093),max(line(p.x,.092),max(line(end,.09),line(goal,.094)))));
   color=chalk(color,soccer*.738);
  }
 }
 diffuseColor.rgb=color*(1.+.57*blade+.33*tuft);
`
const light=`
 outgoingLight+=afterDark*lighting*diffuseColor.rgb*vec3(.96,1.,1.058);
 #include <opaque_fragment>
`
export function playingSurface(){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 const map=courseNoise()
 mat.customProgramCacheKey=()=> 'W53 · Roberts Field and Briggs Field'
 mat.onBeforeCompile=s=>{
  s.uniforms.afterDark=nightMix;s.uniforms.grains={value:map}
  s.vertexShader='attribute float finishId; varying float sport; varying vec2 field;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n sport=finishId; field=uv;')
  s.fragmentShader=source+s.fragmentShader.replace('#include <color_fragment>',layout).replace('#include <opaque_fragment>',light)
 }
 mat.addEventListener('dispose',()=>map.dispose())
 const B=batch(T,mat)
 function pitch(poly,tag,height,local=(x,z)=>[x,z]){
  const fill=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const tri of fill){
   const pt=tri.map(i=>poly[i])
   B.poly(pt.map(([x,z])=>[x,height(x,z),z]),0xffffff,tag,pt.flatMap(([x,z])=>local(x,z)))
  }
 }
 return {pitch,mesh(){
  const mesh=B.mesh('Roberts Field · Morrison Track · Briggs Field')
  mesh.castShadow=false
  return mesh
 }}
}
