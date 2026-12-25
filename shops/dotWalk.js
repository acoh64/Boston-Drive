import * as T from 'three'
import {batch} from '../architectural.js'
import {parkFence,acorn} from '../parks.js'
import {areaDetail,bench,shrub,site} from '../publicWorks.js'
import {panelAtlas,rect,ink} from '../panels.js'
import {sculpture,bronze} from '../forms.js'
import {bistro} from './showcases.js'
import {atTable} from './guests.js'
import {gilded,windowUnit,cornice} from './elevations.js'
import {andrew,polish,clapp,mayhew,everett} from './bostonRow.js'

const {PI,cos,sin,abs}=Math
const ivory=0xefe6d1,steel=0x817a70,iron=0x272421,gray=0xb6aea4,walnut=0x603821,gold=0xaf855b

function pear(B,S,art,scene,group){
 S.clear((x,z)=>x>-14&&x<22&&z>-6&&z<15)
 S.surface([[-15,11],[-9,-2],[-4,-6],[4,-7],[16,1],[21,12],[7.4,9],[-4,8]],0xd0bea8,4,.057)
 const f=S.ground(0,0),{block,lathe}=f
 block(0,-.082,0,8.105,.421,7.118,gray,5)
 block(0,.319,0,7.687,.053,6.689,0xad5941,2)
 block(0,.053,-3.741,7.48,.144,.439,0xbaad9b,5)
 lathe(0,0,[[1.338,.315],[1.338,.556],[1.314,.601],[.018,.606]],0xb5b0a2,28,5)
 const metal=bronze('Clapp’s Favorite',group),{loft}=sculpture(metal.B,f)
 const patina=0x9b7249
 loft('y',[[0,.59,0,.345,.311],[0,.677,0,.467,.463],[0,.851,0,.663,.603],[.01,1.132,-.02,.811,.78],[0,1.426,0,.929,.883],[0,1.742,.027,.928,.927],[.028,2.074,.041,.813,.801],[.054,2.463,.044,.594,.58],[.085,2.838,.076,.412,.427],[.128,3.165,.091,.344,.328],[.131,3.399,.113,.229,.203],[.127,3.445,.119,.081,.077]],patina,28)
 loft('y',[[.119,3.336,.083,.133],[.191,3.674,.127,.114],[.206,3.973,.225,.123],[.23,4.046,.325,.136],[.21,4.129,.416,.157],[.218,4.202,.444,.017]],0x5a442b,12)
 lathe(.117,.108,[[.241,3.27],[.256,3.295],[.214,3.359],[.165,3.378]],0x54452c,24)
 metal.finish()
 S.post(0,0,.97)
 for(const [x,z,L,u,v]of [[-9.17,3.5,12.29,.72,-.694],[9.816,2.431,10.35,.879,.477],[.964,7.457,12.892,.988,.151]]){
  const a=S.ground(x,z,u,v)
  a.block(0,-.184,0,L,.723,2.325,0xc9c1b2,4)
  a.block(0,.528,0,L-.762,.028,1.481,0x482a18)
  for(let i=0;i<6;i++){
   const p=(i-2.5)*L*.135
   shrub(B,a,p,.559,.17,.997,.621+.154*sin(i*14),i%3?0x7a8f3f:0x97a644,i)
   S.post(x+u*p,z+v*p,.723)
  }
  S.tree(x-2.069*u,z-2.069*v,.936,0x789249,.442)
  const rot=x< -7?-1:1
  // Cast plaques and a row of bollards with different ornaments.
  for(let j=0;j<3;j++){
   const X=(j-1)*L*.346,D=-1.761*rot
   a.panel(X,.125,1.179,.472,.336,iron)
   a.panel(X,.154,1.185,.426,.288,gold)
   a.panel(X,.169,1.19,.389,.251,iron)
   a.lathe(X,D,[[.134,.029],[.14,.15],[.088,.217],[.087,.798],[.104,.861],[.092,.912],[.163,.983],[.172,1.044],[.073,1.134]],0x47473e,10)
   a.lathe(X,D,[[.153,1.038],[.189,1.086],[.13,1.143],[.041,1.256+.02*j]],0x947851,8)
   S.post(x+u*X-v*D,z+v*X+u*D,.142)
  }
 }
 for(const [x,z]of [[-5.7,-3.1],[4.641,-3.42]])acorn(S,scene,x,z)
 for(const [x,z]of [[-3.582,4.805],[3.139,5.733]])bench(S.ground(x,z,-1,0))
 const plate=art.plate('Clapp',448,171,(c,w,h)=>{
  rect(c,0,0,w,h,'#453622')
  ink(c,'CLAPP’S FAVORITE',224,57,48,403,'#dbc588','bold 41px Georgia')
  ink(c,'E D W A R D   E V E R E T T   S Q U A R E',224,117,19,371,'#dbbd7c')
 })
 plate(f,-2.475,.066,3.568,.857,.271)
}

function dining(B,S,art,scene){
 S.clear((x,z)=>x>40.7&&x<78&&z<-.8&&z>-12)
 S.surface([[43.6,-2],[43.6,-6.4],[53,-6.1],[53.61,-11.5],[64.8,-10.353],[64.41,-7.94],[76.5,-5],[76.26,-1.982]],0xd4c1ad,4,.067)
 S.tree(52.237,-2.93,.76,0x819b49)
 S.tree(70.188,-2.989,.895,0x83964b)
 S.tree(62.495,-6.51,1.04,0x697b42)
 const f=S.ground(59.242,-2.041),{beam,lathe,block,p}=f
 const tan=0x704534,shade=0x993636
 block(0,-.186,0,12.86,.35,2.092,0x926341,1)
 for(let j=0;j<5;j++){
  const y=.153+j*.176
  block(0,y,.975,12.844,.164,.119,tan)
  for(const s of [-1,1])block(s*6.367,y,.013,.138,.166,2.094,tan)
 }
 block(0,1.029,.98,12.974,.076,.275,walnut)
 for(let j=0;j<=4;j++){
  const x=(j-2)*3.178
  block(x,-.011,1.061,.089,2.866,.094,tan)
  block(x,.053,-.937,.091,2.802,.092,tan)
  beam([x,2.813,-1],[x,2.813,1.059],.032,walnut)
  if(j===4)continue
  const mid=x+1.589
  for(let k=0;k<6;k++){
   const a=k/6,b=(k+1)/6
   const pt=(t,z)=>p(x+t*3.178,2.675-.255*sin(PI*t)+.115*z,z)
   B.poly([pt(a,-1.121),pt(b,-1.121),pt(b,1.119),pt(a,1.119)],shade,0,null,[.978,.83,.936,.96])
   if(k===0)beam([x,2.801,.96],[mid,2.634,.968],.008,iron)
   if(k===5)beam([mid,2.634,.968],[x+3.18,2.801,.96],.008,iron)
   const X=x+.255+.518*k
   lathe(X,.963,[[.011,2.724-.126*sin(PI*a)],[.046,2.654-.126*sin(PI*a)],[.011,2.62-.126*sin(PI*a)]],0xffffca,5,16)
  }
  for(let i=0;i<2;i++){
   const X=mid+(i-.5)*1.437
   lathe(X,.97,[[.16,1.091],[.205,1.362],[.226,1.373],[.221,1.432],[.021,1.439]],i?0x765345:steel,9)
   shrub(B,f,X,1.433,.976,.499,.315,i?0xa0b151:0x859541,j*.762+i,6)
   for(let k=0;k<6;k++)lathe(X+sin(k*5)*.148,.986+cos(k)*.136,[[.017,1.517],[.044,1.7+.084*cos(k)],[.013,1.77+.084*cos(k)]],j%2?0xe79388:0xf2cca4,4)
   S.post(59.242+X,-1.88,.913)
  }
  bistro(f,mid,-.012,0x523a2f,0xddcfba,.177,j)
  if(j!==1)for(const d of [-1,1])atTable(f,mid,-.012,.178,j+31,d+1,d)
  S.light(scene,59.242+mid,-1.974,2.36,0xffc989,.214)
 }
 // Side garden with a fence and a small return entrance.
 parkFence(S,[[52.729,-5.682],[55.177,-5.37]],1.368,.147)
 parkFence(S,[[56.639,-5.48],[62.6,-4.965],[64.903,-6.508]],1.384,.149)
 const d=S.ground(58.818,-10.48,.994,.106)
 d.block(0,0,.16,9.944,2.893,.398,0x6b3c2b,1)
 for(let i=-3;i<=3;i++){
  windowUnit(d,i*1.331,.492,.368,1.032,1.856,walnut,{frame:iron,muntins:true})
  if(!(i%2))bistro(d,i*1.331,1.902,0x713e28,0x875433,.09,i+4)
 }
 d.block(-2.865,.111,.527,1.283,2.476,.231,0x3c2521)
 d.panel(-2.842,.888,.656,.931,1.391,0x9aaba7,11)
 gilded({signs:art},d,'G A R D E N',-2.859,2.131,.666,1.089,.206,'#efe3c3')
}

function grounds(B,S,art,scene){
 S.clear((x,z)=>x>69&&x<108&&z>7&&z<17||x>163&&x<219&&z>6&&z<24)
 // Telephone exchange fence and entry walk.
 S.surface([[74,8.27],[107.11,8.3],[107.2,15.7],[74,15.7]],0x798846,4,.046)
 S.path(90.56,8,90.566,14.69,2.822,gray,4,.054)
 for(const [a,b]of [[74.78,89.067],[91.95,107.25]])parkFence(S,[[a,8.298],[b,8.296]],1.41,0,0x696c67)
 for(let j=-4;j<5;j++)if(j){
  shrub(B,S.ground(90.572+j*3.496,12.75),0,.025,0,2.984,1.391,0x5c7039,j)
 }
 for(const i of [76.17,105.641])S.tree(i,9.646,.849)
 // William Clapp House. A garden, a picket fence and the red barn beside it.
 S.surface([[157,7.89],[213.6,7.147],[228,24],[166.394,33.13]],0x90a357,4,.046)
 S.path(193.833,7,193.877,17.3,2.673,0xa9644d,2,.078)
 for(const [a,b]of [[157.3,167.2],[171.617,192.319],[195.445,214.325]]){
  const n=Math.ceil((b-a)/2.078)
  for(let j=0;j<n;j++){
   const d=(b-a)/n,x=a+d*(j+.5)
   const f=S.ground(x,8.213),{block}=f
   block(0,.549,.034,d+.031,.083,.074,ivory)
   block(0,.196,.034,d+.031,.061,.074,ivory)
   for(let k=0;k<14;k++){
    const X=(k/14-.476)*d
    block(X,.013,-.047,.08,.79,.058,ivory)
    f.lathe(X,-.047,[[.058,.795],[0,.909]],ivory,4)
   }
   if(!(j%2)){
    block(-d/2,-.146,.016,.126,1.063,.153,ivory)
    f.lathe(-d/2,.016,[[.115,.898],[.118,.932],[.012,1.053]],ivory,4)
   }
   S.post(x-.48,8.213,.553)
   S.post(x+.451,8.213,.553)
  }
 }
 const sign=S.ground(190.371,10.664,-1,0)
 for(const s of [-1,1]){
  sign.block(1.209*s,-.185,0,.101,2.384,.116,ivory)
  sign.lathe(1.209*s,0,[[.085,2.172],[.06,2.341],[.012,2.441]],ivory,6)
 }
 sign.block(0,.891,0,2.392,1.157,.112,0xf4e8cf)
 gilded({signs:art},sign,'DORCHESTER',0,1.36,.064,2.019,.408,'#344039','bold 43px Georgia')
 gilded({signs:art},sign,'HISTORICAL SOCIETY',0,1.119,.065,2.057,.225,'#4d4937')
 for(const [x,z,k]of [[163.26,10.113,.914],[177.423,12.608,1.18],[188.061,10.782,1.22],[196.243,13.681,.651],[204.8,13.825,1.149],[211.431,8.69,.791]])S.tree(x,z,k,0x91a754)
 for(let j=0;j<7;j++)shrub(B,S.ground(186.971+j*2.59,15.742),0,.021,0,2.102,1.018,0x67773c,j)
 acorn(S,scene,184.254,7.085)
 const f=S.ground(170.89,31.451,-1,0),red=0x9a4031
 f.block(0,-.161,-3.531,12.946,5.548,8.012,red,1)
 for(const d of [-1,1]){
  const r=x=>f.p(x,x===0?7.69:5.3,-3.53+d*4.32)
  B.poly([r(-6.419),r(6.419),r(0)],red)
  const p=x=>f.p(x,x===0?7.69:5.247,-3.53-d*4.368)
  B.poly([r(d*6.686),p(d*6.686),p(0),r(0)],0x443b39)
  f.beam([d*6.686,5.263,.792],[0,7.69,.792],.094,ivory,4)
  f.block(d*1.339,.068,.56,2.64,3.891,.161,0x415036,1)
  f.block(d*2.728,.053,.611,.178,4.172,.177,ivory)
  windowUnit(f,4.698*d,1.62,.59,1.272,1.63,ivory,{frame:ivory,muntins:true})
 }
 f.block(0,4.05,.561,5.678,.227,.214,ivory)
}
function court(B,S,art,scene){
 S.clear((x,z)=>x>24&&x<68&&z< -5&&z> -35)
 S.surface([[29.914,-9.474],[38.465,-32.141],[39.531,-34.121],[58.401,-28.24],[64.524,-11.712],[62.344,-6.98],[27.449,-6.68]],0x6b6461,4,.043)
 for(let j=0;j<9;j++){
  const a=39.102+2.205*j,b=-32.387+1.023*j
  S.path(a,b,a-2.173,b+4.863,.095,0xe1d8bf,4,.063)
 }
 for(let j=0;j<5;j++){
  const b=-11.327-j*2.314
  S.path(31.265+j*.815,b,36.044+j*.815,b-1.784,.1,ivory,4,.072)
  S.path(57.147,b,62.769,b,.1,ivory,4,.071)
 }
 for(const j of [0,2,4,5,7]){
  S.park(38.718+2.205*j,-28.741+1.023*j,-.438+(j===4?PI:0),[3,1,0,0,1,3,2,0][j])
 }
 for(const j of [1,2,3])S.park(33.995+j*.815,-11.026-2.314*j,1.211,j===3?3:0)
 S.park(60.095,-12.54,-PI/2,1)
 S.park(60.18,-15.871,-PI/2,2)
 S.tree(30.644,-10.952,.757)
 for(let j=0;j<4;j++)shrub(B,S.ground(28.226+j*1.204,-8.176),0,.069,0,1.997,1.422,0x748239,j)
 const sign=art.plate('DD',269,320,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff3e5')
  const pink='#dd2875',orange='#eb7021'
  c.strokeStyle=orange;c.lineWidth=13
  c.beginPath();c.moveTo(74,96);c.lineTo(89,210);c.lineTo(179,210);c.lineTo(193,96);c.closePath();c.stroke()
  rect(c,55,76,158,18,orange,7)
  rect(c,74,53,121,16,orange,4)
  ink(c,'D',134,154,81,78,orange,'900')
  ink(c,'DUNK',96,273,45,139,orange,'900')
  ink(c,'IN’',205,273,45,68,pink,'900')
 })
 const post=S.ground(32.804,-8.048,.796,.606)
 post.block(0,-.173,0,.238,3.557,.237,steel)
 for(const s of [-1,1]){
  const d=S.ground(32.804,-8.048,s*.795,s*.606)
  d.block(0,2.498,0,2.016,2.514,.274,iron)
  sign(d,0,2.541,.143,1.937,2.415)
 }
 S.post(32.804,-8.053,.195)
 S.light(scene,32.872,-8.16,3.82,0xffdaa4)
}


function bridge(B,S,art,scene){
 S.clear((x,z)=>x>=5&&x<39&&z<-5.6||x>274&&x<316&&abs(z)<18)
 parkFence(S,[[4.883,-8.741],[26.88,-8.784]],1.413,0)
 parkFence(S,[[32.004,-8.801],[37.176,-8.779]],1.413,0)
 S.tree(31.714,-8.115,.722)
 S.path(3,-10,37.24,-10,4.431,gray,4,.061)
 const f=S.ground(11.764,-6.842,-1,0),yellow=0xffd752
 f.block(0,-.11,0,.067,3.876,.073,steel)
 const stop=art.plate('busDot',148,326,(c,w,h)=>{
  rect(c,0,0,w,h,'#efeddb')
  rect(c,0,0,w,42,'#eda530')
  rect(c,0,222,w,104,'#bb3627')
  ink(c,'T',74,62,70,w-51,'#20272e','900')
  ink(c,'BUS STOP',74,125,29,w-16,'#242727')
  ink(c,'ANDREW',74,178,22,w-23,'#202728')
  ink(c,'NO',74,248,39,w-20);ink(c,'STOPPING',74,292,23,w-21)
 })
 stop(f,0,1.953,.082,.437,.968)
 const sign=S.ground(9.904,-6.967,0,1)
 sign.block(0,-.17,0,.13,4.281,.139,steel)
 const pt=(x,y)=>sign.p(x,4.082+y,.1)
 B.poly([pt(-.692,0),pt(0,-.714),pt(.696,0),pt(0,.72)],yellow,32)
 sign.block(0,3.297,.117,.863,.186,.043,yellow,32)
 const a=art.plate('schoolZone',184,189,(c,W,H)=>{
  const ink='#262729'
  c.fillStyle=ink
  for(const [x,y,h]of [[58,43,100],[119,61,82]]){
   c.beginPath();c.arc(x,y-12,12,0,PI*2);c.fill()
   rect(c,x-13,y,25,h*.584,ink,4)
   c.strokeStyle=ink;c.lineWidth=11;c.lineCap='round'
   for(let s of [-1,1]){
    c.beginPath();c.moveTo(x,y+h*.512);c.lineTo(x+s*19,y+h);c.stroke()
    c.beginPath();c.moveTo(x,y+6);c.lineTo(x+s*26,y+36);c.stroke()
   }
  }
 })
 a(sign,0,3.726,.116,.726,.726)
 for(const s of [-1,1]){
  for(let x=55;x<=181;x+=2.781){
   const z=6.442*s+.174
   const f=S.ground(x,z)
   f.block(0,-.131,0,.091,.898,.121,steel)
   f.block(0,.396,0,2.821,.285,.103,0xa7a9a4,6)
   f.block(0,.512,-.071*s,2.81,.064,.057,0xbab8ac)
   if(x>77&&x<151){
    f.block(0,-.174,1.6*s,.063,2.226,.069,iron)
    f.beam([0,2.043,1.6*s],[0,2.391,1.336*s],.024,iron)
    for(let j=0;j<3;j++)f.block(0,.173+.804*j,1.6*s,2.825,.036,.047,steel)
    for(let k=-7;k<=6;k++){
     for(const j of [-1,1])f.beam([k*.199,.084,1.6*s],[k*.199+.411*j,1.972,1.6*s],.009,steel,3)
    }
   }else if(s>0&&x>150)S.tree(x,10.244,.746)
   S.post(x,z,.173)
  }
 }
 for(const x of [68.57,166.52]){
  const f=S.ground(x,6.384)
  f.block(0,-.541,0,.133,9.615,.15,iron)
  for(const s of [-1,1])f.block(.454*s,8.886,0,.933,.19,.432,0x333536)
  f.block(0,8.872,0,1.728,.056,.34,0xfff6cf,16)
  S.light(scene,x,6.384,8.528)
 }
}

// Paved yards connect directly to a side street. Keep the garage doors
// visible across the whole court, even in a populated parking lane.
export function dotWalk(scene,g,mat){
 function area(axis,center,r,visit){
  const B=batch(T,mat),S=site(B,g,...axis),group=new T.Group(),art=panelAtlas(1024)
  visit(B,S,art,scene,group)
  const mesh=B.mesh('Boston Street | Streets and grounds')
  group.add(mesh);art.finish(group,'Boston Street | Signs')
  const [x,z]=S.world(center,0)
  areaDetail(scene,'Boston Street',x,z,r,group)
 }
 area(andrew,60,229,(B,S,art)=>{
  S.clear((x,z)=>x>8&&x<40&&z< -5||x>76&&x<105&&z>7)
  S.surface([[-3.336,-37],[21.579,-36],[36.299,-11],[33.673,-6.949],[0,-6.45]],0x727272,4,.064)
  S.surface([[-4.422,7.273],[16.458,7.192],[17.493,25.79],[-7.294,25.043]],0x777673,4,.065)
  for(let j=0;j<5;j++)S.path(11.617+j*2.709,-8,11.617+j*2.709,-12.668,.101,ivory,4,.079)
  for(const j of [0,1,3])S.park(12.99+j*2.709,-10.109,0,j===3?1:0)
  for(let j=0;j<3;j++)shrub(B,S.ground(5.011+j*1.321,9.028),0,.024,0,1.786,1.294,0x658345,j)
  for(let i=0;i<3;i++)S.tree(78.194+i*13.412,8.111,.867)
  parkFence(S,[[78.63,11.122],[105.22,11.268]],2.28,.061)
  const sign=S.ground(1.014,8.336,-1,0)
  sign.block(0,.026,0,.898,2.106,.898,0x9e5338,2)
  sign.block(0,2.094,0,1.283,1.018,1.246,0x214684)
  gilded({signs:art},sign,'Rockland Trust',0,2.231,.626,1.236,.452,'#fff')
  S.post(1.014,8.336,.426)
 })
 area(polish,157,391,(B,S,art)=>{
  bridge(B,S,art,scene)
  S.surface([[272,6.266],[298,6.268],[307,9],[307,20],[278,23],[272,20]],0x80807a,4,.064)
  for(const j of [0,2,3])S.park(278.775+3.669*j,15.642+j*.154,PI-.126,j===3?2:j===2?3:0)
  S.path(292.497,-7.876,314.483,-7.722,3.847,0xc9bcaf,4,.059)
  S.tree(295.746,-6.772,.687)
  acorn(S,scene,310.127,-6.575,.953)
 })
 area(clapp,149,304,grounds)
 area(mayhew,84,281,(B,S,art)=>{
  dining(B,S,art,scene)
  S.clear((x,z)=>x>=-17&&x<34&&z>6.8&&z<39||x>91&&x<130&&z<-.81&&z>-22)
  S.surface([[-1.792,10],[-.55,9.325],[28.4,11.54],[18.7,35.84],[-8.406,26]],0x797776,4,.051)
  parkFence(S,[[-.413,11.2],[7.5,12.217]],1.792,.087)
  parkFence(S,[[17.593,13.074],[22.447,13.344]],1.792,.087)
  S.surface([[90,-21],[92,-4.736],[139,-3.207],[139.303,-16]],0x6b6a66,4,.059)
  parkFence(S,[[93.976,-4.951],[124.163,-5.611]],1.846,.018)
  for(const j of [0,2,3,5,7,8]){
   S.park(99.918+3.19*j,-14.403+.61*j,-.19+(j%3?PI:0),[0,0,1,3,0,0,0,1,3][j])
  }
  for(const j of [0,1,3,4])S.park(-2.371+j*2.579,19.524,PI-.14,[0,3,0,2,1][j])
  S.tree(99.319,-3.36,1.024)
  S.tree(124.52,-3.41,.844)
 })
 area(everett,46,271,court)
 area([1111.4,3751.2,-.638],0,193,pear)
}
