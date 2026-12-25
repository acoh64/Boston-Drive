import * as T from 'three'
import {actionBar} from './actions.js'
import {lens} from './space.js'
import {serving,moveable} from './food.js'
import {finish as M} from './fitout.js'
import {emberBed} from './saloon.js'
import {dice} from '../architectural.js'

const {PI,sin,cos,max,min,abs,exp,round}=Math
const white=0xfaf0da,steel=0xc2bcb4,black=0x272322
const skewers=['Lamb','Sausage','Lamb']
const speeds=[.19,.271,.155]
const color=0x753419
function skewer(i){
 const m=serving('Steel skewer · '+skewers[i],8014+6315*i),{rand,f,loft,oval}=m
 f.beam([0,0,-245],[0,0,396],3.88,steel,7)
 function ring(t){return [27*sin(t),0,418-32*cos(t)]}
 for(let j=0;j<17;j++)f.beam(ring(j*2*PI/17),ring((j+1)*2*PI/17),3.68,steel,6)
 for(let k=0;k<3;k++)f.beam([0,0,308+k*17],[0,0,319+k*17],5.81,black,7)
 for(let j=0;j<(i===1?3:8);j++){
  const z=i===1?-106+j*115:-157+j*45
  const a=rand()*6.28,b=rand()*5-2.5
  if(i===1){
   const rings=[]
   for(let k=0;k<=18;k++){
    const u=k/18,s=sin(u*PI),r=20.673*min(1,s**.483*1.518)
    rings.push([s*4.521,b*s,z-57+u*114,r,r*.946,k%4?0xc96734:0x904024])
   }
   loft('z',rings,0xb0572b,15)
   for(let k=0;k<149;k++){
    const u=rand()*6.283
    oval(4+20*cos(u),b+19*sin(u),z+rand()*78-39,1.246,.95,2.176,k%4?0x823a23:0xe29a55,4,3)
   }
  }else{
   const w=22.1+rand()*6.06,k=17+rand()*5.946
   const piece=[]
   for(const s of [-1,-.816,-.322,.556,.837,1]){
    const r=1-s**8*.75
    piece.push([b+4*sin(a*s),3*cos(s*a),z+k*s,r*w,r*w*(.82+.39*rand()),rand()>.5?0x9d4b2b:0x873b18])
   }
   loft('z',piece,color,10)
   for(let j=0;j<78;j++){
    const u=rand()*6.283,r=w*.853
    oval(b+r*cos(u),r*sin(u),z+rand()*k*1.396-.698*k,3.481+rand()*2.832,4.314,4.236,[0xa3512b,0xc8734b,0x5c2d16,0x7b3318,0x66311f,0x472511][j%6],5,3)
   }
  }
 }
 const root=m.finish(),mat=root.children[0].material
 const sides={value:new T.Vector2(.781,.71)}
 mat.uniforms.brown=sides
 mat.fragmentShader='uniform vec2 brown;\n'+mat.fragmentShader.replace('gl_FragColor=vec4(color,1.);',`
  if(p.z<237.&&length(p.xy)>6.){
    float d=mix(brown.x,brown.y,smoothstep(-.37,.37,p.y/24.));
    color=mix(vec3(.726,.287,.218)*(.685+s*.58)+color*.347,color,smoothstep(.16,.977,d));
    color*=1.-.96*smoothstep(1.+s*.5,1.382+s*.3,d);
    color+=vec3(1.,.231,.024)*(.081+.074*grain)*max(0.,-N.y);
  }
  gl_FragColor=vec4(color,1.);`)
 return {root,sides,i}
}
function smoke(group,x,y,d){
 const n=81,geo=new T.BufferGeometry(),A=new Float32Array(3*n)
 const rand=dice(574)
 for(let j=0;j<n;j++){A[3*j]=rand()-.5;A[3*j+1]=rand();A[3*j+2]=rand()-.5}
 geo.setAttribute('position',new T.BufferAttribute(A,3))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{tick:{value:0}},
  vertexShader:`
   uniform float tick;varying float opacity;
   void main(){
    float t=fract(position.y+tick*(.247+.144*position.z));
    float u=position.x*31.+tick*2.4;
    vec3 a=vec3(position.x*.814+.093*t*sin(u),t*.942,.33*position.z+.125*t*cos(u));
    vec4 view=modelViewMatrix*vec4(a,1.);
    opacity=.034*(.97-abs(2.*t-1.));
    gl_PointSize=clamp((.078+.317*t)*582./max(.18,-view.z),1.,123.);
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   varying float opacity;
   void main(){gl_FragColor=vec4(.81,.79,.74,max(0.,opacity)*(1.-smoothstep(.061,.481,length(gl_PointCoord-.5))));}
  `})
 const m=new T.Points(geo,mat)
 m.position.set(x,y,-d);group.add(m)
 return t=>{mat.uniforms.tick.value=t}
}

// The grill faces the length of the bar. The hood, the cooking surface,
// the heat of the three strips and the skewer animation use the same frame.
export function charcoal(v,K,x,d){
 const {B,lamp,shadow}=K,f=B.frame(x,-d,-1,0),height=1.054
 f.block(0,0,-.091,2.061,height-.062,.817,0x8a4c35,M.brick)
 f.block(0,height-.109,-.06,2.143,.088,.91,steel,M.steel)
 f.block(0,height-.041,-.012,1.231,.031,.573,black,M.griddle)
 f.block(0,height-.11,.303,1.28,.156,.069,0x54534f,M.steel)
 f.block(0,height-.064,-.268,1.28,.117,.064,0x424239,M.steel)
 for(let i=-16;i<=16;i++){
  const X=i*.037
  f.beam([X,height+.049,-.267],[X,height+.047,.298],.0043,0x28221d,5)
 }
 emberBed(B,f,0,height-.017,0,1.138,.456,716)
 f.block(0,height-.028,-.477,2.074,1.173,.034,0x817064,M.griddle)
 f.block(0,1.11,-.431,1.321,.062,.093,black)
 f.block(0,1.831,-.388,1.788,.057,.169,steel,M.steel)
 for(const k of [-1,1]){
  f.block(k*.663,height-.056,-.073,.082,.223,.676,0xb3b3ac,M.steel)
  f.block(k*.994,height-.016,-.118,.074,1.178,.769,0xdac5a9,M.tile)
  f.block(k*.974,1.227,.211,.081,.776,.079,steel,M.chrome)
  f.block(k*.751,1.443,-.391,.054,.417,.053,0x484237)
  f.lathe(k*.751,-.39,[[.028,1.311],[.049,1.341],[.045,1.504],[.011,1.543]],0x323132,7)
 }
 f.block(0,2.024,-.087,2.235,.46,1.257,steel,M.steel)
 f.block(0,2.463,-.183,1.184,.633,.724,0x535454,M.griddle)
 f.block(0,2.022,.514,2.292,.031,.117,0x37312c,M.steel)
 f.block(0,2.046,.538,2.307,.047,.086,0xccccbd,M.chrome)
 f.block(0,2.011,-.087,2.135,.029,1.071,black)
 for(let j=0;j<34;j++)f.block((j-16.5)*.061,1.991,-.129,.019,.025,.817,0x867660,M.griddle)
 f.block(0,2.368,.575,1.66,.062,.026,0x484442)
 for(let j=-1;j<=1;j++){
  f.lathe(j*.736,.321,[[.081,2.031],[.075,1.987],[.056,1.971,white,M.bulb],[0,1.961,white,M.bulb]],steel,10,M.chrome)
  lamp(x+j*.528,1.963,d+.322,.349)
 }
 for(let i=0;i<16;i++){
  const y=height-.011+i*.011
  f.lathe(.853,.156,[[.043,y],[.126,y+.024],[.121,y+.027],[.068,y+.011],[0,y+.011]],white,15,M.enamel)
 }
 for(let i=0;i<8;i++){
  const z=-.214+i*.041
  f.beam([.712,1.242,z],[.923,1.247,z],.0044,steel,5)
 }
 f.lathe(-.815,.174,[[.128,1.029],[.138,1.205],[.143,1.226],[.138,1.232],[.129,1.219],[0,1.189]],0xbfbebe,20,M.steel)
 for(let j=0;j<32;j++){
  const u=j*4.379
  const a=-.815+.092*sin(u*.414),b=.174+.065*cos(u)
  f.beam([a-.021,1.216,b],[a+.019,1.211+.021*cos(u*.76),b+.026],.011,j%2?0xddaf3d:0xa4651e,6)
 }
 shadow(x,d,2.259,1.053,.708)
 const smokeTime=smoke(v.group,x,height+.104,d)
 const A=[0,1,2].map(i=>{
  const s=skewer(i)
  const q=moveable(v.group,new T.Group(),x+.349*(1-i),height+.081,-d,PI)
  q.add(s.root)
  return s
 })
 let playing=false
 function step(dt,t){
  smokeTime(t)
  if(playing)return
  for(const q of A)q.root.rotation.z=.254*sin(t*1.688+3.657*q.i)
 }
 function open(){
  playing=true
  let running=false,ui,clock=0
  const pose=cam=>lens(cam,v.plan,[x,1.772,d+1.127],[x,1.113,d+.091],max(48,69/cam.aspect))
  function reset(){
   running=false;clock=0
   for(const q of A){
    q.sides.value.set(0,0);q.turn=0;q.goal=0;q.prev=''
    q.root.rotation.z=0;q.root.position.set(0,0,0)
    q.sec=-1
   }
   ui=actionBar(v,[['Start grilling   ·   Space',start]],{label:'Work the grill',tag:'Chelsea Street   /   Barbecue',detail:'Use 1, 2 or 3 to turn each skewer at 100%, then press it again to lift the other side at 100%. Green lasts from 85% to 115%.'})
  }
  function start(){
   running=true;v.say('joey_grill',true)
   ui.setTitle('Turn, then lift','Use 1, 2 or 3 in the green window. Aim for 100% on both sides.','Grill   ·   0 / 3 off the fire')
   ui.setButtons(A.map((q,i)=>[skewers[i],activate]))
   for(const q of A){
    const b=ui.row.children[q.i],g=document.createElement('span')
    b.classList.add('skewer')
    q.label=b.lastChild
    g.className='cookGauge'
    g.style.setProperty('--ready','59%')
    g.style.setProperty('--end','79.86%')
    q.needle=document.createElement('i')
    g.append(q.needle);b.append(g)
   }
   tick(.001)
  }
  function activate(i){
   if(!running)return
   const q=A[i]
   if(q.turn>=2)return
   v.sound.rush(3172,1.24,.331,.397,0,i*.53-.53)
   if(++q.turn===1)q.goal=PI
   else{
    ui.row.children[i].disabled=true;q.sec=clock
    const n=A.filter(a=>a.turn===2).length
    ui.setTitle('Turn, then lift','Use 1, 2 or 3 in the green window. Aim for 100% on both sides.','Grill   ·   '+n+' / 3 off the fire')
    if(n===3)finish()
   }
  }
  function tick(dt){
   if(!running)return
   clock+=dt
   if(clock%.213<dt)v.sound.rush(2366+sin(clock*7.717)*1129,1.941,.081,.376)
   for(const q of A){
    const i=q.i
    q.root.rotation.z+=(q.goal-q.root.rotation.z)*(1-exp(-dt*13))
    if(q.turn===2){
     const h=min(1,(clock-q.sec)*3.214)
     q.root.position.y=.163*h
     q.root.position.z=.156*h
     q.label.textContent=skewers[i]+'   /   Off'
     continue
    }
    const field=q.turn===1?'y':'x',prev=q.sides.value[field]
    const a=q.sides.value[field]=prev+dt*speeds[i]
    if(prev<.85&&a>=.85)v.sound.tone(763+238*i,.104,.344,0,832+194*i,'sine',i*.628-.628)
    const stage=a>1.15?'Burning':q.turn?'Lift':'Turn'
    const s=skewers[i]+'   ·   '+stage+' '+round(a*100)+'%'
    if(q.prev!==s){
     q.label.textContent=q.prev=s
     q.needle.style.left=min(100,a*100/1.44)+'%'
     ui.row.children[i].classList.toggle('onTarget',a>=.85&&a<=1.15)
    }
    if(a>1.479)activate(i)
   }
  }
  function finish(){
   let best=0,high=0,low=0,sum=0
   for(const q of A)for(const a of q.sides.value.toArray()){
    if(a<.85)low++
    else if(a>1.15)high++
    else best++
    sum+=max(0,1-abs(a-1)*2.77)
   }
   running=false
   const win=best===6
   if(win){v.complete();v.sound.bell();v.say('joey_good',true)}
   else if(high)v.say('joey_burn',true)
   ui=actionBar(v,[['Another round',reset],['Order pizza',()=>v.walk('order')],['Head back',v.done]],{label:win?'Ready for the table':'Try another batch',
    detail:best+' just right   ·   '+high+' burnt   ·   '+low+' underdone',tag:round(sum*100)+' / 600 points   ·   Both sides of each skewer'})
  }
  reset()
  return {pose,step:tick,key(...args){ui.key(...args)},close(){
   playing=false
   for(const q of A){q.sides.value.set(.781,.71);q.root.position.set(0,0,0)}
  }}
 }
 return {open,step}
}
