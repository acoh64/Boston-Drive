import * as T from 'three'
import {batch} from '../../architectural.js'
import {areaDetail,site} from '../../publicWorks.js'
import {film} from '../../glazing/film.js'
import {panelAtlas} from '../../panels.js'
import {nightMix} from '../../nightState.js'
import {plan} from './plan.js'
import {flyer,marquee,notice} from './art.js'

// Tinted street glass. Reuse the city's view of Prospect St where installed.
// Away from an active reflection plane, the opposite concrete piers and
// a set of deep pleats behind the glass retain parallax as the car moves.
function panes(){
 const mat=new T.ShaderMaterial({
  uniforms:{night:nightMix},side:T.DoubleSide,vertexColors:true,
  vertexShader:`
   varying vec3 norm,pos,tint;varying vec2 st;
   void main(){
    norm=normal;pos=position;tint=color;st=uv;
    gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
   }
  `,
  fragmentShader:`
   uniform float night;
   varying vec3 norm,pos,tint;varying vec2 st;
   void main(){
    vec3 i=normalize(pos-cameraPosition);
    vec3 n=normalize(norm),r=reflect(i,n);
    float k=clamp(-dot(n,i),.001,1.);
    vec2 v=vec2(r.x*n.z-r.z*n.x,r.y);
    vec2 q=st+v*17./max(.42,k);
    vec2 bay=fract(q/vec2(6.73,3.78)+vec2(.53,.07));
    float frame=step(bay.x,.116)+step(.74,bay.y);
    float mullion=1.-smoothstep(.019,.032,abs(fract(6.*bay.x)-.5));
    vec3 sky=mix(vec3(.051,.092,.14),vec3(.38,.49,.62),smoothstep(.18,.78,r.y));
    vec3 opposite=mix(sky,vec3(.43,.412,.39),.52*min(1.,frame+.61*mullion));
    opposite*=mix(.23,1.,smoothstep(-.26,.17,r.y))*(1.-.94*night);
    vec3 reflection=bwReflect(pos,n,r,opposite);
    float folds=sin((st.x+v.x*.58)*32.+sin(19.*st.x)+.16*st.y);
    float pool=pow(clamp(1.-abs(st.y-2.04)*.56,0.,1.),2.);
    vec3 velvet=(tint+.0012)*(.45+.31*folds)*(.12+.5*night+pool*.71);
    vec3 coated=velvet+reflection*(.166+.404*pow(1.-k,2.));
    gl_FragColor=vec4(coated,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `})
 mat.onBeforeCompile=s=>{s.fragmentShader=film(s)+s.fragmentShader}
 return mat
}
export function buildManray(scene,g,mat){
 const group=new T.Group(),art=panelAtlas(1024,{pack:true})
 const B=batch(T,mat),S=site(B,g,plan.x,plan.z,-plan.yaw)
 // The shared block retains generic fill glass projecting 11 cm onto
 // the pavement. Its upper window sills project just over 20 cm.
 const inset=.145,f=S.F(0,inset,1,0,plan.y),V=batch(T,panes())
 const black=0x181822,steel=0x373a45,brass=0xd2a660,stone=0xb09987,brick=0x955142
 const block=(x,y,z,w,h,d,c,t=0)=>f.block(x,y,z,w,h,d,c,t)
 const pane=(x,y,z,w,h,light)=>{
  const l=x-w*.5,r=x+w*.5
  V.poly([f.p(l,y,z),f.p(r,y,z),f.p(r,y+h,z),f.p(l,y+h,z)],light,0,[l,y,r,y,r,y+h,l,y+h])
 }
 S.clear((a,z)=>Math.abs(a)<2.62&&z>-.2&&z<2.18)
 // Bond courses carry across both pilasters, under a shallow parapet.
 block(0,-.68,-.19,10.79,4.914,.414,brick,2)
 block(0,4.227,-.106,10.79,2.415,.406,brick,2)
 block(0,6.595,.013,10.805,.153,.373,stone,4)
 block(0,6.714,.024,10.85,.069,.398,0x634d43)
 block(0,4.061,.076,10.795,.201,.215,stone,4)
 block(0,3.927,.058,10.79,.134,.185,0x60382e)
 block(0,4.253,.065,10.79,.028,.19,0x6f4133)
 block(0,-.54,.014,10.66,.512,.14,0x756a61,4)
 for(let i=-22;i<=22;i++){
  block(i*.23,4.377,.075,.222,.193,.123,i%5?brick:0x764639,4)
 }
 // Door recess with a single step, lit soffit and black metal jambs.
 block(0,-.173,.279,2.85,.111,.664,0xafafa9,4)
 block(0,-.076,.234,2.22,.043,.429,0x949597)
 block(0,-.037,.069,.021,2.284,.089,black)
 block(0,2.287,.16,4.832,1.67,.368,black)
 block(0,3.917,.244,4.893,.032,.517,steel)
 block(0,2.268,.254,4.817,.061,.49,steel)
 block(0,2.42,.367,4.47,1.284,.088,0x080911)
 marquee(art)(f,0,2.474,.423,4.243,1.146)
 for(const s of [-1,1]){
  const at=(x,y,z,w,h,d,c,t)=>block(s*x,y,z,w,h,d,c,t)
  for(const [x,w]of [[5.133,.485],[2.71,.633]]){
   at(x,-.469,.06,w,4.536,.233,brick,2)
   at(x,-.479,.173,w+.047,.702,.258,stone,4)
   at(x,3.821,.175,w+.051,.185,.269,stone,4)
   at(x,3.768,.13,w+.012,.053,.24,0x633d37)
  }
  at(3.957,-.439,.11,1.934,.711,.215,0x8d827d,4)
  at(3.957,.064,.14,1.924,3.846,.237,black)
  pane(s*3.957,.409,.274,1.749,2.38,s<0?0x35115c:0x5a0a34)
  pane(s*3.957,2.89,.271,1.749,.875,0x250e3a)
  at(3.957,2.783,.264,1.821,.093,.121,steel)
  at(3.957,3.728,.292,1.774,.022,.032,0xe6d5ff,32)
  at(3.957,.311,.232,1.92,.081,.22,steel)
  at(3.957,.205,.13,1.937,.102,.382,stone,4)
  // Illuminated, glazed event cases, bolted into the side bays.
  at(3.957,1.044,.317,1.067,1.51,.075,steel)
  at(3.957,1.066,.36,1.023,1.463,.022,0x0d1018)
  flyer(art,s<0?0:1)(f,s*3.957,1.094,.375,.93,1.404)
  for(const x of [3.464,4.45])for(const y of [1.09,2.502])at(x,y,.374,.014,.014,.013,0xa2a4a5)
  at(2.226,-.474,.142,.334,2.75,.421,black)
  at(2.104,-.114,.316,.062,2.431,.093,steel)
  at(1.606,-.484,.129,1.012,2.76,.148,black)
  pane(1.602*s,.126,.214,.844,2.02,s<0?0x641133:0x47166d)
  at(1.606,1.075,.22,.923,.076,.06,steel)
  const x=.516*s
  pane(x,.252,.044,.895,1.816,0x431040)
  for(const i of [-1,1])block(x+i*.481,-.038,.071,.068,2.281,.09,black)
  at(.516,-.039,.067,1.002,.294,.09,black)
  at(.516,2.063,.065,1.022,.202,.102,black)
  at(.516,.918,.057,1.014,.061,.067,0x594953)
  at(1.067,-.038,.147,.108,2.315,.331,black)
  for(const y of [.757,1.298]){
   f.beam([s*.17,y,.045],[s*.17,y,.147],.019,brass,10)
   f.beam([s*.17,y,.117],[s*.17,y,.15],.032,0xe9ca87,12)
  }
  f.beam([s*.17,.741,.146],[s*.17,1.313,.146],.026,brass,12)
  f.beam([s*.17,.758,.17],[s*.17,1.301,.17],.006,0xf8dea6,6)
  f.lathe(s*.976,.305,[[0,2.239],[.064,2.239,0xffe0ce,16],[.079,2.251],[.079,2.268]],steel,12)
  S.light(scene,s*.977,inset+.477,2.172,0xffdad0,.51)
  S.light(scene,s*3.957,inset+.327,2.581,s<0?0xb692ff:0xf782a0,.274)
 }
 notice(art,'40',108,70,'#f1edec',null)(f,-.516,1.715,.052,.297,.183)
 notice(art,'19+   •   ID',172,56,'#e3def5','#16121c')(f,.547,1.338,.052,.327,.117)
 block(-1.333,1.206,.266,.144,.241,.095,black)
 block(-1.331,1.365,.321,.091,.02,.022,0xf66b43,32)
 for(let j=0;j<3;j++)block(-1.329,1.24+j*.038,.318,.083,.012,.014,steel)
 group.add(B.mesh('ManRay · Prospect masonry, black steel and brass'))
 const sheet=V.mesh('ManRay · tinted glass doors')
 sheet.castShadow=sheet.receiveShadow=false
 group.add(sheet)
 art.finish(group,'ManRay · marquee, flyers and entry')
 areaDetail(scene,'ManRay · 40 Prospect Street',plan.x,plan.z,236,group)
 return group
}
