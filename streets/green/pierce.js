import {stonework} from '../../stonework.js'
import {word} from './fixtures.js'
import {windowUnit} from '../../shops/elevations.js'
import {rect,ink} from '../../panels.js'

const {PI,cos,sin}=Math
const plaster=0xecdab8,timber=0x412c26,eaves=0x594437,brown=0x764638,lime=0xd6c4a4
const slate=0x4a4e53,green=0x587975,bronze=0x92704d,lead=0x484c4d,brick=0xa35541
const profile={frame:timber,sashes:2,divide:.678,lintel:.125,headers:false}

export function pierce(kit){
 const {B,shell,face,art,light}=kit,y=16.89
 // Keep the hinge between the two Beacon Street wings. A single plane
 // here would bury the shops halfway along the block.
 shell(58925,y,12.92,brick,i=>i===3||i===7?4.17:i>=8&&i<22?null:-1.6)
 for(const [i,j,n] of [[3,4,6],[7,8,5],[13,22,5]]){
  const {f,t,w}=face(58925,i,j,y),pitch=w/n
  const l=-w/2-.04,r=-l
  if(i===13)f.panel(0,4.11,-.013,w,8.819,brick,2)
  f.block(0,4.312,-4.12,w,1.003,8.19,plaster,4)
  f.block(0,-.15,-4.015,w,4.59,.149,timber)
  f.block(0,7.925,.153,w,.116,.419,lime,5)
  f.panel(0,4.602,.047,w,3.54,plaster,4)
  f.block(0,8.081,.081,w,4.628,.304,plaster,4)
  for(const [a,b,c,d,e] of [[4.035,.15,.48,.33,brown],[4.292,.54,.481,.94,timber],[4.739,.114,.482,.927,lime],[8.03,.144,.4,.55,timber],[8.321,.152,.35,.56,timber],[11.881,.161,.367,.43,timber],[12.249,.258,.448,.63,timber],[12.517,.336,.568,.79,eaves]])t.block(0,a,c,w+.13,b,d,e)
  // Steep slate roofs, courses of shingles and box dormers.
  const pr=(x,z,rise)=>f.p(x,12.74+rise,z)
  B.poly([pr(l,1,0),pr(r,1,0),pr(r,-4.59,5.52),pr(l,-4.59,5.52)],slate,3,[0,0,w/2.4,0,w/2.4,4.8,0,4.8])
  B.poly([pr(l,-4.59,5.52),pr(r,-4.59,5.52),pr(r,-12.4,0),pr(l,-12.4,0)],lead,3,[0,0,w/2.4,0,w/2.4,5,0,5])
  f.block(0,18.165,-4.6,w+.15,.196,.34,green)
  for(const a of [l,r])B.poly([pr(a,1,0),pr(a,-4.59,5.52),pr(a,-12.4,0)],slate,3,[0,0,2,2.3,5.5,0])
  for(let k=0;k<=n;k++){
   const a=l+k*pitch
   t.block(a,4.794,.277,.386,7.76,.397,timber)
   t.block(a,4.935,.11,.244,2.913,.412,timber)
   t.block(a,4.171,.432,.54,.299,.856,bronze)
   if(k===n)continue
   const x=a+pitch*.5
   for(let s=-1;s<=1;s++){
    const X=x+s*pitch*.274
    windowUnit(t,X,5.18,.065,1.47,2.297,lime,{...profile,sashes:1})
    windowUnit(t,X,8.826,.277,1.531,2.485,timber,profile)
    t.block(X,11.595,.306,.124,.64,.112,timber)
    t.block(X,8.128,.323,.119,.642,.133,timber)
    t.block(X,12.042,.59,.167,.397,.715,timber)
    t.beam([X,11.777,.353],[X,12.432,1.011],.104,eaves,4)
   }
   for(const s of [-1,1]){
    t.block(x+s*pitch*.136,8.23,.299,.124,3.972,.143,timber)
    t.beam([x+s*pitch*.461,8.41,.357],[x+s*pitch*.32,8.746,.357],.081,timber,4)
    t.beam([x+s*pitch*.321,11.537,.344],[x+s*pitch*.464,12.111,.344],.089,timber,4)
   }
   if(i===7&&k===n-1||i===13&&k===0){
    const mid=x+(i===7?1:-1)*1.8
    t.block(mid,4.39,.562,3.818,.194,1.031,eaves)
    t.block(mid,5.673,1.007,3.85,.069,.119,timber)
    for(let a=-1.83;a<1.921;a+=.193)t.block(mid+a,4.502,1.014,.059,1.215,.064,timber)
    continue
   }
   for(let j=0;j<8;j++){
    const a=x-pitch/2+j*pitch/8
    t.beam([a,8.167,.392],[a+pitch/8,8.776,.392],.039,timber,4)
    t.beam([a+pitch/8,8.167,.392],[a,8.776,.392],.039,timber,4)
   }
   if(k%3===1||i===7&&k===0){
    const R=pitch*.412,Y=13.971,peak=17.273
    f.block(x,12.637,-1.521,R*2,Y-12.637,3.964,plaster,4)
    B.poly([f.p(x-R,Y,.46),f.p(x+R,Y,.46),f.p(x,peak,.46)],plaster,4)
    for(const s of [-1,1]){
     const h=x+s*(R+.21)
     B.poly([f.p(h,Y-.14,.828),f.p(h,Y-.14,-4.11),f.p(x,peak+.21,-4.11),f.p(x,peak+.21,.828)],slate,3,[0,0,2,0,2,2,0,2])
     t.beam([h,Y-.14,.69],[x,peak+.21,.69],.183,timber,4)
     t.block(x+s*(R-.16),12.68,.51,.162,1.43,.21,timber)
     t.beam([x+s*(R-.34),14.108,.536],[x,16.396,.536],.073,timber,4)
    }
    t.block(x,14,.517,R*2,.163,.23,timber)
    t.block(x,15.38,.536,.179,1.749,.14,timber)
    windowUnit(t,x,13.161,.521,2.646,2.044,timber,{...profile,sashes:4})
   }else{
    f.block(x,13.22,-1.98,3.092,2.546,3.441,green)
    f.block(x,15.688,-1.941,3.448,.205,3.811,lead)
    windowUnit(t,x,13.55,-.212,2.61,1.724,lime,{...profile,sashes:3})
   }
  }
 }
 // The retained, lower octagonal cap replaced the old open balcony.
 const cx=-3843.044,cz=1302.069,facing=1.453,rot=facing-PI/8
 const tower=B.frame(cx,cz,cos(rot),-sin(rot),y)
 const clock=art.plate('Corner clock',332,332,(c,w,h)=>{
  c.translate(w/2,h/2)
  for(const [radius,color] of [[163,'#1e2a2c'],[154,'#c0a877'],[146,'#2e3637'],[138,'#fff1ba']]){
   c.fillStyle=color;c.beginPath();c.arc(0,0,radius,0,2*PI);c.fill()
  }
  for(let i=0;i<60;i++){
   c.rotate(PI/30);rect(c,-1.6,-134,3.2,i%5?7:14,'#36383b')
  }
  for(let i=0;i<12;i++){
   const a=i*PI/6
   ink(c,['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],99*sin(a),-99*cos(a),33,58,'#121f24','bold 31px Georgia')
  }
  c.rotate(.987);rect(c,-4.9,-114,9.8,143,'#202126')
  c.rotate(-2.01);rect(c,-6.7,-82,13.4,113,'#202126')
 })
 // Cream stucco, one gabled dial facing the intersection, small flanking
 // casements, deep eaves with carved brackets and the octagonal slate cap.
 tower.lathe(0,0,[[4.975,-.59],[4.975,4.373,lime,5],[5.128,4.503,timber],[5.116,4.658,eaves],[5.03,4.744,plaster],[5.03,5.63,plaster],[5.116,5.651,timber],[5.116,5.771,timber],[4.951,5.878,plaster],[4.951,16.427,plaster],[5.043,16.5,timber],[5.043,16.63,timber],[4.951,16.677,plaster],[4.951,17.849,plaster],[5.061,17.923,timber],[5.061,18.03,timber],[5.319,18.595,plaster],[5.54,18.683,timber],[5.531,18.828,eaves],[.092,25.324,slate,3],[.018,25.627,green]],plaster,8,4)
 const bank=word(art,'Beacon Bank',null,'#fff4dc','bold 27px Georgia',251,52)
 const plaque=art.plate('Pierce plaque',474,129,(c,w,h)=>{
  ink(c,'S. S. PIERCE',w/2,39,46,w-29,'#584839','bold 52px Georgia')
  ink(c,'B U I L D I N G',w/2,94,39,w-24,'#64533e','bold 39px Georgia')
 })
 for(let i=0;i<8;i++){
  const a=i*PI/4+facing,u=cos(a),v=-sin(a),t=kit.trim.frame(cx,cz,u,v,y)
  const {arch,crest}=stonework(kit.trim)
  const r=4.601
  for(let j=-2;j<=2;j++)t.beam([.788*j,17.998,r],[.788*j,18.602,r+.447],.136,timber,4)
  t.block(0,18.739,r+.501,4.29,.146,.078,lead)
  t.beam([-2.083,18.856,r+.481],[0,25.36,0],.038,lead,4)
  if(i===0){
   t.block(0,11.811,r+.085,2.743,2.871,.203,timber)
   crest(t,0,14.689,r+.13,3.053,1.071,timber,eaves)
   t.block(0,11.594,r+.099,2.86,.167,.305,eaves)
   for(let k=-4;k<=4;k++)t.block(k*.284,11.37+Math.abs(k)*.043,r+.079,.123,.263,.18,timber)
   clock(t,0,11.878,r+.205,2.656,2.656)
  }else if(i===1||i===7||i===2||i===6){
   windowUnit(t,0,11.071,r,1.689,1.659,timber,{frame:timber,sashes:2,divide:.599,lintel:.14})
  }
  if(i!==0&&i!==1&&i!==7)continue
  windowUnit(t,0,5.896,r,1.91,2.673,timber,{frame:timber,sashes:2,divide:.66})
  arch(t,0,5.896,8.224,.989,{d:r+.133,rim:timber,outer:eaves,kind:null,edge:.098,depth:.12,posts:false})
  t.panel(0,8.24,r+.027,1.751,.573,0xccd9d9,8)
  t.block(0,8.266,r+.179,1.964,.087,.136,timber)
  if(i===0)plaque(t,0,4.76,r+.116,3.492,.854)
  const blue=0x164387
  t.panel(0,.139,r+.018,2.593,2.961,0xb4c7c3,11)
  t.block(0,.003,r+.07,2.601,i? .884:.165,.199,0x716458,4)
  for(const s of [-1,1]){
   t.block(1.296*s,.07,r+.091,.089,3.023,.166,timber)
   if(!i)t.block(.54*s,1.077,r+.221,.046,.756,.071,bronze)
  }
  t.block(0,.17,r+.089,.062,2.854,.144,timber)
  if(i)t.block(0,1.065,r+.14,2.556,.129,.112,blue)
  const P=(x,z)=>t.p(1.547*cos(x*PI/20),2.978+1.119*sin(x*PI/20),r+.03+z)
  for(let j=0;j<20;j++){
   B.poly([P(j,0),P(j+1,0),P(j+1,1.071),P(j,1.071)],blue,0,null,.767+.21*sin(j*PI/20))
   B.poly([P(j,1.071),P(j+1,1.071),t.p(0,2.969,r+1.101)],blue)
  }
  t.block(0,2.701,r+.596,3.12,.303,1.182,0x112957)
  bank(t,0,2.712,r+1.194,1.331,.271)
  light(t,0,2.676,r+.928,.819,0xffdaa1)
 }
}
