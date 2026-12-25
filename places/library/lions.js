import {sculpture} from '../../forms.js'
import {M,cream,siena,gold} from './finishes.js'
import {ink,rect} from '../../panels.js'
const {sin,cos,PI}=Math

// The two memorials share the same rough-cut profile. Mirror the curl
// of the tail and turn each muzzle a little towards the central flight.
export function lions(B,art){
 for(const side of [-1,1]){
  const x=side*3.219,z=-20.137
  const f=B.frame(x,z)
  f.block(0,0,0,1.879,5.214,3.337,siena,M.marble)
  for(const [y,w,h,d,c]of [[3.695,1.942,.113,3.427,cream],[4.051,1.914,.064,3.409,cream],
   [4.982,1.946,.124,3.39,cream],[5.103,2.033,.104,3.431,siena],[5.203,1.954,.108,3.414,cream]])
   f.block(0,y,0,w,h,d,c,M.marble)
  const panel=art.plate('Memorial '+side,306,147,(c,w,h)=>{
   rect(c,0,0,w,h,'#d2a572')
   for(const [i,line] of ['IN MEMORY OF',side>0?'THE TWENTIETH':'THE SECOND','MASSACHUSETTS','VOLUNTEER INFANTRY','1861     ✦     1865'].entries())
    ink(c,line,w/2,21+i*26,0,w-28,'#765336','bold 21px Georgia')
  })
  panel(f,0,4.174,1.676,1.54,.72)
  const g=B.frame(x,z,1,0,5.308)
  carve(B,g,side)
 }
}
function carve(B,f,side){
 const stone=0xd6b384,mane=0xb38e61,cheek=0xe4c497,paw=0xe0be90
 const {loft,oval}=sculpture(B,f)
 loft('z',[[0,.31,-1.535,.056,.229],[0,.437,-1.29,.632,.441],
  [0,.51,-.954,.727,.522],[0,.453,-.322,.646,.459],
  [0,.581,.291,.589,.569],[0,.678,.682,.524,.607],
  [0,.541,.913,.426,.478],[0,.493,1.092,.143,.297]],stone,16)
 for(const i of [-1,1]){
  oval(i*.486,.448,-.878,.263,.437,.507,stone,11,6)
  // Folded hocks, forelegs and individual toes.
  loft('z',[[i*.57,.384,-1.179,.121,.15],[i*.607,.219,-.787,.189,.189],
   [i*.549,.199,-.304,.156,.145],[i*.528,.154,-.038,.122,.118]],stone,10)
  loft('z',[[i*.441,.439,.134,.18,.196],[i*.49,.362,.409,.215,.269],
   [i*.457,.247,.805,.192,.216],[i*.422,.21,1.165,.163,.194],
   [i*.471,.171,1.402,.222,.167]],paw,11)
  oval(i*.455,.145,1.404,.214,.139,.219,paw)
  for(let j=-1;j<=1;j++)oval(i*.447+j*.111,.116,1.555,.079,.091,.131,paw,8,4)
 }
 // The mane runs in locks from the crown down to the folded shoulders.
 const head=sculpture(B,{p(u,y,w){
  const a=-side*.222
  return f.p(u*cos(a)+w*sin(a),y+.944,.632+w*cos(a)-u*sin(a))
 }})
 head.oval(0,.092,-.122,.612,.728,.54,mane,17,10)
 for(let j=0;j<24;j++){
  const a=j*2*PI/24,s=sin(a),c=cos(a),r=.53+.055*cos(5*a)
  head.loft('z',[[s*r*1.041,.167+c*.572,-.415,.019,.029],
   [s*r*1.046,.13+c*.617,-.209,.122,.163],[s*r,.112+c*.526,.107,.131,.167],
   [s*r*.829,.128+c*.474,.218,.126,.135],
   [s*r*.794,.087+c*.464,.326,.014,.033]],j%3?0xc69d68:0xbd955f,7)
 }
 head.oval(0,.173,.178,.44,.462,.413,stone,16,10)
 for(const i of [-1,1]){
  head.oval(i*.346,.456,.024,.155,.179,.084,mane,10,6)
  head.oval(i*.345,.46,.083,.086,.108,.034,0x917245,8,4)
  head.oval(i*.231,.153,.396,.177,.186,.153,stone)
  head.oval(i*.173,.229,.538,.094,.048,.033,0x705037,8,4)
  head.oval(i*.179,.23,.566,.054,.024,.017,0xc4975d,7,4)
  head.oval(i*.149,.229,.576,.019,.023,.014,0x604023,6,4)
  head.loft('x',[[i*.027,.28,.562,.053,.051],[i*.161,.316,.524,.074,.073],
   [i*.341,.342,.386,.047,.054]],cheek,8)
 }
 head.loft('y',[[0,-.013,.561,.128,.184],[0,.079,.521,.154,.166],
  [0,.277,.446,.113,.128],[0,.418,.38,.031,.072]],cheek,10)
 head.oval(0,-.139,.514,.239,.143,.181,mane)
 head.oval(0,-.161,.56,.199,.106,.145,cheek)
 for(const i of [-1,1])head.oval(i*.103,-.02,.592,.157,.123,.156,cheek,11,7)
 head.loft('y',[[0,-.01,.737,.051,.048],[0,.076,.74,.148,.057],
  [0,.115,.705,.113,.061],[0,.137,.664,.019,.041]],0x956c45,10)
 let prev
 for(let j=0;j<=19;j++){
  const a=(j/19)*PI*1.397
  const q=[side*(.417*cos(a)+.196),.591-.47*j/19,-1.133-.448*sin(a)]
  if(prev)f.beam(prev,q,.065,0xcda676,7)
  prev=q
 }
 oval(...prev,.093,.108,.146,gold,9,5)
}
