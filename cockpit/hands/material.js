import {leather} from '../finish.js'

// Rest position in millimetres follows each finger as it uncurls.
// Analytic masks keep the cuticle, creases and knit aligned on both
// hands without additional textures, decals or draw calls.
export const detail=`
 varying vec3 bdGripRest;
 // Randomized tiny pores, attenuated when smaller than a pixel.
 vec3 bdSpeck(vec3 p){
  vec3 cell=floor(p);
  vec3 h=fract(cell*vec3(.1171,.1307,.1073));
  h+=dot(h.yzx,19.93+h);
  return fract((h.xxy+h.yzx)*h.zyx);
 }
 float bdFold(float x,float width,float px){
  return (1.-smoothstep(0.,width+px,abs(x)))*width/(width+px*.48);
 }
 vec3 bdHandDetail(vec3 base,vec3 p,float id,out float nail){
  nail=0.;
  float px=clamp(.63*length(fwidth(p)),.145,3.);
  float fine=1.-smoothstep(.42,1.2,px);
  if(id==31.){
   vec3 grain=p*1.16;
   vec3 h=bdSpeck(grain);
   vec3 r=fract(grain)-mix(vec3(.29),vec3(.71),h);
   float pores=(h.y-.5)*exp2(-dot(r,r)*16.);
   base*=1.+.26*pores*fine;
   float tendons=sin(p.y*.322+p.z*.047+.18*cos(p.z*.231));
   base*=1.+tendons*.019*smoothstep(25.,42.,p.x);
   float wrist=dot(p-vec3(35.,-28.,78.),vec3(.126,-.513,.848));
   float creaseAtCuff=bdFold(wrist+10.+1.7*sin(.19*p.y),.97,px);
   base*=1.-.245*smoothstep(-9.,6.,wrist)-.062*creaseAtCuff*(1.-smoothstep(24.,46.,p.x));

   // Distal phalanx of the thumb. Its nail faces the driver at an angle.
   vec3 q=p-vec3(-23.4,42.4,11.85);
   vec3 n=normalize(vec3(-.692,.224,.691));
   vec3 d=normalize(vec3(-.551,.514,-.654));
   vec2 uv=vec2(dot(q,normalize(cross(n,d))),dot(q,d));
   float front=dot(q,n);
   float side=smoothstep(-5.,-1.2,front)*smoothstep(27.,33.,p.y);
   float tip=1.;
   vec2 size=vec2(5.82,6.26);
   // Short paired lines across the joint, fading out around the pad.
   float fold=uv.y+14.7+.026*uv.x*uv.x+.36*sin(uv.x*.76);
   float crease=(bdFold(fold,.69,px)+.65*bdFold(fold-2.6,.55,px))
    *smoothstep(25.,32.,p.y)*(1.-smoothstep(4.,10.,abs(uv.x)));
   float web=p.z-39.2-.282*p.x-.017*p.x*p.x;
   crease+=bdFold(web,.69,px)*smoothstep(27.,35.,p.y)
    *(1.-smoothstep(0.,12.,abs(p.x+5.)));
   float tendon=dot(p-vec3(4.,26.,55.),vec3(.112,.825,.554));
   float tendonSpan=smoothstep(31.,49.,p.z)*(1.-smoothstep(62.,83.,p.z));
   base*=1.-vec3(.123,.245,.27)*crease;
   base*=1.+.084*tendonSpan*(bdFold(tendon,5.,px)-.77*bdFold(tendon-5.,4.,px));
   vec3 joint=p-vec3(-12.,31.,28.);
   base+=vec3(.052,-.025,-.016)*exp2(-dot(joint,joint)*.0058);
   float vein=tendon+6.8-.72*sin(.34*p.z);
   base*=1.-vec3(.055,.009,.016)*tendonSpan*bdFold(vein,2.6,px);

   // Separate nail bed on each of the four curled fingertips.
   if(p.z<2.){
    float digit=clamp(floor((37.5-p.y)/18.7),0.,3.);
    float pinky=step(2.5,digit);
    float x=p.x+26.-12.*pinky;
    float z=p.z+15.4-2.7*step(1.5,digit)+8.8*pinky;
    uv=vec2(p.y-28.2+18.7*digit,.74*z-.665*x);
    size=vec2(5.72,7.15)-vec2(.83,1.37)*pinky;
    side=(1.-smoothstep(1.3,5.,.74*x+.665*z))*(1.-smoothstep(34.,38.,p.y));
    tip=.8;
   }
   if(side>.0){
    vec2 a=abs(uv)/size;
    float dist=(dot(a*a,a)-1.)*.33*size.x;
    float edge=bdFold(dist-.47,.89,px)*side;
    float cuticle=bdFold(dist+.4,.87,px)*side;
    nail=(1.-smoothstep(-px,px,dist))*side;
    vec3 plate=mix(vec3(.852,.495,.393),vec3(.951,.807,.643),
     tip*smoothstep(size.y-2.7-px,size.y-1.7+px,uv.y+.014*uv.x*uv.x));
    base=mix(base,plate,nail*.78);
    base*=1.-edge*vec3(.177,.289,.267)+cuticle*vec3(.078,.11,.147);
   }
  }
  if(id==22.||id==23.||id==24.){
   float angle=atan(p.y,p.x);
   float wale=angle*(id==22.?48.:92.);
   float rib=cos(wale);
   float yarn=sin(3.74*p.z+.91*rib)*sin(wale*.5);
   float lint=sin(dot(p,vec3(.72,2.82,-1.55)))*sin(dot(p,vec3(-.87,1.66,2.81)));
   float grain=fine*(.111*yarn+.12*lint);
   if(id==22.)grain+=.113*(1.-smoothstep(.76,2.8,px))*rib;
   base*=1.+grain;
  }
  return base;
 }
`
export function handMaterial(controls){
 const m=leather({strength:1},[],controls)
 const cabin=m.onBeforeCompile
 m.onBeforeCompile=s=>{
  cabin(s)
  s.vertexShader='attribute vec3 restGrip; varying vec3 bdGripRest;\n'+s.vertexShader
   .replace('#include <color_vertex>','#include <color_vertex>\n bdGripRest=restGrip;')
  s.fragmentShader=detail+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float bdNail;
    diffuseColor.rgb=bdHandDetail(diffuseColor.rgb,bdGripRest,floor(bdFinish.y+.5),bdNail);`)
   .replace('roughnessFactor*=bdFinish.z;', 'roughnessFactor*=mix(bdFinish.z,.425,bdNail);')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    if(abs(bdFinish.y-31.)<.5){
     // Broad window and windshield fill. Read in cabin coordinates so
     // the pool of light doesn't turn with the head or the steering.
     vec3 inward=mat3(bdCabInv)*(normal*mat3(viewMatrix));
     float key=dot(inward,normalize(vec3(-.69,.71,-.38)));
     float sky=smoothstep(-.41,.92,key);
     float broad=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
     reflectedLight.indirectDiffuse*=mix(vec3(.676,.553,.532),vec3(1.43,1.25,1.12),sky);
     reflectedLight.indirectSpecular*=.52+.47*sky;
     float gloss=pow(max(0.,dot(inward,normalize(vec3(-.51,.832,.219)))),18.);
     reflectedLight.indirectSpecular+=vec3(.036,.04,.049)*gloss*bdFinish.x*(1.-bdDash.a);
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.082,.063,.050)*broad*(1.-bdDash.a);
    }`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(bdFinish.y>25.5&&bdFinish.y<27.5)
     totalEmissiveRadiance+=diffuseColor.rgb*bdDash.a*vec3(.16,.31,.29);`)
 }
 m.customProgramCacheKey=()=>'seated-driver'
 return m
}
