import {site} from '../publicWorks.js'
import {bistro} from '../shops/showcases.js'
import {atTable} from '../shops/guests.js'
import {ink,rect} from '../panels.js'
import {flourLot,patio} from './survey.js'
import {pavement,turn,sweep,oval,iron,ivory,granite} from './masonry.js'

const {cos,sin,PI,hypot}=Math
const slate=0x385560,blue=0x26587a,shade=0x123e54,stone=0xb3afa3,yellow=0xf2b629

function softServe(B,f){
 f.lathe(0,0,[[.392,.002],[.385,.238],[.339,.293],[.251,.305],[.39,1.194],[.422,1.311],[.425,1.369],[.326,1.386]],0xc88e44,14)
 for(let j=0;j<10;j++)for(const side of [-1,1]){
  let p
  for(let i=0;i<6;i++){
   const t=j*.6283+side*i*.243,r=.248+.031*i,y=.311+.178*i
   const q=[r*sin(t),y,r*cos(t)]
   if(i)f.beam(p,q,.011,0xe1b474,4)
   p=q
  }
 }
 f.lathe(0,0,[[.36,1.353],[.344,1.813],[.139,2.105],[.006,2.284]],ivory,14)
 const curve=[]
 for(let j=0;j<=53;j++){
  const t=j/53,a=j*.438,r=.294*(1-t**1.51)
  curve.push([r*sin(a),1.476+t*.853,r*cos(a),.157*(1-t**8)+.005])
 }
 sweep(B,f,curve,0xfff6d9,7)
}

function counter(B,art,f,w,order){
 const width=w-.573
 f.panel(0,.976,.036,width,1.402,0x71604d,11)
 f.block(0,.894,.2,width+.118,.118,.564,slate)
 f.block(0,1.009,.2,width+.104,.038,.577,0xdda965)
 for(const s of [-1,1]){
  f.block(s*width/2,.903,.072,.113,1.572,.157,iron)
  f.beam([s*width/2,1.798,.044],[s*width/2,2.513,1.038],.024,iron)
  f.beam([s*width/2,2.933,.019],[s*width/2,2.483,1.059],.038,shade)
 }
 B.poly([f.p(-width*.538,2.486,1.063),f.p(width*.538,2.486,1.063),
  f.p(width*.538,2.976,.02),f.p(-width*.538,2.976,.02)],blue)
 f.block(0,2.23,1.067,width*1.076,.271,.038,blue)
 art.plate('flour counter'+order,296,49,(c,W,H)=>{
  rect(c,0,0,W,H,'#26587a')
  ink(c,order?'place order':'pick up',W*.5,H*.51,30,W-31,'#fff7de','bold 32px Georgia')
 })(f,0,2.242,1.089,1.359,.223)
 if(order){
  f.block(-.451,1.042,.186,.446,.218,.159,iron)
  f.panel(-.451,1.087,.267,.373,.143,0xadb9b2)
  for(let i=0;i<3;i++)f.lathe(.291+i*.159,.183,[[.057,1.05],[.083,1.257],[.086,1.274],[.003,1.285]],ivory,8)
 }else{
  for(let k=0;k<3;k++){
   const x=-.44+.421*k
   f.block(x,1.04,.213,.292,.314,.187,0xe1b886)
   f.block(x,1.354,.193,.32,.056,.137,0xc49763)
   f.panel(x,1.148,.308,.152,.086,ivory)
  }
 }
}

function shell({B,S,art,scene},C){
 const origin=C.ground(0,0)
 const lot=flourLot.filter((_,i)=>i!==4).map(p=>C.local(...p))
 for(let i=0;i<lot.length;i++){
  const [x,z]=lot[i],[u,v]=lot[(i+1)%lot.length]
  const w=hypot(u-x,v-z),f=turn(B,origin,(x+u)/2,(z+v)/2,Math.atan2(v-z,u-x))
  f.panel(0,-.238,0,w,4.126,stone,5)
  f.block(0,-.189,0,w+.067,.748,.156,0x96948f,4)
  f.block(0,2.953,0,w+.151,.163,.292,granite)
  f.block(0,3.678,0,w+.243,.268,.43,0xb4b1a8,4)
  f.block(0,3.944,0,w+.299,.128,.531,0x8e968d)
  B.poly([origin.p(x,4.023,z),origin.p(u,4.023,v),origin.p(0,4.21,0)],slate)
  if(i===7||i===6){
   counter(B,art,f,w,i===7)
   const [X,,Z]=f.p(0,2.337,1.125)
   S.light(scene,X,Z,2.397,0xffdfaf,.275)
  }else if(i===5||i===1){
   f.block(0,.039,.053,1.201,2.43,.125,slate)
   f.panel(0,1.334,.127,.996,.931,0x8c9d97,11)
   f.block(.359,1.013,.157,.051,.252,.089,ivory)
  }else if(i===0){
   art.plate('Flour specials',177,211,(c,W,H)=>{
    rect(c,0,0,W,H,'#264859')
    for(const [j,t] of ['pastries','cookies','hot dogs','coffee','soft serve'].entries())
     ink(c,t,W*.5,27+j*38,22,W-17,'#fff7df','bold 26px Georgia')
   })(f,0,.962,.034,1.445,1.764)
  }
  if(i>4||!i){
   const menu=i===7?'pastries   •   cookies   •   coffee':i===6?'hot dogs   •   sandwiches':i===5?'salads   •   cakes':'soft serve'
   art.plate('Flour '+i,366,53,(c,W,H)=>{
    ink(c,menu,W*.5,H*.508,31,W-5,'#273f4c','bold 36px Georgia')
   })(f,0,3.155,.021,w-.201,.442)
  }
 }
 const q=turn(B,origin,-.666,3.661,.314)
 for(const s of [-1,1])q.block(s*1.142,3.973,-.101,.068,.839,.069,iron)
 art.plate('Flour Pavilion',512,155,(c,w,h)=>{
  const letters='flour'
  for(const [i,x] of [63,147,239,354,461].entries()){
   ink(c,letters[i],x,h*.564,0,153,'#384f5c','bold 174px Georgia')
   ink(c,letters[i],x-3,h*.549,0,151,i===2?'#ffd21c':'#fffaf1','bold 169px Georgia')
  }
 })(q,0,4.132,.046,3.872,1.172)
}

export function baker(ctx){
 const {B,g,S}=ctx
 const C=site(B,g,705.45,-33.46,-2.092)
 S.surface(patio,0xb1775c,2,.019,1.822)
 pavement(g,patio)
 shell(ctx,C)
 const cone=C.ground(2.857,5.536)
 softServe(B,cone)
 C.post(2.857,5.536,.368)
 // Low granite edges with a gap for the ramp to each service window.
 for(const [a,b,x,z] of [[2.079,6.988,2.049,10.776],[-3.61,6.12,-10.778,7.307]]){
  const l=hypot(x-a,z-b),f=C.ground((x+a)/2,(z+b)/2,(x-a)/l,(z-b)/l)
  f.block(0,-.063,0,l,.274,.192,granite,4)
  for(let i=0;i<=4;i++){
   const t=l*(i/4-.5)
   f.beam([t,.192,0],[t,.954,0],.024,iron)
   C.post(a+(x-a)*i/4,b+(z-b)*i/4,.091)
  }
  for(const h of [.556,.954])f.beam([-l/2,h,0],[l/2,h,0],.028,iron)
 }
 for(let i=0;i<8;i++){
  const x=-9.283+(i%2)*4.51,z=9.721+(i>>1)*3.136,t=.472*i
  const f=C.ground(x,z,cos(t),sin(t))
  bistro(f,0,0,slate,yellow,.044,i)
  if(i%3!==2)atTable(f,0,0,.044,i,i+1,1)
  if(i===3||i===6)atTable(f,0,0,.044,i,i+2,-1)
  C.post(x,z,.633)
 }
}
