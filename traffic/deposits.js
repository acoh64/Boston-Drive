import {cleared,clock,rail,sweep} from './blades.js'
import {air} from '../atmosphere.js'
import {styles} from './spec.js'

const {abs,min,max,exp}=Math

// A parking space remembers its snow even when the camera switches between
// the near and far bodies. A shout portrait and its world car share a clock.
// Use weak keys so a concluded trip never keeps its car or route alive.
export function fleetWeather(graph){
 const history=new WeakMap()
 return (car,time,attribute,n)=>{
  const {kind,tag,x,z}=car
  const seed=((tag*13+kind*7)&31)/31
  const id=kind+.03125+.9375*seed
  const snow=air.bdSnow.value,rain=air.bdRain.value
  const sheltered=(!rain&&!snow)||graph.under||graph.submerged?.(x,z)||graph.departures?.roof(x,z)
  const owner=car.source||car
  if(sheltered){
   history.delete(owner)
   attribute.setXYZW(n,0,0,0,id)
   return
  }
  // Delivery and pickup vehicles with their hazard lights on are still
  // warm. A queue at a red light also differs from overnight parking.
  const cold=car.parked&&!car.pickup&&car.blinker==null
  const speed=min(1,abs(car.speed??0)/17)
  const flurry=1+.092*air.bdSquall.value
  const pack=cold?.64+.35*seed:(.233+.229*seed)*(1-.63*speed)
  const target=min(1,snow*flurry*pack)
  let state=history.get(owner)
  if(!state||time<state.time){
   state={time,cap:target,warm:cold?0:1}
   history.set(owner,state)
  }else if(time>state.time){
   const dt=time-state.time
   const rate=state.cap>target?.224+.484*speed:cold?.066:.046
   state.cap+=(target-state.cap)*(1-exp(-dt*rate))
   state.warm+=((cold?0:1)-state.warm)*(1-exp(-dt*(cold?.021:.95)))
   state.time=time
  }
  attribute.setXYZW(n,state.cap,state.warm,rain,id)
 }
}

// Keep panel dimensions tied to the modeled fleet. Heavy chassis have
// separate cab roofs, equipment housings and, on the bus, a split screen.
// Each tuple is half width, roof, belt, and the front edge of the cabin.
const profiles=styles.map(({kind,W,H,belt,A})=>{
 if(kind===5)return [W,H,1.18,-5.86]
 if(kind===7)return [W,H,1.27,-2.28]
 if(kind===8)return [W,2.94,1.71,-4.15]
 if(kind===9)return [W,H,1.45,-2.92]
 return [W,H,belt,A]
})
const table=profiles.map(row=>'vec4('+row.map(n=>n.toFixed(4)).join(',')+')').join(',\n ')

const shared=`
 #define FLEET_CLIMATE
 ${clock}
 varying vec4 fleetFace;
 flat varying vec4 fleetAir;
`
const header=`
 ${rail}
 attribute vec4 trafficExposure;
 const vec4 fleetShape[${profiles.length}]=vec4[${profiles.length}](
 ${table}
 );
`
const contour=`
 fleetAir=trafficExposure;
 int style=int(fleetAir.w);
 vec4 shape=fleetShape[style];
 float hatch=shape.y,belt=shape.z;
 bool heavy=style==5||style>=7;
 bool glazing=coat==-1.;
 bool enamel=coat==1.||coat==-12.;
 bool hardware=coat==0.||coat==-2.;
 float crown=smoothstep(hatch-.149,hatch-.065,position.y);
 float front=1.-smoothstep(shape.w,shape.w+.139,position.z);
 float outer=abs(position.x)/shape.x;
 float thick=fleetAir.x*fleetAir.x;
 if(thick>.014&&position.y>.61&&joint.w==0.&&!heavy){
  // Displace shared edges coherently in body space. Rounding the crest
  // preserves the roof rails, seals and pillars at either mesh density.
  float along=fract(fleetAir.w);
  float dome=(1.-smoothstep(.46,.94,outer))*(.949+.048*sin(position.z*3.51+along*9.));
  float hood=smoothstep(belt-.21,belt+.006,position.y)*front;
  float shelf=style==4?smoothstep(.77,.809,position.z)*smoothstep(.64,.819,position.y):0.;
  float blanket=max(.082*crown,max(.041*hood,.032*shelf));
  fender.y+=blanket*dome*thick;
 }
 ${sweep}
 float role=0.;
 if(glazing){
  // UV.y follows the glass from the sill to the top rail. Local X
  // matches the split commercial windshields as well as the curved ones.
  bool screen=abs(normal.z)>.26;
  role=screen?(position.z<0.?2.:3.):4.;
 }else if(joint.w<=0.&&joint.w> -5.){
  bool rack=position.y>hatch-.186||(style==5&&position.y>2.751);
  bool bed=style==4&&position.z>.641&&position.y>.702;
  bool bumper=outer>.889||position.z<shape.w-.081||position.z>hatch+.286;
  if(enamel||hardware&&(rack||bed||bumper))role=abs(normal.x)>.54?5.:1.;
 }
 float glassU=role==2.&&!heavy?(1.-2.*uv.x)*.88:position.x/shape.x;
 fleetFace=vec4(glassU,uv.y,role,normal.y);
 if(coat==-9.&&joint.w>0.){
  float spoke=length(position.yz-joint.yz)/joint.y;
  fleetFace=vec4(uv.x,(position.x-joint.x)/joint.y,6.,spoke);
 }
`

const fragment=`
 uniform sampler2D fleetDither;
 // The parked cars keep a layer on the glass. Moving cars sweep two
 // curved arcs up from the cowl, leaving a thin wet fan near each edge.
 float bladePath(vec2 v,float reach,float phase,out float rim){
  float radius=length(v);
  float angle=atan(max(.0001,v.y),v.x);
  float m=min(min(radius-.098,reach-radius),min(angle-.051,1.681-angle)*radius);
  rim=1.-smoothstep(.001,.021,abs(m));
  return smoothstep(-.019,.012,m)*(.65+.35*smoothstep(-.042,.041,(phase-angle)*radius));
 }
`

const frost=`
 float snowLayer=0.,drizzle=0.,blade=0.;
 vec3 facets=vec3(0.);
 float amount=fleetAir.x,heat=fleetAir.y,rain=fleetAir.z;
 float actor=fract(fleetAir.w);
 int carType=int(fleetAir.w);
 float role=floor(fleetFace.z+.5);
 float range=length(vViewPosition);
 float detail=1.-smoothstep(17.,43.,range);
 bool pane=finishTag==-1.;
 bool painted=finishTag==1.||finishTag==-12.;
 bool solid=finishTag==0.||finishTag==-2.||painted;
 if(role==6.&&finishTag==-9.){
  // Local wheel UV follows hub rotation. Two circumferential channels
  // and the staggered tread go flat before they become subpixel noise.
  float x=fleetFace.y,h=fleetFace.w;
  float cuts=fleetFace.x*52.;
  float sharp=(1.-smoothstep(.13,.57,fwidth(cuts)))*detail;
  float ring=abs(abs(x)-.112);
  float groove=1.-smoothstep(.012,.029,ring);
  float stagger=abs(fract(cuts+2.38*abs(x)+.29*step(0.,x))-.5);
  float stepCut=1.-smoothstep(.026,.122,stagger);
  float rubber=smoothstep(.946,.994,h);
  float belt=(1.-smoothstep(.002,.014,abs(h-.844)))*detail;
  float tread=max(groove,stepCut)*rubber*sharp;
  float slush=max(amount,rain*.477);
  float grain=texture2D(fleetDither,vec2(.859*fleetFace.x,x*.175+h*.088)+actor).r;
  float grit=smoothstep(.492,.863,grain)*amount*(.169+.43*rubber+.31*tread)*detail;
  diffuseColor.rgb*=1.-.622*tread-.206*belt-.211*slush+.237*grain*detail;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.244,.233,.208),grit);
 }else if(role>.0&&(painted||((solid||pane)&&(amount>.001||rain>.001)))){
  vec3 at=panelPosition;
  float up=clamp(fleetFace.w,0.,1.);
  // No screen-space grain. Small clumps remain in place when the
  // car turns, the bus doors fold, or the cab passes through a shadow.
  vec2 seed=vec2(actor,actor*.713);
  // Face the ice grain into each pane and door panel. Projecting Y
  // into a horizontal map stretches window frost into diagonal stripes.
  vec2 st=up>.57?at.xz:role>3.5?at.zy:at.xy;
  if(pane&&role<3.5)st=vec2(at.x,at.y+.451*at.z*(role<2.5?1.:-1.));
  if(role>3.5)st.x+=at.x*.209;
  vec3 dust=texture2D(fleetDither,seed+st*.0168).rgb-.5;
  float splash=(1.-smoothstep(.292,.918,at.y+.171*dust.z))*(.074+.13*actor);
  if(painted)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.149,.13,.116),splash*detail);
  if(amount>.001||rain>.001){
   vec3 lumps=texture2D(fleetDither,seed+st*.071).rgb-.5;
   vec3 chip=texture2D(fleetDither,seed+st*.263).rgb-.5;
   vec3 cloud=texture2D(fleetDither,seed+st*.0049).rgb-.5;
   float noise=.35*dust.x+.224*lumps.x+.164*chip.x+.32*cloud.r;
   float catchment=smoothstep(.401,.902,up);
   float bladeEdge=0.;
   float frost=0.;
   if(pane){
    float u=fleetFace.x,v=fleetFace.y;
    float lip=(1.-smoothstep(.013,.196,min(v,1.-v)))+.437*smoothstep(.631,.919,abs(u));
    if(role<2.5){
     // A broad driver-side wipe and a second passenger-side fan.
     ${cleared}
     blade=max(a,b)*heat;
     bladeEdge=wiped*heat;
     frost=.692+.416*abs(fleetFace.w)+.261*lip+.131*heat;
    }else if(role<3.5){
     // Warm glass gradually clears inside the perimeter and heater wires.
     bladeEdge=heat*(1.-smoothstep(.032,.79,lip));
     frost=.671+.237*abs(fleetFace.w)+.208*lip;
    }else{
     frost=.245+.327*lip;
     bladeEdge=.804*heat;
    }
   }else if(at.y>.427){
    frost=.138+catchment*.89;
    if(painted&&at.z<-.871)frost-=heat*.243;
    if(carType==4&&at.z>.8&&at.y>.744)frost+=catchment*.067;
   }
   float adhesion=frost+1.104*amount+.206*blade+noise;
   float snow=smoothstep(1.11,1.442,adhesion)*smoothstep(.014,.157,amount);
   snowLayer=snow*(1.-smoothstep(.211,.595,bladeEdge))*(1.-.67*bruise.z);
   if(!pane)snowLayer*=smoothstep(.278,.542,at.y)*smoothstep(.241,.778,up);
   if(painted){
    float fleck=smoothstep(.116,.413,.724*lumps.r+.189*dust.z+.456*chip.b);
    float spray=splash*max(amount,rain*.26)*(.47+fleck*2.814)*detail;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.376,.362,.342),spray);
   }
   float dirt=clamp(.16-.31*cloud.g+.197*dust.x+.181*chip.g+splash*2.,.0,1.);
   vec3 powder=mix(vec3(.801,.853,.896),vec3(.378,.336,.282),dirt*.66);
   powder*=.971+.132*lumps.g+.124*chip.y+.162*cloud.x;
   diffuseColor.rgb=mix(diffuseColor.rgb,powder,snowLayer);
   #ifdef AUTO_PANE
    // The far side of a parked car cannot show through a solid crust.
    if(!gl_FrontFacing)diffuseColor.a*=1.-(1.-heat)*smoothstep(.36,.611,amount);
    else diffuseColor.a=mix(diffuseColor.a,.987,snowLayer);
   #endif
   float water=max(rain,smoothstep(.02,.21,amount)*.409);
   drizzle=water*(1.-snowLayer)*(1.-.544*bladeEdge);
   facets=detail*((.177*lumps+.089*chip)*snowLayer+chip*.033*drizzle);
   if(painted)diffuseColor.rgb*=1.-.136*drizzle;
   if(pane&&detail>.001){
    // Break up wet glass with a mixture of fixed beads and runnels.
    vec3 bead=texture2D(fleetDither,st*vec2(.268,.051)+seed+vec2(0.,.014*fleetClock)).rgb;
    float streak=smoothstep(.674,.934,bead.x+.236*chip.g);
    diffuseColor.rgb+=vec3(.098,.118,.14)*streak*drizzle*detail;
   }
  }
 }
`

export function finishWeather(shader){
 Object.assign(shader.uniforms,{fleetDither:air.bdNoise,fleetClock:air.bdTime})
 shader.vertexShader=shared+header+shader.vertexShader.replace('#include <begin_vertex>',contour+'\n#include <begin_vertex>')
 shader.fragmentShader=shared+fragment+shader.fragmentShader
  .replace('#include <roughnessmap_fragment>',frost+'\n#include <roughnessmap_fragment>')
  .replace('#include <normal_fragment_begin>',`
   if(finishTag==-9.)roughnessFactor*=1.-.36*max(amount,rain);
   if(pane||painted)roughnessFactor=mix(roughnessFactor,pane?.086:.137,.791*drizzle);
   roughnessFactor=mix(roughnessFactor,.867,snowLayer);
   metalnessFactor*=1.-snowLayer;
   #include <normal_fragment_begin>
   normal=normalize(normal+mat3(viewMatrix)*facets);
  `)
}
