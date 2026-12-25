import {ink} from '../panels.js'
import {insetFrame} from './elevations.js'
import {script,type,mark} from '../places/redSign.js'

const iron=0x272a2e,steel=0x818385,alum=0xe3e2df,slate=0x404147
const vermilion=0xc33929
// Each wall has a roll-up garage window and a full glazed entry bay.
// The two aluminum spandrels follow the signs on their own streets.
function fronts(f,signs,side=false){
 const l=-7.995,r=1.519,L=2.616,R=8.221,w=r-l,x=(l+r)/2
 const s=side?-1:1
 for(const [a,b,gate]of [[l,r,false],[L,R,true]]){
  const x=(a+b)*.5*s,width=b-a
  f.block(x,3.416,-.061,width,1.044,.254,alum)
  f.block(x,4.236,.081,width,.026,.021,vermilion)
  f.block(x,4.458,-.132,width,1.709,.398,slate)
  for(let i=0;i<11;i++)f.block(x,4.493+i*.066,.071,width,.029,.073,0x929292)
  const text=gate?(side?'Tasty Take Out':'Tasty Burger'):'The Original Tasty'
  const art=signs.plate(text+' · sign',517,79,(c,w,h)=>{
   for(let j=0;j<2;j++){
    const color=j?'#ba251f':'#77382c'
    if(gate&&!side)script(c,37,5+3*(1-j),441,70,'both',color,7)
    else ink(c,text,260,44+j*-4,74,509,color,'italic bold 79px Georgia')
   }
  })
  art(f,x,3.487,.077,gate?3.61:5.201,.714)
  for(const i of [-1,1])f.block(x+i*width*.414,3.563,.086,.013,.637,.02,0xbab7b9)
  // Steel outriggers and tensile stays with a ribbed canopy.
  f.block(x,5.474,1.131,width,.165,2.292,slate)
  f.block(x,5.582,2.246,width,.027,.046,0x942125)
  for(let i=0;i<14;i++)f.block(x,5.41,i*.162,width,.052,.037,0x606569)
  for(let i=0;i<4;i++){
   const n=x+width*(i*.286-.429)
   f.block(n,5.329,1.112,.09,.163,2.184,slate)
   if(i===0||i===3)f.beam([n,5.514,2.067],[n,8.25,.191],.013,iron,5)
   if(i===1||i===2)f.block(n+.422,5.336,.852,.564,.074,.096,0xffefd4,16)
  }
 }
 for(const [a,w]of [[-8.306,.879],[2.094,1.151],[8.526,.656]]){
  f.block(a*s,-.207,.036,w,6.621,.528,0x404246,4)
  f.block(a*s,-.214,.097,w+.019,1.613,.438,0x635c57,4)
  f.panel(a*s,1.393,.326,w,.066,iron)
  for(const y of [2.71,4.276])f.panel(a*s,y,.31,w,.017,0x242729)
 }
 f.block(x*s,-.231,-.13,w,1.058,.106,0x8f8e8c,4)
 f.block(x*s,.769,.008,w,.099,.179,alum)
 for(let i=0;i<7;i++){
  const a=(l+i*w/6)*s
  f.block(a,-.043,.002,.075,i>1&&i<5?.873:3.488,.131,alum)
 }
 f.block(x*s,.843,.016,w*.655,.031,.223,alum)
 for(const i of [1,5])f.block((l+i*w/6)*s,2.562,.005,w/3,.057,.143,alum)
 const m=R-L,door=L+m*.781
 for(const a of [L,L+m*.295,L+m*.58,R])f.block(a*s,-.152,.001,.076,3.634,.172,alum)
 f.block((L+R)*.5*s,2.509,0,m,.063,.148,alum)
 f.block((L+m*.29)*s,.897,0,m*.576,.069,.151,alum)
 f.block((L+m*.29)*s,-.276,-.047,m*.573,.417,.136,steel)
 f.block(door*s,.037,-.024,2.326,.131,.187,alum)
 for(const a of [-1,1]){
  f.block(door*s+a*.031,.025,.001,.058,2.501,.171,alum)
  f.block(door*s+a*.565,2.304,.003,1.16,.19,.173,alum)
  f.block(door*s+a*.194,.806,.125,.031,.693,.061,steel)
  mark(signs,true)(f,door*s+a*.58,1.367,.072,.613,.213)
 }
 type(signs,(side?'84':'86')+' Van Ness Street','#fff','bold',241,36)(f,door*s,2.564,.061,1.934,.233)
 f.block(door*s,-.257,.06,2.336,.391,.812,0xbeb6af,4)
 if(!side){
  type(signs,'86',undefined,'bold',89,52)(f,2.071,1.644,.315,.372,.221)
  const blade=mark(signs)
  f.block(2.06,4.221,.69,.136,.613,1.439,vermilion)
  const x=2.06
  for(const s of [-1,1]){
   const pt=(z,y)=>f.p(x+.078*s,4.489+y,.816+z*s)
   blade.face([pt(.773,-.281),pt(-.773,-.281),pt(-.773,.281),pt(.773,.281)])
  }
 }
}
function tables(f){
 for(let i=0;i<4;i++){
  const x=-7.203+i*2.161
  f.lathe(x,1.521,[[.143,-.169],[.117,.07],[.054,.111],[.051,.821]],vermilion,8)
  f.block(x,.771,1.521,1.269,.084,.644,vermilion)
  for(const s of [-1,1]){
   f.beam([x,.219,1.521],[x,.291,1.521+s*.664],.047,vermilion,7)
   f.block(x,.272,1.521+s*.664,.102,.199,.095,vermilion)
   f.block(x,.455,1.521+s*.664,1.176,.059,.291,vermilion)
  }
 }
}
export function fenwayDiner(ctx,q,curtain){
 const {B,f,signs}=ctx
 const w=q.width
 const [a]=insetFrame(B,f,-8.735,-17.33,-8.735,-.002)
 for(const [side,b]of [[false,f],[true,a]]){
  fronts(b,signs,side)
  curtain(b,0,6.107,.121,17.349,41.452,9,11,slate,slate)
  for(let i=0;i<=3;i++){
   const x=(i-1.5)*5.516
   b.block(x,6.211,.178,.722,11.079,.14,0xc17855,1)
   b.block(x,18.301,.178,.738,9.221,.14,0xac654d,1)
  }
  b.block(0,6.022,.034,w,.187,.476,iron)
  b.block(0,10.457,.181,w,.287,.396,slate)
 }
 tables(ctx.outside)
 f.lathe(-9.036,.414,[[.333,0],[.326,.101],[.336,1.05],[.321,1.078,iron],[.357,1.127,iron],[0,1.134,iron]],vermilion,14)
}
