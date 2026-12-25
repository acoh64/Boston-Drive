import * as T from 'three'
import {random,clamp} from './roads.js'
import {nightMix} from './nightState.js'

// The sky, streets and trees share one simulation clock. No wall time
// enters the shaders, so opening a dialog freezes the waves and the wind.
export const air={
 bdTime:{value:0},bdRain:{value:0},bdSnow:{value:0},bdOvercast:{value:0},
 bdDrift:{value:new T.Vector2()},bdSquall:{value:0},
 bdWind:{value:new T.Vector2(1.47,-.61)},bdSeason:{value:2},bdFlash:{value:0},
 bdSun:{value:new T.Vector3(-.59,.68,.44).normalize()},bdTwilight:{value:0},
 bdDark:{value:0},bdHaze:{value:new T.Color(0xc1d2df)},bdNoise:{value:null}
}
export const seasons=['Spring','Summer','Fall','Winter']
export const skies={
 clear:['Fair',0,0,0,.00087],clouds:['Overcast',.82,0,0,.00135],
 rain:['Rain',.95,.77,0,.003],storm:['Thunderstorm',1,1,0,.0044],
 fog:['Harbor fog',.84,0,0,.0094],snow:['Snow',.89,0,1,.0047]
}
function smooth(a,b,v){const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
const {PI,sin,cos,acos}=Math
const lat=42.357*PI/180,west=71.067
// Representative dates in Eastern local time. Solar noon and hour angle
// follow NOAA's fractional-year approximation. +x east, +z south.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export const daylight=[107,185,288,355].map((day,i)=>{
 const a=(day-1)*2*PI/365
 const eq=229.18*(.000075+.001868*cos(a)-.032077*sin(a)-.014615*cos(2*a)-.040849*sin(2*a))
 const dec=.006918-.399912*cos(a)+.070257*sin(a)-.006758*cos(2*a)+.000907*sin(2*a)-.002697*cos(3*a)+.00148*sin(3*a)
 const noon=12+west/15-eq/60-(i===3?5:4)
 const up=sin(lat)*sin(dec),rise=cos(lat)*cos(dec)
 const half=acos((-sin(.833*PI/180)-up)/rise)*12/PI
 const minute=h=>Math.round(h*60)/60
 return {east:cos(dec),south:sin(lat)*cos(dec),north:cos(lat)*sin(dec),
  up,rise,noon,sunrise:minute(noon-half),sunset:minute(noon+half)}
})
export function solar(hour,season=2){
 const {east,north,south,up,rise,noon}=daylight[season]
 const a=(hour-noon)*PI/12
 const elevation=up+rise*cos(a)
 const night=1-smooth(-.169,.018,elevation)
 const gold=1-smooth(.03,.416,Math.abs(elevation))
 return {night,gold,elevation,x:-east*sin(a),y:elevation,z:south*cos(a)-north}
}
export function timeLabel(hour){
 const minutes=Math.round(hour*60)%1440,h=Math.floor(minutes/60)
 return (h%12||12)+':'+String(minutes%60).padStart(2,'0')+(h<12?' AM':' PM')
}
function noise(){
 const rng=random(77883)
 const bytes=new Uint8Array(256*256*4)
 for(let i=0;i<bytes.length;i++)bytes[i]=rng()*256
 const t=new T.DataTexture(bytes,256,256)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
const skyCode=`
 varying vec3 bearing;
 uniform sampler2D bdNoise;
 uniform vec3 bdSun,bdHaze;
 uniform vec2 bdDrift;
 uniform float bdTime,bdOvercast,bdTwilight,bdDark,bdFlash;
 float puff(vec2 xy){
  vec2 a=floor(xy),b=fract(xy);
  return texture2D(bdNoise,(a+b*b*(3.-2.*b)+.5)/256.).x;
 }
 float deck(vec2 xy){
  const mat2 rot=mat2(1.63,1.19,-1.19,1.63);
  float h=.55*puff(xy);
  xy=rot*xy;h+=.245*puff(xy);
  xy=rot*xy;h+=.128*puff(xy);
  xy=rot*xy;h+=.065*puff(xy);
  xy=rot*xy;h+=.035*puff(xy);
  h+=.019*puff(rot*xy);
  return h;
 }
 void main(){
  vec3 eye=normalize(bearing);
  float y=max(eye.y,0.);
  float zenith=pow(y,.65);
  float sunDot=clamp(dot(eye,bdSun),0.,1.);
  float sunset=bdTwilight;
  float horizon=1.-smoothstep(.0,.275,y);
  float east=pow(sunDot,4.);
  float rim=horizon*sunset*(.58+.9*east);
  vec3 high=mix(vec3(.054,.241,.54),vec3(.079,.105,.238),sunset);
  vec3 low=mix(vec3(.565,.77,.98),vec3(.724,.243,.138),sunset);
  vec3 color=mix(low,high,smoothstep(.0,.93,zenith));
  color+=vec3(1.,.86,.62)*(.14*pow(sunDot,6.)+.66*pow(sunDot,44.)+.76*pow(sunDot,480.));
  color+=vec3(1.,.427,.186)*sunset*east*.64;
  color+=vec3(.41,.141,.021)*rim;
  float distanceToSun=length(eye-bdSun);
  vec3 solarColor=mix(vec3(1.,.897,.713),vec3(1.,.342,.046),sunset);
  color+=solarColor*(.4*pow(sunDot,2100.)+.89*pow(sunDot,8640.));
  color=mix(color,mix(vec3(.57,.657,.763),vec3(.233,.294,.387),zenith),bdOvercast*.96);
  vec3 moonDir=normalize(vec3(.84,.282,-.427));
  float moonDot=max(0.,dot(eye,moonDir));
  vec2 grid=eye.xz/(.13+y)*267.;
  vec3 r=texture2D(bdNoise,(floor(grid)+.5)/256.).xyz;
  float star=smoothstep(.979,1.,r.z)*(1.-smoothstep(.04,.28,length(fract(grid)-r.xy)));
  vec3 dark=mix(vec3(.055,.094,.173),vec3(.002,.004,.017),smoothstep(.0,.62,zenith));
  dark+=vec3(.6,.77,1.)*(.16*pow(moonDot,112.)+.41*pow(moonDot,1600.)+star*.77*smoothstep(.125,.44,y));
  dark+=vec3(1.9,1.82,1.72)*(1.-smoothstep(.013,.015,length(eye-moonDir)));
  color=mix(color,dark,bdDark);
  float solarRim=1.-smoothstep(.0062,.0078,distanceToSun);
  float sunOn=solarRim*(1.-smoothstep(.39,.896,bdOvercast))*(1.-bdDark);
  float wisps=deck(eye.xz*vec2(1.3,5.5)/(.064+y)+vec2(.04,3.9)-bdDrift*.0013);
  vec3 silk=mix(vec3(.692,.765,.942),vec3(1.,.49,.33),sunset);
  color=mix(color,silk,smoothstep(.57,.768,wisps)*.391*(1.-bdDark)*(1.-bdOvercast));
  if(y>.003){
   vec2 p=eye.xz*(1.63/(y+.077))-bdDrift*.006+vec2(22.,9.);
   float h=deck(p);
   float base=.575-.298*bdOvercast;
   float edge=smoothstep(base-.028,base+.079,h);
   float shadow=deck(p+bdSun.xz*.18+bdTime*.00065);
   float lit=clamp(.62+2.23*(h-shadow)-1.04*(h-base),.0,1.);
   vec3 grey=mix(vec3(.386,.488,.62),vec3(.245,.19,.28),sunset);
   vec3 white=mix(vec3(1.22,1.22,1.18),vec3(1.38,.597,.274),sunset);
   vec3 cloud=mix(grey,white,lit);
   cloud=mix(cloud,vec3(.29,.342,.422)*(.4+lit*.86),bdOvercast);
   cloud=mix(cloud,vec3(.025,.036,.066)*(.58+lit*1.6+pow(moonDot,14.)*1.57),bdDark);
   cloud+=lit*vec3(1.,.291,.059)*sunset*east*(1.-bdOvercast)*.76;
   float opacity=edge*smoothstep(.0,.115,y)*.978;
   color=mix(color,cloud,opacity);
   sunOn*=1.-opacity;
  }
  color=mix(bdHaze,color,smoothstep(-.021,.091+bdOvercast*.19,y));
  color+=solarColor*sunOn*5.38*smoothstep(-.001,.005,y);
  color+=solarColor*sunset*east*.262*horizon*(1.-bdOvercast);
  color+=vec3(.59,.69,1.)*bdFlash;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`

function vault(scene){
 const m=new T.ShaderMaterial({side:T.BackSide,depthTest:true,depthWrite:false,fog:false,
  uniforms:{...air},vertexShader:`
  varying vec3 bearing;
  void main(){
   bearing=position;
   vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
   gl_Position=p.xyww;
  }`,fragmentShader:skyCode})
 const dome=new T.Mesh(new T.SphereGeometry(1,36,26),m)
 dome.name='Charles basin sky';dome.frustumCulled=false;dome.renderOrder=987
 scene.add(dome)
}

export function climate(scene,g,key,hemi,renderer,lighting,signal,mobile){
 air.bdNoise.value=noise()
 vault(scene)
 const v=(hex)=>new T.Color(hex)
 const palette=[0xe3f1ff,0xd7c3ab,0xfff1db,0xffac6a,0x82a1dc,0x927986,0x99b6f4,0x93829e,
  0x95bbff,0xc4d9ec,0xffb27e,0x2b3852,0x99a6bc,0xc9d1dc,0xaabacf,0xe0ecff].map(v)
 const cfg={hour:14.75,condition:'clear',season:2,cycle:false}
 let active=null,forced=null,wasNight,shadowTime=-1,t=0,bolt=0,nextStrike=5
 const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
 const lightVector=new T.Vector3()
 let shadowX=Infinity,shadowZ=Infinity
 function set(change){
  if(change==null)return
  if(Number.isFinite(change.hour))cfg.hour=clamp(change.hour,0,23.999)
  if(Object.hasOwn(skies,change.condition))cfg.condition=change.condition
  if(Number.isInteger(change.season)&&seasons[change.season])cfg.season=change.season
  if(change.cycle!=null)cfg.cycle=!!change.cycle
  shadowTime=-1
 }
 function step(dt,x,z,indoor=false){
  const s=forced||cfg
  if(s.cycle)s.hour=(s.hour+dt*.05333)%24
  const {condition:c,hour}=s
  const [label,cover,rain,snow,density]=skies[c]
  const season=snow?3:s.season
  const {night,gold,elevation,x:sx,y:sy,z:sz}=solar(hour,season)
  const on=night>.5
  if(on!==wasNight){
   shadowTime=-1
   lighting.set(on);wasNight=on
   signal(on)
  }
  t+=dt
  if(active!==c){active=c;nextStrike=t+4;bolt=0}
  if(c==='storm'&&!indoor&&t>=nextStrike){
   nextStrike=t+6+Math.random()*16
   if(!lowMotion)bolt=.38
   g.thunder?.(t)
  }
  bolt=Math.max(0,bolt-dt)
  const flash=bolt>0?.72*Math.max(0,1-Math.abs(bolt-.32)*17, .68-Math.abs(bolt-.142)*6.2):0
  const damp=snow?.38:rain
  const dusk=gold*(1-night)
  air.bdDark.value=night
  air.bdTime.value=t;air.bdSeason.value=season;air.bdRain.value=rain
  air.bdSnow.value=snow;air.bdOvercast.value=cover;air.bdFlash.value=flash
  const squall=s.blizzard&&snow&&!lowMotion?.53+.27*Math.sin(t*.538)+.2*Math.cos(t*.214):0
  air.bdSquall.value=squall
  air.bdWind.value.set(1.47+rain*2.4+snow*2.2+.29*Math.sin(t*.41)+4.89*squall,-.74+.66*Math.cos(t*.34)-1.128*squall)
  // Integrate displacement. Multiplying instantaneous wind by elapsed
  // time made every gust run faster the longer a session had been open.
  air.bdDrift.value.addScaledVector(air.bdWind.value,dt)
  air.bdTwilight.value=dusk
  air.bdSun.value.set(sx,sy,sz)
  nightMix.value=Math.max(night,.43*damp,.68*dusk)
  scene.background=null
  const pc=palette
  scene.fog.color.copy(pc[9]).lerp(pc[10],dusk*.76).lerp(pc[c==='fog'||snow?13:12],cover).lerp(pc[11],night)
  air.bdHaze.value.copy(scene.fog.color)
  scene.fog.density=density+.00058*night+.0062*squall
  hemi.color.copy(pc[0]).lerp(pc[4],gold*.82).lerp(pc[14],.42*cover).lerp(pc[6],night)
  hemi.groundColor.copy(pc[1]).lerp(pc[5],gold).lerp(pc[15],snow*.83).lerp(pc[7],night)
  hemi.intensity=(1.61-.21*cover-.57*gold)*(1-night)+.17*night+flash*1.18+snow*(.51-.44*night)
  key.color.copy(pc[2]).lerp(pc[3],gold).lerp(pc[15],cover).lerp(pc[8],night)
  key.intensity=(2.58+Math.max(elevation,0)*.263)*smooth(-.018,.21,elevation)*(1-cover*.93)+night*.20
  // Pass through a soft minimum before swapping reflection probes.
  scene.environmentIntensity=(.87+.31*night)*(1-.36*cover-.27*dusk)*(1-.87*4*night*(1-night))
  if(g.under){
   nightMix.value=1
   air.bdSnow.value=air.bdRain.value=0
   key.intensity=0
   hemi.color.set(0xffedda);hemi.groundColor.set(0x7f8899)
   hemi.intensity=1.08+.09*Math.cos((x-z)*.34)
   scene.environmentIntensity=.177
   scene.fog.color.set(0x726958);scene.fog.density=.00555
   return
  }
  if(shadowTime<0||Math.hypot(x-shadowX,z-shadowZ)>12||s.cycle&&t-shadowTime>(mobile?3:.85)){
   if(shadowTime<0)g.solar?.reset()
   for(const mesh of scene.userData.seasonalShade||[])mesh.castShadow=season<2.5
   const y=g.height(x,z)
   shadowX=x;shadowZ=z;shadowTime=t
   if(on)lightVector.set(.84,.55,-.427)
   else lightVector.set(sx,Math.max(.111,sy),sz)
   lightVector.setLength(308)
   key.position.set(x,y,z).add(lightVector);key.target.position.set(x,y,z)
   renderer.shadowMap.needsUpdate=true
  }
 }
 function query(){
  const q=new URLSearchParams()
  if(cfg.hour===23)q.set('night',1)
  else if(cfg.hour!==14.75)q.set('time',cfg.hour.toFixed(3))
  if(cfg.condition!=='clear')q.set('weather',cfg.condition)
  if(cfg.season!==2)q.set('season',seasons[cfg.season].toLowerCase())
  if(cfg.cycle)q.set('clock','run')
  if(g.weekday!=null)q.set('day',g.weekday)
  return q.size?'?'+q:''
 }
 const api={get condition(){return (forced||cfg).condition},get hour(){return (forced||cfg).hour},
  get snow(){return air.bdSnow.value},get wet(){return air.bdRain.value},get season(){return (forced||cfg).season},
  get locked(){return !!forced},get config(){return {...cfg}},query,set,step,
  override(value){forced=value?{...cfg,cycle:false,...value}:null;shadowTime=-1},
  invalidate(){shadowTime=-1}}
 g.weather=api
 return api
}
