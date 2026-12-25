import {dice} from '../../../architectural.js'
import {paper} from './prints.js'
import {stone,display,card,cloth as fabric,tiles,lamp} from './materials.js'

const metal=0x27272b,brass=0xb28449,steel=0x5a5a54,frame=0x3f322b,
 ash=0x9b7249,canvas=0xfee1b7,binding=0x3e2c24,gilt=0xf0ba65
const cloth=[0x6e301e,0x9e543b,0x18484e,0x7e352f,0x5e4e35,
 0xa5723e,0x36364a,0x506456,0x392823,0x815042,0x674327]
const {cos,sin}=Math
function casework({f,pane},left,right,n){
 const x=(left+right)/2,w=right-left
 f.block(x,-.457,-.335,w,.905,.974,0x303035,tiles)
 f.block(x,.406,-.361,w,.054,.881,frame,display)
 f.block(x,.441,-.302,w+.076,.036,.924,steel)
 f.block(x,.458,-.32,w-.036,.026,.728,0xb8a18c,display)
 f.block(x,2.666,-.352,w,.087,.942,metal)
 f.block(x,.4,-.808,w,2.324,.044,n===2?0xa34a35:0xeec197,n===2?display:card)
 for(const s of [-1,1]){
  f.block(x+s*(w-.012)/2,.36,-.381,.048,2.393,.885,frame,display)
 }
 for(let i=0;i<n;i++){
  const a=left+(i+.5)*w/n
  f.block(a-.12,2.602,-.147,.726,.047,.089,0xffe8bc,lamp)
 }
 // The bargain bay is a single large pane. The two right-hand seams
 // fall between exhibits and clear their signs from the street approach.
 const seams=n===2?[left,right]:[left,1.491,2.828,right]
 for(const [i,a] of seams.entries()){
  if(i>0){
   const L=seams[i-1]
   pane.panel((a+L)/2,.475,.072,a-L-.016,2.21,0x7c8dab)
  }
  const jamb=i===0||i===seams.length-1
  f.block(a,.431,.064,jamb?.106:.03,2.276,.096,metal)
  f.block(a-.006,.426,.12,.017,2.288,.016,0xa09d91)
 }
 // Low iron window guards, spaced tightly enough to read in profile yet
 // kept below book-cover height to leave the display legible on foot.
 for(let i=0;i<=n*9;i++){
  const a=left+.039+(w-.078)*i/(n*9)
  f.block(a,.046,.196,.02,.523,.023,metal)
  if(i%3===0)f.lathe(a,.196,[[.029,.558],[.033,.579],[.015,.598],[0,.649]],metal,6)
 }
 for(const y of [.087,.525])f.block(x,y,.196,w,.034,.035,metal)
 for(const i of [-1,1])f.block(x+i*(w/2-.045),.067,.142,.051,.492,.146,metal)
}
function jacket(V,x,y,z,cover,h,turn=0,col=binding){
 const f=V.B.frame(x,z,cos(turn),sin(turn)),w=h*.712
 f.block(0,y,0,w,.991*h,.054,col,display)
 f.block(-.007,y+.013,-.001,w-.013,h-.026,.058,0xd1b77c,display)
 cover(f,0,y,.032,w,h)
}
function spines(f,x,y,z,width,rng){
 const left=x-width/2
 let a=0
 while(a+.04<width){
  const w=Math.min(width-a,.027+rng()*.056),h=.165+rng()*.122
  const color=cloth[Math.floor(rng()*cloth.length)],X=left+a+w/2
  f.block(X,y,z,w-.003,h,.128,color,display)
  const emboss=rng()
  if(emboss>.24){
   f.panel(X,y+h*.686,z+.067,w*.798,.013,emboss>.64?gilt:0x291d16,display)
   f.panel(X,y+h*.13,z+.067,w*.77,.004,gilt,display)
   if(emboss>.71)f.panel(X,y+h*.58,z+.067,w*.69,.007,0xfdeabc,display)
  }
  a+=w
 }
}
function pile(V,x,y,z,w,n,rng){
 for(let i=0;i<n;i++){
  const f=V.B.frame(x,z,cos(i*.154-.264),sin(i*.154-.264))
  const h=.027+rng()*.024,a=w-.033*rng(),t=cloth[Math.floor(rng()*cloth.length)]
  f.block(0,y,0,a,h,.174,t,display)
  if(i%2)f.panel(.012,y+.003,.089,a-.029,h-.007,canvas,display)
  else for(const s of [-1,1])f.panel(a*s*.334,y+.003,.089,.008,h-.005,gilt,display)
  y+=h
 }
 return y
}

function paperbacks(V,P,rng){
 const {f}=V
 // A theatrical drape and the bargain paperback table, left of the door.
 for(let i=0;i<36;i++){
  const x=-4.975+i*.0742,c=cos(i*1.364)
  f.block(x,.484,-.756+c*.011,.083,2.156,.043,0x973634,display,.804+c*.172)
 }
 for(const x of [-4.616,-2.738])for(let r=0;r<4;r++){
  const y=.866+r*.419
  f.block(x,y,-.548,.502,.028,.332,ash,display)
  jacket(V,x,y+.028,-.483,P.covers[(r+(x>-3?4:0))%9],.338,x< -3?.13:-.147)
 }
 for(let i=0;i<10;i++){
  jacket(V,-4.768+i*.244,.483,-.092+rng()*.012,P.covers[(i+4)%9],.297+rng()*.024,rng()*.21-.105)
 }
 for(let n=0;n<3;n++){
  const x=-4.283+n*.576,y=.818+n*.009
  f.block(x,.475,-.446,.547,y-.475,.295,frame,display)
  f.block(x,y,-.446,.557,.044,.317,ash,display)
  spines(f,x,y+.044,-.411,.531,rng)
 }
 f.block(-3.679,.954,-.512,.042,.555,.041,ash,display)
 P.paperback(f,-3.68,1.357,-.426,1.074,.325)
}

function photograph(V,P,rng){
 const {f}=V
 for(const [i,x]of [3.355,4.536].entries()){
  const h=1.666+.185*i
  f.block(x,h,-.686,1.082,.764,.062,frame,display)
  f.panel(x,h+.05,-.649,.986,.661,0xf8edc8,display)
  P.photos[i](f,x,h+.105,-.638,.855,.541)
  pile(V,x,.483,-.287,.434,4+i,rng)
 }
 // Bellows camera, brass barrel lens and a spreading walnut tripod.
 const x=3.941,y=1.099
 for(const [a,z]of [[-.301,-.265],[.304,-.265],[0,-.648]]){
  f.beam([x,y,-.387],[x+a,.477,z],.022,ash,6)
 }
 f.block(x,y,-.421,.454,.068,.391,ash,display)
 for(let i=0;i<6;i++)f.block(x,y+.061,-.562+.048*i,.35,.259,.033,frame,display)
 for(const z of [-.595,-.27]){
  f.block(x,y+.065,z,.421,.306,.035,ash,display)
  f.panel(x,y+.095,z+.021,.344,.241,binding,display)
 }
 for(const [a,b,r,c]of [[-.275,-.211,.102,brass],[-.211,-.145,.071,metal],[-.145,-.124,.083,gilt],[-.124,-.112,.058,0x203041]]){
  f.beam([x,y+.212,a],[x,y+.212,b],r,c,12)
 }
 f.panel(x,y+.148,-.115,.112,.109,0x102433)
 f.block(x,.501,-.11,.044,.373,.054,ash,display)
 P.silver(f,x,.723,-.069,.886,.289)
}

function special(V,P,rng){
 const {f}=V
 for(const [j,x]of [[0,-.226],[1,.926],[2,2.066]]){
  const width=j===1?1.101:1.059
  const h=.785+.313*(j%2)
  f.block(x,.481,-.409,width,h-.481,.504,j===1?0x346678:0x625644,j===1?fabric:display)
  if(j===1)f.block(x,.488,-.14,width,.624,.055,0x437690,fabric)
  f.block(x,h,-.411,width+.052,.053,.534,ash,display)
  if(j===1){
   for(let i=0;i<3;i++){
    const a=x+(i-1)*.299
    jacket(V,a,h+.054,-.287,P.covers[[3,4,5][i]],.341,(i-1)*-.143)
    pile(V,a,.489,-.06,.234,4,rng)
   }
   for(const s of [-1,1])f.block(x+s*.233,1.936,-.512,.007,.727,.008,0x6b5142)
   P.shelf(f,x,1.745,-.494,.708,.259)
  }else{
   spines(f,x,h+.058,-.308,.971,rng)
   for(let i=0;i<3;i++){
    const Y=h+.484+.409*i
    f.block(x,Y,-.57,.91,.029,.318,frame,display)
    if(i===1){
     spines(f,x,Y+.033,-.497,.88,rng)
    }else{
     jacket(V,x-.222,Y+.031,-.499,P.covers[(i*2+j)%9],.329,-.128)
     pile(V,x+.157,Y+.03,-.538,.293,4+j,rng)
    }
   }
   for(let i=0;i<3;i++)jacket(V,x+(i-1)*.309,.486,-.023,P.covers[(j*3+i)%9],.334,(1-i)*.203)
  }
 }
}
export function displays(V){
 const {f}=V
 for(const x of [-5.194,5.294]){
  f.block(x,-.45,-.302,.308,3.291,.842,metal)
  f.block(x,-.32,.056,.344,.819,.158,0x403e39,stone)
  for(let i=-2;i<=2;i++)f.block(x+i*.054,.487,.113,.022,2.201,.049,steel)
  f.block(x,2.624,.12,.322,.081,.124,metal)
 }
 f.block(.05,2.692,.071,10.792,.562,.156,metal)
 f.block(.05,2.679,.052,10.703,.053,.367,frame)
 casework(V,-5.04,-2.31,2)
 casework(V,-.81,5.14,3)
 const rng=dice(902),P=paper(V.art)
 paperbacks(V,P,rng)
 special(V,P,rng)
 photograph(V,P,rng)
}
