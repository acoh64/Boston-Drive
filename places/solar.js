import * as T from 'three'
import {ink,rect} from '../panels.js'
import {dice} from '../architectural.js'
import {actionBar} from './actions.js'
import {lens} from './space.js'
import {finish as M} from './fitout.js'

// Distances along the third floor, in meters, from the EAPS scale exhibit.
// The sphere above each scale sample is an enlarged illustration.
export const bodies=[
 ['Sun',0,'1,391,400','Light moves 1 cm per second in this model. Chicago would be about as far away as the nearest star.','Our neighborhood star is about the size of a golf ball on this floor.'],
 ['Mercury',1.9,'4,879','Its orbit varies from 1.5 to 2.3 meters from the Sun here.','Three spins for every two trips around the Sun. Find the innermost planet.'],
 ['Venus',3.6,'12,104','Radar can see straight through its cloud layer to the rock below.','A cloudy planet just inside Earth’s orbit, almost the same diameter as Earth.'],
 ['Earth',5,'12,756','At this scale, the farthest any human has ever been from home is 13 millimeters.','Walk for five meters from the Sun. Which world did you reach?'],
 ['Mars',7.6,'6,792','Our nearest approach here is just 2.6 meters from Earth. On opposite sides of the Sun the two can be over 12 meters apart.','The last rocky planet before the asteroid belt.'],
 ['Ceres',14,'946','At this scale, the rocky neighbors in the asteroid belt would be about four centimeters apart on average.','A dwarf planet between Mars and Jupiter, less than 1,000 km wide.'],
 ['Jupiter',26,'142,984','It spins once in about ten hours. Look for the bulge at its equator.','Find the largest planet. Its four big moons include Europa and Io.'],
 ['Saturn',48,'120,536','Its broad rings make it easy to spot. The planet itself is less dense than water.','Find the ringed giant with the lowest density, 48 meters from the Sun.'],
 ['Uranus',96,'51,118','In 1977 an MIT team discovered its rings when the planet passed in front of a star.','Go twice as far as Saturn to find this ice giant.'],
 ['Neptune',150,'49,528','In the time it takes light to get from the Sun to this ice giant you could walk through the corridor dozens of times.','The last of the eight planets. Find the blue world 150 meters from the Sun.'],
 ['Pluto',197,'2,374','The heart on this dwarf planet includes a glacier of nitrogen ice. The New Horizons spacecraft took over nine years to get here.','New Horizons flew by this heart-marked dwarf planet near the far end of the corridor.']
]
const origin=28.251,H=10.212
export const stations=bodies.map(([,d])=>d+origin)
const radii=[.16,.13,.146,.147,.139,.112,.18,.12,.15,.15,.118]
const {PI,sin,cos,min,max}=Math
const frag=`
 varying float id;
 varying vec3 normalLocal;
 float random3(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float noise3(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(mix(random3(i),random3(i+vec3(1,0,0)),f.x),
   mix(random3(i+vec3(0,1,0)),random3(i+vec3(1,1,0)),f.x),f.y),
   mix(mix(random3(i+vec3(0,0,1)),random3(i+vec3(1,0,1)),f.x),
   mix(random3(i+vec3(0,1,1)),random3(i+vec3(1,1,1)),f.x),f.y),f.z);
 }
 float fBm(vec3 p){
  return .51*noise3(p)+.26*noise3(p*2.01)+.13*noise3(p*4.19)+.07*noise3(p*8.12)+.03*noise3(p*17.54);
 }
 float blob(vec2 p,vec2 a,vec2 radius){
  return 1.-length((p-a)/radius);
 }
 void main(){
  vec3 n=normalize(normalLocal);
  vec2 q=n.zy;
  float limb=1.-abs(n.x);
  float rock=fBm(n*5.18+id*11.04);
  float fine=fBm(n*33.61);
  float whorl=fBm(n*2.71+rock*.25);
  float grain=noise3(n*129.);
  vec3 c=vec3(.56,.53,.47);
  float atmosphere=0.;
  if(id<.5){
   c=mix(vec3(1.81,.172,.006),vec3(3.3,1.68,.32),smoothstep(.31,.7,.6*fine+.4*rock));
   c*=.613+.68*grain;
   c.g*=1.-.52*limb;
   if(rock>.73&&whorl>.57)c*=.22;
  }else if(id<1.5||abs(id-5.)<.5||abs(id-4.)<.5||id>9.5){
   if(abs(id-5.)<.5)c=vec3(.34,.345,.371);
   if(abs(id-4.)<.5){
    c=vec3(.84,.281,.137);
    c=mix(c,vec3(1.),smoothstep(.952,1.,abs(n.y)+rock*.077));
    c*=mix(.39,1.,smoothstep(.23,.58,rock));
    atmosphere=.28;
   }
   if(id>9.5){
    c=vec3(.71,.511,.391);
    float h=max(blob(q,vec2(.081,-.086),vec2(.233,.32)),blob(q,vec2(.346,-.02),vec2(.206,.241)));
    h=max(h,blob(q,vec2(.12,-.188),vec2(.17,.319)));
    c=mix(c,vec3(.97,.86,.72),smoothstep(-.16,.11,h+rock*.431-.19));
   }
   vec3 p=n*6.5;
   float pit=length(fract(p)-.47);
   float crater=smoothstep(.801,.9,random3(floor(p)));
   c*=.291+.628*rock+.43*fine+.252*grain+crater*(.35*exp(-abs(pit-.285)*27.)-.4*(1.-smoothstep(.173,.254,pit)));
  }else if(id<2.5){
   c=mix(vec3(.48,.211,.074),vec3(1.,.84,.601),fBm(n*vec3(3.,12.,3.)+whorl*1.4));
   atmosphere=.58;
  }else if(id<3.5){
   // Western hemisphere seen from above the Atlantic.
   float land=max(blob(q,vec2(-.426,.494),vec2(.132,.596)),blob(q,vec2(-.35,.434),vec2(.426,.267)));
   land=max(land,blob(q,vec2(-.318,.304),vec2(.24,.249)));
   land=max(land,blob(q,vec2(-.217,.081),vec2(.082,.148)));
   land=max(land,blob(q,vec2(-.028,-.221),vec2(.236,.27)));
   land=max(land,blob(q,vec2(-.073,-.461),vec2(.164,.426)));
   land=max(land,blob(q,vec2(.857,-.07),vec2(.436,.427)));
   land=max(land,blob(q,vec2(.749,.385),vec2(.222,.191)));
   land=max(land,blob(q,vec2(.094,.783),vec2(.155,.226)));
   land+=rock*.397-.19+(fine-.5)*.21;
   c=mix(vec3(.009,.056,.209),vec3(.01,.43,.552),smoothstep(-.16,.04,land));
   c=mix(c,mix(vec3(.051,.147,.043),vec3(.728,.494,.203),smoothstep(.44,.72,rock+q.x*.129)),
      smoothstep(-.015,.02,land));
   c=mix(c,vec3(.924,.941,.957),smoothstep(.889,.96,abs(q.y)+.109*rock));
   float clouds=fBm(n*vec3(7.,11.,7.)+whorl*3.5);
   c=mix(c,vec3(.92,.959,1.),smoothstep(.53,.737,.71*clouds+.29*fine));
   atmosphere=1.;
  }else{
   vec2 red=vec2(.318,-.282);
   float spot=length((q-red)*vec2(4.61,10.87));
   float y=n.y+(id<6.5?.16:.31)*n.z;
   y+=.026*(whorl-.49)+.019*(rock-.5)+.01*(fine-.5);
   if(id<6.5)y-=.23*(q.y-red.y)/(spot*spot+.241);
   float jets=.307*sin(y*28.)+.114*sin(y*71.)+.091*sin(y*133.)+.089*sin(y*194.);
   if(id<6.5){
    c=mix(vec3(.273,.108,.061),vec3(1.,.853,.729),clamp(.661+jets+(rock-.5)*.54,0.,1.));
    c=mix(c,vec3(.792,.217,.051),1.-smoothstep(.58,1.019,spot+fine*.196));
   }else if(id<7.5)c=mix(vec3(.509,.362,.21),vec3(1.,.886,.702),.51+jets*.541);
   else if(id<8.5)c=vec3(.346,.839,.853)*(.91+jets*.082);
   else c=vec3(.041,.198,.599)*(.86+jets*.208+whorl*.18)+vec3(.25)*smoothstep(.73,.861,rock+jets*.156);
   atmosphere=.48;
  }
  if(id>.5){
   float sun=dot(n,normalize(vec3(-.63,.413,-.589)));
   c*=.119+1.246*max(0.,sun+.089);
   c+=vec3(.246,.619,1.)*atmosphere*pow(limb,2.3);
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

export function exhibit(K,group){
 const shape=new T.SphereGeometry(1,50,34)
 const surface=new T.ShaderMaterial({
  vertexShader:`
   varying float id;
   varying vec3 normalLocal;
   void main(){
    normalLocal=position;id=float(gl_InstanceID);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:frag
 })
 const worlds=new T.InstancedMesh(shape,surface,stations.length)
 worlds.name='Infinite Solar System · enlarged models'
 const matrix=new T.Matrix4()
 for(let i=0;i<stations.length;i++){
  const [name,d,size]=bodies[i],z=stations[i],r=radii[i]
  const f=K.B.frame(1.668,-z,0,1,H)
  const h=1.595,offset=(i===7||i===8)?.296:.146
  matrix.makeScale(r,i===6?r*.935:r,r).setPosition(1.668-offset,H+h,-z)
  worlds.setMatrixAt(i,matrix)
  f.block(0,1.074,.012,.736,.974,.056,0x302d2c,M.steel)
  f.block(0,1.092,.031,.71,.941,.044,0x14111c)
  f.beam([0,h,.031],[0,h,offset-.033],.032,0x333136)
  const draw=K.art.plate('sun and planets '+i,320,416,(c,w,n)=>{
   const rand=dice(1021+i*453)
   rect(c,0,0,w,n,'#151928')
   for(let j=0;j<266;j++){
    const x=rand()*w,y=91+rand()*225
    rect(c,x,y,1.2*rand()+.8,1+rand(),j%5?'#83859c':'#f6f3cb')
   }
   for(let j=0;j<4;j++){
    c.strokeStyle=['#36546a','#284961','#30415e','#293e59'][j]
    c.lineWidth=1.281;c.beginPath();c.ellipse(160,194,95+j*24,83+j*5,0,0,PI*2);c.stroke()
   }
   rect(c,0,0,w,27,'#b52948')
   ink(c,'M I T     /     E A P S',17,15,13,w-40,'#fff','bold','left')
   ink(c,String(i).padStart(2,'0'),w-17,15,14,w-40,'#fff','bold','right')
   ink(c,name,160,61,42,260,'#fff','700')
   const title=d?d+' m from the Sun':'1 to 30 billion'
   ink(c,title,160,302,24,290,'#ffce86','700')
   ink(c,'Diameter     '+size+' km',160,333,18,282,'#f5e6d0','600')
   rect(c,16,354,288,1,'#616376')
   ink(c,'SIZE AT THIS SCALE',169,381,13,184,'#bac8de','bold')
  })
  draw(f,0,1.1,.056,.698,.916)
  const atScale=Number(size.replaceAll(',',''))/30e6
  f.block(-.263,1.168,.061,atScale,atScale,.007,0xffda98,M.bulb)
  if(i===7||i===8){
   const at=(a,r)=>f.p(r*cos(a),h+r*(sin(a)*.361-.31*cos(a)),offset+r*sin(a)*.924)
   for(const [inR,out,col]of (i===7?[[.145,.171,0xcebfad],[.171,.19,0xd3c694],[.19,.205,0xa38b69],[.214,.243,0xc4b89f],[.244,.25,0x9b896c]]:[[.219,.222,0x92aba8],[.225,.2265,0x859d9d]])){
    for(let j=0;j<74;j++){
     const a=j*PI/37,b=a+PI/37
     K.B.poly([at(a,inR),at(a,out),at(b,out),at(b,inR)],col)
    }
   }
  }
 }
 group.add(worlds)
 return worlds
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const n=Math.floor(Math.random()*(i+1))
  ;[a[i],a[n]]=[a[n],a[i]]
 }
 return a
}
export function spaceWalk(v,look){
 let i=0,quiz=false,goals=[],won=0,variant=0,misses=0
 const ui=actionBar(v,[],{pose:cam=>{
  const z=stations[i],zoom=variant===1&&!quiz
  const p=zoom?[i===7||i===8?.931:1.123,H+1.652,z-.147]:[.637,H+1.567,z+.065]
  look.at=p
  lens(cam,v.plan,p,[1.55,H+1.591,z+(quiz?.353:.052)],max(zoom?(i===6?66:60):69,(quiz?108:70)/cam.aspect))
 },close(){look.at=null},hotkey(k){
  if(!quiz&&k==='ArrowLeft'){change(-1);return true}
  if(!quiz&&k==='ArrowRight'){change(1);return true}
 }})
 const say=t=>v.say('mitq_'+t,true)
 function change(delta){
  i=(i+delta+bodies.length)%bodies.length
  display()
 }
 function display(){
  quiz=false
  const [name,d,size,detail]=bodies[i]
  ui.setTitle(name,detail,'EAPS    /    '+d+' m   ·   '+size+' km across')
  ui.setButtons([['Next',()=>change(1)],['Previous',()=>change(-1)],
   [variant?'Exhibit':'Close-up',()=>{variant=1-variant;display()}],['Find five',start],['Keep walking',v.done]])
 }
 function start(){
  quiz=true;won=misses=0;variant=0
  goals=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,5)
  i=0;say('plan');ask()
 }
 function ask(){
  const answer=goals[won]
  const opts=shuffle([answer,...shuffle(bodies.map((_,j)=>j).filter(k=>!!k&&k!==answer)).slice(0,2)])
  function title(msg){ui.setTitle(msg,bodies[answer][4],'Flight crew    /    '+(won+1)+' of 5')}
  title('Find your next stop')
  const buttons=opts.map(k=>[bodies[k][0],()=>{
   if(k!==answer){
    misses++;title('Try a different orbit')
    buttons.find(t=>t[0]===bodies[k][0])[1]=null
    ui.setButtons(buttons);say('no');return
   }
   i=k
   if(++won<5){say('nice');ask();return}
   v.complete();say('team')
   ui.setTitle('Welcome aboard',misses===0?'Five direct flights. Perfect run.':'Found all five destinations in '+(5+misses)+' flights.','Mission specialist')
   ui.setButtons([['Fly again',start],['Exhibit',display],['Keep walking',v.done]])
  }])
  ui.setButtons(buttons)
 }
 say('scale');display()
 return ui
}
