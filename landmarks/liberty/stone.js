import {air} from '../../atmosphere.js'
import {plan} from './plan.js'

// Follow the coursing across a row of clipped openings. The random part
// advances once per stone, while the flecks sample physical coordinates.
const courses=`
 if(code==180.||code==196.){
  // In the private drive use pavers only at the pedestrian routes.
  vec2 p=vMapUv;
  vec3 fine=texture2D(jNoise,p*1.71).rgb-.5;
  vec3 aggregate=texture2D(jNoise,p*.1047).rgb-.5;
  vec3 wear=texture2D(jNoise,p*.3927).rgb-.5;
  float tone=.932+.167*aggregate.y+.186*wear.y+.237*wear.r+.577*fine.x;
  if(code==180.){
   vec2 q=vec2(p.x/.237+.5*mod(floor(p.y/.132),2.),p.y/.132);
   vec2 edge=min(fract(q),1.-fract(q));
   vec2 sp=.55*fwidth(p)+.0001;
   vec2 mask=1.-smoothstep(-sp+.001,sp+.009,edge*vec2(.237,.132));
   float v=fract(sin(dot(floor(q),vec2(67.253,17.43)))*56.734)-.5;
   tone+=(.511*v-.473*max(mask.x,mask.y))*(1.-smoothstep(.043,.124,max(sp.x,sp.y)));
  }else{
   float seam=abs(wear.x*.48+aggregate.y+fine.x*.083);
   tone-=.199*(1.-smoothstep(.017,.031,seam))*smoothstep(.142,.414,aggregate.b);
  }
  tile.rgb=vec3(tone);
 }
 if(code==164.){
  vec2 p=vMapUv;
  float row=floor(p.y/.07426);
  vec2 q=vec2(p.x/.221+.5*mod(row,2.),p.y/.07426);
  vec2 edge=min(fract(q),1.-fract(q));
  vec2 sp=fwidth(p)*.571+.0001;
  vec2 mask=1.-smoothstep(-sp+.001,sp+.007,edge*vec2(.221,.07426));
  float fade=1.-smoothstep(.036,.107,max(sp.x,sp.y));
  float v=fract(sin(dot(floor(q),vec2(354.043,15.35)))*659.132)-.5;
  float m=texture2D(jNoise,p*.107).r-.5;
  tile.rgb=vec3(.997+m*.272)+fade*(v*vec3(.414,.385,.303)+max(mask.x,mask.y)*vec3(.306,.594,.682));
 }
 if(code==100.||code==116.||code==132.||code==148.){
  vec2 p=vMapUv;
  bool field=code==100.;
  bool plain=code==116.;
  bool chamfer=code==132.;
  vec2 size=vec2(1.89,.4826);
  float line=floor((p.y-4.22)/size.y);
  float chaos=fract(sin(41.08*line)*247.4543);
  size.x+=chaos*.838;
  vec2 coord=vec2((p.x+chaos*1.1)/size.x+.5*mod(line,2.),(p.y-4.22)/size.y);
  vec2 f=fract(coord);
  vec2 dd=max(fwidth(p)*.423,vec2(.0003));
  vec2 dist=min(f,1.-f)*size;
  vec2 seam=1.-smoothstep(-dd+.002,dd+.013,dist);
  float gap=max(seam.x,seam.y);
  float high=sin(dot(floor(coord),vec2(5.574,2.363)));
  float warm=cos(dot(floor(coord),vec2(13.415,16.111)));
  vec2 spot=vec2(site.x*.6+site.z,site.y+.165*site.z);
  vec3 fleck=texture2D(jNoise,spot*1.11).rgb-.5;
  vec3 fracture=texture2D(jNoise,spot*.17).rgb-.5;
  vec3 grain=texture2D(jNoise,spot*.033).rgb-.5;
  float variance=.109*grain.x+.269*fracture.y+.047*fracture.x+.636*fleck.r+.17*fleck.g;
  vec3 stone=vec3(1.+variance*(plain?.445:chamfer?1.42:1.));
  if(field){
   stone*=vec3(1.)+vec3(.041,.019,-.016)*warm;
   stone*=.962+.077*high;
   stone*=1.-.414*gap*(1.-smoothstep(.028,.118,max(dd.x,dd.y)));
   float shine=1.-smoothstep(.004,.036+dd.y,f.y*size.y);
   stone*=1.+.186*shine*(1.-smoothstep(.021,.077,dd.y));
  }
  if(code==148.){
   stone=vec3(.83+.19*grain.b+.114*fleck.x);
   vec2 shingle=fract(vec2(p.x/.327+floor(p.y/.202)*.5,p.y/.202));
   float detail=1.-smoothstep(.033,.138,max(dd.x,dd.y));
   float joint=smoothstep(.003,.013+dd.x,min(shingle.x,1.-shingle.x)*.327);
   float band=smoothstep(.011,.067+dd.y,.202*shingle.y);
   stone*=mix(.962,.567+.337*band+.17*joint,detail);
  }
  tile.rgb=stone;
 }
`
const face=`
 if(uWindowNight>0.){
  vec3 shift=site-vec3(${plan.x},${plan.y},${plan.z});
  vec2 local=mat2(${Math.cos(plan.yaw)},${Math.sin(plan.yaw)},${-Math.sin(plan.yaw)},${Math.cos(plan.yaw)})*shift.xz;
  float h=shift.y;
  float corner=length(local-vec2(12.,-31.));
  float arch=1.-smoothstep(4.,17.,corner);
  float drum=1.-smoothstep(10.,23.,length(local-vec2(.81,-42.)));
  float tower=1.-smoothstep(2.,9.,min(abs(local.x+26.84),max(abs(local.y+3.1),abs(local.x+39.)-7.9)));
  float entry=1.-smoothstep(.1,5.3,length(vec3(abs(local.x)-2.942,h-3.34,local.y)));
  float post=1.-smoothstep(.12,4.72,length(vec3(local.x-7.38,h-3.85,local.y-.47)));
  float sconce=.32+.68*pow(.5+.5*cos(local.x*1.071),4.);
  float colonnade=.33+.67*pow(.5+.5*cos(.631*local.y+1.683),3.);
  float wing=1.-smoothstep(10.5,18.,abs(local.x));
  float end=(1.-smoothstep(.5,4.,abs(local.y)))*sconce;
  float east=1.-smoothstep(11.,22.,abs(local.y+42.));
  float lantern=1.-smoothstep(2.,5.,abs(h-37.));
  float crest=1.-smoothstep(1.,5.,abs(h-50.36));
  vec3 wash=vec3(1.,.771,.517)*(.144*(wing*max(end,colonnade)+east)*smoothstep(1.,9.,h)+.33*arch+.566*entry+.112*post);
  wash+=vec3(.858,.924,1.)*(drum*(.13+.277*lantern)+tower*(.088+.328*crest));
  outgoingLight+=uWindowNight*wash*diffuseColor.rgb;
 }
 #include <opaque_fragment>
`
export function floodlight(m){
 const a=m.clone()
 a.userData=m.userData
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 a.customProgramCacheKey=()=>key+' · Quincy granite'
 a.onBeforeCompile=function(s,r){
  before.call(this,s,r)
  s.uniforms.jNoise=air.bdNoise
  s.fragmentShader='uniform sampler2D jNoise;\n'+s.fragmentShader
   .replace('diffuseColor*=tile;',courses+'diffuseColor*=tile;')
   .replace('#include <opaque_fragment>',face)
 }
 return a
}
