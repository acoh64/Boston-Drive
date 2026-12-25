import {lobbyLane} from '../traffic/lanes.js'
import {type} from './redSign.js'
import {acorn} from '../parks.js'
import {bicycle} from '../bicycles.js'
import {shrub} from '../publicWorks.js'
import {clamp} from '../roads.js'

const {round,min,max,PI,cos,sin}=Math
const cement=0xddd8c8,dim=0xb3ad9f,bronze=0x26272b,stone=0xd3cebe,white=0xebe7dd,oak=0x805036
const steel=0x948f87,black=0x191e23,lobby=0x963e37,iron=0x56575a
const glass=0x84969e,curb=0xc1b3a2
const y0=2.704
export function leeStair(a,d){
 if(a< -85.408||a> -53.876||d> -3.601||d< -11.399)return
 return y0+.926-.853*clamp((-d-8.383)/3.016,0,1)
}

// Samuel Tak Lee Building. Eight mullions per wide band and deeper
// shadows at the projecting stair tower and building returns.
function strips(V,left,z,right,Z,base,height,levels,n,offset=0){
 const {w,f}=V.along(left,z,right,Z,y0)
 const mid=w/2
 f.block(mid,base,-.173,w,height-base,.421,cement,4)
 const pitch=(height-base)/levels
 const border=.431,width=w-2*border,pane=width/n
 for(let j=0;j<levels;j++){
  const y=base+j*pitch,h=pitch*.601
  f.block(mid,y,-.044,w,h+.16,.435,black)
  f.panel(mid,y+.062,.201,width,h,glass,8)
  for(let i=0;i<=n;i++){
   const x=border+i*pane
   f.block(x,y+.037,.272,.072,h+.058,.174,bronze)
   if(i<n){
    if((j*13+i*17+offset+8)%11===2)f.panel(x+pane/2,y+.059,.21,pane-.055,h,0x9fa79b,11)
    f.panel(x+pane/2,y+h*.891,.224,pane-.059,.211,0x20262c,0,.64)
   }
  }
  for(const s of [-1,1])f.block(mid+s*(w-border)/2,y,.19,border+.047,pitch,.584,white,4)
  f.block(mid,y-.065,.266,width,.141,.398,dim)
  f.block(mid,y+h+.077,.183,width,pitch-h-.071,.627,cement,4)
  for(let i=2;i<n;i+=2)f.block(border+i*pane,y+h+.118,.496,.022,pitch-h-.118,.006,dim)
 }
 f.block(mid,height-.001,.212,w+.023,.087,.648,steel)
}
export function lee(V,g){
 const {S,art,B,scene}=V
 const {f,glass:film}=V.frame(0,0,1,0,y0)
 const l=-81.001,r=-56.936,D=4.607
 // The surveyed elevation, including the narrow hinge facing the
 // Rogers Building, is kept above the entrance and in the rear court.
 strips(V,l,3.81,-74.177,3.81,5.09,21.612,4,8)
 strips(V,-74.16,2.754,-63.761,2.754,5.09,21.612,4,12,4)
 strips(V,-63.72,3.732,r,3.732,5.09,21.612,4,8,3)
 strips(V,-81.793,9.488,-81.793,1.09,5.094,26.452,5,9)
 strips(V,-89.926,9.646,-82.916,9.646,5.094,26.452,5,8,7)
 strips(V,-90.836,-1.186,-90.836,8.469,5.094,26.452,5,10,5)
 strips(V,-55.987,2.685,-55.987,-4.113,5.09,21.61,4,8)
 for(const [x,z,z0,w,h]of [[-90.103,9.841,-1.663,1.43,26.475],[-82.156,9.853,-1.926,.918,26.478],[-81.487,4.013,-1.827,1.081,21.627],
   [-74.194,4.159,-.569,.614,21.579],[-63.787,4.062,-.569,.536,21.56],[-56.679,4.088,-4.072,1.407,21.649]]){
  f.block(x,-.261,(z+z0)/2,w,h+.26,z-z0,cement,4)
 }
 f.block(-86.373,-.436,3.218,6.961,5.526,12.327,stone,4)
 f.block(-83.395,-.461,9.327,2.126,26.921,.507,stone,4)
 f.block(-86.389,.831,9.431,5.289,3.597,.138,dim,4)
 for(let i=0;i<6;i++)f.block(-88.758+.914*i,.997,9.525,.748,2.895,.069,bronze)
 f.block(-86.452,4.032,9.596,6.948,1.144,.65,white,4)
 f.block(-68.929,4.138,1.317,24.768,1.117,3.107,dim,4)
 f.block(-68.901,4.069,3.159,10.062,1.076,.994,cement,4)
 for(const [x,z] of [[-77.562,3.81],[-60.211,3.732]])f.block(x,4.069,z-.384,6.82,1.032,1.531,cement,4)
 // Entrance glazing reveals three vestibule doors, a red interior wall
 // and the first-floor exhibition space at the southeast corner.
 f.block(-69,-.14,-.957,24.349,5.131,.45,lobby)
 f.block(-68.931,3.943,1.101,24.129,.264,4.23,dim)
 for(let i=0;i<8;i++)f.block(-79.81+3.143*i,3.908,1.641,.34,.061,.193,0xffe8c8,16)
 for(const x of [-77.611,-60.16]){
  const z=2.914
  f.block(x,1.013,z-.579,6.251,.95,.246,x<-74?0x33312b:dim)
  film.panel(x,.884,z,6.15,3.122,0x839393)
  for(const h of [1.012,1.899,3.718])f.block(x,h,z+.034,6.171,.065,.082,steel)
  for(let i=-2;i<=2;i++)f.block(x+i*1.466,.92,z+.041,.059,3.111,.068,steel)
 }
 for(let j=-4;j<=4;j++){
  const x=-68.971+j*1.065,z=2.409,door=j===0||j===2||j===-2
  const frame=door?white:steel
  film.panel(x,.92,z,1.053,3.096,0x819398)
  f.block(x-.536,.921,z+.03,.077,3.136,.104,frame)
  f.block(x,.92,z+.066,1.058,.18,.102,frame)
  for(const y of [1.971,3.134])f.block(x,y,z+.068,1.062,.069,.105,frame)
  if(!door)continue
  for(const s of [-1,1])f.block(x+s*.435,1.042,z+.095,.084,2.124,.081,white)
  f.block(x+.348,1.59,z+.203,.034,.682,.047,iron)
 }
 type(art,'S A M U E L   T A K   L E E   B U I L D I N G','#83776c','500 55px Georgia',993,88)(f,-68.947,4.432,3.671,8.803,.511)
 // Six risers in a continuous flight. Wheel and pedestrian queries
 // still use the real footprint under the setback.
 f.block(-68.577,-.442,3.93,29.362,1.368,8.982,curb,4)
 for(let i=0;i<6;i++){
  const x=-68.546,z=8.627+i*.503,h=.863-.141*i
  f.block(x,-.282,z,29.771,h+.282,.559,dim,4)
  f.block(x,h-.017,z+.024,29.766,.062,.531,stone,4)
 }
 for(const x of [-80.037,-76.814]){
  for(const s of [-1,1]){
   f.block(x+s*.511,.857,6.216,.089,.834,.888,iron)
   f.block(x,1.344,6.216+.739*s,2.066,.079,.328,oak)
  }
  for(let j=-2;j<=2;j++)f.block(x,1.673,6.216+j*.152,2.013,.079,.141,oak)
 }
 parvis(V);lobbyLane(V,g)
}


function parvis({S,art,B,scene}){
 const curb=a=>a> -42?17.69-(42+a)*.174:a> -70?17.69-(42+a)*.25:24.69-(a+70)*.337
 S.clear((x,z)=>x> -86&&x< -41&&z> -1.388&&z<curb(x)+.336)
 for(let l=-84.012;l< -15;l+=3.999){
  const r=l+3.999
  const D=curb(l),d=curb(r),rear=l<-50?1.756:l<-44?4.271:5.988
  S.surface([[l,rear],[r,rear],[r,d],[l,D]],0xc3bbae,4,.082)
  S.path(l,rear,l,D-2.037,.018,0x948679,0,.091)
  S.surface([[l,D-1.959],[r,d-1.959],[r,d],[l,D]],0x965949,2,.097,.98)
  S.path(l,D-.124,r,d-.124,.278,0xc2beb3,4,.124)
 }
 for(const [x,z,s]of [[-79.62,16.918,1.357],[-70.031,15.264,1.251],[-57.568,19.551,.539],[-44.063,15.014,1.287],[-27.712,12.067,.516]]){
  S.surface([[x-.947,z-.688],[x+.947,z-.688],[x+.947,z+.688],[x-.947,z+.688]],0x6a5241,4,.104)
  S.tree(x,z,s,0xadc26d,.084)
 }
 for(const [x,z,n]of [[-78.341,16.926,7],[-55.731,5.316,5]]){
  for(let i=0;i<n;i++){
   const a=x+i*.917,u=S.ground(a,z,.083,.996)
   for(let j=0;j<9;j++){
    const p=k=>[.398*cos(k*PI/9),.452+.418*sin(k*PI/9),0]
    u.beam(p(j),p(j+1),.021,steel,7)
   }
   for(const v of [-.398,.398])u.block(v,.079,0,.054,.377,.047,steel)
   if(i%3===1||n<6)bicycle(B,u,.111,.097,.166,[0x726c57,0x37465a,black,lobby,0x00588d][i%5])
  }
 }
 for(const x of [-82.139,-63.732]){
  const z=12.587,F=S.ground(x,z)
  F.lathe(0,0,[[.664,.071],[.746,.41],[.742,.506],[.692,.522],[.665,.453]],0xa88d62)
  shrub(B,F,0,.415,0,2.112,.803,0x89a845,22,12)
  for(let j=0;j<29;j++){
   const a=j*2.4,r=.15+(j%7)*.109
   F.lathe(cos(a)*r,sin(a)*r,[[.084,1.227-r*.44],[.124,1.32-r*.484],[.037,1.383-r*.518]],j%2?0xf6ebca:0xb34668,4)
  }
 }
 for(const a of [-83.997,-60.82]){
  const z=curb(a)-.679,q=S.ground(a,z)
  if(a<-76)acorn(S,scene,a,z,1.326)
  else{
   q.block(0,.027,0,.064,2.401,.072,steel)
   type(art,'NO PARKING','#fbf9eb','bold',126,54,'#b83121')(q,0,2.37,.05,.391,.142)
   type(art,'←   ONLY   →','#b83121','bold',146,76,'#fdfbef')(q,0,2.219,.05,.391,.152)
   type(art,'♿','#fbf9eb','bold',76,76,'#245786')(q,0,1.958,.05,.265,.261)
  }
 }
 const x=-21.252,z=curb(x)-1.506
 for(const [i,clr] of [0x243b57,0x295ba4].entries()){
  const q=S.ground(x+i*.823,z-.176*i,.944,-.331)
  const h=i?.197:.383
  for(const u of [-.218,.218])for(const v of [-.166,.166])q.block(u,.067,v,.052,.369,.056,iron)
  q.block(0,h,0,.646,.762,.478,clr)
  q.block(0,h+.706,.016,.626,.178,.414,clr)
  q.block(0,h+.806,-.006,.605,.139,.267,clr)
  q.block(0,h+.577,.249,.487,.063,.039,black)
  q.block(0,h+.612,.291,.468,.028,.128,steel)
  type(art,i?'NEWS':'MAIL','#f9f8ec','800 italic',162,67)(q,0,h+.248,.246,.468,.184)
  S.post(x+i*.823,z-.176*i,.379)
 }
}
