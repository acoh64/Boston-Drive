import {flyer,notice,marquee} from './art.js'
import {F,ceiling,drop} from './surface.js'
import {lightRig} from './lighting.js'

const {sin,PI}=Math
const wall=0x383744,brick=0x292832,wood=0xbc804e,iron=0x666879,
 black=0x211e29,red=0x793443,thread=0xae7088

function curtain(f,x,y,z,w,h,r=.08){
 const n=Math.ceil(w/.046)
 const at=i=>f.p(x+w*(i/n-.5),y,z+r*sin(w*i/n*24.74))
 let last=at(0)
 return B=>{
  for(let i=1;i<=n;i++){
   const next=at(i),rise=q=>[q[0],q[1]+h,q[2]]
   B.poly([last,next,rise(next),rise(last)],red,F.velvet)
   last=next
  }
 }
}
function poster(f,art,x,y,z,i,w=.85){
 f.block(x,y-.047,z,w+.091,1.472*w+.096,.071,black,F.steel)
 flyer(art,i)(f,x,y,z+.039,w,1.472*w,0xf9d8e7,.72)
}
function exit(f,art,x,y,z){
 f.block(x,y-.027,z,.633,.273,.094,black)
 notice(art,'EXIT',188,68,'#ffe2e0','#a41e32')(f,x,y,z+.056,.571,.211)
}
function way(f,art,x,y,z,text,w){
 f.block(x,y-.024,z,w+.087,.296,.072,black)
 notice(art,text,465,62,'#eac1ed','#181121')(f,x,y,z+.046,w,.24)
}
function door(f,art,x,z,label){
 f.block(x,0,z,1.284,2.386,.161,iron,F.steel)
 f.block(x,.001,z+.067,1.159,2.31,.061,black)
 f.block(x,.13,z+.1,1.006,.091,.015,iron,F.steel)
 f.block(x,1.015,z+.121,1.067,.066,.096,iron,F.steel)
 if(label)notice(art,label,181,56,'#ffe3d0','#433442')(f,x,1.598,z+.108,.478,.142)
}
function monitor(f,x,y,z,w){
 f.block(x,y,z,w+.116,w*.545+.115,.125,black)
 f.panel(x,y+.052,z+.068,w,w*.545,0xffffff,F.screen)
 f.block(x+.45*w,y+.011,z+.074,.014,.009,.012,0xff3158,F.source)
}
function foyer(B,art,G){
 const f=B.frame(0,0),back=B.frame(0,-.57,-1,0)
 f.block(0,-.15,-3.059,10.67,.16,5.083,0x665458,F.table)
 f.block(0,0,-.498,10.62,3.568,.145,wall,F.wall)
 f.block(0,3.477,-3.12,10.711,.197,5.159,black,F.wall)
 f.block(-5.25,0,-3.117,.181,3.553,5.298,wall,F.wall)
 for(const s of [-1,1]){
  f.block(3.665*s,0,-5.616,3.11,ceiling+.037,.18,wall,F.wall)
  f.block(3.665*s,0,-5.49,3.06,.154,.095,black)
  f.block(2.121*s,0,-5.616,.115,3.34,.311,iron,F.steel)
  f.block(2.128*s,.086,-5.439,.04,2.99,.025,0xe44c7e,F.source)
  f.block(2.127*s,.045,-5.386,.183,.072,.085,black)
  f.block(3.42*s,3.306,-5.47,3.68,.048,.097,0xff7086,F.source)
  curtain(back,s*3.172,.016,.124,3.824,3.455,.066)(B)
  back.block(s*.528,0,.091,1.04,2.271,.103,black)
  back.panel(s*.536,.276,.151,.867,1.903,0x43536a,F.mirror)
  back.block(s*.527,.948,.194,.955,.079,.093,iron,F.steel)
  back.block(s*1.072,.012,.123,.085,2.317,.207,iron,F.steel)
  G.flare([2.12*s,2.93,-5.42],0xff5674,5)
 }
 f.block(0,3.12,-5.616,4.226,ceiling-3.09,.18,wall,F.wall)
 exit(back,art,0,2.535,.181)
 back.block(0,2.228,.107,2.341,.119,.165,iron)
 for(let i=-2;i<=2;i++)f.block(i*2.03,3.394,-3.11,.066,.064,4.738,0x873c59)
 poster(f,art,3.615,1.152,-5.453,2,.922)
 way(f,art,-3.61,2.495,-5.455,'COAT   CHECK',1.827)
 // Service hatch with numbered tickets and a run of hangers behind.
 f.block(-3.968,.019,-3.896,2.327,1.014,.604,black)
 f.block(-3.968,1.031,-3.896,2.45,.079,.715,0x935047,F.table)
 f.block(-3.96,.976,-3.575,2.3,.039,.037,0xff5345,F.source)
 f.block(-4.201,1.114,-3.916,.354,.22,.186,iron)
 f.panel(-4.2,1.162,-3.816,.278,.124,0x5aada0,F.source)
 for(let i=0;i<6;i++){
  const s=i%2?.13:0
  f.block(-3.767+i*.122,1.119,-3.864+s,.107,.013,.16,i%2?0xc8abac:0xf1cab0,F.linen)
 }
 f.beam([-5,2.013,-5.073],[-2.83,2.013,-5.073],.021,iron,8)
 for(let i=0;i<12;i++){
  const x=-4.878+i*.157
  f.beam([x,2.038,-5.073],[x,1.798,-5.073],.011,iron,4)
  f.block(x,.721,-5.078,.14,1.049,.449,[black,wall,0x462632,0x28354b][i%4],F.linen)
 }
 const right=B.frame(5.171,-3.034,0,1)
 for(let j=0;j<3;j++)poster(right,art,(j-1)*1.282,1.005,.031,j)
 f.block(0,.014,-1.389,2.357,.013,1.417,black)
 f.block(0,.015,-4.054,.111,.009,2.786,red)
 const returnWall=B.frame(0,-5.708,-1,0)
 way(returnWall,art,0,3.338,.091,'PROSPECT    STREET',2.524)
 for(const x of [-3.51,3.51])poster(returnWall,art,x,1.256,.052,x<0?0:1)
 exit(returnWall,art,0,3.844,.024)
}

function lounge(B,art,G){
 const f=B.frame(0,0)
 f.block(8.997,-.145,-6.943,7.576,.156,12.737,0x8b4c42,F.oak)
 f.block(8.997,3.636,-6.943,7.592,.217,12.761,wall,F.wall)
 f.block(8.997,0,-.525,7.59,3.741,.141,wall,F.wall)
 f.block(8.997,0,-13.298,7.65,3.761,.167,wall,F.wall)
 f.block(12.794,0,-6.946,.135,3.749,12.86,wall,F.wall)
 for(const [a,b]of [[.511,7.447],[10.322,13.347]]){
  f.block(5.295,0,-(a+b)/2,.198,ceiling+.033,b-a,wall,F.wall)
 }
 f.block(5.295,2.967,-8.876,.198,ceiling-2.93,2.906,wall,F.wall)
 const hallway=B.frame(5.194,-8.866,0,1)
 for(const s of [-1,1]){
  hallway.block(s*1.422,0,.01,.143,3.095,.249,black)
  hallway.block(s*1.423,.038,.152,.047,2.84,.054,0xff6743,F.source)
  G.flare(hallway.p(s*1.423,2.74,.171),0xff6743,5)
 }
 way(hallway,art,0,3.112,.12,'DOMINION   LOUNGE',2.786)
 const inside=B.frame(5.408,-4.16,0,-1)
 way(inside,art,4.73,3.083,.024,'DANCE   FLOOR',2.143)
 curtain(inside,-.17,.058,.098,6.472,3.612,.078)(B)
 curtain(f,9.47,.065,-13.105,6.23,3.594,.09)(B)
 const facing=B.frame(9.19,-.634,-1,0)
 for(let j=0;j<3;j++)poster(facing,art,(j-1)*1.318,1.116,.044,j,1.046)
 // Oxblood banquette, rolled upper rail and stitched seat cushions.
 inside.block(0,0,.577,5.882,.36,.912,black)
 inside.block(0,.347,.235,5.947,.811,.275,red,F.velvet)
 inside.beam([-3,1.183,.259],[3,1.183,.259],.083,thread,10)
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.735
  inside.block(x,.348,.679,.724,.178,.717,red,F.velvet)
  inside.block(x,.518,.306,.72,.621,.167,0x81364c,F.velvet)
  inside.block(x,.788,.396,.045,.044,.017,thread,F.steel)
 }
 for(let i=-2;i<=2;i++)f.block(8.95+i*1.18,3.534,-6.914,.102,.128,12.459,black)
 for(const [x,d]of [[6.34,2.478],[6.34,4.117],[6.34,5.827],[6.61,11.769]]){
  f.lathe(x,-d,[[.346,.01],[.32,.052],[.052,.066],[.042,.711],[.37,.714],[.407,.748],[.393,.786],[0,.786]],0x734044,18,F.table)
  f.lathe(x,-d,[[.081,.791],[.083,.837],[.067,.957,0xff9956,F.source],[0,.957,0xffcb95,F.source]],iron,11)
  G.flare([x,.958,-d],0xffad61)
 }
 for(const s of [-1,1]){
  const x=6.604+s*.51
  f.lathe(x,-11.356,[[.267,.008],[.233,.047],[.087,.073],[.07,.46],[.266,.506],[.259,.621,red],[0,.624,red]],black,14)
 }
 notice(art,'D O M I N I O N',573,92,'#f7b498','#2b1021')(f,9.041,2.116,-12.92,3.932,.651)
 f.block(9.041,2.367,-12.941,4.255,.054,.013,0xff4b70,F.source)
}
function stack(f,x,z){
 for(let j=0;j<2;j++){
  const y=.024+j*.804
  f.block(x,y,z,1.03,.779,1.019,black)
  f.panel(x,y+.075,z+.517,.923,.652,0x615568,F.grille)
  for(const s of [-1,1]){
   f.block(x+s*.495,y+.069,z+.523,.026,.647,.021,iron,F.steel)
   for(const a of [.051,.689])f.block(x+s*.474,y+a,z+.523,.083,.037,.031,iron,F.steel)
  }
 }
 for(let j=0;j<3;j++){
  f.block(x,1.678+j*.358,z,.691,.327,.55,black)
  f.panel(x,1.703+j*.358,z+.279,.654,.281,iron,F.grille)
 }
}
function stage(B,art,G){
 const f=B.frame(0,0)
 f.block(0,-.066,-25.734,9.272,.527,4.111,black)
 f.block(0,.457,-25.706,9.32,.067,4.153,0x5d5052,F.table)
 f.block(0,.362,-23.67,9.144,.033,.042,0xffffff,F.blue)
 f.block(0,.742,-26.987,6.976,3.704,.151,black)
 f.panel(0,.902,-26.873,6.713,3.421,0xffffff,F.screen)
 for(const s of [-1,1]){
  stack(f,4.611*s,-23.22)
  f.block(5.4*s,.01,-25.942,1.488,.405,3.133,black)
  for(let j=0;j<3;j++)f.block(5.482*s,.004,-24.168-j*.311,1.243,.141*(j+1),.347,iron,F.table)
  curtain(f,4.367*s,.489,-26.504,1.496,3.918,.136)(B)
  f.block(4.95*s,4.388,-26.495,3.28,.125,.246,black)
  for(let i=0;i<4;i++){
   const x=s*(2.291+i*.422)
   f.lathe(x,-25.89,[[.141,.53],[.151,.669],[.129,.711],[0,.711,0xfffffb,i%2?F.pink:F.blue]],iron,10)
   G.flare([x,.736,-25.899],i%2?0xff4088:0x9a88ff,5)
  }
  const x=s*2.089
  f.block(x,.526,-24.719,.731,.372,.564,black)
  f.panel(x,.554,-24.429,.654,.279,iron,F.grille)
  f.beam([x,.891,-24.748],[x,1.692,-24.748],.017,iron,7)
  f.beam([x,1.692,-24.748],[x+.147,1.767,-24.719],.032,black,9)
  f.beam([x+.147,1.767,-24.719],[x+.229,1.802,-24.683],.049,iron,10)
 }
 // DJ riser on the front of the stage and the customer-side fascia.
 f.block(0,-.018,-23.128,3.167,.551,1.161,black)
 f.block(0,.515,-23.108,3.126,.905,.756,black,F.table)
 f.block(0,1.369,-23.132,3.34,.09,.91,iron,F.table)
 f.block(0,1.307,-22.713,3.12,.036,.039,0xffffff,F.pink)
 marquee(art)(f,0,.486,-22.712,2.467,.631,0xfae7f9,.84)
}

export function room(B,art,G){
 const f=B.frame(0,0)
 f.block(.354,-.146,-16.65,15.671,.146,22.167,wood,F.oak)
 f.block(.354,ceiling,-16.65,15.671,.073,22.167,black,F.wall)
 f.block(.354,0,-27.799,15.7,ceiling+.027,.144,wall,F.wall)
 f.block(-7.51,0,-16.671,.168,ceiling+.027,22.261,wall,F.wall)
 f.block(8.198,0,-20.498,.15,ceiling+.027,14.692,wall,F.wall)
 for(const i of [-1,1]){
  const x=i<0?-6.683:6.722
  f.block(x,0,i<0?-5.615:-13.31,i<0?2.64:2.803,ceiling+.023,.175,wall,F.wall)
 }
 f.block(5.311,3.692,-9.463,.206,ceiling-3.661,7.755,wall,F.wall)
 const overhead=B.frame(0,0,1,0,-drop)
 for(let j=0;j<13;j++)overhead.block(.284,5.233,-6.01-j*1.77,15.441,.141,.127,iron)
 for(const s of [-1,1]){
  const x=s*6.13
  overhead.beam([x,4.937,-6.191],[x,4.937,-27.589],.236,iron,13)
  for(let i=0;i<10;i++){
   const z=-6.671-i*2.208
   overhead.beam([x,4.937,z],[x,4.937,z-.044],.257,black,13)
  }
  overhead.block(3.19*s,5.142,-16.4,.093,.227,21.2,black)
  overhead.beam([2.698*s,5.016,-6.1],[2.698*s,5.016,-27.45],.034,red,7)
 }
 const left=B.frame(-7.395,-14.787,0,-1),right=B.frame(8.086,-18.835,0,1)
 monitor(left,0,2.71,2.296,2.294)
 monitor(right,0,2.71,2.296,2.294)
 door(left,art,11.081,.042,'STAFF')
 door(right,art,-6.98,.039,'STAFF')
 for(let j=0;j<2;j++)poster(left,art,-7.596+j*.996,1.064,.055,j,.848)
 foyer(B,art,G);lounge(B,art,G);stage(B,art,G);lightRig(overhead,G)
}
