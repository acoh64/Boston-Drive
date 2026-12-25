import {furnishings} from './dress.js'
import {windows} from './film.js'

const decor={value:null}
export function interior(shader){
 if(!windows.bwInstalled.value)return ''
 decor.value??=furnishings()
 shader.uniforms.bwInterior=decor
 return projection
}

// A rectangular panel used to have four constant texture coordinates.
// Its spare bits can carry both bay dimensions and a separate room key
// with no additional per-vertex attributes on millions of wall triangles.
// Each corner and its seed are exactly representable even in float32.
export function packedBay(points,id){
 const [[x,y,z],[X,Y,Z],,[a,b,d]]=points
 const width=Math.hypot(x-X,z-Z),height=b-y
 if(width<.36||height<.53||width>7.98||height>7.98||Math.abs(Y-y)>.026||Math.hypot(x-a,z-d)>.07)return null
 const i=-2-2*(id&2047)
 const j=-2-2*(Math.round(width*32)+Math.round(height*32)*256)
 return [i,j,i-1,j,i-1,j-1,i,j-1]
}

export const dimensions=`
 #include <uv_vertex>
 bwSize=vec3(0.);
 if(uv.x<=-2.&&uv.y<=-2.){
  vec2 data=floor(-uv*.5)-1.;
  bwSize=vec3(mod(data.y,256.),floor(data.y/256.),data.x)/vec3(64.,64.,2048.);
  vMapUv=mod(-uv,2.);
 }
`

const projection=`
 #define BW_ROOMS
 uniform sampler2D bwInterior;
 vec4 bwWall(float index,vec2 point,float level){
  vec2 origin=vec2(mod(index,4.),floor(index*.25));
  vec2 box=vec2(point.x,1.-point.y);
  vec2 pad=vec2(.008,.011)*exp2(level*.78);
  return textureLod(bwInterior,(origin+clamp(box,pad,1.-pad))/vec2(4.,9.),level);
 }
 float bwLine(float x,float width,float blur){
  return 1.-smoothstep(width-blur,width+blur,abs(x));
 }

 // at, size and the ray into the reveal are in metres. Walk the ray
 // from the far wall through the furniture and sill. The camera may
 // see a side wall or the ceiling before it can see the far wall.
 vec3 bwHome(vec2 at,vec2 size,vec3 eye,float id,float office,float shop,
  float power,float cover,vec3 tint,float pixel,float night){
  vec2 slope=eye.xy/max(.126,eye.z);
  float rnd=fract(id*37.673+.22);
  float books=fract(id*9.846+.88);
  float style=shop>.5?12.+floor(id*4.):office>.5?8.+floor(id*4.):floor(id*8.);
  vec2 halfRoom=size+vec2(.872+.443*rnd+.913*office,.55);
  float deep=3.38+1.258*rnd+1.788*office;
  vec2 reach=(halfRoom-sign(slope)*at)/max(abs(slope),vec2(.0001));
  float d=min(deep,min(reach.x,reach.y));
  vec2 hit=at+slope*d;
  float mip=clamp(log2(max(.6,pixel*86.*(1.+.24*length(slope)))),.0,3.67);
  vec2 wall=hit*.5/halfRoom+.5;
  if(rnd<.5)wall.x=1.-wall.x;
  float ceiling=0.;
  vec3 lit=vec3(0.);
  vec3 body;
  if(d>=deep-.0001){
   body=bwWall(style,wall,mip).rgb;
  }else if(reach.x<reach.y){
   vec2 side=vec2(d/deep,wall.y);
   if(hit.x<0.)side.x=1.-side.x;
   vec3 image=bwWall(mod(style,2.)<.67?style:mod(style+5.,8.),side,mip).rgb;
   body=mix(vec3(.654,.551,.45),image,.823)*.682;
  }else if(hit.y>0.){
   ceiling=1.;
   // Ceiling can lights and suspended office grids.
   vec2 lamp=vec2(hit.x,d);
   vec2 spacing=vec2(1.224,.612);
   vec2 grid=(.5-abs(fract(lamp/spacing)-.5))*spacing;
   float edge=min(grid.x,grid.y);
   float seam=bwLine(edge,.008,pixel*1.81);
   float drop=max(office,shop);
   body=mix(vec3(.553,.505,.427),vec3(.593,.645,.632),office);
   body*=1.-.46*drop*seam;
   vec2 shift=(lamp+vec2(.292-rnd,.0));
   vec2 panel=abs(fract(shift/vec2(2.448,1.836)+.5)-.5)*vec2(2.448,1.836);
   float led=(1.-smoothstep(.227-pixel,.24+pixel,max(panel.x*.43,panel.y)));
   float spot=length(vec2(hit.x+.487-rnd,d-1.791));
   float round=bwLine(spot,.183,pixel+.017);
   float trim=bwLine(spot,.216,pixel+.021);
   if(drop<.5){
    body*=1.-.667*trim;
    body+=vec3(.42)*exp(-spot*spot*1.56);
   }
   float lampOn=mix(round,led,drop);
   lit=tint*power*2.48*lampOn;
   body+=vec3(.31)*lampOn;
  }else{
   vec2 boards=abs(fract((vec2(hit.x,d)*vec2(7.4,.56)))-.5);
   body=mix(vec3(.166,.076,.039),vec3(.171,.184,.169),office);
   body*=1.-.42*step(.44,max(boards.x,boards.y));
  }
  float shadow=1.-.34*exp(-d*1.91);
  vec2 corner=halfRoom-abs(hit);
  float join=ceiling>.5?min(corner.x,deep-d):d>=deep-.0001?min(corner.x,corner.y):min(deep-d,corner.y);
  body*=shadow*(.64+.36*smoothstep(.0,.36,join));
  float frame=.81+.151*cos((hit.x-.45+rnd)*1.91);
  body*=frame+.082*wall.y;

  float middle=deep*(.237+.203*rnd);
  if(d>middle){
   vec2 crossAt=(at+slope*middle)*.5/halfRoom+.5;
   if(books<.5)crossAt.x=1.-crossAt.x;
   vec4 object=bwWall(style+16.,crossAt,mip);
   if(office+shop<.1&&books>.761)object=bwWall(16.+floor(books*6.671),crossAt,mip);
   float mask=object.a*smoothstep(.0,.13,d-middle);
   body=mix(body,object.rgb*.73,mask);
   float glow=smoothstep(.78,1.,object.r)*smoothstep(.42,.85,object.g);
   lit=mix(lit,tint*power*glow*1.84,mask);
  }
  float sunlit=(.099+.064*office+.161*shop)*(1.-.93*night);
  vec3 room=body*(vec3(.91,.97,1.)*sunlit+tint*(.761+.082*shop)*power)+lit;
  float sharp=1.-smoothstep(.021,.126,pixel);
  vec2 front=at+slope*.135;
  vec2 local=front/size;
  float cutoff=cover<.21?1.11:cover>.916?-.96:1.-.97*pow(fract(cover*3.442),1.37);
  float blind=smoothstep(cutoff-.013,cutoff+.018,local.y)*(1.-shop);
  float hem=1.-smoothstep(.0,.026,abs(cutoff-local.y));
  float stripes=.056+.21*step(.39,rnd);
  float folds=1.-stripes*sharp*(.5+.5*cos(front.y*194.));
  float curtain=(1.-step(.64,rnd))*(1.-max(office,shop));
  float edge=smoothstep(.73+.139*local.y,.761+.139*local.y,abs(local.x+sin(local.y*7.)*.031))*curtain;
  float ripple=.50+.48*sin(front.x*56.+local.y*1.32);
  float pleats=mix(folds*(1.-.43*hem),.77+.36*ripple*sharp,edge);
  float veil=max(blind,edge);
  vec3 linen=mix(vec3(.46,.485,.476),vec3(.803,.717,.592),rnd);
  vec3 cloth=linen*pleats*(.195*(1.-.91*night)+power*.534*tint);
  room=mix(room,cloth,.922*veil);
  if(rnd>.789&&shop<.5){
   float tray=32.+(rnd>.972&&office<.5?3.:floor(fract(rnd*13.81)*3.));
   float wide=min(.731+.356*books,size.x*(1.004+.82*books));
   vec2 p=at+slope*.074;
   vec2 xy=vec2((p.x+sign(id-.5)*size.x*.261)/wide+.5,(p.y+size.y)/(wide*.731));
   if(all(greaterThan(xy,vec2(0.)))&&all(lessThan(xy,vec2(1.)))){
    vec4 pot=bwWall(tray,xy,min(3.61,mip+.76));
    room=mix(room,pot.rgb*(.31*(1.-night)+power*tint*.206),pot.a);
   }
  }
  return room;
 }
`
