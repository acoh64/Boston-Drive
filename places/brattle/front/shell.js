import {wall,party,stone,sash,lamp,deck} from './materials.js'

const shop=0x3b3d3e,brick=0xa4533a,coal=0x202326,iron=0x343435,
 tint=0x323942,edge=0x525456,gun=0x6d7374,frame=0xb4aba1
const L=-5.35,R=5.45,end=19.56
export const centers=[-3.99,-1.32,1.34,4.01]

function sides({B,f}){
 const left=-9.86,shift=.035*end
 function face(x1,z1,x2,z2,h,c,t=party){
  B.poly([[x1,-.45,z1],[x2,-.45,z2],[x2,h,z2],[x1,h,z1]],c,t)
 }
 face(R,0,R+shift,-end,11.84,brick)
 face(left+shift,-end,left,0,10.41,0x965b46)
 // Only the two outer lot lines skew toward the rear. Keep the common
 // wall straight along the bookshop stair, including its gable and cap.
 face(L,0,L,-end,11.84,0x8e5138)
 face(R+shift,-end,L,-end,11.84,0x855039,wall)
 face(L,-end,left+shift,-end,10.41,0x9f7356,wall)
 // The narrow adjoining Federal row house has a side gable. Its former
 // party wall became exposed when the western building was removed.
 for(const [x,skew] of [[left,shift],[L-.006,0]]){
  B.poly([[x,10.406,0],[x+skew*.5,11.98,-end*.5],[x+skew,10.406,-end]],brick,party)
 }
 const edge=(x,d)=>x===L?x:x+.035*d
 function roof(x1,x2,d1,d2,h1,h2,c){
  B.poly([[edge(x1,d1),h1,-d1],[edge(x2,d1),h1,-d1],
   [edge(x2,d2),h2,-d2],[edge(x1,d2),h2,-d2]],c,deck)
 }
 roof(left,L,-.122,end*.5,10.394,11.98,0x4d4b4b)
 roof(left,L,end*.5,end+.11,11.98,10.394,0x504944)
 roof(L,R,0,end,11.49,11.49,0x716f6c)
 f.block(.05,11.419,-.063,R-L,.419,.131,shop,wall)
 for(const [x,skew] of [[L+.074,0],[R-.074,shift]]){
  const dz=Math.hypot(end,skew)
  const side=B.frame(x,0,skew/dz,-end/dz)
  side.block(dz/2,11.43,0,dz,.446,.15,0x714738)
  side.block(dz/2,11.836,0,dz,.082,.211,gun)
 }
 f.block(.05+shift*.5,11.435,-end+.079,R-L+shift,.436,.161,0x7d4232)
 f.block(.05+shift*.5,11.842,-end+.08,R-L+shift,.083,.211,gun)
 // Roof access, ducts and a pair of spun caps break up the silhouette
 // for elevated cameras. Both use the same single static solid mesh.
 f.block(-2.68,11.43,-13.27,2.76,1.826,3.144,0x93513d,wall)
 f.block(-2.68,13.235,-13.27,2.946,.116,3.28,gun)
 f.block(-2.93,11.433,-11.647,1.037,1.611,.073,iron)
 for(const d of [5.56,8.179]){
  f.block(2.368,11.446,-d,1.57,.713,1.71,0x858381)
  f.block(2.368,12.154,-d,1.632,.057,1.729,gun)
  f.lathe(2.368,-d,[[.556,12.2],[.556,12.269],[.524,12.277],[0,12.277,coal]],gun,14)
  for(let i=-4;i<=4;i++){
   const z=Math.sqrt(.51**2-(i*.103)**2)
   f.block(2.368+i*.103,12.278,-d,.019,.014,2*z,iron)
  }
  for(let i=0;i<5;i++)f.panel(2.368,11.57+i*.114,-d+.859,1.39,.064,iron)
 }
 for(const a of [-1.56,3.99]){
  f.lathe(a,-14.64,[[.248,11.49],[.248,11.63],[.119,11.63],[.119,12.12],[.217,12.135],[.232,12.184],[0,12.239]],gun,10)
 }
 // Downpipe wraps the blind eastern corner without intruding on the
 // placard, mural or covered wall shelves mounted along the right lot.
 f.lathe(5.522,-.12,[[.051,-.261],[.051,11.53],[.081,11.56],[.081,11.72]],0x774432,8)
 for(let i=0;i<6;i++)f.block(5.506,.362+2.181*i,-.119,.159,.064,.137,iron)
}

function office({f,pane,proxy},x,y,w,h,j){
 // The masonry has an opening. The glass sits behind the jamb, and
 // books, light tubes and a few slatted shades sit behind the glass.
 const inset=-.104
 f.block(x,y-.089,.021,w+.171,.096,.291,0x81817a,stone)
 f.block(x,y+h-.026,.007,w+.084,.071,.155,edge)
 f.block(x,y+h+.023,-.088,w,.119,.206,coal)
 f.block(x,y-.055,-.089,w,.074,.211,coal)
 const shade=[0xd5c0a0,0xaaa49b,0xc3bdb5,0x7e8279][j%4]
 for(const s of [-1,1]){
  f.block(x+s*(w-.032)*.5,y,-.08,.068,h,.211,0x28292a)
  f.block(x+s*(w-.122)*.5,y,-.077,.052,h,.102,frame)
  f.block(x+s*(w-.052)*.5,y,.012,.045,h,.062,edge)
 }
 for(const [Y,H] of [[.003,.052],[h*.492,.059],[h-.059,.059]]){
  f.block(x,y+Y,-.053,w-.16,H,.114,j%3?frame:0x83766a)
 }
 pane.panel(x,y+.017,inset,w-.138,h-.036,0x7791a9)
 proxy.panel(x,y-.047,-.882,w+.05,h+.086,tint)
 for(const s of [-1,1])proxy.block(x+s*(w-.018)/2,y,-.61,.04,h,.68,tint)
 proxy.block(x,y+h-.029,-.6,w,.051,.567,0x716a57)
 proxy.block(x,y,-.61,w,.061,.54,0x4c4136)
 if(j!==1&&j!==7){
  const glow=[.74,.68,.4,.89,.33,.62,.93,.89][j]
  proxy.panel(x,y+.031,-.838,w-.042,h-.065,shade,sash,glow)
  proxy.block(x,y+h-.149,-.532,w*.67,.042,.074,0xffedc0,lamp,.61)
  for(let r=0;r<2;r++){
   const H=y+.128+.348*r
   proxy.block(x,H,-.597,w-.105,.031,.319,0x68523f)
   const n=20
   for(let i=0;i<n;i++){
    const s=(i*167+j*157+r*15401)%37
    const color=[0xb5683e,0x98674c,0x68725f,0x864336,0x534e42,0xe1aa6d,0x647a79][s%7]
    proxy.panel(x+(i-(n-1)/2)*.059,H+.029,-.457,.055,.19+.00326*s,color,sash)
   }
  }
 }
 const n=[4,7,6,2,5,5,3,8][j]
 for(let i=0;i<n;i++)f.block(x,y+h-.138-i*.069,-.157,w-.102,.063,.034,shade,sash,.723+.05*(i%2))
 f.block(x,y+h-.125-n*.069,-.163,w-.098,.027,.062,0x928a79)
 for(const s of [-1,1])f.panel(x+s*.398,y+h-.132-n*.069,-.13,.009,n*.069,0xddcab2)
}

function windows(V){
 const {f}=V
 const width=R-L
 const course=(y,h)=>f.panel((L+R)/2,y,0,width,h,shop,wall)
 course(2.691,4.51-2.691)
 course(6.68,8.23-6.68)
 course(10.19,11.85-10.19)
 for(const [level,y,h]of [[0,4.51,2.17],[1,8.23,1.96]]){
  let next=L
  for(const [i,x] of centers.entries()){
   const right=x-.68
   f.panel((next+right)/2,y,0,right-next,h,shop,wall)
   office(V,x,y,1.36,h,level*4+i)
   next=x+.68
  }
  f.panel((R+next)/2,y,0,R-next,h,shop,wall)
 }
 // Flat painted spandrel framed by two shallow pilasters and stepped
 // soldier courses, with the upper flashing overhanging each end.
 for(const x of [L+.208,R-.208]){
  f.block(x,3.26,.036,.416,8.352,.075,shop,wall)
  f.block(x,7.096,.081,.464,.108,.127,edge)
 }
 const band=(y,h,z,c)=>f.block(.05,y,z*.5-.054,width+.021,h,z+.108,c)
 band(3.245,.137,.189,coal)
 band(3.369,.082,.218,edge)
 band(3.447,.068,.139,iron)
 band(3.519,.143,.089,shop)
 band(6.936,.095,.101,iron)
 band(7.016,.126,.158,edge)
 band(7.117,.061,.132,coal)
 band(7.174,.061,.091,edge)
 band(7.946,.083,.08,iron)
 band(11.049,.195,.115,edge)
 band(11.294,.395,.133,shop)
 band(11.68,.051,.171,coal)
 band(11.73,.103,.19,edge)
 band(11.809,.1,.237,gun)
 for(let i=0;i<41;i++)f.panel(-5.164+i*.26,11.266,.144,.122,.31,0x414143)
}

export function shell(V){
 sides(V)
 windows(V)
}
