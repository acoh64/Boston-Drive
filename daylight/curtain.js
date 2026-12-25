// Far glass can occupy most of the frame when the driver looks up.
// Use the same low-frequency cloud deck and wind coordinates as the
// real sky. Share the overhead city depth field with diffuse lighting.
export const towerGlass=`
#ifdef BS_SOLAR
uniform vec2 bdDrift;
uniform float bdDark,bdFlash;
float coatedNoise(vec2 p){
 vec2 a=floor(p),b=p-a;
 return textureLod(bdNoise,(a+b*b*(3.-2.*b)+.5)/256.,0.).x;
}
float coatedCloud(vec2 p){
 const mat2 rot=mat2(1.63,1.19,-1.19,1.63);
 float h=.55*coatedNoise(p);
 p=rot*p;h+=.245*coatedNoise(p);
 p=rot*p;h+=.128*coatedNoise(p);
 p=rot*p;h+=.065*coatedNoise(p);
 return h+.052*coatedNoise(rot*p);
}
vec3 coatedSky(vec3 r){
 float y=max(.0,r.y);
 float zenith=smoothstep(.0,.93,pow(y,.65));
 float sun=clamp(dot(r,bdSun),0.,1.);
 vec3 fromSun=mix(vec3(1.,.904,.751),vec3(1.15,.475,.159),bdTwilight);
 vec3 high=mix(vec3(.054,.241,.54),vec3(.079,.105,.238),bdTwilight);
 vec3 low=mix(vec3(.565,.77,.98),vec3(.724,.243,.138),bdTwilight);
 vec3 sky=mix(low,high,zenith);
 sky+=fromSun*(.148*pow(sun,6.)+.66*pow(sun,44.)+1.61*pow(sun,670.)+5.7*pow(sun,3903.));
 sky=mix(sky,mix(vec3(.57,.657,.763),vec3(.233,.294,.387),zenith),bdOvercast*.96);
 sky=mix(sky,mix(vec3(.074,.123,.225),vec3(.002,.004,.017),zenith),bdDark);
 if(y>.005){
  vec2 p=r.xz*(1.63/(y+.077))-bdDrift*.006+vec2(22.,9.);
  float h=coatedCloud(p);
  float base=.575-.298*bdOvercast;
  float edge=smoothstep(base-.028,base+.082,h);
  float shadow=coatedNoise(p+bdSun.xz*.18+bdTime*.00065)*.55+.234;
  float lit=clamp(.58+1.18*(h-shadow)-1.16*(h-base),.0,1.);
  vec3 grey=mix(vec3(.386,.488,.62),vec3(.245,.19,.28),bdTwilight);
  vec3 cloud=mix(grey,fromSun*vec3(1.292,1.329,1.341),lit);
  cloud=mix(cloud,vec3(.29,.342,.422)*(.4+lit*.86),bdOvercast);
  cloud=mix(cloud,vec3(.025,.036,.066)*(.58+lit*1.6),bdDark);
  sky=mix(sky,cloud,edge*smoothstep(.0,.112,y));
 }
 return sky*(1.+bdFlash);
}

// Ray intervals are spaced geometrically. A short binary refinement
// keeps the reflected edge against its own skyline instead of advancing
// a whole floor when the camera crosses an interval boundary.
vec3 coatedStreet(vec3 p,vec3 r,float roof,float path,float dx,float width){
 float seed=coin(vec2(floor(roof*.5),floor(dx*.09)));
 vec2 q=vec2(dx*.497,p.y*.263);
 vec2 tile=floor(q);
 float unit=coin(tile+floor(roof)*.313);
 vec2 slot=abs(fract(q)-.5);
 float pane=1.-smoothstep(.351,.412,max(slot.x,slot.y));
 float glass=mix(pane,.599,smoothstep(.32,1.91,width*path*.008+width*.72));
 vec3 masonry=mix(vec3(.296,.226,.192),vec3(.325,.366,.401),seed);
 vec3 sky=mix(vec3(.066,.103,.168),vec3(.198,.292,.384),clamp(r.y*.64+.42,0.,1.));
 vec3 street=mix(masonry,sky*(.72+unit*.472),glass);
 street*=.493+.44*max(.0,dot(-r,bdSun));
 street*=mix(.183,1.,smoothstep(2.,18.,p.y));
 street=mix(street,vec3(.126,.143,.143),smoothstep(127.,329.,path));
 street*=1.-.916*bdDark;
 street+=glass*vec3(.447,.36,.228)*step(.769,unit)*cNight*smoothstep(3.3,19.,p.y);
 return street;
}
vec3 cityMirror(vec3 p,vec3 n,vec3 r,float width){
 vec3 sky=coatedSky(r);
 vec2 edge=abs(bsRoofUV(p));
 float reach=1.-smoothstep(.62,.965,max(edge.x,edge.y));
 vec2 track=r.xz*33.+p.xz*.009;
 float block=coin(floor(track));
 float skyline=(4.+block*31.-p.y)*.00076;
 vec3 ground=mix(vec3(.079,.094,.102),vec3(.245,.26,.272),block)*(1.-.932*bdDark);
 vec3 openAir=mix(ground,sky,smoothstep(skyline-.028,skyline+.034,r.y));
 if(reach<.001||bsOn<.01)return openAir;
 vec3 origin=p+n*1.49;
 float d=2.6,behind=0.;
 for(int i=0;i<16;i++){
  vec3 point=origin+r*d;
  vec2 uv=bsRoofUV(point);
  if(max(abs(uv.x),abs(uv.y))>.993||point.y>253.)break;
  float roof=bsRoofY(uv);
  if(point.y<roof-.25){
   for(int j=0;j<4;j++){
    float mid=(d+behind)*.5;
    vec3 hit=origin+r*mid;
    float h=bsRoofY(bsRoofUV(hit));
    if(h>hit.y+.25)d=mid;
    else behind=mid;
   }
   vec3 hit=origin+r*d;
   float x=dot(hit.xz,vec2(.798,.602));
   vec3 city=coatedStreet(hit,r,roof,d,x,width);
   return mix(openAir,city,reach*(1.-smoothstep(171.,358.,d)));
  }
  behind=d;
  d=d*1.29+1.067;
 }
 return openAir;
}


// Preserve the area of narrow mullions once their width falls below
// a screen pixel. Without integration a zoom-out turns the wall white.
float coatedLine(float x,float period,float w,float footprint){
 float d=abs(fract(x/period+.5)-.5)*period;
 float a=clamp(footprint,.002,period*.5);
 float coverage=max(0.,min(d+a,w*.5)-max(d-a,-w*.5))/(2.*a);
 return mix(coverage,w/period,smoothstep(.19,.49,footprint/period));
}
void curtainWall(inout vec3 albedo,inout vec3 glow,vec3 p,vec3 n,float px,float k,
 float along,float y,float slot,float pitch,float seed,float a){
 bool hospital=k==11.&&seed==30222.;
 bool hancock=k==21.;
 bool prudential=k==22.;
 bool dalton=seed==31190.&&k==12.;
 float pattern=fract(seed*.012234);
 if(prudential)pitch=4.21;
 if(hancock)pitch=4.04;
 if(dalton)pitch=3.752;
 vec3 eye=normalize(p-cameraPosition);
 float v=dot(-eye,n);
 float oblique=1.-clamp(v,0.,1.);
 vec3 tangent=normalize(vec3(n.z,0.,-n.x));
 float x=dot(p,tangent);
 if(slot<.92||slot>2.3)slot=1.629;
 if(prudential){
  // The Prudential nameplate sits on a continuous dark band.
  float w=dot(abs(n.xz),vec2(.93924,-.34326))>.0?55.341:46.592;
  x=dot(p-vec3(-619.315,0.,759.365),tangent)+w*.5;
  y=p.y-11.44;
  slot=w>50.?w/28.:w/24.;
 }else if(hospital){
  pitch=4.222;slot=1.739;y=p.y-34.234;
 }else if(dalton){
  // One Dalton is faceted by the survey. Measure frames in azimuth,
  // shared by adjacent triangles, to avoid restarting every half bay.
  x=atan(p.z-922.26,p.x+734.41)*20.71155;
  y=p.y-3.83;
  slot=1.627;
 }else if(hancock){
  slot=1.527;
  y=p.y-3.08;
 }else if(along!=x){
  x=along;
 }
 float storey=floor(y/pitch);
 float index=floor(x/slot);
 float cell=fract(y/pitch);
 vec2 unit=vec2(index,storey)+vec2(seed*.059,seed*.012);
 float tint=coin(unit);
 float group=coin(vec2(floor(index*.173)+seed*.27,storey));
 float light=coin(vec2(floor(index*.341)+seed,storey));
 float blind=coin(unit+vec2(2.,7.02));
 vec3 r=reflect(eye,n);
 float bend=hancock?.0032:prudential?.015:dalton?.011:.0096;
 r=normalize(r+(tangent*(tint-.5)+vec3(0.,blind-.5,0.))*bend);
 vec3 env=cityMirror(p,n,r,px);
 #ifndef DISTANT_TOWERS
  env=bwReflect(p,n,r,env);
 #endif
 // Selective coatings, charcoal anodizing and blue/green low-e glass.
 vec3 bronze=vec3(.489,.369,.284);
 vec3 cobalt=vec3(.212,.395,.595);
 vec3 verdigris=vec3(.229,.475,.481);
 vec3 filterColor=mix(cobalt,verdigris,pattern);
 if(k==10.)filterColor=mix(bronze,vec3(.338,.41,.437),step(.35,a));
 if(k==11.)filterColor=mix(vec3(.21,.234,.326),vec3(.342,.546,.728),a);
 if(k==12.)filterColor=mix(vec3(.16,.252,.35),vec3(.503,.631,.653),a);
 if(hancock)filterColor=vec3(.346,.605,.864);
 if(prudential)filterColor=vec3(.286,.32,.335);
 if(hospital)filterColor=vec3(.437,.609,.746);
 if(dalton)filterColor=vec3(.19,.246,.309);
 filterColor=mix(filterColor,vec3(.842,.877,.896),pow(oblique,3.));
 float daylight=1.-bdDark;
 float uniformity=hancock?.91:dalton?.33:.0;
 float occupied=step(group*.69+light*.31,.335);
 float nightShift=smoothstep(.26,.99,cNight)*occupied;
 float shade=mix(.93+.143*tint,.591+.223*group,step(blind,.132));
 shade=mix(shade,1.,uniformity);
 vec3 pane=env*filterColor*shade;
 float white=coin(vec2(storey*.58+seed,index*.002));
 vec3 lamp=mix(vec3(1.,.56,.257),vec3(.645,.814,1.),white);
 float curtains=mix(1.,.255,step(.78,blind));
 vec3 roomColor=lamp*curtains*nightShift*(.138+.409*tint);
 float speed=1.-smoothstep(.021,.26,px);
 #if defined(CLOSE) && defined(BW_ROOMS)
  if(px<.183&&p.y<82.){
   vec3 ray=vec3(dot(eye,tangent),eye.y,v);
   vec2 size=vec2(slot*.466,pitch*.392);
   vec2 st=vec2(fract(x/slot)-.5,cell-.51)*vec2(slot,pitch);
   roomColor+=bwHome(st,size,ray,tint,1.,0.,nightShift,blind,lamp,px,cNight)*.536*speed;
  }
 #endif
 float interior=(1.-oblique*.78)*(hancock?.359:.971);
 pane+=interior*roomColor;
 pane+=daylight*(1.-uniformity)*vec3(.019,.018,.014)*smoothstep(.75,.8,blind);
 // Shadow box behind the spandrel. Keep the primary structural
 // grid, thin caps and recessed vision glass distinct at street level.
 float beam=hancock?.108:prudential?1.243:dalton?.397:.485+pattern*.565;
 float apron=coatedLine(y,pitch,beam,px);
 float joint=coatedLine(x,slot,hancock?.019:prudential?.138:dalton?.073:.049,px);
 float cap=coatedLine(y,pitch,hancock?.021:.063,px);
 vec3 metal=mix(vec3(.089,.105,.124),vec3(.45,.46,.459),step(.576,a));
 vec3 backing=vec3(.061,.083,.093);
 float opacity=.528;
 if(hospital){
  float vent=step(46.65,p.y)*step(p.y,51.129);
  float opaque=max(vent,step(93.03,p.y));
  metal=vec3(.651,.678,.689);
  backing=mix(vec3(.094,.13,.158),vec3(.052,.066,.069),opaque);
  joint=max(joint,coatedLine(x,slot,.071,px));
  cap=max(cap,coatedLine(y,pitch,.139,px));
  apron=max(apron,opaque);
  opacity=mix(.386,.989,opaque);
  if(vent>0.)backing=mix(backing,vec3(.186,.22,.23),coatedLine(y,.21,.038,px));
 }
 if(prudential){
  metal=vec3(.541,.549,.526);
  backing=vec3(.102,.13,.148);
  joint=max(joint,coatedLine(x,slot*4.,.249,px));
  joint=max(joint,coatedLine(x+slot*.5,slot,.041,px));
  cap=max(cap,coatedLine(y-.632,pitch,.158,px));
  cap=max(cap,coatedLine(y+.632,pitch,.149,px));
  opacity=.887;
  float band=coatedLine(p.y-173.56,pitch*11.,4.833,px);
  if(p.y>213.5){
   metal*=.67;
   opacity=.413;
   apron=1.-smoothstep(216.,219.,p.y);
   joint=max(joint,coatedLine(x,slot,.269,px));
   backing=vec3(.061,.085,.131);
  }else if(band>.0){
   apron=max(apron,band);
   opacity=mix(opacity,.998,band);
   cap*=1.-band*.88;
   joint*=1.-band*.65;
   backing=mix(backing,vec3(.033,.046,.057),band);
  }
 }else if(hancock){
  metal=vec3(.018,.024,.031);
  opacity=.044;
 }else if(dalton){
  metal=vec3(.211,.225,.228);
  backing=vec3(.062,.073,.093);
  cap=max(cap,coatedLine(y+.222,pitch,.124,px));
  opacity=.786;
 }else if(k==11.&&pattern>.51){
  joint=max(joint,coatedLine(x,slot*3.,.208,px));
  metal=vec3(.259,.304,.346);
 }else if(k==10.&&pattern<.55){
  cap=max(cap,coatedLine(y,pitch,beam*.57,px));
  metal=vec3(.282,.227,.174);
 }
 float frame=max(joint,cap);
 vec3 trim=mix(backing*apron*opacity,metal,frame);
 albedo=vec3(.008,.014,.02)+trim;
 glow+=pane*(1.-frame)*(1.-apron*opacity)+trim*env*.119;
}
#endif
`
