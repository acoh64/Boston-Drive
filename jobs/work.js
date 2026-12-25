import * as T from 'three'
import {batch} from '../architectural.js'
import {panelAtlas,rect,ink} from '../panels.js'
import {cone} from '../rescue.js'
import {smooth} from '../waterPhysics.js'

const orange=0xff7021,black=0x201f1a,white=0xffffef
const {PI,sin}=Math
// Towable arrow board, drums, reflective barricades and a spill of light
// across the next few metres. The player can drive through a soft closure.
export function workSite(group,path,d,side,height,width=7.93,span=6.85,length=51){
 const row=new T.Group()
 group.add(row)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const B=batch(T,mat),flash=batch(T,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,color:new T.Color(2,1.81,1.7)}))
 const sign=panelAtlas(512)
 const label=sign.plate('board',454,64,(c,w,h)=>{
  rect(c,0,0,w,h,'#ec6512')
  ink(c,'HIGHWAY MAINTENANCE',w*.5,h*.52,43,w*.94,'#231b12','900')
 })
 const at=(t,x,art=B)=>{
  const q=path.sample(t,x*side,4)
  return art.frame(q.x,q.z,-q.dz,q.dx,height(q.x,q.z,t))
 }
 const x=width-span*.572
 const f=at(d+4,x),F=at(d+4,x,flash)
 f.block(0,.304,0,2.34,.144,1.424,orange)
 f.block(0,.296,-1.31,.1,.134,1.33,black)
 for(const l of [-1,1]){
  f.beam([l*.905,.359,-.687],[0,.359,-1.672],.067,orange,5)
  f.beam([l*.882,.381,0],[l*.882,2.39,0],.049,orange,6)
  f.beam([l*.987,.32,0],[l*1.184,.32,0],.31,black,14)
  f.beam([l*1.184,.32,0],[l*1.195,.32,0],.195,0x808282,10)
  f.block(l*.91,.697,.152,.284,.109,.047,0xe3361b)
 }
 f.block(0,1.283,0,2.594,1.322,.239,black)
 f.panel(0,1.348,.127,2.47,1.196,0x13191c)
 for(let n=-4;n<=4;n++)F.block(n*.242,1.878,.142,.127,.14,.041,0xffbe23)
 for(let n=1;n<=2;n++)for(const k of [1,-1])F.block(side*(n-4)*.242,1.878+.201*n*k,.142,.127,.14,.041,0xffc035)
 f.block(0,.635,0,2.209,.33,.274,orange)
 label(f,0,.638,.144,2.194,.32)
 for(let i=0;i<16;i++){
  const t=d-39+(length+39)*i/15
  const a=at(t,width-.539-(span-.69)*smooth(d-38,d,t))
  if(i%3!==1){
   a.lathe(0,0,[[.366,0,black],[.382,.073,black],[.272,.1],[.243,.294,white],[.237,.416],
    [.239,.552,white],[.224,.678],[.218,.82],[.048,.831]],orange,12)
   a.block(0,.819,0,.113,.056,.096,0x232323)
   a.block(0,.875,0,.157,.143,.084,0xffbf35)
  }else cone(a,0,0,0,1.09)
 }
 for(let i=0;i<3;i++){
  const a=at(d+11+(length-18)*i/2,width-1.81)
  for(const k of [-1,1]){
   a.block(k*.936,0,0,.117,.086,.825,black)
   a.block(k*.936,.072,0,.098,1.499,.098,0xc0b7a4)
   a.block(k*.936,1.524,0,.151,.168,.11,0xffb827)
  }
  for(let j=0;j<2;j++){
   const y=.69+j*.53
   a.block(0,y,0,2.318,.289,.139,white)
   for(let u=-1.11;u<.89;u+=.34)B.poly([[u,y],[u+.19,y],[u+.295,y+.283],[u+.103,y+.283]].map(([x,y])=>a.p(x,y,.078)),orange)
  }
 }
 const geo=B.mesh('Work zone · reflective barrels')
 const leds=flash.mesh('Portable amber signals')
 for(const o of [geo,leds]){o.castShadow=false;row.add(o)}
 sign.finish(row,'Road crew')
 const lowMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const update=t=>leds.material.color.setScalar(lowMotion?1.4:1.62+1.156*sin(t*PI*2.3))
 const trouble=(s,y,margin=0)=>s>d-39-margin&&s<d+length+margin&&side*y>width-.6-(span-.6)*smooth(d-39,d,s)-margin
 return {root:row,d,side,trouble,update,length,span,width,point:path.sample(d+4,x*side)}
}
