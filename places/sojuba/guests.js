import {crowd} from '../../crowd/render.js'
import {extras} from '../../crowd/body.js'
import {dresser} from '../../pedestrians.js'
import {booths,highTops} from './plan.js'
import {dice} from '../../architectural.js'

const {sin,cos,hypot,PI,max,min}=Math

function shade(mat){
 const apply=mat.onBeforeCompile
 mat.onBeforeCompile=(s,r)=>{
  apply.call(mat,s,r)
  s.vertexShader='varying vec3 localGuest;\n'+s.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\n localGuest=(instanceMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 localGuest;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 pos=localGuest;
    float wash=clamp(1.-abs(pos.x+5.)*.161,0.,1.);
    float floorAO=mix(.61,1.,smoothstep(.276,1.081,pos.y));
    float front=clamp(1.-abs(pos.z)*.263,.0,1.);
    outgoingLight=outgoingLight*(.076+.248*front)+diffuseColor.rgb*floorAO*(
     vec3(.316,.211,.181)+wash*vec3(.164,.093,.418)+
     vec3(.4,.211,.18)*smoothstep(1.221,1.83,pos.y));
    #include <opaque_fragment>`)
 }
 mat.customProgramCacheKey=()=> 'Fenway video wall spill'
}
export function guests(v,K){
 const rng=dice(1392),people=[]
 function add(x,d,yaw,seat=0,role='guest'){
  const staff=role==='bar'||role==='host'||role==='server'
  const p={...dresser(rng),x,z:-d,yaw,role,seated:!!seat,motion:0,hat:.31+.67*rng(),home:d,
   pause:1,phase:2*PI*rng(),alpha:1,phone:!staff&&rng()>.818,bag:false,shades:false,
   react:0,range:2,scarf:false,lean:seat?.095:.028,scale:.891+.147*rng()}
  if(staff)Object.assign(p,{jacket:0x252128,pants:0x231f29,accent:0xc43d5f,style:.728})
  if(role==='friend')Object.assign(p,x<7?
   {jacket:0xe8c176,pants:0x28374b,hair:0x6c3524,hat:.41,style:.177,scale:1.021,phone:false}:
   {jacket:0xa02e47,pants:0x342639,hat:.89,style:.537,scale:1.064,phone:false,beard:true})
  p.base=seat?seat-.443*p.scale:0
  people.push(p)
  if(!staff)K.shadow(x,d,.416,.475,.552,.181)
 }
 add(5.541,3.596,1.635,0,'host')
 for(const d of [5.872,10.491,14.967])add(-6.66,d,1.482,0,'bar')
 for(const j of [0,1,2,4,5,7])add(-4.839,5.199+1.275*j,-1.58+sin(j)*.126,.781)
 for(const [i,[x,d]] of highTops.entries()){
  if(i===0||i===6)continue
  for(const s of [-1,1]){
   if(i%3===1){
    const a=s*(PI*.5+.141*sin(i*36.38+s))+.402
    add(x+sin(a)*.879,d-cos(a)*.879,-a,.781)
   }else add(x+.848*s,d-.035,-s*PI*.5+sin(i)*.18,.781)
  }
 }
 for(const [i,d] of booths.entries())for(const s of [-1,1]){
  if(i===2&&s<0)continue
  add(8.897,d-s*.967,s>0?PI-.136:-.163,.443)
  if(s===1&&i%2===0)add(9.727,d-s*.967,PI+.09,.443)
 }
 for(const x of [-6.555,-5.691,-2.926,-2.09,2.098,2.926])add(x,1.2,x<0?.11:-.13,.78)
 add(5.614,8.498,0,0,'server')
 add(6.109,18.793,.209,.442,'friend')
 add(7.812,18.812,-.232,.442,'friend')
 const allowed=extras.beard|extras.long|extras.bun|extras.phone|extras.tee|extras.hood
 const staff=crowd(v.group,people.length,{name:'SOJUba · regulars & staff',local:true,kit:{print:shade,planar:true,allowed}})
 for(const node of v.group.children)if(node.name==='SOJUba · regulars & staff · feet')node.visible=false
 const inside={weather:{season:2},height:()=>0}
 function tick(dt,t,d){
  const eye=v.current&&v.g.onFoot?v.plan.local(v.g.onFoot.x,v.g.onFoot.z):null
  for(const p of people){
   p.range=eye?hypot(eye.a-p.x,eye.d+p.z):max(d,8)-p.z
   const looking=(p.role==='host'||p.role==='bar')&&p.range<4
   p.look=looking?sin(Math.atan2(eye.a-p.x,p.z+eye.d)-p.yaw):.256*sin(t*1.612+p.phase)+.133*cos(t*.761+p.yaw)
   if(p.role==='server'){
    const k=.417*t+.48
    p.z=-10.886+5.712*sin(k)
    p.yaw=PI*.5*(1-Math.tanh(cos(k)*12))
    p.motion=.837*Math.abs(cos(k))
    p.phase+=p.motion*dt*8.82
   }else if(p.role==='bar'){
    p.z=-p.home+.31*sin(.77*t+p.phase)
    p.yaw=PI*.5+.214*sin(.947*t+p.phase)
   }
   p.alpha=min(1,max(0,(p.range-.436)*2.319))
   if(p.role==='friend'&&v.task==='neon'){
    p.look=.14*sin(t*1.31+p.phase)
    p.tilt=(p.x<7?1:-1)*(.138+.049*sin(1.9*t))
   }
   if(p.range>16)p.range+=27
   else if(p.range>6.8)p.range+=10.2
  }
  staff(people,inside,t)
 }
 return {tick,count:people.length}
}
