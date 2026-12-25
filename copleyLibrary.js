import {stonework,iron,cedar,brown,pale,granite,copper} from './stonework.js'
import {ink,rect} from './panels.js'
const {sin,cos,PI}=Math

export function library(B,F,art){
 const {arch,ring,curve,column}=stonework(B,art)
 const cream=0xeddec2,light=0xdfcdb2,gray=0xa3937b,carve=0x88725c,black=0x282727
 const flag=art.textures.plate('stars',260,160,(c,w,h)=>{
  for(let i=0;i<13;i++)rect(c,0,i*h/13,w,h/13+1,i%2?'#efe4cf':'#903933')
  rect(c,0,0,101,86,'#2a4363')
  for(let i=0;i<9;i++)for(let k=0;k<6-i%2;k++){
   c.beginPath();c.arc(8+(i%2)*8+k*16.5,7+9*i,1.89,0,PI*2);c.fillStyle='#fff';c.fill()
  }
 })
 // The upper reading room is lit through a single register of huge
 // round-headed windows. Its grilles are different from the rose glass.
 const plaque=art.textures.plate('inscribed-stone',302,171,(c,w,h)=>{
  rect(c,0,0,w,h,'#d3c3ad')
  const names=['DANTE   HOMER   PLATO','AESCHYLUS    CICERO','BACON    CERVANTES','MILTON   SHAKESPEARE','RABELAIS    RACINE']
  names.forEach((s,i)=>ink(c,s,w/2,22+i*31,0,w-19,'#786553','25px Georgia'))
 })
 const legend=art.legend('mckim-east','CITY  OF  BOSTON  •  BUILT  BY  THE  PEOPLE  AND  DEDICATED  TO  THE  ADVANCEMENT  OF  LEARNING  •  A·D·MDCCCLXXXVIII',1984)
 const northWords=art.legend('mckim-north','THE  COMMONWEALTH  REQUIRES  THE  EDUCATION  OF  THE  PEOPLE  AS  THE  SAFEGUARD  OF  ORDER  AND  LIBERTY',1880)
 function mckim(f,w,east,inscription){
  const {block,panel}=f
  const spacing=(w-3.74)/13
  for(const [y,h,d,t] of [[3.437,.492,.287,gray],[5.864,.235,.26,gray],[6.123,.169,.29,cream],
   [11.074,.32,.288,gray],[11.416,.157,.334,cream],[11.705,.238,.328,gray],[12.091,.12,.3,cream],
   [21.593,.131,.27,cream],[22.975,.134,.381,cream],[23.246,.353,.396,gray],[23.645,.219,.485,light],[24.102,.433,.611,copper],[24.585,.176,.433,gray]])
   block(0,y,d*.5,w+.15,h,d,t)
  for(let i=0;i<154;i++){
   const x=(i/153-.5)*(w-.285)
   block(x,23.884,.336,.206,.233,.273,gray)
   if(i%4===0)art.relief(f,x,24.166,.63,.326,.35)
  }
  if(inscription)inscription(f,0,21.772,.101,w-4.63,1.081)
  for(let i=-6;i<=6;i++){
   const a=i*spacing
   arch(f,a,14.946,18.699,1.617,{kind:'lattice',edge:.548,d:.401,depth:.277,rim:gray,outer:cream,double:true,posts:false})
   block(a,14.727,.186,3.437,.213,.429,gray)
   if(!east||Math.abs(i)>1){
    plaque(f,a,12.57,.121,3.24,1.997)
    panel(a,12.248,.117,3.27,.182,carve)
    panel(a,6.32,.143,1.89,2.97,gray)
    panel(a,6.479,.158,1.565,2.62,0xdddde6,11)
    for(let j=-3;j<=3;j++)block(a+j*.21,6.46,.197,.037,2.668,.042,iron)
    for(let j=0;j<4;j++)block(a,6.704+j*.714,.216,1.57,.039,.051,iron)
    block(a,6.224,.158,1.935,.188,.37,cream)
    block(a,9.214,.14,1.984,.167,.333,light)
   }else{
    panel(a,12.2,.186,3.226,2.48,cream)
    art.relief(f,a,12.392,.214,2.081,2.081)
    for(const side of [-1,1]){
     column(f,a+side*1.313,.226,12.347,2.144,.166,granite,light)
     block(a+side*1.012,12.587,.139,.294,1.577,.338,light)
    }
   }
  }
  for(let i=-6.5;i<=6.5;i++){
   const a=i*spacing
   block(a,12.22,.067,.742,6.309,.169,light,5)
   block(a,18.185,.161,1.034,.377,.456,gray)
   block(a,18.556,.164,1.141,.155,.554,cream)
   art.relief(f,a,19.98,.193,1.496,1.49)
  }
  if(!east)return
  for(let i=-1;i<=1;i++){
   const a=i*spacing
   arch(f,a,4.734,8.365,1.876,{kind:'doors',edge:.521,d:.55,depth:.438,double:true,posts:false,rim:gray,outer:light})
   art.relief(f,a,10.487,.734,.819,.701)
   for(const s of [-1,1]){
    block(a+s*1.816,4.741,.377,.151,3.72,.466,black)
    block(a+s*1.688,4.741,.203,.074,3.718,.182,carve)
   }
  }
  for(let i=-1.5;i<2;i++){
   const x=i*spacing
   for(const s of [-1,1]){
    const k=x+s*.378
    f.beam([x,7.553,.354],[k,8.547,1.17],.053,iron)
    f.lathe(k,1.17,[[.048,8.456],[.246,8.566],[.172,9.198,0xffe3ac,16],[.257,9.228],[.027,9.497]],iron,7)
    ring(f,k,8.373,1.181,.133,.037,iron,10)
   }
   f.beam([x,8.346,.382],[x,9.702,1.521],.037,iron)
  }
  // The flagpoles cant out above the central doors, never into traffic.
  for(const i of [-4,-1,0,1,4]){
   const x=i*spacing-.299
   f.beam([x,14.591,.271],[x,18.684,3.793],.048,0xac9573)
   flag.face([f.p(x-.728,14.561,2.851),f.p(x+.081,14.875,5.498),
    f.p(x+.69,18.472,5.539),f.p(x,18.39,3.551)])
  }
 }
 const east=F(-28.714,53.169,0,-1)
 mckim(east,70.364,true,legend)
 mckim(F(-65.992,17.82,-1,0),74.487,false,northWords)
 mckim(F(-66.144,88.433),74.451,false)
 // Low, broad stairs with granite cheek walls, lanterns and the two
 // seated bronze allegories on high square pedestals.
 const {block}=east
 for(let i=0;i<8;i++)block(0,2.957,3.878-i*.314,26.395-i*.41,.663+i*.156,8.077-i*.63,0xb8a990,4)
 for(const s of [-1,1]){
  const x=s*10.154,bronze=0x4c4239
  block(x,4.573,2.756,3.29,1.398,3.249,light,5)
  block(x,5.905,2.756,3.513,.204,3.416,cream)
  block(x,6.113,2.342,1.986,1.045,1.686,bronze)
  east.lathe(x,2.775,[[.746,6.153],[.926,6.331],[.699,7.394],[.51,8.247],[.343,8.799],[.255,8.877]],bronze,13)
  east.lathe(x,2.763,[[.246,8.804],[.331,9.076],[.304,9.353],[.096,9.466]],bronze,10)
  for(const j of [-1,1]){
   east.beam([x+j*.398,8.522,2.71],[x+j*.753,7.666,3.017],.163,bronze,7)
   east.beam([x+j*.753,7.666,3.017],[x+j*.46,7.371,3.738],.152,bronze,7)
   east.beam([x+j*.349,7.334,3.69],[x+j*.54,6.25,4.127],.336,bronze,7)
  }
  for(let j=0;j<8;j++)east.beam([x+(j-3.5)*.11,7.32,3.7],[x+(j-3.5)*.23,6.149,4.16],.069,bronze,4)
  const a=s*12.266
  east.lathe(a,7.062,[[.407,3.451],[.399,3.792],[.251,3.837],[.247,4.38],[.117,4.484],[.086,8.577],[.202,8.713],[.033,9.064]],iron,9)
  for(const j of [-1,1]){
   const b=a+j*.449
   east.beam([a,8.04,7.062],[b,8.353,7.062],.071,iron)
   east.lathe(b,7.062,[[.149,8.334],[.281,8.578,0xfff3cf,16],[.239,8.943,0xfff3cf,16],[.114,9.056],[.02,9.174]],iron,11)
  }
 }
 // The adjoining Boylston building has tall glazed storefronts between
 // pink granite piers and a heavily recessed entrance under the lettering.
 const johnson=F(-141.741,16.852,-1,0)
 for(let j=0;j<8;j++){
  const x=(j-3.5)*8.714
  johnson.panel(x,3.082,.189,8.593,9.487,0x325464,11)
  johnson.panel(x,14.11,.013,6.01,8.329,0xbfa799,5)
  johnson.block(x,13.141,.222,8.669,.35,.648,0xa79187)
  for(let i=-2;i<=2;i++)johnson.block(x+1.662*i,3.408,.273,.08,8.881,.188,0x808687)
  for(const y of [6.769,9.151])johnson.block(x,y,.314,8.643,.094,.173,0x909393)
 }
 for(let j=-4;j<=4;j++)johnson.block(j*8.714,3.366,.384,.514,21.411,.972,0xc7aba0,5)
 const bpl=art.textures.plate('library',1012,83,(c,w,h)=>{
  rect(c,0,0,w,h,'#444648')
  ink(c,'B O S T O N   P U B L I C   L I B R A R Y',w/2,45,45,w-33,'#f4eee1','bold')
 })
 bpl(johnson,-5.672,8.09,.814,17.35,1.362)
 johnson.block(-5.676,7.96,.725,17.55,.115,1.994,0x737273)
 for(let i=0;i<6;i++)johnson.block(-11.663+i*2.44,3.51,.426,.142,4.425,.751,0x96918a)
}
