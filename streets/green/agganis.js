import {ink,rect} from '../../panels.js'
import {shrub} from '../../publicWorks.js'
import {bronze,word,curtain,doors} from './fixtures.js'

const red=0xc32031,brick=0x9d5342,limestone=0xd5c9b5,rail=0x606969,steel=0x929c9f
const {sin,cos}=Math

export function university(art){
 return art.plate('University',227,117,(c,w,h)=>{
  rect(c,0,0,w,h,'#c31327')
  c.strokeStyle='#fff6ed';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
  ink(c,'BOSTON',w/2,38,41,202,'#fff8ef','bold 42px Georgia')
  ink(c,'UNIVERSITY',w/2,80,32,203,'#fff8ef','bold 33px Georgia')
 })
}

function agganisStatue(kit){
 const {art,trim,level,g}=kit
 const x=-3566.27,z=256.4,y=level(x,z)
 const f=trim.frame(x,z,.951,.309,y)
 f.lathe(0,0,[[3.22,-.236],[3.21,.193],[3.11,.25],[0,.25,0x5e4033]],0xb8af9e,20,4)
 for(let j=0;j<14;j++){
  const a=j*.437
  if(cos(a)>.79)continue
  shrub(trim,f,2.39*sin(a),.21,2.39*cos(a),1.27,.694,j%2?0x456037:0x67824a,j,3)
 }
 f.block(0,.223,0,1.432,1.036,1.506,0x776557,4)
 f.block(0,1.184,0,1.511,.158,1.561,0xa2927b,4)
 const plaque=word(art,'HARRY  AGGANIS','#443b2b','#ffdfa1','bold 26px Georgia',288,60)
 plaque(f,0,.699,.757,1.162,.263)
 const stat=trim.frame(x,z,.989,-.148,y+1.335)
 const {form,limb,head,dark,patina}=bronze(trim,stat,1.163)
 form([-.166,1.11,-.187],[.121,.899,.075],.163,.214)
 form([.009,.893,-.064],[-.072,1.578,-.033],.249,.183,patina)
 form([-.353,1.477,-.107],[.248,1.452,.102],.149,.144)
 head(-.018,1.737,.045)
 limb([-.267,1.456,-.095],[-.574,1.51,-.303],.112,.081)
 limb([-.574,1.51,-.303],[-.477,1.823,-.268],.071,.075)
 form([-.48,1.805,-.249],[-.409,1.916,-.274],.062,.098)
 form([-.487,1.873,-.399],[-.374,1.922,-.103],.097,.089,dark)
 limb([.182,1.467,.083],[.326,1.35,.398],.1,.084)
 limb([.329,1.348,.399],[.135,1.497,.566],.059,.064)
 limb([.126,1.48,.556],[.097,1.511,.673],.035,.055,dark)
 for(const [hip,knee,shoe] of [
  [[-.132,1.015,-.08],[-.295,.54,-.254],[-.31,.077,-.434]],
  [[.129,1.022,.011],[.224,.572,.345],[.304,.074,.533]]
 ]){
  limb(hip,knee,.135,.139)
  limb(knee,shoe,.077,.103,patina)
  const [x,y,z]=shoe
  form([x,y,z-.079],[x+.043,y-.026,z+.21],.064,.082,dark)
 }
 g.addPost(x,z,1.02)
 kit.light(f,-.78,.49,1.02,.62)
}

export function agganis(kit){
 const {art,face,light}=kit
 const base=13.15,white=0xd1ccc2
 const sign=art.plate('Arena letters',644,187,(c,w,h)=>{
  c.shadowColor='#281a1a';c.shadowBlur=10;c.shadowOffsetY=5
  ink(c,'A',55,65,109,92,'#fffaf1','900')
  ink(c,'GGANIS',219,80,61,248)
  ink(c,'A',388,65,109,92,'#fffaf1','900')
  ink(c,'RENA',526,80,61,189)
  rect(c,19,119,w-32,5,'#d4cebf')
  ink(c,'AT  B O S T O N   U N I V E R S I T Y',w/2,153,30,w-41,'#fff4ed','bold 35px Georgia')
 })
 // Broad brick piers and limestone rustication separate the curved,
 // two-storey window bays. The name is on the flanking brick masses.
 for(let i=20;i<38;i++){
  const K=face(58169,i,i+1,base),{f,t,w,args}=K
  const centre=i>=25&&i<33,entry=i===21||i===22||i===36||i===37
  const accent=i===23||i===35
  f.block(0,-.856,.101,w+.091,16.343,.294,brick,2)
  f.block(0,14.479,.196,w+.143,.726,.419,limestone,5)
  f.block(0,15.22,.273,w+.186,.279,.851,white)
  f.block(0,-.621,.326,w+.073,5.544,.202,limestone,5)
  f.block(0,4.491,.404,w+.162,.422,.694,white)
  if(centre){
   const n=Math.max(1,Math.round(w/5.253)),span=w/n
   for(let j=0;j<n;j++){
    const a=(j+.5)*span-w/2,p=f.p(a,0,0)
    const wall=[p[0],p[2],args[2],args[3],base]
    const q={f:kit.B.frame(...wall),t:kit.trim.frame(...wall),w:span*.712}
    curtain(q,5.715,13.394,.387,1.285,3,0xbdcecd,steel)
    t.block(a,13.436,.241,span*.784,.283,.512,limestone)
    for(let k=0;k<=5;k++)t.block(a,5.69+k*1.282,.449,q.w,.066,.117,white)
    curtain({...q,w:span*.527},.701,3.654,.533,1.127,2,0xb3c5c6,steel)
    t.block(a,.551,.427,span*.586,.196,.486,white,5)
    t.block(a-span*.5,4.93,.213,span*.137,9.517,.489,brick,2)
   }
  }else if(accent){
   sign(f,0,9.131,.471,w*.906,2.17)
   doors(t,0,.278,.611,4,1.073,2.65)
   f.block(0,-.513,.947,w+.093,.794,1.422,limestone,4)
  }else if(entry||i===20){
   f.block(0,5.011,.297,w+.078,6.321,.934,white,6)
   curtain(K,5.385,9.457,.876,1.576,2,0xbdcbd7,steel)
   for(let j=1;j<6;j++)t.block(0,5.331+j*.693,.959,w,.064,.094,white)
   curtain(K,.29,4.338,.632,1.492,3,0xaabad1,steel)
   if(entry)doors(t,0,.225,.731,Math.max(2,2*Math.floor((w-.22)/2)),.949,2.656)
   f.block(0,-.519,1.089,w+.123,.748,2.323,limestone,4)
   t.lathe(-w*.42,1.746,[[.243,.221],[.241,4.316]],limestone,12)
  }
  if(entry||i===20||accent){
   f.block(0,4.296,1.556,w+.511,.321,3.146,0x69635e)
   f.block(0,4.586,3.076,w+.494,.064,.133,white)
   t.block(0,4.239,2.52,w-.252,.056,.178,0xffeabd,16)
   for(const a of [-.36,.36])t.beam([w*a,5.992,.497],[w*a,4.544,2.861],.043,rail)
   light(f,0,4.238,1.89,.91)
  }
 }
 agganisStatue(kit)
 const k=face(58169,20,38,base),bu=university(art)
 const banner=word(art,'BU','#bf1428','#fff0da','bold 77px Georgia',104,105)
 for(const x of [-36.1,-22.1,-16.4,17.4,25.3,35.8]){
  const delta=17.19-x*x*.00648,flag=k.t
  flag.lathe(x,delta,[[.166,-.872],[.169,.52],[.078,.632],[.05,11.71],[.12,11.772],[0,11.884]],steel,8)
  const at=(j,h)=>flag.p(x+.485*j,h+sin(j*1.22)*.092+j*.076,delta+sin(j*1.81)*.273)
  for(let j=0;j<5;j++)banner.strip([at(j,8.61),at(j+1,8.61),at(j+1,11.06),at(j,11.06)],j/5,(j+1)/5)
 }
 const welcome=k.t
 welcome.block(-31.3,-.49,12.356,1.47,3.429,.484,red)
 bu(welcome,-31.3,2.076,12.622,1.317,.689)
 welcome.panel(-31.3,.585,12.639,1.192,1.378,0xe4d7ac)
 for(let i=0;i<9;i++)welcome.panel(-31.48,.757+i*.121,12.654,.743,.031,0x40322d)
}
