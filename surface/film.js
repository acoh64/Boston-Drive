// Fine relief is shared by the city polygons, the regional street
// mesh and the overlying traffic paint. All widths below are metres.
export const stoneUniforms=`
uniform sampler2D bdRoadRepair, bdChips, bdCracks;
vec2 bpRipple=vec2(0.);
float bpSheen=0.;
float bpDepression=0.;
float bpStone=0.;
vec2 bpTurn(vec2 p,float a){
 float u=cos(a),v=sin(a);
 return vec2(p.x*u+p.y*v,p.y*u-p.x*v);
}
vec3 bpSetts(vec2 p,vec3 dust,float kind,vec3 grain,vec3 sand,vec2 slope,out vec2 face){
 bool slab=kind<1.5;
 bool brick=abs(kind-3.)<.48;
 bool gravel=abs(kind-4.)<.48;
 bool roundStone=kind>4.5;
 face=slope;
 if(gravel)return vec3(.25,.207,.161)*(.411+grain.r+grain.b*.324)*(.794+.42*sand);
 vec2 dims=slab?vec2(3.68,3.23):(brick?vec2(.216,.106):roundStone?vec2(.178,.121):vec2(.279,.154));
 vec2 f=p/dims;
 vec2 aa=fwidth(f);
 if(roundStone)f+=(sand.xy-.5)*.171;
 float row=floor(f.y);
 f.x+=slab?0.:(brick?.5*mod(row,2.):.512*mod(row,2.)+.198*sin(row));
 vec2 st=fract(f)-.5;
 vec2 edge=.5-abs(st);
 vec2 gap=slab?vec2(.0021):brick?vec2(.014,.027):vec2(.028,.047);
 if(roundStone)gap=vec2(.04,.052)+pow(abs(st.yx)*2.,vec2(3.5))*.083;
 vec2 side=smoothstep(.58*gap-.51*aa,gap+.581*aa,edge);
 float lit=min(side.x,side.y);
 float fade=1.-smoothstep(.14,.74,max(aa.x,aa.y));
 vec3 tile=texture2D(bdNoise,(floor(f)+.5)/256.).rgb-.5;
 float rough=slab?.06:brick?.33:.43;
 float bevel=smoothstep(.061,.46,max(abs(st.x),abs(st.y)))*fade;
 face=face*.71+(st*bevel+.157*tile.xy*fade)*(slab?.022:roundStone?.493:.229);
 float high=.953+rough*tile.y*fade-.107*bevel;
 vec3 col=brick?vec3(.296,.105,.055):slab?vec3(.334,.303,.266):vec3(.229,.211,.193);
 col*=1.+vec3(1.,.38,-.148)*tile.z*rough*fade;
 vec3 mortar=slab?col*.48:brick?vec3(.172,.138,.109):vec3(.064,.054,.048);
 return mix(col*.914,mix(mortar,col*high,lit),fade)*(.783+.39*grain.r+.102*sand.g)*dust;
}
`
export const stoneColor=`
 {
  float road=BD_ROAD;
  float paint=BD_MARK;
  vec2 p=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
  float distanceFromEye=length(vViewPosition);
  if(road+paint>.01&&distanceFromEye<174.){
   vec2 uv=(p-bdStreetOrigin.xy)*bdStreetOrigin.z;
   uv.y=1.-uv.y;
   vec2 e=min(uv,1.-uv);
   float extent=smoothstep(.025,.212,min(e.x,e.y));
   float sharp=1.-smoothstep(45.,141.,distanceFromEye);
   float close=1.-smoothstep(93.,174.,distanceFromEye);
   vec4 path=texture2D(bdWheelMask,uv);
   vec4 r=texture2D(bdRoadRepair,uv);
   // Do not interpolate road material ids across an intersection.
   ivec2 sz=textureSize(bdRoadRepair,0);
   ivec2 index=clamp(ivec2(floor(uv*vec2(sz))),ivec2(0),sz-1);
   vec2 alignment=texelFetch(bdRoadRepair,index,0).gb;
   float mapped=extent*step(.065,alignment.y);
   float age=mix(.427,path.b,mapped);
   float material=floor(alignment.y*8.+.5)-1.;
   vec3 cloud=texture2D(bdNoise,p*.00237).rgb-.5;
   vec3 mid=texture2D(bdNoise,p*.02521).rgb-.5;
   vec3 fleck=texture2D(bdNoise,p*.12978).rgb-.5;
   vec4 grain=texture2D(bdChips,p/1.536);
   // An independent field keeps the alligator fatigue pattern broken
   // up along the outer wheel track. The second sample is rotated.
   vec2 heat=p*.00081;
   vec2 heave=texture2D(bdNoise,heat).gb-.5;
   vec4 damage=texture2D(bdCracks,p/12.8+.032*heave);
   vec4 decay=texture2D(bdCracks,vec2(.0471*p.x+.0607*p.y,.0607*p.x-.0471*p.y)+heave*.019);
   float grit=grain.r-.428;
   float warp=.016*mid.x+.048*cloud.y+.016*fleck.x+.025*grit;
   float wear=clamp(age+cloud.r*.318+.108*mid.r,.018,.99);
   float tyre=path.r*mapped;
   float dust=path.g*mapped;
   float slick=r.a*mapped;
   float placed=1.-smoothstep(-.012,.012,path.a-.5+warp);
   float skin=placed*mapped;
   float aa=min(.051,.33*length(fwidth(p)));
   float cut=(1.-smoothstep(.006,.021+aa,abs(path.a-.5+warp)))*mapped;
   float spine=(1.-smoothstep(.003,.014+aa,abs(r.r-.5+warp*.517)))*mapped*(.36+age*.613);
   float missing=smoothstep(.227,.984,wear-.44*skin+tyre*.069+heave.x*.64);
   float spider=smoothstep(.624,1.163,wear*.644+.541*cloud.g+tyre*.411+dust*.235-.623*skin);
   float splits=max(damage.r,decay.r*smoothstep(.507,.952,age*.74+.536*cloud.g+heave.x*.386))*missing;
   splits=max(splits*.835,max(damage.g*spider,decay.g*spider*.26))*(.532+.29*cloud.r+.389*spider);
   float pitch=max(cut,max(spine*.674,(damage.b+.366*decay.a)*smoothstep(.378,.911,age+.663*heave.x-.47*skin)));
   pitch=clamp(pitch*sharp,0.,1.);
   float joints=max(splits,pitch);
   float stain=smoothstep(.351,.882,age+heave.x*.563+cloud.b*.595+.21*mid.x);
   float dark=max(damage.a*.119,tyre*(.049+.071*stain)+slick*.111);
   vec3 patina=vec3(1.+grit*.887+.085*mid.r+.062*fleck.r);
   patina+=vec3(.153,.071,-.063)*(.74*cloud.b+.354*fleck.g+.442*heave.x);
   vec3 clean=vec3(.129,.126,.123);
   vec3 old=vec3(.224,.212,.191);
   vec3 stone=mix(clean,old,.055+.819*age);
   stone*=1.+.19*cloud.r+.089*mid.g+.072*heave.y-dark;
   stone=mix(stone,clean*(.695+.417*cloud.g+.223*mid.r+.457*age),skin*.976);
   stone*=patina;
   stone=mix(stone,vec3(.028,.026,.025),.365*slick*smoothstep(.07,.894,.506+.743*cloud.x+.634*mid.z));
   stone=mix(stone,vec3(.037,.032,.032)*(.83+.486*grain.a+.577*mid.z),.756*pitch);
   stone*=1.-min(.862,splits*sharp);
   stone=mix(stone,vec3(.237,.187,.133)*(.443+grain.r+mid.z*.421),dust*max(0.,.22+.39*cloud.r));
   bpRipple=(grain.gb-.5)*.448+mid.gb*.032;
   if(material>.5&&mapped>.01){
    vec2 side;
    float angle=(alignment.x-.5)*6.283185;
    vec3 blocks=bpSetts(bpTurn(p,angle),vec3(1.-dark*.707),material,grain.rgb,fleck+.5,bpRipple,side);
    stone=mix(stone,blocks,mapped);
    bpRipple=mix(bpRipple,bpTurn(side,-angle),mapped);
    joints*=1.-mapped;
    skin*=1.-mapped;
   }
   // Retain block-scale variation in the underlying city triangles
   // and replace only the generic near asphalt response.
   vec3 local=mix(diffuseColor.rgb,stone,.913);
   if(paint>.5){
    float oxide=.324*wear+.272*tyre+.106*dark+.058;
    float pits=grit*.505+fleck.r*.426+mid.g*.233+cloud.x*.156;
    float bite=smoothstep(.556,.773,oxide+pits);
    float erosion=min(1.,bite+oxide*.279+.186*skin+.369*max(0.,splits)+.061*dust);
    vec3 pigment=diffuseColor.rgb;
    if(pigment.r>pigment.b*1.865&&pigment.r>pigment.g) pigment=mix(pigment,vec3(.928,.648,.283),.442);
    local=mix(pigment*(.961+.366*grit+.074*mid.z),stone,erosion);
    bpRipple*=.677;
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,max(vec3(.0034),local),close);
   float hl=1.-.81*bdSnow;
   bpRipple*=sharp*hl;
   bpSheen=sharp*hl*(.126+.173*tyre+.237*slick+.41*skin+.653*pitch);
   bpDepression=hl*sharp*min(1.,dust*.296+joints*.633+stain*.36);
   bpStone=sharp*hl;
  }
 }
`

export const stoneNormal=`
 normal=normalize(normal+mat3(viewMatrix)*vec3(bpRipple.x,0.,bpRipple.y));
`
export function coat(code){
 return code
  .replace('oil+grit*.15+.17*dust','oil+grit*.15+.17*dust+.217*bpDepression')
  .replace('vec3 reflection=bdReflection',`
   offset+=bpRipple*vec2(.018,.135)*(1.-.9*pool);
   vec3 reflection=bdReflection`)
  .replace('.26*tyre+.22*oil','.26*tyre+.22*oil+.372*bpSheen')
  .replace('float tyre=lane.r*asphalt;',`
  float tyre=lane.r*asphalt;
  if(bpStone>.01){
   float horizon=1.-clamp(eye.y,0.,1.);
   vec3 N=normalize(normal*mat3(viewMatrix));
   vec3 specDir=reflect(-eye,N);
   float sun=pow(max(0.,dot(bdSun,specDir)),47.);
   float illumination=smoothstep(.016,.102,outgoingLight.g)*(1.-bdOvercast)*smoothstep(.016,.171,bdSun.y);
   outgoingLight+=vec3(.45,.383,.294)*sun*illumination*(.048*bpStone+.298*bpSheen);
   outgoingLight+=bdHaze*illumination*(.018*bpStone+.052*bpSheen)*horizon*horizon;
  }`)
}
