// Boston Landmarks Commission Old State House study report, section 2.0.
// Wall axes, ridge, dormers and tower stages follow the city's survey.
// Use a single vertical datum, as State Street rises to the west.
import {house} from './layout.js'
import {quad,doors,fareGate,bright,metal,frame,led,sides} from '../entrances/kit.js'
import {roundel,word} from '../entrances/wayfinding.js'
import {fascia} from './signs.js'
import {ornament,lantern} from './lantern.js'

const {cos,sin,PI,abs}=Math
const wall=0xa34935,red=0x903e2d,course=0x73352c,granite=0x8b7c6d
const paint=0xf1e5c9,ochre=0xcaaa7e,sash=0xdeceae,sill=0xc4b296,black=0x272526
const slate=0x43444a,lead=0x706f6b,iron=0x202325,brass=0xc2924b
const L=16.985,D=5.739

// Subdivide the long walls at the bays. This also keeps a short
// near-plane street camera from clipping one enormous triangle.
function courses(K,f,l,r,y,h,color){
 const n=Math.ceil((r-l)/3.25)
 for(let j=0;j<n;j++){
  const a=l+(r-l)*j/n,c=l+(r-l)*(j+1)/n
  const uv=[a/2.4,y/2.4,c/2.4,y/2.4,c/2.4,(y+h)/2.4,a/2.4,(y+h)/2.4]
  K.B.poly([f.p(a,y,0),f.p(c,y,0),f.p(c,y+h,0),f.p(a,y+h,0)],color,2,uv)
 }
}
function masonry(K){
 const {b}=K.pair(house,0,0,0,0)
 for(const s of sides){
  const f=K.plane(house,0,s*D,s>0?0:PI,0,K.B)
  courses(K,f,-L,L,9.674,4.607,wall)
  courses(K,f,-L,L,14.28,5.66,wall)
  for(const [a,c]of [[-L,12.28],[16.1,L]])courses(K,f,s>0?a:-c,s>0?c:-a,5.5,4.179,red)
  b.block(14.19+1.956*s,5.581,0,.098,4.1,D*2,red)
 }
 b.block(0,19.832,0,L*2,.104,D*2,course)
 for(const [l,r] of [[-L,12.28],[16.1,L]]){
  b.block((l+r)*.5,5.186,0,r-l,1.948,D*2+.052,granite,4)
 }
 // The two deep entrances share one tiled vestibule under Whitmore Hall.
 b.block(14.19,6.311,0,3.837,.587,11.517,0xa9a196,4)
 b.block(14.19,9.592,0,3.862,.206,D*2,0x8c7a65,5)
 for(const s of sides){
  b.block(14.19+s*1.881,6.606,0,.082,3.051,9.203,0xccbdaa,5)
  b.block(14.19+s*1.846,7.091,0,.049,.218,9.226,0x565654)
  b.block(14.19+s*1.827,8.471,0,.048,.122,9.254,0x0b4e92)
  b.block(14.19+s*1.826,8.608,0,.048,.163,9.273,0xe07828)
  b.block(14.19+s*.971,9.532,0,.126,.074,8.714,led,16)
 }
 fareGate(K,house,14.19,0,3,0,6.823)
}
function subway(K,p){
 const {b,t}=K.pair(p)
 for(const s of sides){
  const x=s*1.81
  b.block(x,-.213,1.098,.238,2.939,.391,0x685650,4)
  b.block(x,-.169,.637,.139,2.934,1.173,wall,2)
  t.block(x,.086,.105,.163,2.214,.148,metal)
  t.block(s*1.709,.21,.159,.074,1.894,.072,bright)
  t.block(s*1.511,2.302,1.259,.187,.228,.112,frame)
  t.block(s*1.506,2.343,1.332,.143,.127,.051,led,16)
 }
 b.block(0,-.165,.704,3.692,.242,1.271,0xc2b9aa,4)
 b.block(0,2.24,.683,3.861,.483,1.267,0x544540,4)
 t.block(0,2.174,.917,3.593,.054,.144,led,16)
 t.block(0,2.259,1.223,3.882,.443,.207,0x171d22)
 t.block(0,2.717,1.271,4.069,.086,.231,0x6d635a)
 doors(K,p,0,-.078,3.478,4,{open:2,h:2.202,color:0x3e3f41})
 fascia(K,t,0,2.296,1.343,2.468,.368)
 for(const s of sides)roundel(K,p,1.467*s,2.482+K.level(p)-K.level(p,s*1.467,1.391),1.391,.351,0,false)
 K.light(p,0,2.484,1.279,.353)
}
function pane(K,F,x,y,z,w,h,cols,rows,light=8){
 const {b,t}=F
 b.panel(x,y,z,w+.154,h+.14,black)
 b.panel(x,y+.051,z+.02,w,h-.017,light===11?0xd1b08d:0x83959a,light)
 for(const s of sides){
  t.block(x+s*(w/2+.022),y-.031,z+.057,.094,h+.149,.113,paint)
  t.panel(x+s*(w/2-.043),y+.076,z+.088,.029,h-.052,sash)
 }
 for(let j=1;j<cols;j++)t.panel(x+w*(j/cols-.5),y+.079,z+.092,.026,h-.039,sash)
 for(let j=1;j<rows;j++)t.panel(x,y+h*j/rows+.041,z+.094,w,j===rows/2?.082:.031,sash)
 for(const a of [y,y+h])t.block(x,a,z+.063,w+.15,.093,.116,paint)
 b.block(x,y-.112,z+.072,w+.299,.121,.19,sill,4)
 t.block(x,y-.024,z+.135,w+.292,.043,.157,paint)
}
function sashBay(K,F,x,j,upper){
 const w=1.409,y=upper?15.141:10.486,h=upper?3.062:2.972
 pane(K,F,x,y,.023,w,h,4,6,(j+Number(upper)*3)%5===0?11:8)
 // Splayed jack arch. Fan the head joints outward at the top.
 const lo=y+h+.095,hi=lo+.403
 for(let i=0;i<9;i++){
  const a=i/9-.5,c=(i+1)/9-.5
  const P=[[1.58*a+.017,lo],[1.58*c-.017,lo],[1.977*c-.012,hi],[1.977*a+.012,hi]]
  quad(K.T,F.t,P.map(([u,v])=>[x+u,v,.021]),i%2?red:course)
 }
}
function basement(K,F,x){
 const {b,t}=F
 b.panel(x,8.172,.037,1.186,.671,0x192429)
 for(let i=-2;i<=2;i++)t.panel(x+.278*i,8.2,.071,.026,.621,sash)
 for(const y of [8.201,8.512,8.807])t.panel(x,y,.077,1.163,.026,sash)
 b.block(x,8.868,.016,1.337,.179,.109,course,2)
 b.block(x,8.105,.017,1.263,.079,.163,granite,4)
}
function belts(F,w,side){
 const {b,t}=F
 for(const [y,h,d,c]of [[9.694,.128,.154,course],[9.798,.132,.227,red],[9.908,.067,.188,wall],
 [14.063,.277,.126,red],[14.341,.063,.161,course],[14.397,.081,.247,red]]){
  b.block(0,y,.004,w+.081,h,d,c,2)
 }
 if(!side)return
 for(const [y,h,d,c]of [[19.033,.223,.167,ochre],[19.202,.106,.266,sash],[19.311,.371,.124,paint],
 [19.631,.184,.514,paint],[19.787,.116,.708,sash],[19.89,.163,.774,paint],[20.021,.061,.874,lead]]){
  b.block(0,y,.023,w-.371,h,d,c)
 }
 for(let i=-33;i<=33;i++){
  t.block(.493*i,19.282,.127,.208,.461,.304,sash)
  t.block(.493*i,19.502,.199,.232,.127,.257,paint)
 }
}
function steps(K,F,level,n,run,landing){
 const {b,t}=F,top=9.635
 if(!n){
  b.block(0,9.413,.192,2.993,.217,.531,granite,4)
  t.block(0,10.628,.439,2.718,.076,.086,black)
  for(let j=-8;j<=8;j++)t.block(j*.16,9.567,.438,.028,1.097,.033,iron)
  return
 }
 const rise=(top-level)/n,d=run/n
 b.block(0,level-.568,landing/2,3.042,top-level+.564,landing,granite,4)
 for(let i=0;i<n;i++){
  const z=landing+(i+.5)*d,y=top-(i+1)*rise
  b.block(0,level-.593,z,3.041,y-level+.591,d+.003,0x9a9081,4)
  t.block(0,y-.041,z+.067,3.027,.051,d-.074,0xb7ac9c,4)
 }
 for(const s of sides){
  const x=s*1.418
  t.block(x,top-.235,landing/2,.106,1.394,.209,iron)
  t.beam([x,top+1.046,.186],[x,top+1.046,landing-.142],.038,black,7)
  t.beam([x,top+1.046,landing-.142],[x,level+1.064,landing+run-.125],.038,black,7)
  for(let i=0;i<=n;i++){
   const z=landing+i*d-.139
   t.block(x,top-i*rise-.076,z,i===n?.067:.029,1.153,.038,iron)
  }
 }
}
function museum(K,F,south,west){
 const {b,t}=F,w=2.409
 steps(K,F,west?8.17:7.461,west?9:south?13:0,west?2.447:3.294,west?.902:1.093)
 b.block(0,9.506,.018,2.961,4.053,.146,paint,4)
 b.block(0,9.663,.099,w,3.483,.079,black)
 for(const s of sides){
  const x=s*1.396
  b.block(x,9.286,.11,.524,.922,.662,granite,4)
  b.lathe(x,.371,[[.295,10.092],[.301,10.262],[.251,10.371],[.213,10.445],[.188,13.096],[.249,13.168],[.281,13.31]],paint,10)
  for(let i=-2;i<=2;i++)t.block(x+.068*i,10.412,.566-.019*abs(i),.022,2.578,.015,sash)
  b.block(x,13.222,.354,.629,.189,.663,sash)
  b.block(x,13.433,.321,.497,.442,.554,paint)
  b.block(s*.522,9.661,.147,1.047,2.727,.117,0x674132)
  for(const a of [-.202,.202])for(const y of [9.812,10.692,11.551]){
   t.block(s*.522+a,y,.212,.352,.721,.059,0x875541)
   t.panel(s*.522+a,y+.059,.248,.293,.596,0x533428)
  }
  t.block(s*.109,10.66,.274,.079,.243,.095,brass)
  for(let i=0;i<8;i++)t.block(1.111*s,9.702+.333*i,.277,.138,.307,.228,sash)
 }
 for(const [y,h,w,d]of [[13.759,.242,3.612,.848],[14.002,.113,3.76,1.048],[14.113,.099,3.839,1.176]]){
  b.block(0,y,.087,w,h,d,paint)
 }
 t.panel(0,12.364,.193,2.157,.745,0x354347)
 if(west){
  for(let j=-3;j<=3;j++)t.block(j*.26,12.381,.209,.033,.746,.042,sash)
 }else{
  for(let i=0;i<=10;i++){
   const a=i*PI/10
   t.beam([0,12.412,.237],[1.099*cos(a),12.414+.716*sin(a),.237],.037,sash,5)
  }
 }
 quad(K.B,b,[[-1.883,14.191,.534],[1.883,14.191,.534],[0,15.012,.534]],sash)
 for(const s of sides){
  const end=s*1.953
  b.beam([0,15.075,.558],[end,14.213,.558],.095,paint,6)
  t.beam([0,15.144,.554],[end,14.293,.554],.047,ochre,5)
 }
 if(south){
  const x=-2.067
  t.block(x,9.196,.158,.778,1.632,.196,0x162e37)
  word(K,t,x,10.248,.269,.691,.293,'OLD STATE','#173039','#f7ddaa')
  word(K,t,x,9.946,.269,.691,.292,'HOUSE','#173039','#f7ddaa')
  word(K,t,x,9.539,.269,.638,.16,'Museum   →','#173039')
 }
}
function dormer(K,F,x){
 const {b,t}=F
 b.block(x,20.234,-2.045,1.756,1.832,2.046,sash)
 pane(K,F,x,20.573,-1.011,1.164,1.277,3,4)
 b.block(x,22.012,-2.269,1.959,.162,2.689,paint)
 quad(K.B,b,[[x-.987,22.147,-.943],[x+.987,22.147,-.943],[x,22.788,-.943]],sash)
 for(const s of sides){
  const u=x+s*1.092
  quad(K.B,b,[[x,22.891,-.809],[u,22.116,-.809],[u,22.116,-3.187],[x,22.891,-4.033]],slate)
  b.beam([x,22.86,-.911],[u,22.146,-.911],.066,paint,5)
  t.beam([x,22.77,-.893],[u,22.071,-.893],.036,ochre,5)
 }
}
function longSide(K,s){
 const F=K.pair(house,0,s*D,s>0?0:PI,0),{b,t}=F
 belts(F,L*2,true)
 for(let j=-5;j<=5;j++){
  const x=2.831*j
  if(j){sashBay(K,F,x,j,false);if(j*s!==5)basement(K,F,x)}
  sashBay(K,F,x,j,true)
 }
 museum(K,F,s>0,false)
 // Ten pedimented dormers interrupt the two broad slate planes.
 const A=20.034,R=23.436,B=D+.37
 const at=(x,d,off=0)=>[x,A+(d+.37)*(R-A)/B+off,-d]
 quad(K.B,b,[at(-L,-.37),at(L,-.37),at(L,D),at(-L,D)],slate)
 for(let j=1;j<19;j++){
  const d=-.37+B*j/19
  quad(K.T,t,[at(-L,d,.009),at(L,d,.009),at(L,d+.037,.009),at(-L,d+.037,.009)],0x37383d)
 }
 for(let j=-2;j<=2;j++)dormer(K,F,5.629*j)
}
function endWall(K,s){
 const F=K.pair(house,s*L,0,-s*PI/2,0),{b}=F
 // End exactly on the long walls so the brick corners seal.
 courses(K,b,-D,D,5.5,4.175,red)
 courses(K,b,-D,D,9.675,4.605,wall)
 courses(K,b,-D,D,14.28,5.66,wall)
 // Continue the wall under the slate, behind the parapet steps.
 const edge=D+.37
 K.B.poly([b.p(-edge,20.034,-.097),b.p(edge,20.034,-.097),b.p(0,23.436,-.097)],
  wall,2,[0,0,edge/1.2,0,edge/2.4,3.402/2.4])
 belts(F,D*2,false)
 for(const k of sides){
  const x=k*3.541
  basement(K,F,x);sashBay(K,F,x,k,false);sashBay(K,F,x,k,true)
 }
 if(s<0){
  museum(K,F,false,true)
  sashBay(K,F,0,0,true)
 }else{
  sashBay(K,F,0,0,false)
  pane(K,F,0,14.896,.067,2.148,3.181,6,7)
  basement(K,F,0)
 }
 for(const [w,y,h]of [[11.754,19.253,1.311],[7.183,20.554,1.379],[5.481,21.928,.931],[3.788,22.852,1.117],[2.568,23.965,.553]]){
  b.block(0,y,-.063,w,h,.491,wall,2)
  b.block(0,y+h-.095,-.034,w+.177,.114,.551,course,2)
  b.block(0,y+h-.024,-.022,w+.279,.084,.619,lead)
 }
 pane(K,F,0,20.037,.207,1.144,1.829,4,6)
 ornament(K,F,s>0)
}
export function oldStateHouse(K,E){
 masonry(K)
 subway(K,E.state)
 subway(K,E.devonshire)
 for(const s of sides){longSide(K,s);endWall(K,s)}
 lantern(K)
}
