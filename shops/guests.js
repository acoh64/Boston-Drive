import {rect,ink} from '../panels.js'
const {PI,sin,min}=Math
const earth=0x382722,light=0xffe6a2,oak=0x945530,deep=0x211e1c,cream=0xf1e6cc
const colors=[0x456280,0xcf8249,0xc6b47c,0x435745,0x395560,0x902e3b,0xced4cf,0x6c6a74,0x812e45]
const skin=[0xb67653,0xebbc93,0x9b5c42,0xc58764,0x734532,0xdba47d,0xe2b295,0xb7876e,0xf4d8b7]
const hair=[0x643723,0x422f25,0xc78542,0x30241e,0x593524,0x241d1c,0x988c7a,0x3d281b,0x2a2423]
export function atTable(f,x,z,y,seed,guest,side){
 const s=side||1
 const uniform=colors[(seed*3+guest)%colors.length]
 const tone=skin[(seed+guest*5)%skin.length]
 const trim=hair[(guest+seed*2)%hair.length]
 const pose=sin(seed+guest),a=x+s*.569,b=z+sin(x+s)*.072
 const {lathe,beam}=f
 const pt=(u,v,w)=>[a+s*u,y+v,b+w]
 for(let r of [-1,1]){
  beam(pt(-.014,.493,.086*r),pt(-.342,.458,.106*r),.081,0x33353c,6)
  beam(pt(-.342,.481,.106*r),pt(-.331,.067,.103*r),.056,0x364151,5)
  beam(pt(-.33,.069,.101*r),pt(-.456,.047,.108*r),.046,earth,5)
  const elbow=pt(-.098,.725,r*.192)
  beam(pt(0,.924,.163*r),elbow,.058,uniform,6)
  beam(elbow,pt(-.312,.819,r*.129),.038,tone,6)
 }
 lathe(a,b,[[.118,y+.431],[.132,y+.652],[.179,y+.927],[.082,y+.99]],uniform,7)
 const t=a-.052*s,k=b+.049*pose
 lathe(t,k,[[.073,y+.962],[.062,y+1.017],[.11,y+1.089],[.106,y+1.241]],tone,8)
 lathe(t,k,[[.118,y+1.185],[.11,y+1.269],[.065,y+1.296],[.007,y+1.301]],trim,8)
 if(seed%2)f.block(t+s*.067,y+1.045,k,.092,.21,.168,trim)
 else if(seed%3===0)f.block(t-s*.08,y+1.227,k,.27,.023,.227,uniform)
 const hx=t-.096*s
 f.block(hx,y+1.128,k+.03*pose,.057,.052,.046,tone)
 for(const r of [-1,1])f.block(hx,y+1.174,k+r*.051+.027*pose,.013,.019,.016,earth)
 const X=x+s*.199
 lathe(X,z-.028,[[.131,y+.736],[.139,y+.753],[.012,y+.757]],cream,8)
 lathe(X,z-.023,[[.095,y+.76],[.106,y+.782],[.066,y+.826],[.017,y+.831]],seed%2?0xbf8841:0x748443,7)
 lathe(X,z+.199,[[.043,y+.735],[.049,y+.89],[.002,y+.894]],seed%3?0xdec599:0xddd3c6,6)
}

export function hospitality(seed,kind,name){
 const t=(seed+name.length)%4
 if(kind==='ice_cream')return [0xb3cdd1,0xe5a5b1,0x97acb2,0xf1dca9][t]
 if(kind==='cafe'||kind==='bakery')return [0x9da37a,0x644530,0xb98f6c,0xe7d5b7][t]
 if(kind==='bar'||kind==='pub')return [0x493626,0x5a3036,0x484631,0x35342e][t]
 if(name.includes('Avra'))return 0xe9d8b8
 return [0x78442d,0xc1976c,0x48584a,0x8e573a][t]
}

// The images behind the booths are small two- and three-ink travel prints.
// They reference a bridge, the harbor, the Pru and a ballpark exterior.
function poster(bank,version){
 return bank.plate('city-art-'+version,218,179,(c,w,h)=>{
  rect(c,0,0,w,h,'#f2dcb3')
  const sky=['#d49650','#7eaaa6','#db8466','#648a76'][version]
  const base=['#463d37','#2d494c','#58434a','#274237'][version]
  rect(c,7,7,w-14,h-14,sky)
  c.beginPath();c.arc(155,63,34,0,PI*2);c.fillStyle='#ffe3a0';c.fill()
  if(version===0){
   for(let j=0;j<20;j++)rect(c,8+j*10,107-15*sin(j*3),8,34,base)
   rect(c,60,26,16,109,base)
   rect(c,108,63,29,85,base)
   for(let j=0;j<6;j++)rect(c,70,28+13*j,3,9,sky)
   rect(c,66,12,3,17,base)
  }else if(version===1){
   for(let j=0;j<4;j++){
    const x=41+38*j,y=121+6*sin(j)
    c.fillStyle=j===2?base:'#efd8ad'
    c.beginPath();c.moveTo(x-22,y);c.lineTo(x+15,y);c.lineTo(x+13,y-93+j*16);c.fill()
    rect(c,x-21,y+3,44,4,base)
   }
   for(let j=0;j<6;j++)rect(c,9+j*22,137-j*5,76,2,'#f8e4c1')
  }else if(version===2){
   rect(c,8,87,201,38,base)
   for(let j=0;j<4;j++){
    const x=28+48*j
    rect(c,x-7,54,15,49,base)
    c.beginPath();c.moveTo(x-11,54);c.lineTo(x+11,54);c.lineTo(x,28);c.fillStyle=base;c.fill()
    c.beginPath();c.arc(x+22,115,15,Math.PI,2*Math.PI);c.fillStyle=sky;c.fill()
   }
  }else{
   rect(c,19,44,178,85,base)
   for(let j=0;j<12;j++)rect(c,25+j*14,52,8,52,sky)
   rect(c,39,58,140,28,base)
   ink(c,'B O S T O N',108,72,18,129,'#fce7bf')
   for(let j=0;j<3;j++){
    rect(c,42+j*55,25,4,20,base)
    rect(c,44+j*55,18,17,10,base)
   }
  }
  rect(c,7,126,204,46,base)
  ink(c,['B A C K   B A Y','B O S T O N   H A R B O R','L O N G F E L L O W','F E N W A Y'][version],109,151,17,188,'#ebdab1')
 })
}
export function booths(ctx,q,seed,x,z,width,index){
 const {r,print}=ctx
 const row=(index+seed)%4
 const trim=[0x41372d,0x395946,0x8f473c,0x703332][row]
 r.block(x,.148,z+.37,width-.027,.41,.772,trim)
 r.block(x,.427,z+.212,width-.086,.786,.327,trim)
 for(let j=0;j<11;j++)r.block(x+width*(j-5)/11,.565,z+.421,width*.071,.544,.106,trim)
 const a=poster(print,row),w=min(width*.687,2.151),h=w*.661
 r.block(x,1.475,z+.039,w+.133,h+.135,.152,0x35281f)
 a(r,x,1.539,z+.149,w,h)
 for(let j of [-1,1]){
  const xx=x+j*width*.371
  r.block(xx,.036,z+.887,.098,.644,.082,deep)
  r.block(xx,.684,z+.887,width*.348,.085,.599,oak)
  r.lathe(xx,z+.991,[[.042,.773],[.045,.857],[.03,.868],[.007,.902]],light,6,16)
  r.block(xx,1.932,z+.114,.044,.437,.165,earth)
  r.block(xx,2.144,z+.213,.136,.26,.124,light,16)
 }
}
export function barTop(ctx,x,z,width,index){
 const {r,detail}=ctx
 r.block(x,.093,z+.744,width,.884,.617,earth)
 r.block(x,.957,z+.744,width,.124,.721,oak)
 r.block(x,1.046,z+1.117,width,.052,.061,0xbb8f56)
 if(index%2===0){
  r.block(x,1.081,z+.758,.087,.302,.097,0xc69946)
  r.block(x,1.342,z+.758,.719,.087,.117,light)
  for(let j=-2;j<=2;j++)r.block(x+j*.162,1.333,z+.791,.048,.221,.051,colors[j+3])
 }
 for(let j=-1;j<=1;j++){
  detail.lathe(x+width*.265*j,z+1.347,[[.186,.079],[.139,.125],[.031,.235],[.031,.677],[.172,.733],[.174,.807,0x6b3529],[.009,.838,0x7d3e33]],deep,7)
 }
}
