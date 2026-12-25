import {finish as M} from '../fitout.js'
import {booths,highTops} from './plan.js'

const oak=0x603326,caramel=0x925535,stain=0x412721,ash=0x2a2525
const {PI,cos,sin}=Math

function stool(K,x,d,angle=0,back=true,tone=oak){
 const f=K.B.frame(x,-d,cos(angle),sin(angle)),{block,beam}=f
 // Cross rails, iron footrest, bent back spindles and leather seat.
 for(const side of [-1,1]){
  for(const r of [-1,1]){
   beam([side*.177,.012,r*.191],[side*.149,.727,r*.144],.025,tone,5)
  }
  block(.16*side,.33,0,.04,.039,.307,tone,M.oakZ)
  block(0,.224,.173*side,.368,.036,.043,side<0?0x78604e:tone,side<0?M.steel:M.oak)
  if(back)beam([side*.152,.705,.143],[side*.201,1.182,.236],.024,tone,5)
 }
 if(back){
  for(let i=-1;i<=1;i++)beam([i*.075,.756,.144],[i*.077,1.122,.227],.016,tone)
  block(0,1.081,.222,.435,.104,.055,tone,M.oak)
  block(0,1.167,.234,.448,.031,.059,caramel,M.oak)
 }
 f.lathe(0,0,[[.18,.678],[.214,.71],[.214,.731,0x774c36,M.oak],[.201,.776,ash,M.leather],
  [.158,.783,ash,M.leather],[0,.782,0x372d2d,M.leather]],tone,11,M.oak)
 K.shadow(x,d,.431,.41,.58,.196)
}

function cover(f,x,y,z,color){
 f.block(x,y,z,.131,.004,.114,0x442c2a,M.leather)
 f.lathe(x,z,[[.024,y+.004],[.031,y+.009],[.035,y+.123],[.033,y+.128,0xe2ddcf,M.chrome],
  [.031,y+.124],[.028,y+.105],[0,y+.105,color,M.enamel]],0xb59b74,8,M.chrome)
 f.block(x+.013,y+.097,z,.006,.082,.006,0xf1e3b9)
}
export function stations(K){
 const {block,beam}=K.f
 for(const [x,w,n,tone] of [[-6.11,2.21,2,0xc79f61],[0,7.221,8,0x83342b],[5.751,1.475,1,oak]]){
  // Short panels keep the top visible when the player leans over the ledge.
  for(let k=0;k<n;k++){
   const a=x+w*((k+.5)/n-.5)
   block(a,.933,-.51,w/n,.071,.666,stain,M.oak)
   block(a,1.006,-.508,w/n,.048,.678,caramel,M.oak)
  }
  block(x,1.016,-.848,w,.027,.018,oak,M.oak)
  for(let j=0;j<n;j++){
   const at=x+(j-(n-1)*.5)*(w-.534)/n
   stool(K,at,1.213,.131*sin(j*4.07)+PI,true,tone)
   if(j%3===0&&x===0)cover(K.f,at,1.055,-.543,j>2?0xb86f37:0xb4c194)
   block(at,.076,-.354,.078,.88,.079,ash,M.steel)
   beam([at,.649,-.354],[at,.977,-.753],.021,ash)
  }
  beam([x-w*.451,.353,-.631],[x+w*.451,.353,-.631],.021,0x8a6e48,8)
  K.shadow(x,.57,w,.71,.51,.27)
 }
 highTops.forEach(([x,d],i)=>{
  const z=-d
  K.f.lathe(x,z,[[.329,.017],[.312,.042],[.127,.068],[.063,.131],[.063,.934],[.28,.967],
   [.598,.983,stain,M.oak],[.597,1.033,oak,M.oak],[.584,1.057,caramel,M.oak],[0,1.057,0x875032,M.oak]],
   0x342a28,28,M.steel)
  K.shadow(x,d,1.03,.969,.611,.361)
  for(const s of [-1,1]){
   if(i===0&&s===1)continue
   const a=s*(PI*.5+.141*sin(i*36.38+s))
   if(i>0&&i%3===1){
    stool(K,x+sin(a+.402)*.879,d-cos(a+.402)*.879,-a-.361,true)
    stool(K,x+sin(a-.402)*.879,d-cos(a-.402)*.879,-a+.39,true)
   }else stool(K,x+.848*s,d-.035,-a,true)
  }
  if(i===0)return
  block(x,1.057,z-.3,.188,.153,.107,0x998973,M.steel)
  block(x,1.21,z-.3,.132,.036,.034,0xd6cbbc)
  cover(K.f,x-.308,1.057,z+.115,0x97c886)
  cover(K.f,x+.311,1.057,z-.034,i%2?0xcf5824:0xecc868)
 })
 for(let i=0;i<8;i++){
  const d=5.199+1.275*i
  stool(K,-4.839,d,-PI*.5+.088*cos(i),false)
 }
}

export function banquettes(K){
 const {f}=K,{block}=f
 booths.forEach((d,j)=>{
  const z=-d
  block(10.558,.03,z,.447,1.275,2.993,stain,M.oakZ)
  block(9.407,.072,z,2.381,.183,2.936,0x391a20,M.oakZ)
  for(const sign of [-1,1]){
   const u=z+1.329*sign
   block(9.401,.045,u,2.287,1.233,.157,stain,M.oak)
   block(9.401,1.271,u,2.32,.068,.219,caramel,M.oak)
   for(let i=0;i<10;i++){
    block(8.423+i*.216,.41,u-.137*sign,.211,.79,.123,0x833437,M.leather)
    block(8.423+i*.216,.386,u-.403*sign,.213,.13,.569,0x7c322e,M.leather)
   }
   block(9.383,.297,u-.781*sign,2.31,.183,.313,0x5c3023,M.oak)
   for(let i=0;i<2;i++)cover(f,8.677+i*1.339,.82,u-1.125*sign,i?0x993921:0xf39649)
  }
  block(9.214,.773,z,1.958,.043,.917,caramel,M.oak)
  block(9.214,.692,z,1.953,.081,.905,stain,M.oak)
  block(9.212,.031,z,.11,.689,.188,ash,M.steel)
  block(10.027,.818,z,.173,.174,.201,stain)
  K.shadow(9.401,d,2.61,2.87,.81,.439)
  // Amber globe pendant on a paired black silk cord.
  const y=2.431
  block(9.341,y+.166,z,.017,2.87,.017,0x151418)
  f.lathe(9.341,z,[[.011,y-.139],[.079,y-.118],[.137,y-.056],[.146,y+.03],[.106,y+.12],
   [.042,y+.137],[.042,y+.241,0x705132,M.chrome]],0xffb769,14,M.bulb)
  if(j%2===1)K.lamp(9.341,y-.1,d,2.762)
 })
}
