import {stonework} from '../stonework.js'
import {dice} from '../architectural.js'
import {bench} from '../publicWorks.js'
import {gilded,windowUnit,insetFrame,fanlight,cornice,pediment,oriel,upper} from './elevations.js'
import {bistro} from './showcases.js'
import {atTable} from './guests.js'
const {PI,cos,sin,round}=Math
const steel=0x333431,white=0xede5d3,stone=0xd1b79e,grey=0xb5afa1,oak=0xa5784c,olive=0x505c49
const rose=0xb2836b,plinth=0x6a5f58,buff=0xb6977f,metal=0x454039,dark=0x252222,red=0x94442f
function tallArcade(B,f,x,d,w,n,base=5.712,scale=1){
 const a=w/n,h=20.863*scale,cap=base+h
 const deep=.725
 f.block(x,base-.127,d-deep*.476,w,h+.253,deep,stone,5)
 for(let j=0;j<n;j++){
  const X=x+((j+.5)-n/2)*a,width=a*.61
  const Y=base+scale*1.186
  windowUnit(f,X,Y,d+.113,width,7.834*scale,stone,{frame:white,sashes:3,divide:.696,muntins:true})
  windowUnit(f,X,Y+scale*9.217,d+.113,width,7.474*scale,stone,{frame:white,sashes:3,divide:.456,muntins:true,apron:buff})
  fanlight(B,f,X,Y+16.691*scale,d+.133,width*.5,stone,{bays:3,rib:white,trim:buff,lip:.062})
  f.block(X-a*.5,base+.12,d+.132,.673,h,.516,stone,5)
  f.block(X-a*.5,cap-.649,d+.142,.873,.419,.691,buff,5)
 }
 f.block(x+w*.5,base+.029,d+.132,.714,h,.576,stone,5)
 f.block(x,base-.148,d+.113,w+.311,.534,.843,stone,5)
 f.block(x,cap-.411,d+.06,w+.714,.441,.772,stone,5)
 for(let i=0;i<=n;i++){
  f.lathe(x+(i-n*.5)*a,d,[[.244,cap],[.318,cap+.163],[.247,cap+.353],[.021,cap+.48]],white,8)
 }
}
function planters(ctx){
 const {f,B,outside:q}=ctx,{p}=f
 const random=dice(87651)
 // An alternating light granite paving pattern widens out into the circle.
 for(let k=0;k<21;k++){
  const d=1.191+1.938*k,width=k<10?11.585+8.751*sin(PI*(k+.5)/10):11.591
  for(let j=-7;j<8;j++){
   const X=j*2.856+(k%2)*1.428
   const a=Math.max(-width,X-1.424),b=Math.min(width,X+1.424)
   if(b-a<.04)continue
   const c=random()<.126?0x938e84:k%2?0xc3beb3:0xbcb6a9
   const y=.073
   B.poly([p(a,y,d-.962),p(b,y,d-.962),p(b,y,d+.964),p(a,y,d+.964)],c,4)
  }
 }
 for(let s of [-1,1]){
  for(const [x,d,r] of [[8.978,12.961,2.631],[8.476,26.843,2.709],[7.788,34.828,2.367]]){
   const X=s*x
   f.lathe(X,d,[[r,.048],[r+.166,.123],[r+.183,.435],[r+.083,.511],[r,.517],[r,.654,0x9d998c],[.03,.659,0x41372a]],0x4c4c45,26)
   for(let j=0;j<56;j++){
    const a=j*2.4,R=r*Math.sqrt((j+1)/56)*.903
    const x=X+R*sin(a),z=d+R*cos(a)
    const h=.69+random()*.437
    q.lathe(x,z,[[.227,.561],[.414,h],[.083,h+.27]],j%7===1?0x9cac68:[0x475522,0x7a8e39,0x567738,0x3e5b32][j%4],6)
    if(j%3===0)q.lathe(x,z,[[.066,h+.097],[.156,h+.223],[.052,h+.307]],j%2?0xe7d18a:0xd6d4b6,5)
   }
  }
  for(const [u,z] of [[5.825,15.816],[6.628,22.69],[7.983,3.965],[14.739,12.664]]){
   const [g]=insetFrame(B,f,s*u,z-.54*s,s*u,z+.54*s)
   bench(g,0,0,2.847,0x8b6948,0x403831)
  }
  for(let j=0;j<4;j++){
   const x=(7.472+j*2.025)*s
   bistro(q,x,7.332,dark,white,.08,j)
   if(j%2)atTable(q,x,7.332,.08,j+7,3,s)
   bistro(q,x,16.076,dark,stone,.08,j)
  }
 }
 for(let j=0;j<3;j++)f.block(-9.126+j*1.46,.782,36.527,.08,.813,.166,metal)
 gilded(ctx,f,'500',-7.678,1.141,36.747,4.164,1.841,'#cbc9bd','bold 67px Georgia')
}
export function courtyard(ctx,q,entry,wall){
 const {B,f,r}=ctx,{block,p}=f
 const {curve}=stonework(B)
 planters(ctx)
 r.block(0,-.054,-2.79,24,.141,6.24,0xb3aa97,4)
 r.block(0,.014,-5.761,24,25.558,.114,0x5b5645)
 for(let j=0;j<6;j++){
  r.block(0,4.008+j*4.046,-3.684,24,.409,3.871,0x46463b)
  for(let k=-4;k<=4;k++)r.block(k*1.427,3.861+j*4.046,-3.668,.847,.061,.441,0xffecc1,16)
 }
 entry(ctx,0,.139,.255,6,7.449,2.949,steel)
 wall(ctx,0,3.066,.256,7.48,13.239,7,8,steel,.11)
 fanlight(B,f,0,16.276,.277,3.747,stone,{depth:.516,bays:7,rib:steel,lip:.266,mid:true})
 curve(f,0,16.267,.844,4.185,.312,white,{depth:.53})
 block(0,20.051,.201,9.821,5.334,.257,rose,5)
 for(let i=0;i<20;i++){
  const at=(j,top)=>p(3.747*cos(j*PI/20),top?20.132:16.272+3.747*sin(j*PI/20),.188)
  B.poly([at(i,0),at(i,1),at(i+1,1),at(i+1,0)],rose)
 }
 gilded(ctx,f,'500',0,3.244,.453,2.267,1.095,'#e6e2d4','bold 63px Georgia')
 for(let s of [-1,1]){
  block(s*7.962,.025,.13,8.393,25.94,.489,rose,5)
  block(s*7.963,.026,.391,8.331,1.241,.217,plinth,5)
  block(s*4.151,.014,.539,.786,16.443,.716,white,5)
  for(let k=0;k<38;k++)for(let j=0;j<6;j++){
   const y=1.631+k*.637,x=(4.753+j*.637+(k%2)*.3185)*s
   B.poly([p(x-.318,y,.394),p(x,y-.319,.394),p(x+.318,y,.394),p(x,y+.319,.394)],0x986856)
  }
  block(s*8.172,.057,.448,1.811,26.312,.765,stone,5)
  block(s*8.172,.052,.837,.121,26.312,.125,buff,5)
 }

 // The returns are rounded on both sides with a narrow, open passage
 // from the rotunda to the sidewalk.
 for(let s of [-1,1]){
  const sign=s>0?1:-1
  const pts=[[8.949,.246],[12.089,1.481],[15.17,1.963],[18.247,4.041],[20.167,7.739],[20.61,10.938],
   [20.018,15.413],[18.36,18.212],[15.628,20.125],[11.357,20.733],[11.427,33.73]]
  for(let j=0;j<pts.length-1;j++){
   const a=pts[j],b=pts[j+1]
   const [h,w]=insetFrame(B,f,...(sign===1?[a[0],a[1],b[0],b[1]]:[-b[0],b[1],-a[0],a[1]]))
   const doors=j===4||j===5
   h.block(0,-.067,-.266,w+.17,6.17,.617,stone,5)
   h.block(0,.059,.047,w+.059,1.013,.272,plinth)
   const n=round(w/4.933)||1
   const arc=w/n
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*arc
    windowUnit(h,x,doors?.129:1.063,.163,arc*.69,doors?4.787:3.773,buff,{frame:steel,sashes:2,divide:.66})
    h.block(x,2.733,.314,arc*.698,.511,.117,steel)
   }
   tallArcade(B,h,0,.125,w,n)
   if(doors&&s<0)gilded(ctx,h,'CACTUS  CLUB',0,2.807,.392,w*.61,.336,'#f7ecd6')
  }
 }
}

function fiveHundred(ctx,q){
 const {f,B}=ctx,{block}=f
 const {axis:x,width:w}=q
 if(q.opt.edge){
  tallArcade(B,f,0,.245,w,3)
  return
 }
 if(x<295){
  tallArcade(B,f,0,.133,w,round(w/4.758))
  const n=round(w/5.409)
  for(let j=0;j<=n;j++)block(w*(j/n-.5),-.083,.332,.631,4.588,.676,stone,5)
  if(q.name==='Cactus Club Cafe'){
   for(let k=-1;k<=1;k++){
    const X=-5.326+k*3.436
    f.lathe(X,2.128,[[.322,.006],[.222,.106],[.037,.178],[.031,1.192],[.242,1.372,0xd7ad31],[.142,2.473,0xf9c848],[.021,2.613,0xc59328]],steel,9)
    f.block(X,.033,2.698,2.636,.549,.696,0x57514b,5)
    for(let j=0;j<5;j++)ctx.outside.lathe(X+(j-2)*.512,2.725,[[.269,.523],[.348,.794],[.091,1.108]],olive,7)
   }
  }
  if(!q.name){
   block(0,4.386,.167,w,1.452,.323,stone,5)
   for(let j=-1;j<=1;j++)block(j*w*.332,4.536,.327,w*.293,.979,.156,steel)
  }
  if(x<217){
   const [g,L]=insetFrame(B,f,w/2,.012,w/2+7.478,-7.232)
   tallArcade(B,g,0,.321,L,2)
   g.block(0,0,-.062,L,5.939,.248,stone,5)
   for(let j of [-1,1])windowUnit(g,L*.253*j,.329,.183,L*.379,4.987,buff,{frame:metal,sashes:2,divide:.51})
  }
  return
 }
 const front=x>324?.546:.266
 const n=round(w/3.818)
 upper(ctx,q,{top:x<310||x>332?25.673:20.367,depth:front,n,levels:x<310||x>332?4:3,size:.699,body:stone,shade:white,grain:5,lit:.695,frame:metal,sashes:2,muntins:true,pier:stone,band:buff,arch:0})
 if(x<310){
  oriel(ctx,-2.168,.093,front,6.381,4.593,{grain:0,body:steel,shade:metal,center:.567,proud:.903,levels:1,lit:.807,sashes:2,brackets:false})
  block(0,4.337,.18,w,.512,.441,stone,5)
 }
 if(q.name==='Trader Joe’s'){
  for(let s of [-1,1])block((w*.5-.381)*s,-.19,.333,.74,6.051,.855,stone,5)
  block(0,4.013,.287,w-.851,.209,.558,metal)
 }
 if(x>331&&x<347)for(let s of [-1,1])block((w*.5-.673)*s,-.183,.996,1.335,4.989,2.31,stone,5)
}


function threeNinetyNine(ctx,q){
 const {f,B}=ctx,{block}=f
 const {axis:x}=q
 const width=61.348,X=471.251-x
 if(q.kind==='office'){
  block(0,.009,1.894,11.069,.077,4.137,0x90867c,4)
  block(0,6.572,1.712,10.574,.187,4.323,steel)
  for(let j=-3;j<=3;j++){
   block(1.487*j,6.432,1.934,.064,.143,3.51,dark)
   block(1.487*j,6.364,2.94,.098,.071,.853,0xffe1ab,16)
  }
  const brick=0xb26e4b
  upper(ctx,q,{from:X-width*.5,to:X+width*.5,start:6.539,top:30.845,depth:.329,levels:6,n:15,body:brick,grain:2,shade:stone,frame:0x60473b,size:.642,lit:.634,band:0xaca087,sashes:2,crown:false})
  for(const [dx,Y]of [[-23.657,24.487],[-11.456,28.821],[11.513,28.821],[23.802,24.471]]){
   const v=X+dx
   oriel(ctx,v,6.186,.308,5.555,Y-6.022,{levels:round((Y-6.22)/4),proud:2.273,grain:5,body:grey,shade:stone,frame:metal,center:.405,lit:.792,sashes:2,sideSash:2,division:0,brackets:false})
  }
  for(let i=-1;i<=1;i++){
   const x=X+i*22.521
   block(x,30.366,-2.792,13.375,9.874,2.301,brick,2)
   windowUnit(f,x,30.556,-1.57,5.488,5.549,stone,{frame:metal,divide:.541,sashes:3})
   fanlight(B,f,x,36.104,-1.496,2.744,stone,{rib:metal,trim:buff})
   for(let s of [-1,1])windowUnit(f,x+s*4.481,31.993,-1.576,1.327,4.254,stone,{frame:metal,divide:.465})
  }
  for(let i=-4.5;i<=5;i++){
   const x=X+i*6.014
   block(x,40.181,-4,5.974,7.733,.651,0x334b5b)
   for(let j=0;j<2;j++){
    f.panel(x,40.309+3.846*j,-3.627,5.911,3.756,0x9fc2d4,11)
    block(x,40.309+3.846*j,-3.584,.087,3.744,.104,white)
   }
  }
 }else{
  block(0,5.224,-.189,q.width,1.422,.979,0xc3b5a2,5)
  for(let s of [-1,1])block(s*(q.width*.5-.311),.008,.169,.613,5.625,.559,stone,5)
 }
}
function north(ctx,q){
 const {f,B}=ctx,{block}=f,{axis:x,width:w,number:n}=q
 if(+n===399)return threeNinetyNine(ctx,q)
 if(n==='355'||n==='359'){
  if(n==='355'){
   upper(ctx,q,{top:14.487,levels:3,n:2,body:0x9b4536,shade:grey,frame:dark,dentils:true,lit:.611})
   oriel(ctx,0,3.793,.151,3.976,10.736,{body:0x7f6156,shade:plinth,levels:3,proud:1.136,center:.42,panels:0x986750})
  }else{
   upper(ctx,q,{top:19.955,levels:4,n:3,body:red,shade:white,grain:2,depth:.135,keys:true,dentils:true,frame:0x405b51,lit:.689,pier:0x93452f})
   for(let i of [-1,1]){
    const x=i*2.327
    oriel(ctx,x,4.283,.122,4.061,11.546,{levels:3,center:.657,proud:.817,body:0x719382,shade:0x91aa9b,grain:0,panels:0x5e8575,frame:0x3d5453,sideSash:0,sashes:2})
   }
   pediment(B,f,0,19.804,.427,9.773,2.419,white)
  }
 }else if(n==='443'){
  upper(ctx,q,{top:19.785,n:1,levels:4,body:stone,shade:white,grain:5,size:.779,depth:-1.074,muntins:true,sashes:3})
 }else if(n==='437'){
  upper(ctx,q,{top:20.893,n:2,levels:4,body:buff,shade:stone,grain:5,depth:-2.617,size:.517,lit:.758})
  block(0,4.483,-1.853,w,1.735,4.02,stone,5)
 }else if(n==='431'){
  block(0,4.615,-1.853,w,1.023,3.924,stone,5)
  oriel(ctx,0,4.788,-3.925,w,15.992,{proud:3.578,center:.346,levels:4,lit:.616,body:0xd7cabc,shade:cream2,frame:metal,sashes:3,sideSash:4,division:.18,grain:5,brackets:false})
 }else if(n==='425'){
  upper(ctx,q,{top:27.716,grain:5,depth:.117,levels:5,n:2,sashes:2,body:buff,shade:white,lit:.769,band:stone,pier:buff,arch:16})
 }else{
  const w=q.width
  upper(ctx,q,{top:33.162,n:round(w/3.38),levels:7,size:.668,frame:metal,lit:.635,body:0xbca88a,shade:cream2,header:true,grain:5,band:stone,depth:.243,arch:1,dentils:true})
 }
}
const cream2=0xe7dfcf
function berkeley(ctx,q){
 const {width:w,axis:x,number:n}=q
 const {f,B}=ctx,{block}=f
 const green=0x69857e,white=0xe5e0d4
 if(x<431){
  const n=round(w/3.787)
  upper(ctx,q,{top:27.837,n,levels:6,body:white,grain:5,shade:0xd1c9b7,sashes:3,lit:.833,size:.808,depth:.23,frame:green,division:.682,pier:0xddd4c2,apron:0xb0ada2})
  for(let j=0;j<=n;j++){
   const X=-w*.5+(w-.48)*j/n+.24
   block(X,-.093,.33,.389,27.581,.59,white,5)
   for(let h of [5.803,9.386,12.948,16.691,20.163,23.787,27.298]){
    block(X,h-.327,.474,.476,.34,.344,white,4)
    block(X,h-.25,.547,.573,.094,.386,grey)
    for(let k=-1;k<=1;k++)block(X+.132*k,h-.446,.668,.068,.247,.111,stone)
   }
  }
  if(q.number==='416'){
   f.block(0,3.361,.334,2.194,.353,1.193,green)
   fanlight(B,f,0,3.608,.767,1.081,green,{trim:green,lip:.066,rib:green})
   for(let i=-6;i<=6;i++)f.beam([i*.156,3.642,.741],[i*.163,3.68+.936*cos(i*PI/13),.867],.019,green,4)
  }
 }else if(x<443){
  cornice(f,0,5.141,.146,w,stone,metal,28)
 }else if(x<451||x>493){
  const gate=x<451
  upper(ctx,q,{body:gate?0x83402d:0xa25a3f,shade:white,n:gate?3:4,levels:gate?5:4,top:gate?23.841:17.921,lit:.632,size:.595,keys:true,band:0x894937,arch:gate?16:8,dentils:true})
 }else{
  upper(ctx,q,{body:0xbfa684,grain:5,shade:stone,n:round(w/3.955),levels:2,top:11.414,lit:.811,depth:.183,size:.791,sashes:3,pier:buff,band:stone})
  if(q.kind==='lighting'){
   const rnd=dice(8299)
   for(let i=0;i<20;i++){
    const x=w*(rnd()-.5)*.97
    if(x> -6.461&&x< -4.14)continue
    const z=-.18-.817*rnd(),y=1.541+1.791*rnd(),r=.077+(.854*rnd())**4*.21
    ctx.r.beam([x,y,z],[x,3.98,z],.012,metal,4)
    ctx.r.lathe(x,z,[[.023,y-r],[r,y-r*.29],[r*.977,y+r*.566],[.043,y+r]],i%2?0xefd7a3:0xffe8ce,7,16)
   }
  }
 }
}
function newStone(ctx,q){
 const {f,B}=ctx,{block,panel}=f
 const {width:w,axis:x,kind}=q
 const X=x-535.871
 const steel=0x49525c,marble=0x979da0
 const n=round(w/3.771)
 const pitch=w/n
 for(let i=0;i<=n;i++){
  const v=w*(i/n-.5)
  block(v,-.113,.271,.611,5.912,.818,steel,5)
  block(v,1.016,.716,.074,2.998,.084,0xffdca2,16)
  if(i===n||kind==='office')continue
  const a=v+pitch/2,col=x>536?0x792322:0x1b3555
  const P=j=>[a+(j%2?1:-1)*pitch*.455,j<2?4.46:3.537,j<2?.315:1.312]
  B.poly([P(0),P(1),P(3),P(2)].map(p=>f.p(...p)),col)
  block(a,3.269,1.311,pitch*.919,.31,.074,col)
  block(a,4.413,.164,pitch,.931,.361,steel)
 }
 if(kind==='office'){
  const W=66.531,left=X-W*.5
  block(X,5.005,.513,W,.711,.716,steel,5)
  block(0,4.263,1.622,w,.238,3.718,dark)
  block(0,4.196,1.609,w-.12,.069,3.592,0xffeac7,16)
  gilded(ctx,f,'350',0,3.041,.405,1.591,.608,'#fcf0dc')
  for(let i=0;i<17;i++)for(let j=0;j<8;j++){
   const x=left+(i+.5)*W/17
   const z=.361-(j>5?1.956*(j-5):0),y=5.672+j*3.972
   block(x,y,z-.613,W/17,3.987,1.338,marble,5)
   panel(x,y+.245,z+.063,W/17-.496,3.378,0xd6e3ed,11)
   block(x,y,z+.106,W/17,.318,.286,marble,5)
   block(x-W/34,y,z+.144,.433,3.987,.372,marble,5)
   if(!((i+j)%4))block(x,y+3.308,z+.126,1.645,.037,.134,0xc5d1cf,16)
  }
 }
}
export function eastBay(ctx,q){
 switch(q.id){
  case 58212:return fiveHundred(ctx,q)
  case 58446:return north(ctx,q)
  case 54598:return berkeley(ctx,q)
  case 54538:return newStone(ctx,q)
  case 58332:{
   const {width:w}=q,{block}=ctx.f
   upper(ctx,q,{n:round(w/4.33),top:10.968,levels:1,body:0xe0dcd0,shade:0xc8c1b4,grain:5,frame:steel,depth:.196,lit:.631,size:.676,sashes:3,muntins:true})
   for(let j=0;j<=round(w/5.732);j++){
    const x=w*(j/round(w/5.732)-.5)
    block(x,-.173,.186,.836,j===0||j===round(w/5.732)?5.526:4.169,.538,0xd8d2c6,5)
    block(x,0,.25,.87,.467,.671,grey,5)
   }
  }
 }
}
