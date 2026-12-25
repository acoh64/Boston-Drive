import {stonework} from '../stonework.js'
import {ink,rect} from '../panels.js'
import {cornice,windowUnit,fanlight,gilded} from './elevations.js'
const {sin,cos,abs,PI}=Math
const brick=0xb36149,brick2=0x974b38,rose=0xb08267,cream=0xd2b397,granite=0x926955
const dark=0x383432,steel=0xaeb0a6,cedar=0x694937,green=0x264338,ashlar=0x916657

// Boston's 1888 double firehouse. The truss of the gable, toothed arch
// stones, recessed apparatus and half-height panel doors are all solid.
export function emergencyRig(f,signs,x,y,z,number,ladder=false){
 const {block}=f,red=0xa52720,engine=0xc43229,rubber=0x1a1d20
 block(x,y+.338,z-3.643,2.531,.882,7.674,red)
 block(x,y+1.154,z-.934,2.56,1.746,2.285,engine)
 block(x,y+1.004,z-4.75,2.562,1.483,5.16,0x8c2521)
 block(x,y+.659,z+.188,2.62,.139,.173,0xf2dd9f)
 block(x,y+.604,z-3.311,2.633,.169,7.27,cream)
 block(x,y+.293,z+.353,2.658,.224,.309,steel)
 block(x,y+.517,z+.25,2.549,.089,.433,0x858a83)
 block(x,y+.601,z+.301,1.264,.89,.117,steel)
 for(let j=0;j<8;j++)block(x,y+.667+j*.103,z+.372,1.141,.051,.04,0x323230)
 block(x,y+1.937,z+.206,2.501,.731,.132,rubber)
 for(let d of [-1,1]){
  const u=x+d*.596
  f.panel(u,y+1.982,z+.282,1.129,.656,0x42606a)
  block(u,y+2.678,z+.253,1.131,.065,.098,0x312f2e)
  f.beam([u-.387,y+1.971,z+.297],[u+.396,y+2.132,z+.297],.019,steel,5)
  block(x+d*1.317,y+2.162,z+.016,.139,.392,.199,rubber)
  for(let k=0;k<2;k++)for(let h=0;h<2;h++)block(x+d*(.821+k*.236),y+.763+h*.226,z+.286,.211,.18,.132,h?0xffdf9c:steel)
  block(x+d*.917,y+1.32,z+.265,.508,.14,.091,0xb62222)
  for(let i=0;i<3;i++){
   const Z=z-[.96,5.669,6.584][i],a=x+d*1.112
   f.beam([a-.167,y+.507,Z],[a+.167,y+.507,Z],.416,rubber,12)
   f.beam([a,y+.507,Z],[a+d*.209,y+.507,Z],.226,steel,10)
  }
  if(ladder)for(let j=0;j<2;j++)block(x+d*.402,y+2.967+j*.244,z-3.218,.067,.07,8.216,steel)
 }
 block(x,y+2.83,z-.552,2.646,.103,1.747,0xc2c2ae)
 for(let j=0;j<7;j++)block(x+(j-3)*.346,y+2.958,z+.22,.312,.146,.247,j===3?0xcebfb1:0xba191e)
 if(ladder)for(let j=0;j<22;j++)block(x,y+3.193,z+.838-j*.366,.846,.047,.046,steel)
 const plate=signs.plate('apparatus'+number,344,108,(c,w,h)=>{
  rect(c,0,0,w,h,'#a82620')
  ink(c,'B O S T O N',w*.5,23,29,209,'#ffedbe')
  ink(c,''+number,w*.5,73,68,128,'#f7d999','bold 64px Georgia,serif')
 })
 plate(f,x,y+1.509,z+.272,1.385,.391)
}
function inscription(ctx,f,x,y,r,name){
 const stamp=ctx.signs.plate('engine-bay'+name,487,179,(c,W,H)=>{
  c.strokeStyle='#462d24';c.lineWidth=46;c.beginPath();c.arc(244,286,244,-2.608,-.536);c.stroke()
  c.fillStyle='#e8c594';c.textAlign='center';c.textBaseline='middle';c.font='bold 31px Georgia,serif'
  const letters=Array.from(name)
  for(let i=0;i<letters.length;i++){
   const a=(i-(letters.length-1)/2)*1.895/(letters.length-1)
   c.save();c.translate(244+244*sin(a),286-244*cos(a));c.rotate(a);c.fillText(letters[i],0,0,26);c.restore()
  }
 })
 stamp(f,x,y+r*.428,.668,2.03*r,.739*r)
}
function historicWindow(ctx,f,x,y,z,w,h){
 const {column}=stonework(ctx.B)
 const radius=w*.433
 windowUnit(f,x,y,z,w*.845,h,rose,{sashes:2,frame:green,muntins:true,divide:.497})
 fanlight(ctx.B,f,x,y+h+.013,z+.056,radius,granite,{depth:.231,trim:rose,bays:3,alt:0xa0755e})
 for(const a of [-1,1])column(f,x+a*(w*.484+.113),z+.175,y,h,.118,rose,cream)
}
function gable(ctx,x,y,w,h){
 const {B,f}=ctx
 const {p,beam,block}=f
 B.poly([p(x-w/2,y,.285),p(x+w/2,y,.285),p(x,y+h,.285)],brick,2,[0,0,w/2.4,0,w/4.8,h/2.4])
 for(let s of [-1,1]){
  beam([x+s*w*.506,y-.055,.338],[x,y+h,.338],.159,cedar,5)
  beam([x+s*w*.501,y-.211,.339],[x,y+h-.206,.339],.061,rose,4)
  const a=x+s*(w*.5-.057)
  f.lathe(a,.263,[[.237,y-.182],[.284,y+.114],[.174,y+.289],[.214,y+.448],[.057,y+.613]],granite,8)
 }
 f.lathe(x,.211,[[.243,y+h-.12],[.294,y+h+.115],[.069,y+h+.34]],cedar,9)
 block(x,y-.16,.218,w+.219,.174,.369,granite,4)
 const {curve}=stonework(B)
 curve(f,x,y+1.777,.496,1.718,.353,granite,{alt:rose,depth:.192})
 curve(f,x,y+1.774,.516,2.073,.094,cedar)
 for(let i=0;i<4;i++)windowUnit(f,x+(i-1.5)*1.809,y+.072,.396,1.234,1.571,rose,{sashes:1,headers:true,muntins:true,frame:dark})
 block(x,y+1.773,.474,7.771,.194,.619,granite)
}


export function engineHouse(ctx,q){
 const {f,r,B,signs}=ctx
 const {block,p,panel,beam}=f,w=q.width,l=-w/2
 const {column,curve,ring}=stonework(B)
 const hall=q.opt.design==='station'
 const D=-q.depth
 r.block(0,-.31,D*.5,w,.397,-D+.306,0x817b6e)
 r.block(0,5.512,D*.5,w,.4,-D+.409,0x2b2624)
 for(const s of [-1,1])r.block(s*(w/2-.088),.039,D*.5,.211,5.691,-D+.306,0x5c5047)
 r.block(0,.052,D,w,5.831,.242,0x2f2b26)
 if(hall){
  block(0,0,.086,w,16.119,.386,ashlar,3)
  block(0,10.854,.154,w,5.092,.279,brick,2)
  const x=w/2-3.514
  fanlight(B,f,x,2.68,.365,2.499,granite,{trim:cream,alt:rose,bays:4,depth:.213})
  panel(x,.172,.391,4.96,2.51,dark)
  for(let a of [-1,1]){
   const X=x+a*1.132
   panel(X,.212,.433,2.18,2.28,0xc9d5da,11)
   block(x+a*2.652,.136,.279,.384,2.563,.668,rose,4)
   column(f,x+a*2.982,.344,.156,2.498,.144,granite,rose)
   f.block(x+a*.799,.179,.678,.991,.352,.828,granite,4)
  }
  for(let i=0;i<3;i++){
   block(x,.017,.709-i*.178,4.211,.089*(i+1),.558,rose,4)
   windowUnit(f,x+(i-1)*1.376,6.565,.412,1.181,2.219,granite,{headers:true,frame:dark})
  }
  block(x,9.46,.396,6.644,.879,.276,0x734c3c,4)
  for(let j=0;j<4;j++)ring(f,x+(j-1.5)*1.521,9.93,.551,.132,.217,rose,9)
  for(let i=0;i<3;i++){
   const a=l+1.206+i*1.97
   windowUnit(f,a,1.719,.374,1.234,2.939,rose,{frame:dark,muntins:true})
   historicWindow(ctx,f,a,6.366,.419,1.429,2.488)
  }
  const topX=l+3.463
  gable(ctx,topX,10.581,7.587,4.142)
  block(0,15.448,.163,w,.261,.576,brick2,2)
  gilded(ctx,f,'THE BAC',x,2.116,.618,2.416,.411,'#efe6ce')
  return
 }
 const spring=2.361,radius=2.801,stone=0x9c705a
 block(0,5.204,-.137,w,6.874,.639,ashlar,3)
 block(0,9.837,-.033,w,2.348,.447,brick,2)
 // Close the spandrels above each opening without filling the arch.
 for(let i=0;i<2;i++){
  const x=w*(i-.5)*.496
  for(let j=0;j<30;j++){
   const at=(k,t)=>p(x+radius*cos(k*PI/30),t?5.33:spring+radius*sin(k*PI/30),.167)
   const uv=(k,t)=>[x/2.4+radius*cos(k*PI/30)/2.4,(t?5.33:spring+radius*sin(k*PI/30))/2.4]
   B.poly([at(j,0),at(j,1),at(j+1,1),at(j+1,0)],ashlar,3,[...uv(j,0),...uv(j,1),...uv(j+1,1),...uv(j+1,0)])
  }
  for(const a of [-1,1]){
   const dx=x+a*3.717
   block(dx,-.177,-.426,1.891,5.523,1.164,ashlar,3)
   block(dx,-.145,.274,1.942,.731,.779,rose,4)
   block(dx,1.799,.416,1.942,.145,.461,granite)
   block(dx,2.289,.3,1.964,.221,.537,rose,3)
   block(x+a*(radius+.096),.03,.057,.165,spring,.839,cedar)
   r.block(x+a*2.937,0,-5.236,.224,5.535,10.617,0x584941)
  }
  curve(f,x,spring,.437,radius,.327,cedar,{depth:1.039,steps:27})
  curve(f,x,spring,.523,radius+.34,.818,0xb38665,{depth:.438,steps:27,alt:0xb89072})
  curve(f,x,spring,.537,radius+1.139,.141,granite,{depth:.292,steps:27})
  curve(f,x,spring,.56,radius+1.292,.089,0x553427)
  inscription(ctx,f,x,spring,radius+.703,i?'33  ENGINE  33':'15  LADDER  15')
  emergencyRig(r,signs,x,.095,i?-2.193:-1.161,i?33:15,!i)
  for(let j=0;j<3;j++)historicWindow(ctx,f,x+(j-1)*2.507,6.763,.356,1.916,2.11)
  for(let j=-1;j<=1;j++)r.block(x+j*1.298,5.316,-4.731,.145,.063,6.888,0xffe9c5,16)
  for(const s of [-1,1])f.lathe(x+s*4.121,.521,[[.181,.093],[.174,.395],[.122,2.106]],rose,12)
 }
 block(0,-.109,.186,1.389,5.873,.685,ashlar,3)
 for(const s of [-1,1]){
  const x=s*(w*.5-.17)
  f.lathe(x,.222,[[.339,.036],[.309,2.463],[.164,2.778],[.139,11.719],[.222,11.878],[.124,12.33]],granite,10)
  for(let h of [1.043,1.605,2.194]){
   block(x-s*.435,h,.563,.438,.289,.042,0x534233)
   for(let i=0;i<4;i++)panel(x-s*.435,h+.061+i*.049,.589,.305,.008,cream)
  }
 }
 gable(ctx,0,11.967,w-.404,7.721)
 beam([0,6.558,.405],[0,10.271,4.537],.043,0xb1a495,7)
 const flag=signs.plate('station-flag',369,207,(c,W,H)=>{
  for(let i=0;i<13;i++)rect(c,0,i*16,W,16,i%2?'#e9e7df':'#a7222b')
  rect(c,0,0,148,112,'#213b68')
  for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++)rect(c,10+24*j+(i%2?12:0),5+i*12,4,4,'#eae1cc')
 })
 flag.face([p(-2.809,7.575,4.417),p(-.058,8.318,3.039),p(0,10.211,4.451),p(-2.757,9.641,5.376)])
}
