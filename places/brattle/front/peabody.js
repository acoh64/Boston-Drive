import {plaster,lit,stone,sash,lamp} from './materials.js'
import {ink,rect} from '../../../panels.js'

const clay=0xb99c7e,sill=0xd5be9d,buff=0xbd9d73,cream=0xf3dec1,
 walnut=0x584031,wood=0x3f302b,cast=0x332c28,glass=0x45515b,navy=0x252f4c

function sashWindow({f,pane},x,y,h,j){
 f.panel(x,y,-.006,.819,h,0x352c28)
 f.panel(x,y+.054,.045,.687,h-.092,glass)
 const shade=j%3===0?0xbc9670:0x767b7b
 f.panel(x,y+.616,.049,.637,h-.732,shade,sash,j%3===1?.31:.742)
 for(const s of [-1,1]){
  f.block(x+s*.354,y,.078,.079,h,.079,cream)
  f.block(x+s*.525,y-.014,.062,.254,h+.022,.092,walnut)
  for(let n=0;n<2;n++){
   f.panel(x+s*.523,y+.061+n*h*.504,.113,.181,h*.419,0x725846)
   f.panel(x+s*.523,y+.083+n*h*.504,.117,.154,h*.39,wood)
  }
 }
 pane.panel(x,y+.011,.099,.691,h-.052,0x7f949d)
 f.block(x,y+h*.47,.111,.706,.042,.045,cream)
 for(const Y of [y,y+h-.069])f.block(x,Y,.083,.723,.068,.076,cream)
 f.block(x,y-.109,.074,.955,.112,.188,sill,stone)
 f.block(x,y+h,.049,.817,.154,.116,sill,stone)
 for(const s of [-1,1])f.panel(x+s*.479,y-.082,.141,.103,.047,cast)
}

function doors(V,x,w,n){
 const {f,pane}=V
 f.block(x,-.24,-.102,w,.25,.569,0x87807a,stone)
 f.panel(x,.003,-.369,w,2.367,0x211d1a)
 for(const s of [-1,1]){
  const a=x+s*(w-.058)*.5
  f.block(a,0,-.167,.154,2.477,.673,walnut)
  f.block(a,.051,.148,.082,2.132,.075,cream)
 }
 for(let j=0;j<n;j++){
  const width=(w-.259)/n
  const a=x+(j-(n-1)*.5)*width
  f.block(a,.033,-.289,width-.011,2.117,.103,wood)
  f.block(a,2.113,-.293,width,.203,.123,buff)
  f.panel(a,2.134,-.228,width-.041,.158,glass)
  if(n===2){
   f.panel(a,.202,-.229,width-.093,1.833,glass)
   for(let k=-1;k<=1;k+=2)f.block(a+k*width/7,.193,-.209,.022,1.87,.046,cream)
   for(let k=1;k<=4;k++)f.block(a,.202+.367*k,-.201,width-.058,.017,.043,cream)
   pane.panel(a,.202,-.211,width-.097,1.833,0x708697)
  }else{
   for(let k=0;k<3;k++){
    f.panel(a,.122+.648*k,-.219,width-.121,.571,walnut)
    f.panel(a,.183+.648*k,-.202,width-.222,.463,wood)
   }
  }
  f.block(a+width*.377,.966,-.164,.051,.175,.069,0xbca067)
 }
}

// 13–15 West Street follows the abutting three-bay Federal row house.
// The small lane beside it is the western edge of the surveyed roof.
export function peabody(V){
 const {f,pane,art}=V
 const x=-7.605,w=4.509
 f.panel(x,2.848,0,w,7.562,clay,plaster)
 f.panel(x,-.451,-.407,w,3.359,walnut)
 for(const a of [-9.032,-7.608,-6.182]){
  sashWindow(V,a,4.151,1.863,Math.round(a*10)+102)
  sashWindow(V,a,7.352,1.639,Math.round(a*10)+105)
 }
 for(const [y,d,h,c]of [[3.018,.092,.117,buff],[3.131,.037,.133,sill],[9.781,.1,.161,sill],
  [9.933,.159,.083,buff],[10.01,.184,.072,cream],[10.071,.197,.194,walnut],[10.25,.254,.157,wood]]){
  f.block(x,y,d*.5-.043,w,h,d+.087,c)
 }
 for(let k=0;k<22;k++)f.block(-9.747+.204*k,9.938,.142,.067,.171,.067,sill)
 for(const a of [-9.763,-8.415,-6.531,-5.478]){
  f.block(a,-.45,.028,.214,3.337,.211,walnut)
  f.block(a,-.451,.119,.244,.849,.142,wood)
  f.block(a,.371,.125,.257,.068,.161,buff)
  for(const b of [-.056,0,.056])f.block(a+b,.424,.148,.027,1.749,.037,buff)
  f.block(a,2.164,.159,.258,.077,.209,buff)
  f.block(a,2.237,.143,.218,.199,.123,cream)
 }
 doors(V,-9.091,1.309,2)
 doors(V,-6.004,.94,1)
 const mid=-7.461
 f.block(mid,-.41,-.013,1.794,1.031,.184,walnut)
 for(let i=0;i<3;i++){
  const x=mid+(i-1)*.568
  f.panel(x,.142,.089,.501,.414,buff)
  f.panel(x,.179,.095,.442,.329,wood)
 }
 f.block(mid,.564,.081,1.841,.098,.246,cream)
 for(let i=0;i<2;i++){
  const a=mid+(i-.5)*.84
  f.panel(a,.654,-.087,.865,1.639,0x453e38)
  f.panel(a,.708,-.066,.762,1.548,glass,sash)
  pane.panel(a,.681,.019,.801,1.576,0x7993a4)
  for(let j=-2;j<=2;j++)f.block(a+j*.208,.656,.051,j%2===0&&j!==0?.051:.024,1.632,.053,cream)
  for(let j=1;j<=4;j++)f.block(a,.656+j*.325,.047,.829,.029,.061,cream)
 }
 f.block(x,2.311,.045,w,.696,.265,walnut)
 f.block(x,2.372,.172,w-.174,.519,.065,buff)
 f.block(x,2.425,.207,w-.277,.408,.054,wood)
 f.block(x,2.921,.141,w,.083,.314,walnut)
 const street=art.plate('West Street address',498,76,(c,w,h)=>{
  rect(c,0,0,w,h,'#44342b')
  ink(c,'13  •  WEST STREET  •  15',w/2,h*.53,38,w*.913,'#dec7a3','bold 39px Georgia, serif')
 })
 street(f,x,2.477,.243,2.371,.304)
 for(const a of [x-1.471,x,x+1.471]){
  f.beam([a,2.934,.209],[a,3.105,.402],.021,cast,6)
  f.beam([a,3.105,.402],[a,3.059,.564],.022,cast,6)
  f.lathe(a,.563,[[0,2.939],[.131,2.938,0xffdba3,lamp],[.131,2.966],[.058,3.049],[0,3.071]],cast,8)
 }
 // Retain the historical marker without inventing a current tenant.
 f.block(-5.485,1.443,.211,.237,.366,.051,navy)
 art.plate('Peabody',97,137,(c,w,h)=>{
  rect(c,0,0,w,h,'#252d4b')
  c.strokeStyle='#eedcba';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8)
  for(const [i,t]of ['BOSTON','—','ELIZABETH','PEABODY','BOOKSTORE','1840'].entries()){
   ink(c,t,w*.5,23+18*i,i===1?11:14,w-16,'#f7ebd4','bold 14px Georgia, serif')
  }
 })(f,-5.485,1.449,.248,.237,.352)
}
