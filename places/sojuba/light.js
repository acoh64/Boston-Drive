import * as T from 'three'
import {fitout,finish as M} from '../fitout.js'
import {height as H} from './plan.js'

// Vary the local illumination with the program and reflected mirror-ball
// flecks. The rest of the city keeps its own atmosphere, day and night.
export function lounge(group){
 const K=fitout(group,[-10.99,10.975,.095,20.13,H],{
  warm:0xffcb9e,grid:.718,res:256,sheet:1536,pack:true,exposure:.947,
  probe:[.876,1.69,-8.44],windows:[1.26,.021,0,.032]})
 K.uniforms.tempo={value:new T.Vector2()}
 K.uniforms.emphasis={value:new T.Color(0xff3176)}
 K.opaque.fragmentShader='uniform vec2 tempo;uniform vec3 emphasis;\n'+K.opaque.fragmentShader
  .replace('vec3(.342,.328,.319)','vec3(.148,.151,.204)')
  .replace('if(glow>0.)',`
   float t=tempo.x;
   vec3 sign=vec3(6.976,1.97,-19.843)-p;
   vec3 couch=sign+vec3(0.,1.028,.028);
   float glowA=1./(.52+dot(sign,sign)),glowB=1./(.63+dot(couch,couch));
   float pink=.4+.39*cos(.26*t)+.05*sin(t*.624);
   vec3 video=mix(vec3(.128,.412,1.),vec3(1.,.098,.514),pink);
   float edgeLight=1./(.87+pow(abs(p.x+5.95),1.54)+pow(abs(p.y-2.577),2.)+.05*pow(abs(p.z+9.891),2.));
   float blue=1./(.832+pow(abs(p.x+4.922),2.)+pow(abs(p.y-.326),2.)+.001*pow(abs(p.z+9.891),2.));
   vec3 bounceLight=video*edgeLight*3.233+vec3(.039,.22,1.)*blue*1.296;
   bounceLight+=glowA*2.14*emphasis+glowB*vec3(.127,1.,.561)*1.22;
   vec2 rr=vec2(.184*sin(t*.355),.118*cos(t*.342));
   vec3 src=vec3(.776,4.42,-8.486)-p;
   float a=length(src);vec3 dir=src/max(a,.01);
   vec2 beads=vec2(atan(dir.x,dir.z)*4.46+t*.328,dir.y*18.+sin(dir.z*3.+t*.53)+rr.y);
   float strength=pow(.15+.85*fleck(floor(beads)*11.36),1.694);
   float fleckLight=(1.-smoothstep(.017,.085+.025*a,length(fract(beads)-.5)))*strength;
   float disco=(1.-smoothstep(4.,10.,a))*fleckLight*max(dot(dir,N),.0);
   vec3 splash=mix(vec3(.039,.646,.67),video,.56+.32*cos(dir.x*4.+t*.517));
   rgb+=ao*(.017+base)*(bounceLight+(1.13+tempo.y*.038)*splash*disco*2.379);
   // Broad, rough reflections below the TV wall and the neon sofa.
   if(N.y>.55&&p.y<.054){
    vec3 r=p+reflection*(3.384-p.y)/max(reflection.y,.051);
    vec2 e=abs(vec2(r.x+6.,r.z+9.88));
    float scatter=(.16+.072*noise)*exp(-.36*e.x*e.x-.017*e.y*e.y);
    rgb+=ao*scatter*video*(.425+.575*night);
   }
   if(glow>0.)`)
 return K
}

const coal=0x242028
export function rig(K){
 const {f,B}=K
 const {block,beam}=f
 block(0,H,-10.177,22.16,.144,20.91,0x29252c,M.felt)
 for(let j=0;j<13;j++){
  const z=-.975-j*1.534
  block(0,H-.277,z,22.04,.29,.113,coal,M.steel)
  block(0,H-.296,z,22.065,.034,.215,0x383338,M.steel)
 }
 for(const x of [-9.57,-3.713,2.874,6.592,9.99]){
  block(x,H-.512,-9.812,.162,.337,19.181,0x2b2933,M.steel)
  block(x,H-.554,-9.812,.334,.067,19.231,0x302a37,M.steel)
 }
 for(const [x,y,w] of [[-4.427,4.932,.291],[1.928,5.025,.284],[1.44,5.07,.127],
   [5.194,5.087,.33],[8.862,5.038,.153],[-2.56,5.112,.071]]){
  beam([x,y,-.36],[x,y,-20.02],w,0x504958,14)
  for(let j=0;j<10;j++){
   const d=-1.165-1.944*j
   beam([x,y,d],[x,y,d-.057],w+.019,0x73676b,14)
   block(x,y,d,.044,H-y,.037,coal,M.steel)
  }
 }
 for(const x of [-6.036,-1.237,4.597,9.536]){
  const y=4.847
  block(x,y,-9.989,.096,.095,18.966,0x18171a,M.steel)
  for(let j=0;j<13;j++){
   const d=-(.917+j*1.453),accent=j%5===3
   block(x,y-.154,d,.033,.161,.031,0x322f36)
   f.lathe(x,d,[[.088,y-.094],[.099,y-.252],[.092,y-.289],[.081,y-.289],
    [.064,y-.267,0xac9371,M.steel],[.055,y-.26,0xfee9c2,M.bulb],[0,y-.26,0xffe4b5,M.bulb]],coal,10)
   if(j%3===1)K.lamp(x,3.007,-d,accent?2.411:1.988)
  }
 }
 // Ballroom truss below the high, open beam ceiling.
 const z=-8.486,x=.776,y=4.422
 for(const h of [4.84,5.072])for(const r of [-.117,.117])
  beam([-4.048,h,z+r],[5.812,h,z+r],.026,0x746770,8)
 for(let j=0;j<21;j++)for(const s of [-1,1]){
  const u=-4.046+.464*j
  beam([u,4.84,z+s*.117],[u+.216,5.072,z+s*.117],.012,0x7b7177)
  beam([u+.216,5.072,z+s*.117],[u+.464,4.84,z+s*.117],.012,0x7b7177)
 }
 for(const r of [-3.706,-2.323,.18,2.124,3.877,5.45]){
  block(r,4.701,z,.231,.146,.302,coal)
  block(r,4.536,z,.178,.219,.182,coal)
  f.lathe(r,z,[[0,4.428],[.098,4.428],[.113,4.467,coal,M.steel],[.114,4.582,coal,M.steel]],0xe8cbff,10,M.bulb)
 }
 block(x,y,z,.04,.471,.04,0x28262a)
 const dot=(a,b)=>[x+.248*Math.cos(b)*Math.cos(a),y+.248*Math.sin(b),z+.248*Math.cos(b)*Math.sin(a)]
 for(let k=-8;k<8;k++)for(let j=0;j<32;j++){
  const a=j*Math.PI/16,b=k*Math.PI/16,A=a+.195,C=b+.195
  const glint=Math.sin(k*2.612+j*28.43)
  B.poly([dot(a,b),dot(A,b),dot(A,C),dot(a,C)],glint>.93?0xcddfff:glint>.117?0xb9c4df:0x766686,glint>.93?M.bulb:M.chrome)
 }
}
