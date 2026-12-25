import * as T from 'three'
import {batch} from '../../architectural.js'
import {site,areaDetail} from '../../publicWorks.js'
import {panelAtlas} from '../../panels.js'
import {plan,doorX,landing,steps,rise,tread,W} from './plan.js'
import {address,marquee,relief} from './art.js'
import {patio} from './patio.js'

const brick=0x924e3e,casework=0x232229,stone=0xbcae96,silver=0xa5a6a5
const sides=[-1,1]
// [left, right, lower sill, lights across, height below fixed transom]
export const windows=[
 [-10.868,-7.93,3.315,4,0],[-7.293,-4.92,.102,2,3.325],
 [-3.745,3.537,.102,6,3.325],[4.971,6.521,.102,2,3.325],[7.118,10.351,-.008,4,3.325]]
const top=4.283
function wall(f,art){
 const {block,beam}=f
 const pier=(a,b,h=top+.036,l=-1.18,d=.52,z=-.127)=>{
  const w=b-a,x=(a+b)*.5
  block(x,l,z,w,h-l,d,brick,2)
  block(x,l,z+.007,w,-.174-l,d+.022,0x865143,2)
  block(x,-.169,z+.025,w+.044,.132,d+.044,stone,4)
 }
 let left=-W
 for(const [a,b,l,n,m] of windows){
  pier(left,a,top+.036)
  if(l>3)pier(a,b,l+.016)
  else{
   const x=(a+b)*.5
   block(x,-1.08,-.103,b-a,l+1.08,.419,0x80443b,2)
   block(x,l-.123,.031,b-a+.063,.133,.331,stone,4)
  }
  left=b
  const u=(a+b)/2,w=b-a
  // Recessed steel storefront, deep window reveals, and a fixed upper lite.
  for(const z of [a+.055,b-.055])block(z,l,-.15,.118,top-l,.414,casework)
  block(u,l,-.064,w,.082,.195,casework)
  for(const y of [top-.088,m?m-.061:l])block(u,y,-.055,w,.125,.205,casework)
  for(let i=1;i<n;i++){
   const x=a+i*w/n
   if(m)block(x,l,-.022,.083,top-l-.061,.13,casework)
   if(!m)block(x,l,-.022,.072,top-l-.061,.142,casework)
   block(x,l,.038,.024,top-l-.093,.03,0x4d4845)
  }
  if(a<0&&l<2){
   block(u,1.171,.107,w,.073,.061,0x514e45)
   for(let j=1;j<n;j++)block(a+j*w/n,.153,.101,.045,1.045,.051,0x373c41)
  }
  if(a>7){
   block(u,2.444,-.001,w,.139,.155,casework)
   for(const side of sides){
    const x=u+side*w*.131
    for(const y of [.034,.965,2.355])block(x,y,.047,.826,y<.05?.166:.081,.102,casework)
    block(u+side*.045,.151,.039,.094,2.24,.12,casework)
    beam([u+side*.116,.952,.196],[u+side*.116,1.412,.196],.018,silver,8)
    for(const y of [1.007,1.353])beam([u+side*.116,y,.062],[u+side*.116,y,.197],.018,silver,8)
    block(u+side*.116,.934,.113,.069,.51,.037,0x4a4a47)
    block(x,2.303,.111,.341,.092,.072,0x98938a)
   }
  }
 }
 pier(left,W,top+.036)
 for(let i=-3;i<=3;i++)block(i*2*W/7,top,-.174,2*W/7,4.356,.533,brick,2)
 for(const [x,w] of [[-7.814,6.3],[0,9.292],[7.787,6.3]]){
  for(const [y,h,z,d,tone] of [[4.574,.159,.147,.181,0xb09f85],[4.716,.065,.145,.221,stone],
    [5.978,.112,.119,.158,0x7a6952],[6.092,.28,.155,.264,stone],[6.377,.101,.199,.327,0x8f846f],
    [6.48,.179,.192,.37,0xb4a691],[6.651,.136,.23,.439,0xcbbaa3],[6.797,.026,.217,.449,silver]]){
   block(x,y,z,w,h,d,tone,4)
  }
 }
 // Soldier brick lintels and shadow lines around the limestone plaque.
 for(const h of [top+.079,4.858,5.707]){
  for(let i=0;i<174;i++){
   const x=(i-86.5)*.1275
   block(x,h,.131,.111,.207,.042,i%7===0?0x965043:0x8a4739,4)
  }
 }
 for(const side of sides){
  block(side*4.052,top-.031,-.055,.938,2.26,.412,0x8d4b3f,2)
  block(side*4.321,-.169,.196,.105,4.716,.113,0x713831,2)
  block(side*4.35,4.508,.112,.419,.29,.29,0x352f2f)
  block(side*4.349,4.485,.237,.344,.046,.203,0xd9dac8,16)
  for(let j=0;j<6;j++){
   const a=side*(2.241+.408*j)
   block(a,5.948,.256,.132,.223,.204,0x8d8173,4)
   block(a,6.055,.25,.176,.082,.225,stone,4)
  }
  for(const h of [2.07,2.494,3.62,4.299]){
   block(4.585*side,h,.147,.126,.153,.133,0x817b6c,6)
  }
  // Projecting light heads and their conduits
  beam([4.576*side,.03,.173],[4.576*side,4.657,.173],.022,0x655345)
  block(4.273*side,4.001,.24,.123,.114,.154,0xe7ddc7)
  beam([4.219*side,4.027,.311],[4.219*side,4.027,.327],.043,0x20242a)
 }
 block(0,8.635,-.16,9.475,.793,.65,brick,2)
 block(0,8.614,-.048,22.23,.056,.393,0xd2c6b2,4)
 block(0,9.397,-.139,9.557,.086,.652,0xe4e0d8,6)
 block(0,8.628,-.056,9.536,.112,.422,0x5d544a)
 // Keep the visible upper edge continuous over the neighbouring shop.
 block(0,6.776,.159,3.751,.14,.311,stone,4)
 relief(art,f)
 for(let j=-2;j<=2;j++){
  block(j*1.186,4.933,.365,.095,.113,.661,0x2a2520)
  block(j*1.186,5.751,.327,.053,.057,.492,0x21252b)
  beam([j*1.186,4.954,.627],[j*1.186,5.478,.087],.022,0x171719)
 }
 block(0,5.357,.298,8.25,.109,.131,0x332d26)
 marquee(art,f);address(art,f)
}
function stairs(f){
 const {block,beam}=f
 const D=landing+tread*steps
 block(doorX,-1.08,.5*(landing-.17),3.693,1.079,landing+.2,0xa29a8d,4)
 for(let j=0;j<=steps;j++){
  const y=-rise*j,d=landing+(j-.5)*tread
  block(doorX,-1.16,d,3.32,1.158+y,tread+.008,0xb5afa5,4)
  block(doorX,y-.067,d+tread*.49,3.349,.068,.051,0xd6c8b5,4)
  block(doorX,y-.098,d+tread*.453,3.354,.022,.039,0x736c64)
 }
 for(const s of sides){
  const x=doorX+s*1.723
  const hole=(y,z,Y,Z,r=.024)=>beam([x,y,z],[x,Y,Z],r,silver,9)
  block(x,-1.095,(landing+D)/2,.22,.45,D-landing,0x9d968a,4)
  for(const [y,d]of [[0,.21],[0,landing],[-rise*2,landing+tread*2],[-rise*4,D]]){
   block(x,y-.044,d,.11,.088,.113,0x847f78,6)
   hole(y,d,y+1.027,d,.032)
  }
  for(const y of [.296,.526,.73,1.028]){
   hole(y,.175,y,landing);hole(y,landing,y-rise*steps,D)
   if(y>1)hole(y-rise*steps,D,y-rise*steps,D+.241)
  }
 }
}
export function buildSojuba(scene,g,mat){
 const group=new T.Group(),B=batch(T,mat),S=site(B,g,plan.x,plan.z,-plan.yaw)
 const f=S.F(0,0,1,0,plan.y),art=panelAtlas(1024,{pack:true})
 wall(f,art)
 stairs(f)
 patio(B,S,plan.y)
 S.light(scene,.024,.827,6.29,0x9affc2,.93)
 for(const x of [-6.269,.37,6.2])S.light(scene,x,2.73,3.48,0xffbc75,.568)
 group.add(B.mesh('Fenway · Boylston brick, channel letters, patio and steps'))
 art.finish(group,'SOJUba · illuminated lettering')
 areaDetail(scene,'Boylston · SOJUba',plan.x,plan.z,554,group)
 return group
}
