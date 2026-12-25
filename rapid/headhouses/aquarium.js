// Long Wharf: two light prismatic structures joined by a steel walk.
// The inland pair turn toward the Customs House, with a granite screen
// on the Southern side and a recessed entry beneath the office building.
import {descent,doors,curtain,rail,quad,sides,metal,bright,frame,led,
  stone,frost,bench} from '../entrances/kit.js'
import {roundel,word,countdown} from '../entrances/wayfinding.js'
import {fascia,pylon,routePanel} from './signs.js'

const {PI}=Math
const blue=0x003f87,navy=0x35526f,steel=0x697880,white=0xe1e1dc,brick=0xa95641,granite=0xa29a91

function prism(K,p,west=false,lift=false){
 const {b,t,gl}=K.pair(p),{w,d}=p
 const W=w/2,n=lift?4:west?5:7,high=west?4.704:5.117
 const ridge=w*(lift?.169:-.142)
 const eave=west?3.224:3.659
 const X=[-W-.245,ridge,W+.245],Y=[eave,high,eave]
 // Very fine seam at the folds of the stainless cap. The two high gables
 // remain transparent; the mechanical core below is wrapped in masonry.
 for(let j=0;j<2;j++){
  const q=(i,d,h=0)=>[X[i],Y[i]+h,d]
  const a=.533,c=-d-.12
  quad(K.B,b,[q(j,a),q(j+1,a),q(j+1,c),q(j,c)],0xa1adb1)
  quad(K.B,b,[q(j,c,-.156),q(j+1,c,-.156),q(j+1,a,-.156),q(j,a,-.156)],0xc4cbca)
  quad(K.B,b,[q(j,a),q(j,a,-.156),q(j+1,a,-.156),q(j+1,a)],steel)
  for(const z of [-.08,-d+.121]){
   const l=X[j],r=X[j+1]
   quad(K.G,t,[[l,eave-.233,z],[r,eave-.233,z],q(j+1,z,-.113),q(j,z,-.113)],frost)
  }
  for(let i=0;i<=n;i++){
   const z=-i*(d-.218)/n-.12
   t.beam(q(j,z,.031),q(j+1,z,.031),.031,bright,4)
   b.beam(q(j,z,-.209),q(j+1,z,-.209),.092,metal,4)
   if(i<n)t.beam(q(j,z,-.299),q(j+1,z,-.299),.031,bright)
  }
 }
 b.block(ridge,eave-.272,-.08,.094,high-eave+.206,.118,bright)
 b.block(ridge,eave-.272,-d+.121,.094,high-eave+.206,.118,bright)
 b.block(ridge,high-.059,.191-d/2,.132,.118,d+.771,bright)
 for(const s of sides){
  const Y=eave-.27
  b.block(s*(W+.191),eave-.202,.196-d/2,.149,.207,d+.657,bright)
  b.block(s*(W-.103),Y,-d/2,.261,.19,d+.469,steel)
  const side=K.pair(p,s*(W-.109),-d/2,-s*PI/2)
  curtain(side,0,0,d-.081,Y,n*2,steel,.286)
  // Transom bolts and the pairs of exposed solid bars below the glazing.
  t.block(s*(W-.189),Y-.127,-d/2,.065,.078,d-.303,led,16)
  for(let j=0;j<=n;j++){
   const x=d*(j/n-.5)
   const color=west?granite:steel
   const width=west?.343:.144
   side.b.block(x,-.316,-.027,width,Y+.266,width,color,west?4:0)
   side.b.block(x,-.221,.039,width+.076,.762,width+.083,west?stone:metal,4)
   side.t.block(x,.507,.032,width+.084,.052,width+.084,bright)
   side.t.block(x,Y-.366,-.028,width+.15,.165,width+.142,bright)
   if(j===0||j===n)continue
   side.t.block(x,Y-.332,.136,.049,.061,.039,frame)
   for(const y of [1.122,2.497]){
    side.t.block(x,y,.082,.099,.123,.07,bright)
    side.t.block(x,y+.034,.127,.036,.036,.021,frame)
   }
  }
 }
 b.block(0,0,-d+.311,w-.216,eave-.185,.351,west?granite:brick,west?4:2)
 for(const h of [.297,1.716,eave-.487])b.block(0,h,-d+.298,w-.193,.081,.382,stone,4)
 b.block(0,eave-.28,-.106,w,.121,.18,steel)
 gl.panel(0,2.27,-.121,w-.061,eave-2.526,frost)
 b.block(0,2.283,-.12,w-.063,.117,.127,metal)
 const span=lift?2.432:west?3.465:5.199,nDoors=lift?2:west?3:5
 if(!lift)doors(K,p,0,-.167,span,nDoors,{h:2.326,color:bright,open:west?1:2})
 else{
  for(const s of sides){
   t.block(.446*s,.062,-.136,.873,2.284,.123,steel)
   gl.panel(.446*s,.364,-.041,.751,1.852,0xb2dcef)
   t.block(1.034*s,0,-.141,.386,2.33,.216,bright)
   t.block(.433*s,1.091,-.039,.882,.096,.118,metal)
   for(const x of [.051,.831])t.block(x*s,.097,-.072,.061,2.179,.075,bright)
   b.block(.938*s,.089,-2.517,.145,3.552,4.661,metal,7)
  }
  for(let j=0;j<8;j++)t.block(-.646+.184*j,.218,-.322,.061,3.032,.046,0x455867)
  word(K,t,1.07,1.599,.015,.249,.321,'⇅','#275392')
  t.block(1.07,.872,.026,.174,.371,.069,0x96a5a7)
  t.block(1.07,.997,.061,.094,.099,.021,0xabff83,16)
 }
 for(const s of sides){
  const x=s*(W+span/2)*.5
  const a=W-span/2
  b.block(x,.011,-.164,a,.241,.272,stone)
  gl.panel(x,.214,-.163,a-.072,2.113,frost)
  t.block(x,1.057,-.125,a-.032,.076,.097,metal)
  t.block(s*span/2,.129,-.153,.063,2.31,.091,bright)
 }
 if(!lift){
  const [l,r,back,front]=p.well
  for(const [a,c]of [[-W,l],[r,W]])b.block((a+c)/2,-.279,-d/2,c-a,.354,d,stone,4)
  b.block((l+r)/2,-.305,front/2,r-l,.373,-front,stone,4)
  b.block((l+r)/2,-.305,(back-d)/2,r-l,.379,d+back,stone,4)
  descent(K,p,{band:blue,belt:west?-1:2,wall:0xada897,split:!west})
  for(const x of [l-.12,r+.12])rail(t,x,back,front)
  word(K,t,0,1.741,-d+.537,w-.912,.429,'Trains   ↓','#003875')
 }else b.block(0,-.283,-d/2,w,.358,d,stone,4)
 const Wsign=lift?3.295:west?3.811:5.62
 fascia(K,t,0,2.459,.212,Wsign,lift?.603:west?.662:.873,lift?'ELEVATOR   ⇅':'ALL TRAINS')
 if(!west&&!lift)for(const s of sides)word(K,t,s*1.453,2.115,.087,2.098,.225,s>0?'Escalator':'Stairs','#164f83')
 K.light(p,0,2.874,.13,.627,0xffebc2)
}
function colonnade(K,p,lift){
 const {b,t}=K.pair(p)
 const h=3.64
 const distance=K.level(lift)-K.level(p)
 const pt=(x,y,z)=>[x,y+(z+12.68)/-13.48*distance,z]
 for(const s of sides){
  const x=s*1.821+.671
  for(const i of [0,1,2,3,4]){
   const z=-12.517-i*3.446
   const y=K.level(p,x,z)-K.level(p)
   b.block(x,y-.233,z,.458,.755,.432,granite,4)
   b.block(x,y+.51,z,.301,h-.479,.204,steel)
   for(const k of [-1,1])t.block(x+k*.161,y+.584,z,.043,h-.637,.271,bright)
   t.block(x,y+h-.417,z,.457,.184,.398,bright)
   t.block(x,y+.452,z,.498,.091,.493,stone)
   if(i>0&&i<4)K.post(p,x,z,.276)
  }
  for(const v of [-.113,.029]){
   b.beam(pt(x,h+v,-12.32),pt(x,h+v,-26.301),.137,steel,4)
   t.beam(pt(x,h+v+.069,-12.32),pt(x,h+v+.069,-26.301),.062,bright,4)
  }
 }
 for(let i=0;i<=16;i++){
  const z=-12.55-i*.86
  b.beam(pt(-1.571,h-.24,z),pt(2.82,h-.24,z),.142,i%4===0?white:metal,4)
  if(i%4===2)t.beam(pt(-.167,h-.376,z),pt(1.573,h-.376,z),.041,led,6)
 }
 const P=K.plaza(p)
 padBand(P,-1.332,2.882,-26.397,-12.659)
 for(const x of [-1,2.382])P.path(x,-12.663,x,-26.39,.227,0xbba794,4,.084)
 for(const z of [-16.042,-22.849])K.light(p,.67,3.108,z,.326)
}
function padBand(S,x,X,d,D){
 S.surface([[x,d],[X,d],[X,D],[x,D]],0x998879,4,.071)
}
function stateStreet(K,p){
 const {b,t,gl}=K.pair(p)
 // Ground floor return under the existing State Street office tower.
 b.block(0,-.251,-.713,7.022,.334,1.974,0x978d86,4)
 b.block(0,3.991,-.705,7.256,.174,2.191,granite,4)
 b.block(0,4.131,-.711,7.311,.16,2.264,stone,4)
 b.block(0,.07,-1.652,7.102,3.953,.233,0x343d49,6)
 b.block(0,1.759,-1.471,6.766,.192,.143,blue)
 b.block(0,2.906,-.369,6.834,.504,.721,granite,4)
 for(const x of [-2.874,-1.495,1.495,2.874])b.block(x,-.293,-.555,.331,4.314,.644,granite,4)
 for(const x of [-2.181,2.181]){
  gl.panel(x,.224,-.38,1.057,2.681,frost)
  t.block(x,1.129,-.366,1.136,.074,.128,metal)
 }
 doors(K,p,0,-.277,2.678,3,{color:metal,open:1})
 for(const s of sides){
  const x=.75*s
  t.beam([x,.973,-.532],[x,.42,-1.496],.041,metal,7)
  t.block(x,.067,-.748,.053,.743,.063,bright)
 }
 fascia(K,t,0,2.573,.083,4.87,.838)
 t.block(0,3.535,-.202,5.812,.047,.264,led,16)
 routePanel(K,t,-2.147,.738,-.167,.963)
 countdown(K,t,2.19,1.51,-.202,1.139)
 K.light(p,0,2.898,.238,.44)
}
export function aquarium(K,E){
 const p=E.atlantic
 prism(K,p)
 prism(K,E.atlanticelev,false,true)
 colonnade(K,p,E.atlanticelev)
 prism(K,E.mcksouth,true)
 stateStreet(K,E.mcknorth)
 roundel(K,p,-3.893,.439+3.497,1.007,1.267,-.271)
 pylon(K,p,3.939,.68,{angle:-.434})
 pylon(K,E.mcksouth,2.863,.092,{angle:-.387,disc:true})
 roundel(K,E.atlanticelev,2.337,3.764,.758,.98,.391)
 bench(K,p,3.947,-18.848,2.615,-PI/2)
}
