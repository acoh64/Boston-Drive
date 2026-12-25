import * as T from 'three'
import {nightMix} from './nightState.js'
import {air} from './atmosphere.js'
import {film} from './glazing/film.js'
import {towerGlass} from './daylight/curtain.js'
import {interior} from './glazing/interior.js'

// Wall coordinates stay in metres. Floor intervals come from the municipal
// survey and repeat from the same datum around a corner. Derivatives filter
// the fine joints long before they would turn into a crawling pattern.
const inputs=`
varying vec4 vFront;
varying vec3 vPoint;
#ifdef CLOSE
 varying vec4 vBay;
#endif
`
const shader=`
uniform float cNight,bdRain,bdSnow,bdOvercast,bdTwilight,bdTime;
uniform vec3 bdSun,bdHaze;
uniform sampler2D bdNoise;
#ifdef HOUSE_DOORS
 uniform sampler2D bdSlots;
#endif
float coin(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float mark(float x,float edge,float aa){
 return 1.-smoothstep(edge-aa,edge+aa,x);
}
vec3 exterior(float k,float a){
 if(k<.5)return mix(vec3(.245,.063,.035),vec3(.46,.159,.085),a);
 if(k<1.5)return mix(vec3(.154,.052,.033),vec3(.315,.093,.051),a);
 if(k<2.5)return mix(vec3(.27,.109,.051),vec3(.50,.283,.169),a);
 if(k<3.5)return mix(vec3(.51,.399,.289),vec3(.75,.666,.501),a);
 if(k<4.5)return mix(vec3(.193,.062,.041),vec3(.428,.159,.092),a);
 if(k<5.5)return mix(vec3(.184,.073,.039),vec3(.374,.162,.098),a);
 if(k<7.5){
  vec3 siding=a<.15?vec3(.153,.265,.325):a<.28?vec3(.60,.509,.32):a<.39?vec3(.316,.389,.327):
   a<.48?vec3(.313,.393,.476):a<.65?vec3(.512,.468,.366):a<.79?vec3(.545,.557,.543):a<.89?vec3(.426,.225,.148):vec3(.78,.762,.702);
  return k<6.5?siding:mix(siding,vec3(.19,.17,.151),.43);
 }
 if(k<8.5)return mix(vec3(.426,.298,.218),vec3(.846,.757,.579),a);
 if(k<9.5)return mix(vec3(.39,.389,.372),vec3(.784,.688,.531),a);
 if(k<12.5)return mix(vec3(.056,.084,.103),vec3(.168,.203,.20),a);
 if(k<13.5)return mix(vec3(.28,.308,.294),vec3(.637,.621,.543),a);
 if(k<14.5)return vec3(.571,.477,.375);
 if(k<15.5)return vec3(.236,.134,.086);
 if(k<16.5)return vec3(.39,.376,.343);
 if(k<17.5)return mix(vec3(.295,.134,.088),vec3(.548,.522,.44),a);
 if(k<18.5)return vec3(.52,.41,.293);
 if(k<19.5)return vec3(.47,.36,.253);
 if(k<20.5)return vec3(.679,.579,.477);
 if(k<22.5)return vec3(.093,.179,.267);
 if(k<23.5)return vec3(.393,.119,.063);
 if(k<24.5)return vec3(.27,.091,.044);
 if(k<25.5)return vec3(.642,.596,.508);
 if(k==28.)return vec3(.282,.159,.137);
 return vec3(.66,.48,.36);
}
vec3 skyReflection(vec3 r,vec3 p,float seed){
 // Small irregularities keep adjacent panes from sharing a continuous
 // horizon. Glazing on higher floors sees more sky over the street wall.
 vec3 daylight=mix(vec3(.64,.76,.864),vec3(.159,.316,.58),smoothstep(.06,.62,r.y));
 daylight=mix(daylight,vec3(.66,.64,.615),bdOvercast*.67);
 daylight=mix(daylight,vec3(.877,.374,.148),bdTwilight*.65*max(0.,1.-r.y));
 vec3 sky=mix(daylight,vec3(.022,.035,.063),cNight);
 float sun=pow(max(0.,dot(r,bdSun)),370.)*(1.-bdOvercast)*(1.-cNight);
 sky+=vec3(4.3,3.31,2.08)*sun;
 vec2 q=r.xz*29.+p.xz*.112;
 float line=coin(floor(q*.2));
 float up=.32+line*.52-.048*p.y;
 float mask=smoothstep(up-.04,up+.02,r.y);
 vec3 street=mix(vec3(.069,.082,.088),vec3(.163,.137,.112),line)*(1.-.86*cNight);
 float lit=coin(floor(vec2(q.x+q.y,r.y*17.+p.y*.33)));
 street+=vec3(.203,.152,.096)*cNight*step(.86,lit);
 return mix(street,sky,mask);
}

// A shallow opening and a deeper room. Intersect the ray with the first
// side, back, floor or ceiling it reaches. The sash remains on the facade.
vec3 room(vec2 st,vec2 halfSize,vec3 ray,float id,float office,float power){
 vec3 eye=vec3(ray.xy/max(.14,ray.z),1.);
 vec3 box=vec3(halfSize+vec2(.52,.49),2.94+office*.85);
 vec3 wall=(box-sign(eye)*vec3(st,0.))/max(vec3(.001),abs(eye));
 float d=min(wall.x,min(wall.y,wall.z));
 vec3 hit=vec3(st,0.)+eye*d;
 float side=step(wall.x,min(wall.y,wall.z));
 float flatFace=step(wall.y,min(wall.x,wall.z));
 vec2 pt=vec2(mix(hit.x,hit.z-1.1,side),hit.y);
 vec3 hue=mix(vec3(.809,.537,.342),vec3(.555,.634,.619),id);
 vec3 paper=hue*(.54-.21*side-.27*flatFace);
 float ceiling=flatFace*step(0.,hit.y);
 float bulb=ceiling*(1.-smoothstep(.13,.195,length((hit.xz-vec2(id-.5,1.34))*vec2(1.,.66))));
 float trim=step(abs(abs(pt.y-.033)-.54),.015);
 float frame=step(max(abs(pt.x+.56-id)-.319,abs(pt.y-.109)-.34),0.)*(1.-flatFace);
 float chair=step(pt.y,-.34+.165*step(abs(pt.x-.52+id),.27))*step(abs(pt.x),.738)*(1.-ceiling);
 paper=mix(paper,vec3(.142,.073,.034)+.25*paper,frame+trim*.084);
 paper=mix(paper,vec3(.071,.049,.038),chair*.83);
 paper+=vec3(.23)*ceiling;
 return paper*(.082+power*.99)+vec3(1.12,.93,.60)*bulb*power*1.64;
}
vec3 masonry(vec3 body,vec2 xy,float k,float a,float px){
 bool wood=k==6.||k==7.;
 bool brick=k<2.||k==4.||k==23.||k==24.;
 bool stone=k==2.||k==3.||k==5.||k==14.||k==15.||k==18.||k==19.||k==20.||k==25.||k==27.;
 vec2 spacing=wood?vec2(k==6.?4.2:.239,.145):brick?vec2(.222,.076):stone?vec2(.85,.354):vec2(1.286,2.52);
 vec2 q=xy/spacing;
 if(k==18.||k==19.)q.x+=coin(vec2(floor(q.y),a))*.74;
 else if(wood||brick||stone)q.x+=.5*mod(floor(q.y),2.);
 float m=coin(floor(q)+a);
 vec2 edge=abs(fract(q)-.5);
 float width=wood?.008:brick?.0042:stone?.009:.017;
 vec2 d=(.5-edge)*spacing;
 float dust=texture2D(bdNoise,xy*.156).x;
 // Recessed joints, worn arisses and irregular surfaces. Use the same
 // derivative floor for the vertical and horizontal running bond.
 float profile=min(d.x,d.y)+(dust-.5)*.0039;
 float line=1.-smoothstep(width*.24,width+px*.97,profile);
 float visible=1.-smoothstep(.16,.86,px/spacing.y);
 if(wood){
  float face=fract(q.y);
  body*=1.+visible*(.102-.136*face-.338*smoothstep(.78,1.,face)-(k==7.?.16:.05)*line);
 }else if(brick||stone){
  vec3 mortar=brick?mix(vec3(.312,.242,.194),vec3(.477,.409,.352),a):body*.47;
  float lift=(1.-smoothstep(.0,.007+px,abs(fract(q.y)*spacing.y-.007)))*(.4+bdSun.y*.6);
  float lip=(1.-smoothstep(.0,.011+px,abs((1.-fract(q.y))*spacing.y-.009)));
  body*=1.+visible*(.124*lift-.183*lip-.13*line);
  if(brick){
   float oxide=(m-.5)*visible;
   body*=vec3(1.+.166*oxide,1.-.194*oxide,1.-.279*oxide);
   body=mix(body,body*vec3(.65,.698,.834),.74*visible*step(.948,m));
  }
  body=mix(body,mortar,line*visible*.704);
 }else if(k!=8.)body*=1.-line*.43*visible;
 float blotch=texture2D(bdNoise,xy*.00161).a;
 float grain=texture2D(bdNoise,xy*.081).b;
 float tint=(m-.52)*(brick?.459:wood?.083:.212)*visible;
 float streak=texture2D(bdNoise,xy*vec2(.028,.0011)).b;
 float wetting=bdRain*(.16-.19*streak);
 float patina=mix(.74,1.,smoothstep(.064,.706,blotch*.59+grain*.41));
 return body*(.862+.201*blotch+.141*grain+.167*(dust-.5)+tint-wetting)*patina;
}
${towerGlass}
void streetside(inout vec3 albedo,inout vec3 glow,vec3 eyeNormal){
 vec3 n=normalize(eyeNormal*mat3(viewMatrix));
 float k=vFront.x;
 if(k>28.5){albedo=vec3(.031,.024,.026);return;}
 float seed=vFront.y;
 #ifdef BS_SOLAR
  // The glass tower behind the Charles Street loading dock shares
  // a survey record with a block of historic masonry and its additions.
  if(seed==30222.&&vPoint.y>34.31){
   vec2 dx=vPoint.xz-vec2(369.31816,-956.59998);
   vec2 local=mat2(-.33776,-.94122,.94122,-.33776)*dx;
   if(local.y< -34.14&&local.x< -75.52&&local.y> -86.01&&local.x> -131.12)k=11.;
  }
  // The mapped Prudential Center contains the mall and several towers.
  if(seed==16006.&&vPoint.y>13.2){
   vec2 offset=vPoint.xz-vec2(-619.315,759.365);
   vec2 local=abs(mat2(.94034,.34023,-.34023,.94034)*offset);
   if(local.x<23.74&&local.y<28.)k=22.;
   else if(k==22.)k=offset.x<126.?9.:10.;
  }
 #endif
 float a=fract(seed*.137886);
 vec3 p=vPoint;
 vec3 body=exterior(k,a);
 float y=p.y-vFront.z;
 float pitch=vFront.w;
 float up=abs(n.y);
 float px=clamp(length(fwidth(p))*.42,.0007,2.7);
 bool slope=up>.13;
 bool curtain=k==10.||k==11.||k==12.||k==21.||k==22.;
 bool historic=k<=5.||k==23.||k==25.;
 bool wood=k==6.||k==7.;
 bool roman=k==14.||k==15.||k==18.||k==19.||k==20.;
 bool office=k>=9.&&k<=13.||k==21.||k==22.||k==28.;
 vec3 tangent=normalize(vec3(n.z,0.,-n.x)+vec3(.000001,0.,0.));
 float along=dot(p,tangent),slot=curtain?1.72:k==20.?5.38:2.72;
 float topY=300.,flags=0.;
 #ifdef CLOSE
  along=vBay.x;slot=vBay.y;topY=vBay.z-vFront.z;flags=vBay.w;
 #endif
 if(slope){
  vec3 tiles=vec3(.091,.101,.123);
  if(k==19.||k==15.||k==23.)tiles=vec3(.12,.192,.168);
  if(k==18.||(k==20.&&dot(p.xz-vec2(-192.8,434.4),vec2(.93924,-.3433))> -105.))tiles=vec3(.391,.125,.055);
  vec3 roof=mix(tiles,vec3(.225,.221,.204),smoothstep(.959,.995,up));
  float seam=fract((p.y+p.x*.003)*5.9);
  float split=fract(dot(p.xz,vec2(.622,.782))*3.5+floor(p.y*5.9)*.5);
  roof*=.86+.27*texture2D(bdNoise,p.xz*.005).x;
  roof*=1.-.26*(1.-smoothstep(.0,.04,px))*step(min(seam,split),.054)*(1.-step(.99,up));
  albedo=mix(roof,vec3(.835,.878,.903),bdSnow*smoothstep(.46,.91,n.y));
  return;
 }
 #ifdef BS_SOLAR
  if(curtain){
   curtainWall(albedo,glow,p,n,px,k,along,p.y-vFront.z,slot,pitch,seed,a);
   return;
  }
 #endif
 float storey=floor(y/pitch);
 float story=fract(y/pitch);
 float sky=1.-smoothstep(56.,125.,p.y);
 vec2 surface=vec2(dot(p,tangent),p.y);
 float stable=floor(along/max(.01,slot)+.00004);
 bool blank=false;
 #ifdef HOUSE_DOORS
  if(flags<-.5&&stable>=0.&&stable<128.){
   int code=(int(-flags+.5)-1)*8+int(stable);
   int record=int(texelFetch(bdSlots,ivec2(code&1023,code>>10),0).r*255.+.5);
   blank=storey==0.&&(record&1)!=0;
   if(record>1){
    float lot=float(record>>1)/127.;
    a=mix(a,lot,.63);
    seed+=floor(lot*426.);
    body=exterior(k,a);
    if(k==0.||k==1.)body*=mix(vec3(.824,.722,.704),vec3(1.04,1.13,1.24),lot);
   }
  }
 #endif
 #ifdef CLOSE
  if(!curtain)body=masonry(body,surface,k,a,px);
  body*=.96+.09*texture2D(bdNoise,surface*vec2(.0087,.00061)).z;
 #endif
 float ao=(.64+.36*smoothstep(-.19,1.44,y));
 ao*=1.-.218*mark(abs(topY-y-.256),.172,px);
 body*=ao*(1.-.117*bdRain);
 if(flags<-.5&&(historic||wood)){
  float foundation=1.-smoothstep(.171,.23,y);
  body=mix(body,vec3(.132,.119,.101),.71*foundation);
 }
 if(blank||k==17.||k==24.||k==27.||slot<.36||y<.0||y>topY+.01){
  albedo=body;
  return;
 }
 vec2 suite=vec2(stable,storey)+vec2(seed*.059,seed*.012);
 float suiteId=coin(suite);
 float lineId=coin(suite+vec2(1.26,2.15));
 float drapes=coin(suite+vec2(3.15,21.34));
 vec2 cell=vec2((fract(along/slot)-.5)*slot,(story-.513)*pitch);
 vec2 size=vec2(min(slot*.322,.65),min(pitch*.296,1.13));
 if(flags<-.5&&k<2.)size=vec2(min(.553,slot*.251),min(.963,pitch*.284));
 if(k==4.||k==9.)size=vec2(slot*.369,pitch*.364);
 if(wood)size=vec2(min(.616,slot*.30),min(pitch*.254,.947));
 if(curtain)size=vec2(slot*.5-.023,pitch*(k==21.?.494:.389));
 if(k==28.)size=vec2(slot*.394,pitch*.296);
 if(k==13.)size=vec2(slot*.426,pitch*.192);
 if(k==16.)size=vec2(slot*.483,pitch*.316);
 if(roman)size=vec2(min(slot*.323,1.821),pitch*.357);
 if(k==20.)size.y=pitch*.401;
 // Keep a stepped setback or pitched gable from truncating a half window.
 float hh=(storey+.515)*pitch+size.y;
 if(!curtain&&hh>topY-.036){
  albedo=body;return;
 }
 float arch=(roman||((k==1.||k==2.)&&a>.74&&storey==0.))?1.:0.;
 vec2 ds=abs(cell)-size;
 float dist=max(ds.x,ds.y);
 if(arch>0.&&cell.y>size.y-size.x)dist=length(vec2(cell.x,cell.y-size.y+size.x))-size.x;
 float glass=mark(dist,0.,px);
 float outer=mark(dist,historic||roman?.147:.088,px);
 float near=1.-smoothstep(.035,.33,px);
 float white=wood||k==0.||k==23.?1.:0.;
 if(flags<-.5&&historic&&k!=4.)white=step(.352,fract(seed*.003237));
 vec3 pale=vec3(.727,.655,.536);
 vec3 stone=(k==1.||k==4.||k==5.)?vec3(.432,.31,.216):k==19.?vec3(.792,.626,.414):pale;
 vec3 bar=mix(vec3(.054,.058,.057),vec3(.674,.666,.59),white);
 if(curtain)bar=k==22.?vec3(.371,.383,.377):k==10.?vec3(.053,.064,.066):vec3(.137,.165,.179);
 if(k==16.)bar=body;
 vec3 trim=(curtain||k==16.)?bar:wood?vec3(.719,.714,.658):stone;
 if(k==28.)trim=body*.46;
 if(historic||wood||roman){
  float end=abs(cell.x)-size.x;
  float lintel=mark(end,.193,px)*mark(abs(cell.y-size.y-.123),.092,px)*(1.-arch);
  float sill=mark(end,.207,px)*mark(abs(cell.y+size.y+.096),.061,px);
  float cove=mark(end,.174,px)*mark(abs(cell.y+size.y+.236),.096,px);
  body=mix(body,trim*1.13,max(lintel,sill));
  body*=1.-.236*cove;
  #ifdef CLOSE
   float water=smoothstep(.516,.839,texture2D(bdNoise,surface*vec2(.0097,.0009)).g);
   float run=mark(abs(end+.03),.094+water*.093,px);
   float trail=1.-smoothstep(.226,1.393,-cell.y-size.y);
   body*=1.-run*step(cell.y,-size.y-.168)*trail*(.077+water*.255);
   float contact=smoothstep(.234,.474,max(ds.x,ds.y));
   body*=.87+.13*contact;
  #endif
 }
 float shadow=mark(dist,.231,px)-outer;
 vec3 wall=mix(body*(1.-shadow*.217),trim,outer);
 wall=mix(wall,bar,mark(dist,curtain?.034:.052,px));
 if(glass>.001){
  vec3 eye=normalize(p-cameraPosition);
  vec3 reflectDir=reflect(eye,n);
  reflectDir.y+=(lineId-.5)*.017;
  vec3 ray=vec3(dot(eye,tangent),eye.y,-dot(eye,n));
  vec3 env=skyReflection(reflectDir,p,suiteId);
  #ifdef BS_SOLAR
   if(p.y>10.&&k!=16.){
    float rate=smoothstep(10.,16.,p.y);
    env=mix(env,cityMirror(p,n,normalize(reflectDir),px),rate);
   }
  #endif
  #ifdef CLOSE
   env=bwReflect(p,n,reflectDir,env);
  #endif
  float incidence=1.-clamp(ray.z,0.,1.);
  float fres=.131+.581*pow(incidence,3.);
  float heat=office?.348:wood?.294:roman?.282:.43;
  float power=step(suiteId,heat)*(.35+.86*lineId)*(.035+.91*cNight);
  if(k==16.)power=0.;
  vec3 lit=mix(vec3(1.0,.537,.213),vec3(.646,.737,.836),office?drapes*.93:step(.92,drapes));
  vec3 interior=lit*(.045+.292*power);
  vec2 st=cell/size;
  #ifdef CLOSE
   #ifdef BW_ROOMS
    if(px<.166&&k!=16.&&!roman){
     vec3 furnished=bwHome(cell,size,ray,suiteId,office?1.:0.,0.,power,drapes,lit,px,cNight);
     interior=mix(furnished,interior,smoothstep(.105,.166,px));
    }
   #else
   if(px<.135&&k!=16.)interior=room(cell,size,ray,suiteId,office?1.:0.,power)*lit;
   float blind=(drapes<.29||roman)?0.:smoothstep(.37,.39,st.y+.94*lineId-.431);
   if(!office&&drapes>.74)blind=max(blind,smoothstep(.563,.617,abs(st.x)+.123*st.y));
   float fold=fract((office?cell.y:cell.x)*19.);
   float pleat=(.83+.136*smoothstep(.09,.9,fold)*near);
   interior=mix(interior,lit*(.174+.512*power)*pleat,blind*.831);
   #endif
  #endif
  float angleAmt=curtain?.597+fres*.36:.089+fres;
  if(k==21.)angleAmt=.788+incidence*.18;
  vec3 pane=mix(interior,env*vec3(.671,.817,.918),angleAmt);
  if(k==16.)pane=vec3(.028,.029,.033)*(.94-.69*cNight);
  if(roman&&k!=20.)pane=mix(pane,vec3(.121,.141,.138)+vec3(.42,.185,.06)*power,.49);
  float bars=0.;
  if(!curtain&&k!=16.){
   float cols=k==4.?4.:k==20.?5.:roman?3.:k==9.||wood?2.:3.;
   float rows=k==4.||roman?5.:k==9.||wood?2.:4.;
   if(flags<-.5&&wood){
    float period=fract(seed*.04737);
    cols=period<.38?1.:period<.71?(st.y>0.?3.:1.):2.;
    rows=period<.38?2.:period<.71?(st.y>0.?4.:2.):2.;
   }
   vec2 grid=abs(fract((st*.5+.5)*vec2(cols,rows)+.5)-.5)*2.*size/vec2(cols,rows);
   bars=max(mark(min(grid.x,grid.y),.011,px),mark(abs(cell.y),.032,px))*near;
   bars=max(bars,(1.-mark(dist,-.041,px))*.78);
  }else if(k==22.)bars=mark(abs(cell.x),.034,px);
  float pocket=.78+.22*smoothstep(-.03,.18,-dist);
  float sash=(1.-bars)*glass;
  wall=mix(wall,bar,glass);
  wall=mix(wall,vec3(.021,.027,.03)*pocket,sash);
  glow+=pane*pocket*sash*(.95-.12*sky);
 }
 albedo=wall;
}
`
export function cityFinish(close,slots,horizon=false){
 const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
 mat.name=close?'Street walls | Joinery and rooms':'Street walls | Skyline'
 if(close)mat.defines={CLOSE:1}
 if(horizon)mat.defines={DISTANT_TOWERS:1}
 if(slots)mat.defines.HOUSE_DOORS=1
 mat.customProgramCacheKey=()=>slots?'Street walls with doorways':close?'Street walls close 1':'Street walls far 1'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,air,{cNight:nightMix})
  if(slots)s.uniforms.bdSlots={value:slots}
  s.vertexShader=inputs+`
   attribute vec4 wall;
   #ifdef CLOSE
    attribute vec4 bay;
   #endif
   `+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vFront=wall*vec4(1.,1.,.01,.01);
    vPoint=position;
    #ifdef CLOSE
     vBay=bay*vec4(.02,.01,.01,1.);
    #endif`)
  s.fragmentShader=inputs+(horizon?'':film(s))+(close?interior(s):'')+shader+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   #ifdef DISTANT_TOWERS
    vec3 range=vPoint-cameraPosition;
    if(dot(range,range)<1200.*1200.)discard;
   #endif
   streetside(diffuseColor.rgb,totalEmissiveRadiance,normal);`)
 }
 return mat
}
