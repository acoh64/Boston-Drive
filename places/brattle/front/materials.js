import * as T from 'three'
import {air} from '../../../atmosphere.js'
import {nightMix} from '../../../nightState.js'
import {batch,nightGlass} from '../../../architectural.js'
import {staticGeometry} from '../../../staticBuffers.js'
import {panelAtlas} from '../../../panels.js'

// Keep the piece in front-of-store metres, even when it is translated
// more than a kilometre away from the origin. The two finishes share the
// same brick bond at the shop corner, under the black paint.
export const wall=1,party=2,plaster=3,stone=4,lit=5,display=6,sash=7,lamp=8,tiles=9,card=10,cloth=11,barrel=12,deck=13
const varying='varying float westKind; varying vec3 westPt;\n'
const materialCode=varying+`
uniform float westNight,westRain,westSnow;
float salt(vec2 p){
 vec3 v=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
 v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);
}
float dust(vec2 p){
 vec2 a=floor(p),v=fract(p);v*=v*(3.-2.*v);
 return mix(mix(salt(a),salt(a+vec2(1.,0.)),v.x),mix(salt(a+vec2(0.,1.)),salt(a+1.),v.x),v.y);
}
vec3 bond(vec3 c,vec2 u,float k){
 bool red=k==2.;
 vec2 pitch=vec2(.206,.068);
 float rough=salt(floor(u*240.))-.5;
 vec2 f=max(vec2(.0004),fwidth(u));
 vec2 p=(u+rough*.0029)/pitch;
 p.x+=.5*mod(floor(p.y),2.);
 vec2 joint=(.5-abs(fract(p)-.5))*pitch;
 vec2 m=smoothstep(.0044-f*.59,.0044+f*.59,joint);
 float fade=1.-smoothstep(.027,.086,max(f.y,f.x));
 float mortar=(1.-m.x*m.y)*fade;
 vec2 cell=floor(p);
 float split=salt(cell)-.5,rust=salt(cell.yx+20.)-.5;
 float scuff=dust(u*vec2(1.69,1.13))-.5;
 float thin=dust(u*vec2(8.7,.285))-.5;
 float stain=scuff*.32+thin*.21;
 float top=step(.5,fract(p.y));
 c*=1.+fade*(.19*rough+(red?.51:.20)*split+.13*(top-.5)) + stain;
 c*=mix(vec3(1.),1.+vec3(.28,.47,.32)*rust,red?fade:0.);
 vec3 grout=red?vec3(.325,.236,.195)*(1.+stain+.48*rough):c*.7;
 c=mix(c,grout,mortar*(red?.76:.63));
 if(red){
  float frost=dust(vec2(u.x*3.9,u.y*1.53))*.26+.48*thin+scuff+.21*rough;
  c+=vec3(.154,.145,.133)*smoothstep(.39,.81,frost);
  c*=.91+.15*dust(u*vec2(2.8,4.5));
  c*=mix(1.,.684,westRain*smoothstep(.16,1.,thin+.56));
 }
 return c*mix(.74,1.,smoothstep(.12,1.,u.y));
}
`

const finish=`
float wk=floor(westKind+.5);
vec3 wpt=westPt;
if(wk==1.||wk==2.||wk==3.){
 vec2 wp=vec2(wk==2.?5.45-wpt.z:wpt.x,wpt.y);
 diffuseColor.rgb=bond(diffuseColor.rgb,wp,wk);
}else if(wk==4.){
 float grit=salt(floor((wpt.xy+wpt.z*.6)*319.));
 diffuseColor.rgb*=.86+.28*grit;
}else if(wk==5.){
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(.698,.529,.387)*(.12+westNight);
}else if(wk==6.){
 float wid=wpt.x>-.86?1.48:1.27;
 vec2 p=vec2(fract((wpt.x+.13)/wid)-.5,(2.26-wpt.y)*.315);
 float pool=1./(1.+dot(p,p)*3.8);
 diffuseColor.rgb*=.891+.168*salt(floor(wpt.xy*112.));
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.451)*(.18+.72*pool+westNight*.16);
}else if(wk==7.){
 float pool=.67+.29*sin(wpt.y*5.+wpt.x*.92);
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.77,.48)*(.29+.32*westNight)*pool;
}else if(wk==8.){
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.65,1.23,.86);
}else if(wk==9.){
 vec2 p=wpt.xy/.106;
 vec2 edge=.5-abs(fract(p)-.5);
 vec2 grout=smoothstep(vec2(.0),fwidth(p)+.021,edge);
 float lines=(1.-grout.x*grout.y)*(1.-smoothstep(.04,.54,fwidth(p.x)));
 diffuseColor.rgb*=.94+.18*salt(floor(p))+1.32*lines;
}else if(wk==10.){
 // Display lining. Estimate the shelf silhouettes on the rear board from
 // the fixed top lights. Blur and offset grow towards the floor.
 float x=wpt.x;
 float y=wpt.y;
 float row=.409;
 float lateral=abs(abs(x-.92)-1.146);
 float level=y-1.269;
 float beam=fract((x+.11)*.552)-.5;
 float radial=dot(vec2(beam*2.,(2.55-y)*.58),vec2(beam*2.,(2.55-y)*.58));
 float shadow=(1.-smoothstep(.392,.609,lateral))*(1.-smoothstep(.04,.162,abs(fract((level+.10)/row+.5)-.5)*row));
 shadow*=smoothstep(1.,1.24,y)*(1.-smoothstep(2.03,2.119,y));
 shadow+=.292*(1.-smoothstep(.058,.657,abs(y-.83)))*(1.-smoothstep(2.,2.63,x));
 float edge=min(x+.837,5.14-x);
 float lining=.52+.054*salt(floor(wpt.xy*237.))+.036*dust(wpt.xy*36.);
 lining*=(1.-.72*shadow)*(.42+.58*smoothstep(.0,.368,edge));
 float broad=1./(1.+radial*1.53);
 diffuseColor.rgb*=lining*(.67+.4*broad);
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.663,.398)*(.59+1.56*broad);
}else if(wk==11.){
 vec2 p=wpt.xy*vec2(14.,13.);
 vec2 g=fract(p)-.5;
 float leaf=1.-smoothstep(.075,.137,min(length(g-vec2(.105,.125)),length(g+vec2(.105,.125))));
 float stripe=1.-smoothstep(.0,.03,abs(.5-abs(g.x)));
 float soften=1.-smoothstep(.106,.59,max(fwidth(p.x),fwidth(p.y)));
 float fold=dust(wpt.xy*vec2(17.,.96));
 diffuseColor.rgb*=.72+.42*fold;
 diffuseColor.rgb+=vec3(.198,.228,.244)*(.78*leaf+stripe)*soften;
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(.529,.444,.353);
}else if(wk==12.){
 vec2 p=wpt.xy;
 float cut=1.-smoothstep(.001,.009,abs(p.y-3.146));
 float grime=dust(p*vec2(3.,11.))*.23+salt(floor(p*264.))*.116;
 diffuseColor.rgb*=.817+grime+cut*.35;
 if(p.x> -4.419&&p.x< -3.611){
  diffuseColor.rgb+=vec3(.186,.164,.155)*pow(max(0.,cos((p.y-3.091)*13.)),13.);
 }
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(.692,.542,.389)*(.102+westNight);
}else if(wk==13.){
 vec2 p=wpt.xz*vec2(.69,.312);
 float strip=fract(p.x);
 float grain=salt(floor(wpt.xz*39.))-.5;
 diffuseColor.rgb*=.774+.27*step(.017,strip)+.228*grain+.1*dust(p*4.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.773,.829),westSnow*.932);
}
`

function enamel(){
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 m.customProgramCacheKey=()=>'West Street · common bond'
 m.onBeforeCompile=s=>{
  s.uniforms.westNight=nightMix
  s.uniforms.westRain=air.bdRain
  s.uniforms.westSnow=air.bdSnow
  s.vertexShader='attribute float finishId;\n'+varying+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nwestKind=finishId;westPt=position;')
  s.fragmentShader=materialCode+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+finish)
 }
 return m
}
export function workshop(){
 const material=enamel(),B=batch(T,material,true),f=B.frame(0,0)
 const proxy=batch(T,material,true)
 const glass=new T.MeshBasicMaterial({color:0x7996b6,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.216})
 nightGlass(glass)
 const g=batch(T,glass),pane=g.frame(0,0),art=panelAtlas(1280,{pack:true})
 function finish(group){
  const backdrop=proxy.mesh('West Street · distant stacks')
  backdrop.castShadow=backdrop.receiveShadow=false
  const m=B.mesh('West Street · stone, brick, pencil and bookcases')
  const w=g.mesh('West Street · plate glass and sash')
  w.castShadow=w.receiveShadow=false
  group.add(m,w,backdrop)
  const labels=art.finish(group,'West Street · painted signs and dust jackets')
  for(const panel of [m,w,backdrop,...labels])staticGeometry(panel.geometry)
  return backdrop
 }
 return {B,f,pane,art,finish,proxy:proxy.frame(0,0),glass,material}
}
