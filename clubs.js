import * as T from 'three'
import {batch,dice} from './architectural.js'
import {site,areaDetail,shrub,bench} from './publicWorks.js'
import {panelAtlas,rect,ink} from './panels.js'
import {stations,curbHeight,topEdge,stairY} from './wharves.js'
import {lifeRing,floatingDocks} from './floats.js'
import {banner} from './hatch.js'
import {lamp} from './spans.js'
const {abs,PI,sin,cos,hypot,min,max,round,ceil}=Math
const cream=0xd8cbb7,stone=0xc1b393,cap=0xece5d2,metal=0x494e50,chrome=0xaaaead,ebony=0x252a2e,glass=0x3a5056
const iron=0x414443,white=0xf7f3ea
const label=(art,key,txt,w=300,h=52,fg='#ffffff',bg=null,face='bold')=>art.plate(key,w,h,c=>{
 if(bg)rect(c,0,0,w,h,bg)
 ink(c,txt,w*.5,h*.54,h*.78,w*.956,fg,face)
})
function roundel(B,f,x,y,z,r,w,edge,centre,steps=28){
 for(let i=0;i<steps;i++){
  const a=i*2*PI/steps,b=(i+1)*2*PI/steps
  const p=(a,v,d)=>f.p(x+cos(a)*v,y+sin(a)*v,z+d)
  const l=r-w
  if(centre)B.poly([f.p(x,y,z),p(a,l,0),p(b,l,0)],centre)
  B.poly([p(a,l,.05),p(a,r,.05),p(b,r,.05),p(b,l,.05)],edge)
  B.poly([p(a,r,.05),p(a,r,-.04),p(b,r,-.04),p(b,r,.05)],edge,0,null,.792)
  B.poly([p(a,l,.05),p(a,l,-.04),p(b,l,-.04),p(b,l,.05)],edge,0,null,.529)
 }
}
function lights(f,x,y,z,w,h,n,c=cream,split=1,t=8){
 f.block(x,y-.064,z,w+.131,h+.129,.105,c)
 for(let j=0;j<n;j++){
  const a=w/n,l=x-w*.5+a*(j+.5)
  f.panel(l,y,z+.057,a-.054,h,ebony)
  f.panel(l,y+.046,z+.062,a-.127,h-.096,glass,t)
  for(let i=1;i<split;i++)f.block(l,y+h*i/split,z+.093,a-.074,.034,.043,c)
 }
 f.block(x,y-.072,z+.066,w+.197,.088,.143,c)
}
function gable(B,f,x,z,w,h,b,top,wall,roof,trim){
 const side=(s,z,q=0)=>f.p(x+s*w*.5,h+q,z)
 const peak=(z,q=0)=>f.p(x,top+q,z)
 const surf=(d,s,q)=>s?side(s,d,q):peak(d,q)
 for(const d of [z,z-b]){
  B.poly([side(-1,d),side(1,d),peak(d)],wall)
  for(const s of [-1,1]){
   f.beam([x,top,d],[x+s*w*.5,h,d],.121,trim,4)
   f.beam([x,top-.186,d],[x+s*w*.5,h-.186,d],.059,trim,4)
  }
  f.block(x,h-.147,d,w+.192,.198,.354,trim)
 }
 for(const s of [-1,1]){
  B.poly([0,1,2,3].map(i=>surf(i<2?z+.029:z-b-.029,i===1||i===2?s:0,.054)),roof,4,[0,0,w/3,0,w/3,b/2.8,0,b/2.8])
  f.block(x+s*w/2,h-.069,z-b*.5,.195,.157,b,trim)
 }
}
function racks(f,x,z,w,base=0,c=0xe3dfd3){
 f.block(x,base,z+.056,w+.36,2.777,.192,c)
 f.panel(x,base,z+.164,w,2.624,0x141416)
 f.panel(x,base,z+.167,w-.284,2.401,0x222222)
 for(const s of [-1,1])f.block(x+s*(w/2-.066),base,z+.182,.084,2.595,.066,0x5d625f)
 const style=Math.abs(Math.round(x*2))%5
 for(let j=0;j<4;j++){
  if(style===1||style===3&&j%2)continue
  const y=base+.164+.58*j
  f.block(x-w*.118,y,z+.183,w*.5,.081,.19,0x66554c)
  f.beam([x-w*.321,y+.11,z+.183],[x+w*.106,y+.11,z+.183],.059,[0x584f47,0xad9e8a,0x61574e,0x888785,0x8e7c67][style],6)
  f.block(x+w*.22,y,z+.164,.372,.347,.076,[0x513838,0x544c43,0x3a525d,0x393939][j])
 }
 if(style===1||style===3){
  f.panel(x,base,z+.329,w-.063,2.556,0x4f5b61,1)
  f.block(x,base+.953,z+.347,.495,.074,.093,chrome)
  for(let j=0;j<4;j++)f.panel(x+w*(j-1.5)*.241,base+1.774,z+.346,w*.218,.378,glass,8)
 }
 f.block(x,base+.019,z+.224,w+.401,.045,.465,0x988e83)
}
function pineDoor(f,x,z,y,w,h,col){
 f.block(x,y,z,w+.22,h+.115,.161,0x9d9486)
 f.block(x,y,z+.084,w,h,.071,col)
 for(const s of [-1,1]){
  f.panel(x+s*w*.237,y+h*.243,z+.121,w*.397,h*.689,glass,8)
  for(let j=0;j<5;j++)f.block(x+s*w*.237,y+h*(.243+.134*j),z+.132,w*.395,.028,.034,col)
  f.block(x+s*w*.06,y+h*.385,z+.179,.035,.334,.048,0xcaad61)
 }
}
function lightStrip(scene,f,x,y,z,w){
 f.block(x,y,z,w,.077,.152,0x434e57)
 f.block(x,y-.066,z,w-.064,.067,.121,0xffe9c3,16)
 lamp(scene,f.p(x,y-.091,z),.613,0xffce8f)
}

function riverWall(S,B,scene,g,row=false){
 const x0=row?-147:-212,extent=row?355:760,n=ceil(extent/2.969)
 for(let j=0;j<n;j++){
  const a=x0+extent*j/n,b=x0+extent*(j+1)/n
  const H=curbHeight(a,row),h=curbHeight(b,row)
  const A=topEdge(a,row),C=topEdge(b,row)
  const lip=row?1.085:b>30.467&&a<33.416?.011:1.391
  const p=S.F(0,0)
  const points=t=>[p.p(a,H+t,A+lip),p.p(b,h+t,C+lip)]
  const [v,w]=points(0)
  const [u,q]=points(-.254)
  B.poly([p.p(a,-.62,A+lip),p.p(b,-.62,C+lip),w,v],0x8f887c,5,[a/3,0,b/3,0,b/3,h/2,a/3,H/2],[.42,.42,1,1])
  B.poly([u,q,w,v],0xc4b7a0)
  B.poly([v,w,p.p(b,h,C-.218),p.p(a,H,A-.218)],cap)
  S.surface([[a,A-9.638],[b,C-9.638],[b,C-.041],[a,A-.041]],0xcabfad,4,.009)
  if(row?a>17.36&&a<24.5:a> -26&&a<34||a>446&&a<452)continue
  const f=S.F(a,A-.045,1,(C-A)/(b-a),H)
  f.block(0,-.078,0,.117,1.224,.114,0x335c57)
  for(const z of [.14,.82,1.014])f.beam([0,z,0],[b-a,z+h-H,0],.039,0x3f695e)
 }
 if(row)return
 // Stair treads pass through the opening on the east end of the terrace.
 const N=18,z=-10.79,d=6.608
 const stair=S.F(31.947,z)
 for(let j=0;j<N;j++){
  const y=stairY(z+d*(j+.5)/N)
  stair.block(0,.292,d*(j+.5)/N,2.802,y-.292,d/N+.007,0xbfb5a8,4)
  stair.block(0,y-.023,d*(j+1)/N,2.778,.023,.086,0xe7e5df)
 }
 for(const s of [-1,1]){
  const x=s*1.325
  for(const y of [.152,.52,1.016])stair.beam([x,3.65+y,0],[x,.591+y,d],.033,metal,6)
  for(let j=0;j<=5;j++)stair.block(x,stairY(z+d*j/5)-.162,d*j/5,.068,1.201,.066,metal)
 }
}
function woodPavilion(ctx){
 const {S,art,B,g,scene}=ctx
 const limestone=0xc1b59e,seal=0x867b60
 S.clear((x,z)=>abs(x)<50&&z> -19.14&&z<22)
 riverWall(S,B,scene,g)
 const f=S.F(0,0,1,0,.586)
 f.block(4.991,-.919,-4.814,50.94,3.901,10.438,limestone,5)
 f.block(4.991,2.919,-4.786,51.274,.138,10.637,0x767066)
 f.block(4.991,2.868,.54,51.201,.135,.135,0x575850)
 const mid=-.43
 f.block(mid,-.699,-4.836,6.192,6.945,12.56,0xd0c7b2,6)
 f.block(mid,2.947,1.501,6.255,.117,.258,cap)
 gable(B,f,mid,1.694,6.521,6.191,13.184,7.972,limestone,0x807869,cap)
 for(const [x,w] of [[-17.64,2.82],[-11.92,1.49],[-6.11,2.716],[-.721,1.877],[5.516,2.984],[11.61,2.93],[17.943,2.932],[24.347,2.948],[29.053,1.34]]){
  racks(f,x,x===-.721?1.494:.424,w,0,white)
  if(x>1||x<-12)lightStrip(scene,f,x,2.835,.733,1.361)
 }
 for(const x of [-14.31,-9.25,-3.99,3.337,8.542,15.11,21.247,27.442]){
  f.block(x,.091,.493,.126,2.793,.153,0xa39b85)
 }
 lights(f,1.759,.943,1.561,.879,.948,1,white)
 lifeRing(B,f,.657,1.86,1.715,.293)
 lights(f,mid,3.244,1.481,5.882,1.693,10,white)
 for(const s of [-1,1]){
  const side=S.F(mid+s*3.12,-4.72,0,-s,.586)
  lights(side,0,3.298,0,6.796,1.703,8,white)
  for(let j=0;j<22;j++){
   const x=mid+s*(3.256+j*.717)
   if(x<=-20.448||x>=30.49)break
   const tall=j%5===0
   if(tall)f.block(x,2.948,.341,.264,1.52,.279,limestone)
   else for(let k=0;k<5;k++)f.block(x+k*s*.143,3.025,.301,.031,1.166,.031,chrome)
  }
  const edge=s>0?30.515:-20.39
  for(const y of [3.131,4.197])f.block((edge+mid)*.5,y,.318,abs(edge-mid),.059,.107,chrome)
 }
 banner(B,f,mid,-4.66,13.128,.972)
 f.block(mid,3.032,1.637,1.75,.552,.123,cream)
 label(art,'MIT','M I T',128,44,'#7c2634',null,'900')(f,mid,3.062,1.706,1.346,.453)
 // A white event canopy on the long side of the roof.
 for(let i=0;i<4;i++){
  const x=6.82+i*5.97
  for(let j=0;j<4;j++){
   const v=(a,h)=>f.p(x+cos(PI*.5*a+PI/4)*4.211,h,-4.575+sin(PI*.5*a+PI/4)*5.255)
   B.poly([v(j,5.481),v(j+1,5.481),f.p(x,6.882,-4.575)],0xf7f5ea)
   B.poly([v(j,5.131),v(j+1,5.131),v(j+1,5.481),v(j,5.481)],white)
   f.block(x+cos(PI*.5*j+PI/4)*4.211,3.021,-4.575+sin(PI*.5*j+PI/4)*5.255,.065,2.415,.065,chrome)
  }
 }
 const a=S.F(mid,-11.135,-1,0,3.637)
 a.block(0,-.217,-.052,6.139,3.312,.49,limestone,5)
 for(const s of [-1,1]){
  const w=s===1?17.18:27.993
  a.block(s*(3.072+w*.5),-.167,-.246,w,1.182,.498,limestone,5)
  a.block(s*(3.072+w*.5),.962,-.246,w,.154,.578,0xc6bda6)
  for(let j=0;j<w;j+=.167){
   const t=s*(j+3.072)
   a.block(t,1.074,-.152,.037,1.367,.037,metal)
   if(j%.876<.16)a.block(t,.95,-.152,.054,1.583,.053,iron)
  }
  for(const h of [1.122,2.167,2.347])a.block(s*(3.089+w*.5),h,-.154,w,.041,.046,iron)
  for(let j=1;j<=3;j++){
   const t=s*(3.072+w*j/3)
   a.block(t,0,-.194,.357,2.616,.398,stone,5)
   a.block(t-.012,2.543,-.194,.457,.148,.483,cap)
  }
  a.block(s*1.065,-.04,.241,.171,2.821,.164,0xb3a68a)
 }
 pineDoor(a,0,.212,0,1.71,2.499,0x743f2c)
 a.block(0,2.683,.288,2.459,.302,.171,stone)
 label(art,'gate','M I T   S A I L I N G   P A V I L I O N',346,40,'#544838',null,'600')(a,0,2.723,.377,2.18,.191)
 roundel(B,a,0,3.779,.414,.469,.052,seal,stone)
 const gableSide=(s,y,z)=>a.p(s*3.264,y,z)
 B.poly([gableSide(-1,3.126,.361),gableSide(1,3.126,.361),a.p(0,4.959,.361)],limestone,4)
 a.block(0,3.094,.348,6.692,.118,.297,cream)
 for(const s of [-1,1])a.beam([0,4.947,.422],[s*3.366,3.104,.422],.114,cream,4)
 for(const x of [2,-2]){
  a.block(x,2.214,.352,.232,.282,.246,metal)
  a.block(x,2.174,.371,.178,.207,.22,0xf2d79b,16)
 }
 S.light(scene,-.44,-12.546,2.57,0xffde9f,.71)
 S.path(mid,-11.3,mid,-20.61,6.98,0xc6b7a4,4,.031)
 for(const x of [-8.4,9.41,18.79,36.053,-22.274])S.tree(x,-15.81,1.08,0x7b8b49)
 for(let j=0;j<7;j++){
  const x=-8.49-j*1.1,z=-17.976,f=S.ground(x,z)
  for(const s of [-1,1])f.beam([0,0,s*.396],[0,.693,s*.396],.037,chrome)
  f.beam([0,.693,-.396],[0,.693,.396],.041,chrome)
 }
}

export function boatHouses(scene,g,mat){
 floatingDocks(scene,g,mat)
 for(const [name,make] of Object.entries({wood:woodPavilion,community,harvard,resch,union})){
  const group=new T.Group(),B=batch(T,mat),art=panelAtlas(1024,{lit:true})
  const [x,z,a]=stations[name],S=site(B,g,x,z,a)
  make({B,S,art,group,g,scene})
  group.add(B.mesh('Boat houses · '+name))
  art.finish(group,'Boat houses · fittings')
  areaDetail(scene,name+' · Charles River',x,z,947,group)
 }
}

function porthole(B,f,x,y,z){
 roundel(B,f,x,y,z,.609,.154,0xc6bca1,0x162f3c,32)
 for(let j=0;j<20;j++){
  const a=j*PI/10
  f.beam([x+.459*cos(a),y+.459*sin(a),z+.051],[x+.601*cos(a),y+.601*sin(a),z+.051],.009,0x9c9485,4)
 }
 for(let j=-6;j<7;j++){
  const v=j*.064,l=Math.sqrt(.442**2-v*v)
  f.block(x,y+v,z+.032,2*l,.026,.044,0x385459)
 }
}
function festivalFlag(B,f,x,y,z,i){
 f.beam([x,y,z],[x,y+1.479,z+1.979],.025,0xb69e71,6)
 const pride=i===3,n=pride?6:13
 const p=(u,v)=>f.p(x+u*1.718+.038*v,y+1.435-.921*v-u*.233+sin(6*u+v)*.079,z+1.903+.363*u+.155*sin(11*u+v))
 for(let j=0;j<n;j++)for(let a=0;a<13;a++){
  const c=pride?[0xc32a2d,0xf27a32,0xf1c731,0x279968,0x2449b6,0x762881][j]:a<=5&&j<7?0x293d6d:j%2?0xece5db:0xb42c38
  B.poly([p(a/13,j/n),p((a+1)/13,j/n),p((a+1)/13,(j+1)/n),p(a/13,(j+1)/n)],c)
 }
 if(!pride)for(let j=0;j<5;j++)for(let k=0;k<5;k++){
  const a=.056+k*.086,b=.054+j*.103
  B.poly([p(a-.013,b-.018),p(a+.013,b-.018),p(a+.013,b+.018),p(a-.013,b+.018)].map(([x,y,z])=>[x+.004,y,z+.009]),0xefede5)
 }
}
function mosaic(art){
 return art.plate('sail mosaic',272,132,c=>{
  rect(c,0,0,272,132,'#e1d6c0')
  function path(values,col='#8f7564',w=4){
   c.beginPath()
   values.forEach(([x,y],k)=>k===0?c.moveTo(x,y):c.lineTo(x,y))
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  for(let j=0;j<3;j++){
   const x=91*j+8
   path([[x,95],[x+71,95],[x+62,105],[x+12,106],[x,95]])
   path([[x+31,17],[x+31,96],[x+31,22],[x+62,87],[x+31,87]])
   path([[x+26,31],[x+26,87],[x+5,87],[x+26,31]])
   path([[x+31,18],[x+52,17],[x+31,13]],'#934a3b',3)
   for(let i=0;i<2;i++)path([[x-8,119+i*6],[x+36,111+i*6],[x+83,119+i*6]],'#5c8e80',3)
   path([[x-8,0],[x-8,132]],'#a19987',1.4)
  }
  rect(c,0,0,272,6,'#9d7164')
 })
}
function community(ctx){
 const {S,B,art,g,scene}=ctx
 const silk=0xdbd6c2,tile=0xa7b4b0,blue=0x215a76,teal=0x346361
 const y=.768,f=S.F(0,0,1,0,y)
 S.clear((x,z)=>x> -22&&x<40&&z> -32&&z<12.5)
 f.block(12.696,-1,-8.57,25.311,4.56,17.139,silk,2)
 f.block(29.293,-.992,-5.471,11.407,5.319,22.848,silk,2)
 for(const d of [-17.149,.003]){
  const front=d>.002
  const W=front?23.589:25.397
  const p=S.F(W*.5,d,front?1:-1,0,y)
  p.block(0,3.437,0,W+.281,.159,.329,0xbeaf9a)
  p.block(0,3.595,0,W+.335,.114,.396,0xe2ddcb)
  p.block(0,3.697,-.044,W+.006,.842,.25,tile,6)
  p.block(0,4.42,.067,W+.048,.143,.126,0xb67f71)
  p.block(0,4.522,-.035,W+.099,.156,.271,cream)
  for(let j=0;j<W/.242;j++)p.block(-W/2+.11+j*.242,3.682,.083,.011,.867,.009,0x878f89)
  for(let j=0;j<4;j++)p.block(0,3.827+j*.186,.084,W,.011,.009,0x8a9998)
 }
 f.block(12.612,4.36,-8.528,25.154,2.866,17.076,0xd0c7ac,5)
 f.block(12.615,7.01,-8.583,27.301,.187,19.161,0x9b9385)
 f.block(12.615,7.192,-8.583,27.418,.294,19.227,white,1)
 f.block(12.615,7.469,-8.583,27.559,.081,19.381,0x9a9f9c)
 for(const x of [3.726,9.694,14.185,20.147]){
  const n=x<7||x>17?4:2
  lights(f,x,4.923,.015,n*1.019,1.799,n,teal,3)
  f.block(x,6.92,.431,n*1.019+.414,.099,.83,0xb6ae97)
 }
 for(let j=0;j<7;j++)festivalFlag(B,f,1.608+3.31*j,4.378,.218,j)
 const side=S.F(0,-8.59,0,1,y)
 side.panel(0,.078,.006,17.076,3.478,silk,2)
 for(let j=0;j<3;j++)lights(side,4.775*(j-1),4.913,.012,3.895,1.812,4,teal,3)
 side.block(0,3.406,0,17.305,.218,.383,0xbab29f)
 side.block(0,3.645,.034,17.211,.911,.131,tile,6)
 for(const x of [-5.39,-1.86,1.86,5.39])porthole(B,side,x,2.221,.039)
 const relief=mosaic(art)
 for(const [x,z,u,v,w] of [[29.31,5.961,1,0,11.414],[23.575,2.979,0,1,5.963],[35.017,-5.42,0,-1,22.84],[30.12,-16.916,-1,0,9.827]]){
  const p=S.F(x,z,u,v,y),n=round(w/2.418)
  p.panel(0,.045,.014,w,3.355,silk,2)
  p.block(0,3.15,.034,w+.219,.143,.284,cream)
  p.block(0,3.276,.083,w+.186,.101,.325,0xf0e9d6)
  for(let j=0;j<n;j++)relief(p,-.5*w+w*(j+.5)/n,3.363,.104,w/n+.006,.99)
  p.block(0,4.346,.04,w+.372,.177,.326,cap)
  const m=round(w/3.4)
  for(let j=0;j<m;j++)porthole(B,p,w*((j+.5)/m-.5),2.061,.071)
 }
 f.block(29.318,4.284,-5.464,11.668,.204,23.053,0xa0998c)
 frontDoor(ctx,f)
 dockSide(ctx)
}

function frontDoor({S,B,art,scene},f){
 const navy=0x0e445e,blue=0x166a97
 const x=11.794
 for(const p of [2.374,6.073,17.672,21.131])porthole(B,f,p,2.202,.024)
 f.block(x,.029,.053,2.653,2.875,.169,0xd1d5c5)
 f.panel(x,.074,.15,2.346,2.623,0x101c1c)
 f.panel(x,.076,.157,1.772,1.969,0x294553,8)
 for(const s of [-1,1]){
  const q=S.F(x+s*1.142,.18,s*.35,.93675,.768)
  q.block(s*.016+.524,0,0,1.071,2.689,.086,blue)
  q.panel(.538,.656,.054,.726,1.742,glass,8)
  q.panel(.538,.656,-.054,.726,1.742,glass,8)
  q.block(.539,.044,0,.973,.394,.096,navy)
  q.block(.539,1.147,0,.914,.038,.16,chrome)
  f.block(x+s*1.249,.026,.198,.143,2.783,.157,navy)
 }
 const mast=art.plate('door board',306,111,c=>{
  rect(c,0,0,306,111,'#f8f6ea')
  ink(c,'C O M M U N I T Y   B O A T I N G',153,19,16,274,'#19496b')
  ink(c,'WELCOME',153,60,52,254,'#123965','900')
  ink(c,'S A I L I N G   F O R   A L L',153,95,15,264,'#173856')
 })
 f.block(x,2.638,.226,2.672,.801,.113,navy)
 mast(f,x,2.671,.292,2.598,.741)
 label(art,'21','21',68,49,'#f9faff','#62787b')(f,x,3.735,.102,.544,.425)
 lightStrip(scene,f,x,3.622,.536,.646)
 f.block(x+1.795,3.697,.253,1.078,.636,.412,0xbebaaa)
 for(let j=0;j<14;j++)f.block(x+1.742+j*.044,3.829,.461,.022,.414,.01,metal)
 f.block(x-3.452,1.149,.209,.376,.443,.363,0x2c3031)
 f.block(x-3.453,1.551,.249,.427,.078,.401,0x40494d)
 for(const s of [-1,1]){
  const a=x+s*(s>0?3.529:2.326)
  f.block(a,1.497,.055,1.42,1.107,.066,0xefeee7)
  art.plate('program'+s,214,158,c=>{
   rect(c,0,0,214,158,'#f6f5ea')
   ink(c,s>0?'COMMUNITY':'JUNIOR PROGRAM',107,27,21,195,'#16395c','900')
   ink(c,s>0?'BOATING, INC.':'ADULT PROGRAM',107,53,22,196,'#16395c','900')
   for(let i=0;i<(s>0?4:1);i++){
    const x=s>0?i*48+24:100
    c.fillStyle=['#006092','#c1413c','#d7a53d','#226b89'][i]
    c.beginPath();c.moveTo(x,67);c.lineTo(x+18,123);c.lineTo(x,123);c.closePath();c.fill()
    c.beginPath();c.moveTo(x-4,77);c.lineTo(x-17,123);c.lineTo(x-4,123);c.closePath();c.fill()
    rect(c,x-19,126,41,5,'#16395c')
   }
  })(f,a,1.521,.096,1.371,1.052)
  const a1=s<0?3.769:19.833
  S.surface([[a1-5,.08],[a1+4,.08],[a1+3.737,3.453],[a1-5.291,3.191]],0x876553,4,.044)
  for(let j=0;j<11;j++){
   const r=1.438+.5*sin(j*2.411)
   shrub(B,S.ground(a1-4.535+j*.731,2.341+.357*sin(j*8)),0,.026,0,1.282,r,0x48743e,j)
  }
  for(let j=0;j<2;j++){
   const t=x+s*2.064,z=3.194+j*2.392
   S.ground(t,z).lathe(0,0,[[.114,0],[.106,.868],[.091,.921],[.042,.974]],ebony,10)
   S.post(t,z,.124)
  }
 }
 S.path(x,.08,x,13.53,4.862,0xcbc0ad,4,.029)
}

function dockSide({B,S,scene,art}){
 const rear=S.F(12.76,-17.175,-1,0,.768)
 lights(rear,0,4.773,.213,23.713,1.981,18,0x466062,2)
 for(let i=0;i<5;i++)racks(rear,(i-2)*4.817,.123,3.462,-.241)
 rear.block(0,4.239,.809,25.629,.212,2.196,0xb0ac9f)
 rear.block(0,3.182,1.843,25.726,1.128,.197,0xeae7dd)
 for(let j=0;j<3;j++){
  lightStrip(scene,rear,7.45*(j-1),3.128,1.941,1.626)
  lifeRing(B,rear,7.45*(j-1),2.132,.646,.353)
 }
 label(art,'CBI','C O M M U N I T Y   B O A T I N G   •   B O S T O N',711,54,'#173c6a')(rear,0,3.326,1.949,15.649,.826)
 const f=S.F(0,0,1,0,.508)
 banner(B,f,5.883,-24.55,12.048,1.305)
 for(const [x,z,w,d] of [[29.91,-33.25,5.114,4.226],[-15.62,-15.686,6.926,3.566]]){
  f.block(x,0,z,w,2.473,d,0xe1dac2,1)
  f.block(x,2.463,z,w+.339,.145,d+.266,0x48645e)
  for(const side of [-1,1]){
   const q=S.F(x,z+d*side*.5,side,0,.51)
   lights(q,-1.21,.981,.019,1.873,1.138,2,white)
   pineDoor(q,1.037,0,0,1.01,2.26,0x255578)
   lightStrip(scene,q,0,2.366,.306,.899)
  }
 }
 for(const x of [8,22,-25]){
  bench(f,x,-21.878,2.812,0xc5a279,metal)
  f.block(x,.746,-21.169,2.508,.066,.86,0xb89a73)
  for(const s of [-1,1])f.block(x+s*.785,0,-21.169,.107,.781,.725,0x867156)
 }
 for(let j=0;j<7;j++){
  const x=-29+4.982*j
  for(const s of [-1,1]){
   f.block(x+s*1.208,0,-26.024,.087,2.372,.135,metal)
   for(let m=0;m<4;m++)f.block(x+s*1.208,.245+m*.551,-25.725,.081,.085,1.131,chrome)
  }
  for(let m=0;m<4;m++){
   const y=.352+.553*m,k=0xf1c935,c=[k,0xd0452f,0x1c8dab,0x99be49][(j+m)%4]
   const row=[[0,.355],[1,.324],[1.622,.196],[1.983,.021]]
   for(const s of [-1,1])for(let i=0;i<3;i++){
    const [a,w]=row[i],[b,W]=row[i+1]
    for(const r of [-1,1]){
     const p=(a,d,h)=>f.p(x+s*a,y+h,-25.718+r*d)
     B.poly([p(a,w,.194),p(a,.027,.061),p(b,.027,.078),p(b,W,.194)],c)
     B.poly([p(a,w,.194),p(a,0,.292),p(b,0,.292),p(b,W,.194)],c)
    }
   }
   f.block(x,y+.265,-25.696,.868,.04,.326,0x424444)
  }
 }
 // Honor Charles Eliot's octagonal plaza and solid bench at the approach.
 const a=S.local(159,-609.7),m=S.ground(...a)
 S.surface(Array.from({length:8},(_,i)=>[a[0]+3.362*sin(i*PI/4),a[1]+3.362*cos(i*PI/4)]),0xb2a899,5,.017)
 m.block(0,0,0,3.023,.381,2.611,0xbcb2a4,5)
 m.block(0,.381,0,3.131,.144,2.723,0xd5ccba)
 m.block(0,.515,0,2.227,1.816,1.736,0xb7b1a0,4)
 label(art,'Eliot','CHARLES  ELIOT',227,34,'#746958',null,'600 23px Georgia')(m,0,1.871,.872,1.297,.188)
 S.post(...a,1.444)
}

function landingBridge(B,S,scene,x,z,l,w,y0,Y){
 const f=S.F(x,z,-1,0,y0)
 const h=Y-y0
 f.block(0,0,-.246,w+.66,.211,1.037,chrome)
 B.poly([f.p(-w*.5,.197,0),f.p(w*.5,.197,0),f.p(w*.5,h,l),f.p(-w*.5,h,l)],0xb5b5ae,4)
 for(const s of [-1,1]){
  const a=s*w*.5
  for(const height of [-.1,.451,1.017])f.beam([a,.197+height,0],[a,h+height,l],height<0?.145:.038,chrome,5)
  for(let j=0;j<=6;j++)f.block(a,.114+(h-.197)*j/6,l*j/6,.058,1.105,.058,chrome)
  const size=.622
  f.block(a,-.344,-.136,.208,size+.438,.725,0xbbb4a6,4)
 }
 lamp(scene,f.p(0,2,0),.57,0xffe3c2)
}
function resch({B,S,art,g,scene}){
 riverWall(S,B,scene,g,true)
 const light=0xdedfdc,wall=0x979ea5
 const f=S.F(0,0,1,0,.604)
 f.block(18.044,-1.29,-16.835,36.1,9.281,33.696,0x92999c)
 f.block(18.044,4.23,-16.936,40.644,.368,39.157,light)
 f.block(18.044,7.993,-16.829,37.279,.494,34.557,light)
 f.block(18.044,8.198,-16.825,37.081,.414,34.107,0x818c98)
 f.block(19.898,8.413,-10.044,5.58,1.074,6.85,0x8e959a)
 for(const s of [-1,1]){
  const p=S.F(s>0?36.114:-.036,-16.849,0,-s,.604)
  lights(p,0,5.388,0,30.735,1.912,26,chrome)
  for(let j=0;j<5;j++)racks(p,6.324*(j-2),0,4.784,.211,chrome)
  for(let j=0;j<27;j++)p.block(j*1.389-18.176,4.43,2.193,.056,1.338,.058,light)
  for(const y of [4.692,5.108,5.59])p.block(0,y,2.194,39.143,.059,.067,light)
 }
 const front=S.F(18.03,-33.711,-1,0,.604)
 for(let j=0;j<=6;j++){
  const a=(j-3)*5.991
  front.block(a,-.165,.068,.182,8.402,.437,light)
  f.block(a+18.033,-.326,.068,.192,8.536,.416,light)
  f.beam([a+18.04,7.936,.571],[a+18.04,11.256,.571],.042,chrome)
 }
 for(let j=0;j<6;j++){
  const x=(j-2.5)*5.995
  lights(f,x+18.04,5.148,.041,5.818,2.247,5,light)
  if(j===2)continue
  for(let u=0;u<34;u++){
   const a=x+u*.17-2.846
   front.block(a,0,.026,.036,7.983,.039,0xa5a7ab)
   f.panel(a+18.04,.242,.034,.024,3.978,0xb4b8b8)
  }
 }
 for(let j=0;j<=40;j++)f.block(18.04+(j-20)*1.008,4.481,2.692,.032,1.118,.058,light)
 for(const y of [4.678,5.03,5.654])f.block(18.044,y,2.672,40.662,.059,.069,light)
 front.panel(-3,4.668,.219,5.695,3.27,glass,8)
 lights(front,-3,7.191,.221,5.544,.636,5,cap)
 pineDoor(front,-3,.267,4.565,2.27,2.38,0x915138)
 label(art,'ROW','RICHARD J. RESCH BOATHOUSE',310,27,'#3b4350','#dbddd6','600')(front,-3,6.941,.397,3.72,.308)
 label(art,'409','409   MEMORIAL DRIVE',238,47,'#343d47')(front,2.441,6.906,.158,2.977,.408)
 landingBridge(B,S,scene,21.03,-33.77,5.682,4.428,5.161,3.987)
 for(let i=0;i<3;i++)front.block(-3,3.208+i*.142,6.077-.284*i,4.557,.172,1.767,0xaba99e,4)
}
function harvard({S,B,art,scene}){
 const wall=0x929b94,pearl=0xe4e2db
 const f=S.F(0,0,1,0,.53)
 f.block(10.521,-.996,-5.936,21.059,7.446,11.945,wall)
 f.block(10.481,6.252,-5.996,21.146,.292,12.058,0x78837d)
 f.block(15.46,5.973,-6.02,11.654,.823,12.403,pearl)
 for(const s of [-1,1]){
  const x=s>0?21.204:-.102
  f.block(x,6.115,-5.981,.247,1.346,12.313,pearl)
  B.poly([f.p(x,6.918,-12.074),f.p(x,7.924,-11.99),f.p(x,6.918,-6.3)],pearl)
  const side=S.F(x,-5.93,0,-s,.53)
  lights(side,0,4.028,0,5.168,1.32,4,pearl)
 }
 for(const x of [12.017,15.352])racks(f,x,.091,2.68,.028,pearl)
 for(const x of [12.611,17.893])lights(f,x,4.234,.135,3.216,1.416,3,pearl)
 f.block(4.753,5.936,.259,9.79,.269,.684,chrome)
 f.block(4.731,6.956,-1.563,9.514,.086,4.056,0x3c4f5b,6)
 for(let j=0;j<5;j++)f.block(.367+j*2.159,6.147,.125,.067,.899,.086,metal)
 f.block(-.635,0,1.203,1.42,.19,2.744,0x918a7f)
 f.beam([-.673,.13,1.321],[-.673,10.886,1.321],.057,chrome,8)
 const side=S.F(10.521,-11.947,-1,0,.53)
 side.block(0,5.876,.026,21.206,.682,.512,pearl)
 for(let j=0;j<147;j++){
  const x=-10.42+j*.142
  if(x>-8.486&&x< -3.806)continue
  side.beam([x,3.19,.054],[min(x+2.62,10.46),5.943,.054],.026,0xa4b0a7,4)
 }
 lights(side,-6.19,3.023,.162,4.209,2.643,4,pearl)
 pineDoor(side,-6.183,.262,3.032,1.31,2.253,0x737f78)
 side.block(-6.193,6.256,.892,4.88,.225,2.11,pearl)
 label(art,'45','HARVARD SAILING',212,29,'#8c2635','#dfdfdb')(side,-6.259,5.711,.394,2.25,.267)
 landingBridge(B,S,scene,16.712,-12,4.239,2.298,3.407,3.691)
}


function union({S,B,art,g,scene}){
 const y=1.681,paint=0xb7ac98,oak=0x8f806e,roof=0x524f4d,dark=0x484540,barn=0x673333
 S.clear((x,z)=>x>-4.98&&x<24.21&&z> -29&&z<4.721)
 const f=S.F(9.829,0,1,0,y)
 f.block(0,-1.618,-12.371,19.745,5.682,24.749,paint,1)
 f.block(0,-1.618,-12.37,19.872,1.711,24.925,0x958676,5)
 f.block(0,3.882,-12.296,20.117,.217,25.226,0x706050)
 // Shallow clapboard wings surround a higher hipped roof. The front
 // dormers sit well back from the cornice and frame the round attic light.
 f.block(0,3.972,-11.19,19.671,.328,14.617,paint,1)
 for(const s of [-1,1]){
  B.poly([f.p(-10.24,4.244,-11.23+s*7.517),f.p(10.24,4.244,-11.23+s*7.517),f.p(5.629,7.239,-11.23),f.p(-5.629,7.239,-11.23)],roof,4,[0,0,7,0,6,3,1,3])
  B.poly([f.p(s*10.24,4.244,-18.747),f.p(s*10.24,4.244,-3.713),f.p(s*5.629,7.239,-11.23)],roof)
  f.block(s*9.95,4.113,-11.25,.428,.179,15.22,cream)
  const face=S.F(9.829+s*9.876,-12.383,0,-s,y)
  face.panel(0,.021,.014,24.735,3.812,paint,1)
  for(const x of [-8.686,-2.53,2.517,8.678])lights(face,x,2.378,.09,1.639,.844,2,oak,2)
  for(let j=0;j<34;j++)face.block(j*.724-11.939,3.732,.118,.101,.127,.406,oak)
  for(const x of [-11.78,-5.69,6.945,11.79])face.block(x,-.497,.098,.083,4.494,.101,dark)
  gable(B,face,0,.297,3.313,5.752,5.33,6.81,paint,roof,oak)
  face.block(0,3.776,-2.559,3.134,1.921,5.417,paint,1)
  lights(face,0,4.046,.196,2.272,1.393,3,barn,2)
  face.block(0,3.841,.758,3.076,.14,1.25,oak)
  for(let j=0;j<=16;j++)face.block((j-8)*.174,3.961,1.298,.056,.916,.062,oak)
  face.block(0,4.84,1.281,3.133,.083,.112,oak)
 }
 for(const x of [-5.292,0,5.292]){
  const w=x===0?3.13:2.152,h=x===0?5.899:5.312
  f.block(x,4.19,-6.277,w,h-4.19,4.222,paint,1)
  gable(B,f,x,-4.108,w+.254,h,4.583,h+w*.318,paint,roof,cream)
  if(x===0)roundel(B,f,x,5.366,-4.032,.983,.128,oak,glass,28)
  else lights(f,x,4.313,-4.117,1.395,.827,2,barn,2)
 }
 for(const x of [-6.21,6.21])lights(f,x,2.425,.034,1.884,.963,2,oak,2)
 f.block(0,.068,.097,1.75,2.742,.213,oak)
 f.block(0,.184,.236,1.236,2.293,.162,0x345ba7)
 lights(f,0,1.752,.305,.93,.577,3,0x345ba7,2)
 f.block(0,.924,.33,.299,.106,.03,0xb9995e)
 f.block(0,.934,.349,.237,.059,.027,0x312920)
 for(const s of [-1,1]){
  f.block(s*.896,.05,.248,.217,2.603,.274,oak)
  f.block(s*.891,2.437,.256,.334,.129,.363,cream)
  f.block(s*.895,.085,.254,.295,.215,.311,cream)
 }
 gable(B,f,0,.742,2.284,2.952,.866,3.457,paint,0x596864,oak)
 label(art,'landing','20',66,41,'#674e38')(f,0,2.64,.418,.224,.139)
 f.block(0,-.111,1.326,2.671,.248,2.416,0xc4bbad)
 S.path(9.829,2.473,9.829,4.998,2.77,0xbfb39d)
 for(const s of [-1,1]){
  f.beam([s*.988,1.031,.317],[s*.988,.927,2.632],.031,dark)
  f.block(s*.988,.019,2.632,.05,.928,.054,dark)
 }
 lightStrip(scene,f,0,2.56,.547,.65)
 for(let j=0;j<25;j++)f.block(-9.438+j*.786,3.733,.117,.094,.143,.398,oak)
 for(const x of [-9.59,-2.92,3.264,9.642])f.block(x,-.224,.102,.096,4.122,.091,dark)
 const rear=S.F(9.829,-24.8,-1,0,.819)
 rear.block(0,.022,0,19.821,4.719,.172,paint,1)
 for(const x of [-6.363,0,6.363]){
  rear.block(x,0,.114,3.568,3.576,.266,oak)
  rear.block(x,.037,.266,3.306,3.423,.081,barn)
  for(let j=0;j<6;j++){
   const a=x+(j-2.5)*.54
   rear.panel(a,.243,.324,.457,1.679,0x552827)
   rear.panel(a,2.104,.327,.452,.523,glass,8)
   rear.panel(a,2.694,.327,.452,.512,glass,8)
  }
  rear.block(x,.013,.349,.044,3.421,.029,oak)
  lightStrip(scene,rear,x,3.689,.284,.906)
 }
 rear.block(0,4.753,-2.855,20.117,.226,6.164,oak)
 for(let j=0;j<=107;j++)rear.block((j-53.5)*.181,4.942,.092,j%9===0?.188:.061,1.16,.142,paint)
 rear.block(0,6.027,.067,19.951,.131,.143,cream)
 banner(B,rear,0,-.256,12.278,1.24)
 S.path(9.831,-24.985,9.831,-38.62,16.043,0x9b9186,4,.014)
}
