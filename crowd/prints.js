import {printSheet} from './lettering.js'
import {extras} from './body.js'

// The dye masks follow the unposed, joint-local coordinates of the garment.
// Keep the vertex shading from folds, including on the numbers themselves.
const varying=`
 varying vec4 knit;
 varying vec3 fabric,thread,braid,piping;
`
const vertex=`
 knit=vec4(position,0.);
 fabric=thread=braid=piping=vec3(0.);
 if(bindInfo.y==3.&&wardrobeState.w>.5){
  fabric=poseData(47).rgb;
  if(bindInfo.x==0.)knit.w=wardrobeState.w;
  if(wardrobeState.w>=100.){
   thread=poseData(57).rgb;
   braid=poseData(58).rgb;
   piping=poseData(59).rgb;
   if(bindInfo.x>0.){
    float side=bindInfo.x>10.?1.:-1.;
    knit.xz=side*vec2(-position.z,position.x);
    knit.w=-wardrobeState.w-(bindInfo.x==9.||bindInfo.x==12.?1000.:0.);
   }
   vColor.rgb=color.rgb;
  }
 }
 // Keep a cream edge around the cap letter, including on navy caps.
 if(bindInfo.x==1.&&bindInfo.z==${extras.cap}.&&bindInfo.y==0.&&wardrobeState.w>=100.){
  vec3 core=wardrobeState.w>=400.&&wardrobeState.w<500.?vec3(.627,.013,.033):poseData(57).rgb;
  vColor.rgb=color.g>.28?vec3(.98,.93,.83):core;
 }
`
const dye=`
 uniform sampler2D town;
 float footprint;
 vec3 applique(vec3 cloth,vec4 decal){
  return cloth*(1.-decal.a)+decal.r*thread+decal.g*braid+decal.b*piping;
 }
 // Derivatives of an atlas coordinate jump at borders and between
 // digits. Choose the mip from the fabric before splitting into cells.
 vec4 dye(vec2 px,float frequency){
  float level=clamp(log2(max(1.,footprint*frequency)),0.,3.5);
  return textureLod(town,vec2(px.x,1024.-px.y)/1024.,level);
 }
 vec3 numberOn(vec3 cloth,vec2 position,float value,float height){
  float w=.631*height;
  bool pair=value>=10.;
  float x=position.x/w+(pair?1.:.5);
  vec2 uv=vec2(100.*x,-150.*position.y/height);
  if(x>=0.&&x<(pair?2.:1.)&&abs(uv.y)<75.){
   float digit=pair&&x<1.?floor(value*.1):mod(value,10.);
   vec2 p=vec2(100.*digit+mod(uv.x,100.),430.+uv.y);
   cloth=applique(cloth,dye(p,150./height));
  }
  return cloth;
 }
 vec3 fanPrint(){
  float n=mod(round(abs(knit.w)),1000.),team=floor(n/100.)-1.,number=mod(n,100.);
  float x0=200.*team;
  bool hockey=team==1.,basket=team==2.;
  vec3 cloth=fabric;
  if(knit.w<0.){
   float d=-knit.y;
   bool lower=knit.w< -1000.;
   if(basket)cloth=mix(fabric,thread,.888);
   else if(!hockey){
    // The short sleeve and the winter jersey use the same piping.
    // Start the undershirt above the elbow so both joints match.
    float cuff=lower?1.:smoothstep(.156,.16,d);
    cloth=mix(fabric,vec3(.026,.037,.058),cuff);
   }
   if(lower)return hockey?applique(cloth,dye(vec2(x0+125.,520.+112.*(d+.046)/.306),366.)):cloth;
   cloth=applique(cloth,dye(vec2(x0+75.,520.+112.*(d+.051)/.402),279.));
   if(d<.166)cloth=applique(cloth,dye(vec2(x0+175.,520.+112.*(d+.051)/.222),505.));
   if(team==0.||hockey){
    vec3 mark=numberOn(cloth,vec2(knit.x,-d+(hockey?.152:.094)),number,hockey?.103:.089);
    cloth=mix(cloth,mark,smoothstep(.018,.04,knit.z));
   }
   return cloth;
  }
  bool back=knit.z>0.;
  float x=back?knit.x:-knit.x,y=knit.y;
  cloth=applique(cloth,dye(vec2(x0+25.,520.+112.*(y+.048)/.54),208.));
  vec3 plain=cloth;
  if(back){
   vec2 p=vec2(x/.294,(.367-y)/.078);
   if(max(abs(p.x),abs(p.y))<.5)cloth=applique(cloth,dye(vec2(x0+100.,327.)+p*vec2(200.,54.),686.));
   cloth=numberOn(cloth,vec2(x,y-.204),number,.259);
  }else{
   vec2 p=vec2(x/.337,(.216-y)/.496);
   if(max(abs(p.x),abs(p.y))<.5)cloth=applique(cloth,dye(vec2(x0+100.,150.)+p*vec2(200.,300.),600.));
   if(team==0.||basket)cloth=numberOn(cloth,vec2(x,y-.199),number,basket?.195:.221);
   if(team==4.)cloth=numberOn(cloth,vec2(x,y-.102),number,.096);
  }
  return mix(plain,cloth,smoothstep(.024,.061,abs(knit.z)));
 }
`
const fragment=`
 footprint=max(length(dFdx(knit.xy)),length(dFdy(knit.xy)))*float(textureSize(town,0).x)/1024.;
 if(abs(knit.w)>99.5)diffuseColor.rgb*=fanPrint();
 else if(knit.w>.5&&knit.z<-.035){
  float n=round(knit.w)-1.;
  vec2 uv=vec2(-knit.x,knit.y-.3)/vec2(.244,.141)+.5;
  if(max(abs(uv.x-.5),abs(uv.y-.5))<.464){
   vec4 letters=texture2D(town,vec2(.25,.125)*(vec2(mod(n,4.),floor(n*.25))+uv));
   vec3 paper=dot(fabric,vec3(.28,.59,.13))>.434?vec3(.05,.09,.16):vec3(.982,.93,.847);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.025,.038),letters.a)+
                    (paper-vec3(.016,.025,.038))*letters.r;
  }
 }
`

// Share between sidewalks, parks and groups entering the stations. Keep
// the source alive for WebGL restoration while any material still uses it.
function press(small){
 let tex,users=0
 return mat=>{
  const before=mat.onBeforeCompile
  let attached=false
  mat.addEventListener('dispose',()=>{
   if(!attached)return
   attached=false
   if(--users===0){tex.dispose();tex=null}
  })
  mat.customProgramCacheKey=()=> 'Boston · printed sportswear'
  mat.onBeforeCompile=(shader,renderer)=>{
   before(shader,renderer)
   if(!attached){tex??=printSheet(small);users++;attached=true}
   shader.uniforms.town={value:tex}
   shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',vertex+'\n#include <project_vertex>')
   shader.fragmentShader=varying+dye+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+fragment)
  }
 }
}
export const print=press(false)
export const commuterKit={print,shirts:true}
export const phoneKit={print:press(true),shirts:true}
