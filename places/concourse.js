import {supporter} from '../crowd/jerseys.js'
import * as T from 'three'
import {ink,rect} from '../panels.js'
import {batch,nightGlass} from '../architectural.js'
import {clamp} from '../roads.js'
import {tDisc} from '../parks.js'
import {bronze as casting,sculpture} from '../forms.js'
import {fitout,finish as M} from './fitout.js'
import {glassWall,glassEntry} from '../shops/flagships.js'
import {type} from './redSign.js'
import {lens} from './space.js'
import {actionBar,selection,focus} from './actions.js'
import {stageCamera} from './shortSet.js'
import {footfall} from './footfall.js'
import {feed} from './sports.js'

const {sin,cos,PI,hypot,abs,min,max,floor,round}=Math
const iron=0x26292e,dark=0x15161c,slate=0x42484e,white=0xf8ecce,cream=0xbdb4a3,granite=0x5f6162,steel=0xc4c6c7
// Static cast in the passage. The skater is suspended from the bend of
// the left blade, with the free leg trailing and the stick over the glass.
function skater(K){
 const {art}=K
 const metal=casting('Bronze · flying goal',K.group)
 const B=metal.B
 const ox=132.625,D=44.181
 const f=B.frame(ox,-D,.945,.327)
 const bronze=0x907960,gold=0xd2ac76,aged=0x675646,shadow=0x302a26
 const {loft,oval}=sculpture(B,f)
 const plinth=K.B.frame(ox,-D,.945,.327)
 plinth.block(0,0,0,2.259,.731,1.472,0x525459,M.granite)
 plinth.block(0,.708,0,2.197,.136,1.44,0x353338,M.granite)
 f.lathe(.121,.035,[[0,.836],[.818,.837],[.819,.895],[.788,.918],[0,.919]],aged,48)
 f.block(0,.437,.741,.614,.261,.046,bronze,M.steel)
 type(art,'M A Y    1 0    /    1 9 7 0','#ffe7a4','bold',328,48)(f,0,.522,.77,.577,.08)
 K.shadow(ox,D,2.843,1.614,.773,.27)
 loft('y',[[-.332,.842,.028,.603,.273],[-.543,.918,.058,.47,.237],[-.817,1.052,.096,.324,.197],[-.913,1.253,.123,.161,.106],[-.847,1.594,.14,.078,.08],[-.672,1.792,.178,.142,.119]],bronze,13)
 loft('y',[[-.909,1.197,.132,.136,.088],[-.877,1.437,.079,.088,.129],[-.813,1.608,-.104,.091,.134],[-.763,1.74,-.198,.09,.058],[-.739,1.835,-.201,.023,.025]],bronze,12)
 for(let i=0;i<14;i++){
  const ang=i*2.399
  let prev
  for(let j=0;j<9;j++){
   const a=j/8
   const q=[-.269-.478*a-(.458+.092*cos(ang))*sin(PI*a)+.034*cos(i*7),.884+.839*a,.141+.127*cos(ang+a*2.7)-.34*a**4]
   if(prev)f.beam(prev,q,.024+.014*sin(i*4.33),i%2?aged:gold,6)
   prev=q
  }
 }
 for(const s of [-1,1]){
  const k=s>0?1:0
  const x=-.697-k*.416,y=1.754+k*.356,z=.204*s
  const skate=B.frame(ox+x*.945-z*.327,-D+z*.945+x*.327,.945,.327)
  skate.beam([-.226,y+.014,0],[.159,y-.155,0],.018,gold)
  skate.beam([-.244,y+.059,0],[-.226,y+.014,0],.018,gold)
  for(let j=0;j<6;j++){
   const a=-.04+.032*j
   skate.beam([a,y+.158-j*.008,-.06],[a+.034,y+.15-j*.008,.062],.009,gold)
   skate.beam([a+.031,y+.152-j*.008,-.062],[a,y+.157-j*.008,.062],.008,aged)
  }
  skate.beam([-.153,y+.061,0],[-.162,y-.016,0],.021,bronze)
  skate.beam([.08,y-.037,0],[.092,y-.119,0],.026,bronze)
  loft('x',[[x-.182,y+.073,z,.015,.015],[x-.119,y+.094,z,.092,.079],[x+.101,y+.023,z,.096,.086],[x+.161,y+.022,z,.026,.022]],aged,13)
  loft('x',[[x-.14,y+.133,z,.063,.061],[x+.018,y+.115,z,.095,.111],
   [x+.242,y+.173,z,.146,.123],[x+.319,y+.196,z,.153,.131,gold],
   [x+.422,y+.186,z,.145,.134],[x+.562,y+.186-k*.041,z,.121,.105],[-.061,2.204+k*.148,z,.132,.118]],bronze,14)
  loft('x',[[x+.51,y+.146,z,.145,.122],[x+.576,y+.15,z,.156,.163],[-.04,2.233+k*.153,z,.203,.153],
   [.218,2.304+k*.127,z,.221,.174],[.37,2.491,z,.189,.143],[.45,2.584,z,.102,.107]],aged,13)
 }
 loft('x',[[.201,2.437,0,.197,.317],[.35,2.45,0,.242,.382],[.483,2.541,0,.231,.367,gold],
  [.616,2.607,0,.242,.341],[.833,2.776,-.03,.25,.361],[1.01,2.851,-.019,.227,.391],[1.144,2.917,-.022,.182,.244],[1.239,2.968,0,.113,.116]],bronze,17)
 for(const s of [-1,1]){
  // Wrinkles follow the lifted shoulder and the belt of the sweater.
  for(let j=0;j<6;j++){
   const u=j*.025
   loft('x',[[.26+u,2.357+u*.531,s*.321,.007,.007],[.444,2.405+u*.67,s*.318,.036,.031],
    [.581+u*.58,2.584+u*.88,s*.345,.017,.026],[.807+u,2.758+u,s*.33,.004,.007]],j%2?aged:bronze,7)
  }
  const k=s===1?1:0
  const start=[1.021,2.917,s*.313],elbow=[1.312-k*.237,3.206,s*.568],end=[1.476-k*.658,3.557+k*.079,s*.763]
  f.beam(start,elbow,.156,bronze,14);oval(...start,.181,.179,.14,bronze)
  oval(...elbow,.157,.157,.161,aged,12)
  f.beam(elbow,end,.119,bronze,14)
  for(let j=0;j<4;j++){
   const J=j*.048
   const base=[end[0]+.049-J*.703,end[1]+.032,end[2]+s*(.008-J*.571)]
   const tip=[base[0]+(k?.061:.021)-J*.288,base[1]+(k?.106:.151)-J*.144,base[2]+s*(.027-J*.215)]
   f.beam(base,tip,.032,bronze,9)
   oval(...tip,.031,.033,.033,gold)
   if(k)f.beam(tip,[tip[0]+.046,tip[1]-.026,tip[2]-.085],.031,aged)
  }
  oval(...end,.101,.117,.107,bronze)
  oval(end[0]+.1,end[1]+.046,end[2]-.062,.047,.086,.061,gold)
  const cuff=a=>elbow.map((q,i)=>q+(end[i]-q)*a)
  f.beam(cuff(.615),cuff(.867),.139,aged,12)
  for(const j of [.62,.733,.851])f.beam(cuff(j),cuff(j+.026),.145,bronze,12)
  for(const j of [.25,.58,.66])f.beam(elbow.map((a,i)=>a+(end[i]-a)*j),elbow.map((a,i)=>a+(end[i]-a)*(j+.053)),.124,gold,14)
 }
 // A raised seam and circular club patch under the laced collar.
 for(let i=0;i<32;i++){
  const a=i*PI/16,b=(i+1)*PI/16
  const edge=t=>[.94+.128*cos(t),2.564+.082*cos(t),.146*sin(t)]
  f.beam(edge(a),edge(b),.0124,gold,6)
  if(i%4===0)f.beam([.938,2.566,0],edge(a),.008,aged)
 }
 for(let j=0;j<3;j++){
  const x=1.121+j*.021,y=2.701+j*.021
  f.beam([x,y,-.102],[x+.031,y+.024,.095],.01,gold)
  f.beam([x,y,.085],[x+.032,y+.024,-.097],.011,aged)
 }
 loft('y',[[1.24,2.846,.026,.031,.056],[1.251,2.932,.028,.126,.113],[1.284,3.047,.037,.147,.142],
  [1.262,3.181,.042,.163,.165],[1.221,3.263,.056,.131,.156],[1.21,3.313,.046,.011,.015]],bronze,19)
 // Cast sockets, open mouth, swept hair and individual glove fingers
 // keep the small scale readable from the entrance and the landing.
 for(const s of [-1,1]){
  const z=.043+s*.074
  oval(1.39,3.041,z,.021,.014,.042,shadow)
  oval(1.402,3.045,z,.012,.009,.024,aged)
  oval(1.419,3.05,z,.006,.006,.006,gold)
  oval(1.388,3.077,z,.034,.024,.056,bronze)
  oval(1.363,3.004,.046+s*.091,.044,.044,.044,bronze)
  oval(1.223,3.038,.036+s*.146,.049,.062,.028,aged)
  oval(1.232,3.052,.036+s*.165,.031,.051,.023,gold)
  f.beam([1.419,3.078,z-.037],[1.413,3.082,z+.043],.0092,aged,6)
  for(let j=0;j<7;j++){
   const k=j/6
   loft('y',[[1.217-.087*k,3.02+.119*k,.039+s*.149,.013,.01],
    [1.225+.055*k,3.208,.038+s*(.182-.029*k),.076,.031],
    [1.181+.057*k,3.295,.041+s*(.129-.077*k),.062,.054],
    [1.169,3.331,.037+s*(.079-.079*k),.007,.014]],j%3===0?bronze:aged,9)
  }
 }
 oval(1.391,2.9,.047,.066,.043,.071,bronze)
 oval(1.417,2.952,.046,.047,.059,.062,shadow,17,9)
 oval(1.442,2.991,.045,.016,.012,.054,gold)
 oval(1.437,2.897,.046,.016,.011,.044,bronze)
 loft('y',[[1.416,3.014,.043,.035,.033],[1.451,3.023,.046,.04,.032],[1.426,3.059,.038,.022,.017],[1.41,3.099,.034,.02,.016]],bronze,11)
 for(let j=0;j<14;j++){
  const k=j/13,t=.033+(k-.5)*.303
  loft('x',[[1.04,3.164,t,.016,.017],[1.096,3.227+.036*cos(PI*k),t,.061,.044],
   [1.231,3.269-.038*cos(PI*k),t,.046,.034],[1.34,3.273-.035*cos(2.3*k),t*.84,.052,.034],
   [1.439,3.124+.066*sin(k*PI),t*.85,.015,.019]],j%3===0?bronze:aged,9)
 }
 f.beam([.939,3.619,.795],[-1.033,5.027,.918],.026,aged,6)
 f.beam([.911,3.602,.791],[.816,3.712,.802],.033,bronze)
 f.beam([-1.039,5.031,.918],[-1.432,4.814,.833],.053,bronze,6)
 for(let i=0;i<9;i++){
  const a=[-1.246-i*.022,4.92-i*.012,.868-i*.0045]
  f.beam(a,[a[0]-.01,a[1]-.006,a[2]-.002],.054,gold,6)
 }
 const m=metal.finish()
 m.material.metalness=.672;m.material.roughness=.292;m.material.emissive.set(0x181309)
 // Strips of light break up in the rubbed metal under the skylights.
 m.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 mould;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mould=position;')
  shader.fragmentShader='varying vec3 mould;\n'+shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 gn=sin(223.*mould.zyx+sin(mould*77.))+cos(57.*mould.yzx+cos(mould*81.));
    normal=normalize(normal+.046*gn);`)
   .replace('#include <opaque_fragment>',`
    vec3 refl=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
    float spot=smoothstep(.46,.991,refl.y);
    spot*=.41+.59*smoothstep(.36,.401,abs(fract(2.4*refl.x)-.5));
    spot+=pow(max(0.,dot(refl,vec3(.32,.382,-.867))),15.);
    outgoingLight+=diffuseColor.rgb*vec3(1.28,1.19,1.24)*spot;
    #include <opaque_fragment>`)
 }
}
function shops(K){
 const {art,f,B,G}=K
 f.block(138.019,-.149,-58.222,20.173,.15,57.647,0x999999,M.granite)
 for(let i=0;i<14;i++)f.block(129.018+i*1.399,.0012,-58.369,.019,.002,57.421,0x616363)
 for(let j=0;j<25;j++)f.block(138.048,.0013,-30.11-j*2.307,19.932,.002, .018,0x606266)
 for(const [l,r,d,n]of [[58.976,79.719,30.748,15],[79.819,127.874,32.581,36],[148.261,155.353,29.497,5],[161.771,181.591,29.075,15]]){
  const m=new T.MeshBasicMaterial({color:0x485e71,opacity:.214,transparent:true,side:T.DoubleSide,depthWrite:false})
  nightGlass(m)
  const gl=batch(T,m)
  gl.frame(0,0).panel((l+r)/2,.136,-d-.034,r-l,2.973,0xffffff)
  const window=gl.mesh('Plaza shops · tinted doors')
  window.castShadow=window.receiveShadow=false;K.add(window)
 }
 const faces=[
  [1,128.017,34.298,48.117,'BANNERS',0x7a573a],
  [1,128.017,48.182,60.672,'STARBUCKS',0x927452],
  [1,128.017,60.736,73.316,'star market',0xb3a987],
  [1,128.017,73.353,86.424,'P R O S H O P',0x785730],
  [-1,147.854,30.377,45.985,'verizon',0xdad5c1],
  [-1,147.854,46.018,65.46,'BIG NIGHT LIVE',0x43202a],
  [-1,147.854,65.489,78.042,'P L A Y',0x284271],
  [-1,147.854,78.084,86.482,'Garden Society',0x7d543a]]
 for(const [s,x,a,b,label,color]of faces){
  const sign=s===1?-1:1,z=s*(a+b)*.5,w=b-a
  const r=B.frame(x,0,0,sign)
  const glass=G.frame(x,0,0,sign)
  r.block(z,-.117,-.944,w,4.341,1.707,color,M.bead)
  r.block(z,3.321,.405,w,1.724,1.764,iron,M.enamel)
  r.block(z,3.524,1.172,w,.059,.814,slate,M.steel)
  const club=label==='BIG NIGHT LIVE',deli=label==='star market',coffee=label==='STARBUCKS'
  r.block(z,.109,.027,w,.137,.624,iron)
  for(const j of [-1,1])r.block(z+j*(w*.5-.281),0,.349,.593,5.677,.998,slate,M.brick)
  const N=round((w-1.126)/1.441)
  for(let i=0;i<N;i++){
   const pitch=(w-1.132)/N,y=z+(i+.5-N*.5)*pitch
   if(abs(y-z)<1.46)continue
   r.panel(y,.152,.063,pitch-.056,3.226,club?blackish:color,club?M.felt:M.bead)
   for(let j=0;j<3;j++){
    const h=.527+j*.613
    r.block(y,h,.226,pitch-.052,.045,.332,iron)
    for(let k=0;k<5;k++){
     const t=y+pitch*(k-2)/5
     r.block(t,h+.051,.245,.174,.336,.103,club?0x28242d:[0x66734c,cream,0xb3773b,0x994d2e][(j*13+i+k)%4])
    }
    r.block(y,h-.019,.399,pitch-.392,.038,.051,club?0xff5b95:0xffdfa8,M.lit)
   }
  }
  glassWall({f:r,glass},z,.124,.488,w-1.105,3.13,N,3,iron,.079)
  r.block(z,.01,.492,2.673,2.982,.196,iron)
  r.panel(z,.094,.611,2.632,2.789,0x21303b,M.enamel)
  glassEntry({f:r,glass},z,.061,.697,2,2.493,2.71,slate)
  type(art,label,club?'#54ffb1':coffee?'#ffffde':'#fff','bold',518,81,
   club?'#1d1d2c':null)(r,z,3.614,1.326,club?8.871:6.729,.983)
  if(club){
   const play=art.plate('Disco · badge',243,243,(c,w,h)=>{
    for(const [r,c1]of [[120,'#ff673e'],[111,'#12446f'],[99,'#78c9d4'],[97,'#173565']]){
     c.fillStyle=c1;c.beginPath();c.arc(121,121,r,0,PI*2);c.fill()
    }
    ink(c,'PLAY',121,121,50,183)
   })
   play(f,146.113,6.961,-50.042,1.923,1.923)
   r.block(z,4.726,.787,w,.082,1.274,0x5f5bf5,M.bulb)
   type(art,'T O N I G H T     /     THE NORTH END SOUND','#f7a1dc','800',631,51,'#341d32')(r,z,3.019,1.317,7.149,.521)
  }
  if(deli||coffee){
   const roundel=art.plate('Circular shop sign '+label,158,158,(c,w,h)=>{
    c.fillStyle=deli?'#4d9d29':'#14755e';c.beginPath();c.arc(w/2,h/2,78,0,PI*2);c.fill()
    ink(c,deli?'★':'☕',79,81,88,125)
   })
   roundel(f,129.838,2.807,-a-.732,1.122,1.122)
  }
  K.lamp(x+1.491*s,3.01,(a+b)/2,1.11)
 }
}
const blackish=0x17161b

function ticketing(K){
 const {f,art}=K,stock=[]
 const wall=type(art,'North Station    /    Commuter Rail','#fff','bold',637,66,'#702878')
 const t=tDisc(art)
 f.block(138.612,-.173,-107.92,78.741,.174,43.193,0xb3ac9f,M.granite)
 f.block(138.612,8.054,-107.993,78.445,.629,43.992,0x343239,M.bead)
 f.block(138.142,0,-128.951,82.13,8.141,.214,dark)
 for(const a of [100.84,175.645])f.block(a,0,-106.687,.422,8.604,46.607,0x746c60,M.tile)
 for(const a of [114.091,162.144]){
  f.block(a,0,-86.84,28.291,7.925,.219,iron)
  f.block(a,0,-98.889,25.75,.935,1.384,granite,M.granite)
  for(let i=-5;i<=5;i++){
   f.block(a+i*2.321,1.063,-99.01,.054,.872,.055,steel,M.steel)
   f.block(a+i*2.321,0,-86.387,.245,6.637,.259,iron)
  }
  f.block(a,.927,-98.832,25.757,.171,1.43,cream,M.marble)
  f.block(a,1.907,-98.863,25.763,.065,.375,steel,M.steel)
 }
 for(let i=0;i<30;i++){
  const x=101.272+i*2.494
  f.block(x,7.693,-100.614,.176,.371,27.916,slate,M.steel)
  for(let j=0;j<3;j++)f.block(x,7.621,-90.192-j*8.161,.081,.067,5.099,white,M.bulb)
 }
 for(const x of [113.259,128.612,146.136,161.574]){
  f.block(x,.012,-92.26,3.582,.414,.921,0x723c23,M.oak)
  for(let j=-3;j<=3;j++)f.block(x,.411,-92.26+.129*j,3.695,.073,.109,0x965433,M.oak)
  f.block(x,.456,-92.26,3.671,.434,.103,0x422d25,M.bead)
  K.shadow(x,92.26,3.801,1.493,.678,.22)
  K.lamp(x,5.331,91.742,2.272)
 }
 // Fare banks and conductor stands.
 for(let i=0;i<24;i++){
  const x=125.371+i*1.107
  const enter=i>=4&&i<19
  f.block(x,0,-102.313,.319,.973,1.441,0xafb0a8,M.steel)
  f.block(x,.976,-102.313,.349,.048,1.449,dark,M.enamel)
  f.block(x,.829,-101.751,.319,.353,.453,slate)
  f.block(x,1.183,-101.782,.244,.056,.279,enter?0x1acc63:0xdf2a30,M.lit)
  f.block(x,.341,-101.543,.217,.226,.042,dark)
  f.panel(x,.37,-101.516,.103,.17,enter?0x4beb91:0xf0371f,M.bulb)
  if(i!==23){
   f.block(x+.326,.166,-102.267,.311,.541,.035,0x688989,M.enamel)
   f.block(x+.334,.711,-102.267,.323,.03,.061,steel)
  }
 }
 for(const x of [121.744,154.085]){
  const sign=type(art,'TAP OR SCAN','#fff','bold',382,54,'#662989')
  f.block(x,0,-101.922,.445,2.538,.419,iron)
  f.block(x,2.498,-101.989,4.982,.658,.247,slate)
  sign(f,x,2.543,-101.846,4.672,.557)
  t(f,x,3.153,-101.916,.754)
 }
 // Tracks 1 to 10. Stainless commuter coaches line up behind the
 // glass, with the violet belt, yellow trim and inset vestibule ends.
 for(let i=0;i<10;i++){
  const x=106.338+i*7.03
  f.block(x+3.342,0,-105.998,.694,8.089,1.027,cream,M.tile)
  for(let j of [-1,1]){
   const a=x+1.571*j
   f.block(a,.046,-105.458,3.113,.074,.166,iron)
   f.block(a,2.542,-105.458,3.113,.131,.166,steel,M.steel)
   for(let k of [-1,0,1])f.block(a+1.531*k,.074,-105.454,.071,3.761,.079,steel,M.steel)
   K.g.panel(a,.026,-105.461,3.106,3.607,0x97afbe)
  }
  f.block(x,3.477,-105.912,6.976,4.62,.763,0xaca495,M.tile)
  type(art,'TRACK   '+(i+1),'#fff','bold',231,68,'#692866')(f,x,3.04,-105.194,2.369,.591)
  f.block(x,.014,-118.026,3.688,.048,20.907,0x231e1e)
  for(let j of [-1,1]){
   f.block(x+j*.727,.064,-118.024,.092,.091,20.933,steel,M.steel)
   f.block(x+j*1.973,.027,-118.21,.308,.06,20.702,0xe7ae23,M.bead)
   for(let k=0;k<4;k++)f.block(x+j*1.901,5.756,-109.833-k*5.52,.078,.094,3.449,white,M.bulb)
  }
  if(i===4||i===8)continue
  const coach=batch(T,K.opaque,true)
  const p=coach.frame(x,-110.087,1,0)
  p.block(0,.023,-9.17,2.423,.391,18.333,iron)
  p.block(0,.387,-9.17,3.092,3.477,18.346,steel,M.steel)
  p.block(0,.192,.271,.196,.185,.654,dark)
  p.block(.041,.216,.618,.342,.158,.129,0x3c322a)
  for(let j of [-1,1]){
   p.block(j*.931,.227,.13,1.043,.166,.179,steel,M.steel)
   p.block(j*1.112,.242,.323,.229,.141,.33,iron)
   p.block(j*1.121,.294,.491,.094,.031,.012,0xfbefac,M.bulb)
  }
  p.block(0,3.863,-9.17,2.662,.313,18.253,0x9a9b98,M.steel)
  p.block(0,1.392,-9.131,3.113,1.228,18.468,0x671d68)
  p.block(0,1.353,-9.107,3.117,.094,18.449,0xeac23b)
  for(const j of [-1,1]){
   const a=j*.981
   for(const h of [1.587,2.943]){
    p.block(a,h,.136,.796,.671,.05,slate)
    p.panel(a,h+.05,.169,.705,.57,0x222329,M.enamel)
   }
   p.block(j*1.372,3.605,.154,.122,.118,.193,0xda2a1e,M.bulb)
  }
  p.block(0,.342,.178,.982,3.32,.236,0x20212b)
  p.block(0,.386,.287,.821,3.143,.128,0x868687,M.steel)
  p.panel(0,1.319,.356,.58,1.024,0x283647,M.enamel)
  for(let j of [-1,1]){
   const side=coach.frame(x+1.572*j,-110.211,0,-j)
   for(let k=0;k<9;k++){
    for(let a of [1.56,2.951]){
     side.block(j*(1.78*k+1.793),a,.021,1.245,.671,.04,iron)
     side.panel(j*(1.78*k+1.793),a+.057,.047,1.117,.55,k%4===0?0xa78458:0x273949,k%4===0?M.lit:M.enamel)
    }
    side.block(j*9.096,.56+.086*k,.031,17.699,.035,.046,steel,M.steel)
   }
   p.block(j*.964,.394,.143,.274,.146,.177,iron)
   p.block(j*.964,.427,.237,.181,.084,.021,0xf99965,M.bulb)
   p.beam([j*.557,.436,.306],[j*.557,2.896,.306],.021,steel,6)
  }
  // A separate draw per occupied track keeps the train, its marks and
  // its lights together as it backs out and another pulls in.
  for(let k=0;k<28;k++){
   const a=k*PI/14,b=a+PI/14
   coach.poly([p.p(0,.811,.367),p.p(.237*cos(a),.811+.237*sin(a),.367),p.p(.237*cos(b),.811+.237*sin(b),.367)],white)
  }
  p.panel(0,.913,.37,.294,.058,iron)
  p.panel(0,.657,.37,.069,.282,iron)
  const m=coach.mesh('Cab car · track '+(i+1))
  m.castShadow=false;K.group.add(m)
  stock[i+1]=m
 }
 wall(f,138.284,7.074,-103.989,12.215,.817)
 for(const x of [126.521,150.004])K.lamp(x,4.221,101.342,1.86)
 return stock
}
export function display(group,name,x,y,d,w,h,width=1024,height=512){
 const page=document.createElement('canvas')
 page.width=width;page.height=height
 const ctx=page.getContext('2d')
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.generateMipmaps=false
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
 plane.name=name;plane.position.set(x,y,-d);group.add(plane)
 return {ctx,plane,map,update(){map.needsUpdate=true}}
}
const calls=['Lowell','Rockport','Wachusett','Haverhill','Newburyport','Beverly','Reading','Brunswick, ME']
function clock(n){
 return String(floor(n/60)%12||12)+':'+String(floor(n%60)).padStart(2,'0')+(floor(n/60)%24>=12?' PM':' AM')
}
export function postedTimes(hour,t){
 // Simulated departures. This clock continues when the weather is held
 // at a fixed time of day. Each service has its own headway and platform.
 const sim=hour*60+t*.211,time=floor(sim),rows=[]
 for(let i=0;i<calls.length;i++){
  const gap=[31,67,38,43,62,29,47,119][i]
  const next=gap* Math.ceil((time-7*i)/gap)+7*i
  const k=floor(next/gap)
  const until=next+1-sim
  // Doors close at the end of the posted minute. Coast into sight about
  // ten minutes before departure, settle for boarding, then accelerate.
  const travel=min(1,max(0,(until-8)*.5,1-(gap-until)*.5))
  rows.push({dest:calls[i],offset:21*travel**2,line:i===7?'AMTRAK':'MBTA',train:200+i*100+(k%50)*2+1,
   track:[4,1,10,6,2,3,7,8][i],time:clock(next),wait:next-time,gate:next-time<7?'BOARDING':'ON TIME'})
 }
 return {time:clock(time),rows:rows.sort((a,b)=>a.wait-b.wait)}
}
function board(v,K,stock){
 const D=display(v.group,'North Station · simulated departures',138.236,5.171,103.817,11.713,3.429,1280,413)
 const {f}=K
 f.block(138.236,3.311,-104.057,12.019,3.76,.457,iron)
 const c=D.ctx
 let last=-10,shown
 function step(t){
  const {time,rows}=postedTimes(v.g.weather?.hour??15,t)
  for(const p of rows){
   const m=stock[p.track]
   m.visible=p.offset<20.99
   m.position.z=-p.offset
  }
  if(t-last<.17)return
  last=t
  shown=rows
  rect(c,0,0,1280,413,'#131315')
  ink(c,'NORTH STATION     /     DEPARTURES',640,28,27,684,'#e6e1cf')
  ink(c,'SIMULATION',104,28,21,194,'#caaccb')
  ink(c,time,1143,28,31,184,'#f6cc72')
  const line=(a,b,d,e,f,y,color,size)=>{
   for(const [s,x,w]of [[a,128,241],[b,451,395],[d,775,201],[e,935,112],[f,1134,246]])
    ink(c,s,x,y,size,w,color,'bold '+size+'px Menlo,monospace')
  }
  line('TRAIN','DESTINATION','TIME','TRACK','STATUS',67,'#efebdb',23)
  for(const [i,p]of rows.entries()){
   const y=112+39*i
   if(i%2===1)rect(c,6,y-20,1268,37,'#1f2222')
   line(p.line+' '+p.train,p.dest.toUpperCase(),p.time,p.gate==='BOARDING'?String(p.track):'–',p.gate,y,p.wait<7?'#b4eba2':'#ffc35e',28)
  }
  D.update()
 }
 function zoom(){
  let watch=0
  const ui=actionBar(v,[],{pose(cam){
   if(!watch)return lens(cam,v.plan,[138.336,3.991,94.329],[138.236,5.028,103.81],max(49,77/cam.aspect))
   const x=106.338+7.03*(watch-1)
   lens(cam,v.plan,[x-1.742,1.709,105.876],[x,2.175,111.403],73)
  },step(){
   if(!watch)return
   const p=shown.find(q=>q.track===watch)
   ui.setTitle(p.dest+'   ·   '+p.time,p.gate==='BOARDING'?'Boarding':p.offset>=20.99?'Track clear':p.wait>10?'Departing':'Arriving','Track '+watch)
  }})
  function buttons(){
   ui.setButtons(watch?[['Next service',next],['Departures board',()=>{watch=0;ui.setTitle('');buttons()}],['Back to hall',v.done]]:
    [['Watch next train',next],['Back to hall',v.done]])
  }
  function next(){
   const k=shown.findIndex(p=>p.track===watch)
   watch=shown[(k+1)%shown.length].track
   buttons()
  }
  buttons()
  return ui
 }
 return {step,zoom,get rows(){return shown}}
}

const rise=6.133,run=11.807,start=62.847,head=start+run
function ribbon(K){
 const {f,g,art}=K
 const desk=type(art,'G  A  R  D  E  N','#e9bf4d','bold',416,69)
 f.block(138.222,rise-.476,-80.786,18.826,.476,12.208,granite,M.granite)
 for(const s of [-1,1]){
  const a=138.441+s*4.518
  f.block(a,0,-80.969,.323,rise,12.163,steel,M.steel)
 }
 f.block(138.112,rise+3.226,-86.757,20.661,18.499,.58,iron,M.bead)
 // Layered bridge linking the two wings over the ticket hall.
 for(let i=0;i<3;i++){
  const h=rise+4.272+5.233*i
  f.block(138.226,h,-86.196,19.814,4.364,.089,0x717e86,M.enamel)
  for(let j=0;j<14;j++){
   const x=129.066+j*1.418
   f.block(x-.042,h,-86.083,.129,4.612,.211,iron,M.steel)
   f.block(x+.781,h+3.621,-86.138,1.153,.071,.067,0xffe5b3,i===1||j%3?M.lit:M.enamel)
  }
  f.block(138.226,h+1.176,-86.117,19.794,.086,.137,iron)
  f.block(138.226,h+3.882,-86.119,19.793,.092,.146,iron)
  f.block(138.226,h+4.328,-85.868,20.069,.932,1.446,slate,M.steel)
 }
 for(const x of [131.216,145.334]){
  f.block(x,rise,-81.066,.131,1.067,10.457,slate)
  f.block(x,rise+1.051,-81.067,.223,.061,10.457,steel,M.chrome)
  for(let i=0;i<6;i++)f.block(x,rise,-76.122-i*1.861,.194,1.179,.078,steel,M.steel)
  f.block(x,rise,-86.13,2.216,3.927,.276,0x34374a,M.enamel)
  type(art,'BOSTON','#fff','bold',199,66,x<138?'#195744':'#16171a')(f,x,rise+.288,-85.957,1.95,.652)
  for(const j of [-1,0,1]){
   f.block(x+j*.508,rise+1.144,-85.93,.471,1.997,.054,x<138?0x165b37:0xae762a,M.felt)
   f.block(x+j*.508,rise+1.334,-85.881,.471,.113,.049,white)
  }
 }
 for(let k=0;k<6;k++){
  const a=133.127+k*1.949
  f.lathe(a,-82.879,[[.242,rise],[.242,rise+.041],[.043,rise+.113],[.038,rise+1.008],[.077,rise+1.092],[0,rise+1.173]],steel,10,M.chrome)
  if(k!==5)f.block(a+.9745,rise+.968,-82.879,1.907,.057,.04,k%3===1?0x323032:0xbd882c)
 }
 for(const s of [-1,1]){
  const inner=K.B.frame(s===1?143.143:134.706,0,0,-s)
  for(let i=0;i<4;i++){
   const y=i%2?0xffda54:0xe5ebe9,q=-(75.59+i*3.059)*-s
   inner.block(q,.313,.031,2.841,3.546,.106,0x272931,M.steel)
   const team=i%2?'BOSTON':'CELTICS'
   const banner=art.plate('Way to the Garden '+team,224,291,(c,w,h)=>{
    rect(c,0,0,w,h,i%2?'#161821':'#144732')
    for(let j=0;j<11;j++)rect(c,0,209+j*7,w,2,i%2?'#e3be54':'#a1c4ac')
    ink(c,team,112,61,51,196,'#fff','900')
    ink(c,i%2?'★':'☘',112,147,103,180,i%2?'#fff1b2':'#daffd3')
   })
   banner(inner,q,.404,.099,2.677,3.385)
   inner.block(q,3.859,.087,2.806,.049,.161,y,M.lit)
  }
 }
 f.block(138.389,rise,-86.787,19.863,4.428,.416,granite)
 glassWall({f,glass:g},138.289,rise,-86.527,19.569,4.011,12,1,slate)
 for(let i=0;i<3;i++){
  glassEntry({f,glass:g},138.3+(i-1)*3.937,rise,-86.419,4,3.896,2.793)
  f.block(138.3+(i-1)*3.937,rise,-86.515,3.836,2.86,.091,0x191c1c,M.enamel)
 }
 const td=type(art,'TD','#fff','900 85px Arial',114,107,'#3d9b49')
 for(const [x,y,z,h]of [[138.346,rise+3.052,-86.061,.839],[138.46,11.49,-72.664,1.098]]){
  f.block(x,y-.097,z-.122,h*8.314,h*1.219,.133,iron)
  td(f,x-h*3.493,y,z,h*1.109,h)
  desk(f,x+h*.58,y,z,6.599*h,h)
 }
 // Suspended LED ribbon over the landing, high enough for the view
 // from either end of the stairs.
 f.block(138.352,10.977,-73.157,19.926,6.239,.703,dark)
 for(const x of [129.695,147.005])f.block(x,16.956,-73.226,.236,10.157,.212,iron)
 f.block(138.351,12.873,-72.746,19.588,4.193,.169,0x454545,M.enamel)
 const left=display(K.group,'Arena highlights',132.521,14.978,72.587,7.286,4.098,512,288)
 const right=display(K.group,'Arena calendar',142.174,14.978,72.577,11.811,4.102,768,267)
 const c=right.ctx
 let last=-1,lastGame=-1
 return t=>{
  if(t-last<.133)return
  last=t
  const game=floor(t/15)%2
  feed(left.ctx,game,t);left.update()
  if(game===lastGame)return
  lastGame=game
  const gold=game?'#ffbf21':'#38d79e'
  rect(c,0,0,768,267,'#0f1923')
  for(let i=0;i<32;i++)rect(c,11+i*24,6,15,18,i%2?'#41536a':gold)
  ink(c,'T O N I G H T    A T    T H E    G A R D E N',380,77,26,686,'#fff')
  ink(c,game?'BOS   ×   MTL':'BOS   ×   PHI',380,152,92,696,gold,'900')
  ink(c,game?'ICE HOCKEY    /    7 PM':'BASKETBALL    /    7:30 PM',380,225,30,644,'#fff','800')
  right.update()
 }
}
function movingStairs(v,K){
 const {f,B}=K
 const n=34,r=rise/n,h=run/n
 for(let i=0;i<n;i++){
  const y=(i+1)*r,d=start+(i+.5)*h
  f.block(136.923,0,-d,4.626,y,h+.003,0x6e6d68,M.granite)
  f.block(136.923,y-.011,-d+.149,4.672,.016,.055,0xbabbb8,M.steel)
 }
 for(const x of [134.641,136.911,139.064]){
  for(let j=0;j<n;j+=3)f.block(x,(j+.6)*r,-start-(j+.291)*h,.041,1.097,.046,steel,M.chrome)
  for(const y of [.612,1.021])f.beam([x,y,-start+.159],[x,y+rise,-head+.104],.036,steel,9)
 }
 f.block(141.19,0,-head+.112,3.86,rise-.44,.315,iron)
 for(const x of [139.425,141.164,142.916]){
  const p=(y,d)=>[x,y,-d]
  for(let j=0;j<2;j++){
   const u=x+(j-.5)*.173
   B.poly([[u,-.166,-start],[u,-.166,-head],[u,rise+.81,-head],[u,.81,-start]],granite,M.steel)
  }
  for(const [w,c,l]of [[.211,steel,.771],[.074,dark,.957]]){
   const a=l-w*.43
   for(const [y,d,Y,D]of [[a,start-.727,a,start],[a,start,a+rise,head],[a+rise,head,a+rise,head+.758]])
    f.beam(p(y,d),p(Y,D),w*.56,c,7)
  }
  f.block(x,0,-start+.22,.244,.91,.811,steel,M.steel)
  f.block(x,rise,-head-.289,.238,.926,.733,steel,M.steel)
  f.block(x,.214,-start+.637,.124,.109,.046,x<142?0x56b653:0xe74544,M.bulb)
 }
 const stepB=batch(T,new T.MeshBasicMaterial({vertexColors:true})),t=stepB.frame(0,0)
 t.block(0,-r-.03,0,1.553,r+.032,h+.002,0x585859)
 t.block(0,.002,h*.446,1.517,.004,.034,0xefd372)
 for(const s of [-1,1])t.block(.713*s,.003,0,.048,.006,h,0xffdf6a)
 for(let i=0;i<18;i++)t.block((i-8.5)*.071,-.166,.174,.017,.119,.01,0x3d4044)
 const src=stepB.mesh('Escalator tread'),count=n+5
 const steps=new T.InstancedMesh(src.geometry,src.material,2*count)
 steps.name='Arena escalators';steps.frustumCulled=false
 v.group.add(steps)
 const m=new T.Matrix4()
 return t=>{
  for(let i=0;i<2*count;i++){
   const up=i<count
   const q=((i+(up?1:-1)*t*2.203)%count+count)%count-2.197
   steps.setMatrixAt(i,m.makeTranslation(up?140.296:142.04,clamp(q,0,n)*r+.01,-start-h*q))
  }
  steps.instanceMatrix.needsUpdate=true
 }
}
function travel(v,eye){
 let a=0,s=1
 const cap=a=>clamp(a,0,1)
 const ui=actionBar(v,[],{close(){eye.current=null},step(dt){
  a=min(1,a+dt*(2.203*run/34)/(run+3.261))
  if(a===1&&s===1){v.complete();s=0;menu()}
  else if(a===1&&s===-1){v.done()}
 },pose(cam){
  const u=s===-1?1-a:a
  const x=s===-1?142.016:140.284,d=start-1.237+u*(run+3.261),y=1.661+rise*cap((d-start)/run)
  eye.current={a:x,d}
  const k=cap((u-.611)*4.241)
  const to=s===-1?[136.819,2.338,47.682]:[139.739-k*1.127,7.983+k*.649,head+1.013+10.707*k]
  lens(cam,v.plan,[x,y,d],to,max(61,83/cam.aspect))
 }})
 function menu(){
  ui.setTitle(s===1?'Up to Level 2':s===-1?'Down to North Station':'Level 2','TD Garden   /   Main concourse','Legends Way')
  ui.setButtons([s===0?['Ride back down',()=>{s=-1;a=0;menu()}]:['Skip ride',()=>{a=1}],['Back to hall',v.done]])
 }
 menu()
 return ui
}
function passengers(v){
 const traffic=[
  [[[131,-26.18],[130.914,-36],[130.313,-48],[132.048,-62.042],[132.01,-88.808],[151.519,-89.685],[151.513,-100.05]],21,1.476,i=>i%2?'tourist':'work',.655],
  [[[129.677,-105.197],[129.619,-95.21],[135.335,-88.943],[141.713,-88.652],[145.256,-81.968],[145.298,-63.781],[142.812,-42.769],[138.101,-26.777]],18,1.472,'',1.133],
  [[[139.251,-26.168],[139.315,-45.003],[137.186,-58.431],[136.991,-62.407],[137.29,-75.24],[138.045,-86.18]],14,1.389,'garden',.866],
  [[[140.272,-62.952],[140.272,-74.813]],3,.765,'garden',.066],
  [[[142,-74.824],[142,-62.877]],3,.765,'',.07],
  [[[102.139,-94.172],[139.736,-94.584],[174.923,-94.612]],12,1.329,'',.828],
  [[[174.18,-90.308],[135.799,-90.103],[102.478,-90.266]],13,1.314,'',.626],
  [[[63.134,-28.919],[86,-28.714],[119.673,-29.631],[130,-28.354],[147.277,-27.913],[179.413,-27.829]],17,1.09,'garden',.322],
  [[[177.137,-27.726],[141.122,-27.146],[121.884,-29.066],[71.331,-28.754]],13,1.263,'',.39]
 ]
 const people=footfall(v,traffic,[[136,-47.26,1.131,'tourist'],[130.712,-42.315,-.795,'garden'],[143.337,-54.461,-1.44,'garden'],
  [146.191,-55.919,1.477],[128.151,-96.388,.216],[142.436,-97.126,0],[136.825,-98.031,.454],[131.719,-98.941,-.931]],{
  name:'North Station passengers',seed:2366,locals:true,height(x,z){
   const d=-z
   if(d<29.654){
    const u=v.plan.world(x,d)
    return v.g.height(u.x,u.z)+.119-v.plan.y
   }
   return x>=134.412&&x<143.261&&d>=start-.1&&d<86.8?rise*clamp((d-start)/run,0,1)+.055:.019
  }})
 // Separate groups heading up the arena escalators. The other
 // commuters already use the neighborhood mix from Causeway Street.
 for(const [i,p] of people.bodies.entries()){
  if(p.role!=='garden')continue
  supporter(p,2366+i,v.plan.x,v.plan.z,(i*7%19)<10?1:2)
  if(i%4!==0)p.hat=.135
 }
 return people
}

export function concourse(v){
 const K=fitout(v.group,[100.73,176.329,29.247,109.71,10.034],{warm:0xfff7ed,probe:[136.24,3.026,-50.378],
  windows:[1,.08,0,.05],exposure:1.314,grid:1.179})
 K.group=v.group;K.add=(mesh)=>v.group.add(mesh)
 shops(K);skater(K)
 const stock=ticketing(K),LED=ribbon(K),escalators=movingStairs(v,K),departures=board(v,K,stock)
 for(const x of [132,144])K.lamp(x,4.408,44.704,1.21)
 for(const x of [131.826,138.89,145.173])K.lamp(x,6.09,60.803,2.231)
 for(const x of [134.572,139.982])K.lamp(x,8.983,81.173,1.568)
 K.finishUp('North Station · trains and Garden atrium')
 const rush=passengers(v),eye={current:null}
 let last=0,switches=0
 function step(dt,t,d){
  if(!v.current&&d>101)return
  departures.step(t);LED(t);escalators(t)
  for(let j=53;j<59;j++)rush.bodies[j].motion=.041
  rush.step(dt,t,d,eye.current)
  if(v.current){
   if(last<0){
    last=10.125+sin(t*.367)*2
    if(++switches%2){
     const p=v.plan.local(v.g.onFoot.x,v.g.onFoot.z)
     if(p.d>65){
      v.sound.rush(139,.161,.169,2.174)
      for(let j=0;j<2;j++)v.sound.tone(307+j*91,.045,1.098,.211+j*.297)
     }
    }
   }else last-=dt
  }
 }
 function gallery(frames,name,detail,badge){
  const cam=stageCamera(v,frames)
  const ui=actionBar(v,[['Next view',cam.cycle],['Back to hall',v.done]],{pose(camera){
   cam.pose(camera)
   const [a,,d]=frames[cam.seat][0]
   eye.current={a,d}
  },close(){eye.current=null},label:name,tag:badge,detail})
  return ui
 }
 function action(id){
  if(id==='skater')return gallery([
   [[135.46,1.729,39.671],[132.637,2.543,44.305],63],[[135.647,2.55,43.01],[133.658,3.049,43.914],56],
   [[130.02,1.948,47.646],[132.564,2.711,44.197],66]
  ],'The Goal','Overtime against St. Louis, May 10, 1970. Boston wins the Cup.','The Hub on Causeway')
  if(id==='steps')return travel(v,eye)
  if(id==='trains')return departures.zoom()
  if(id==='plaza')return gallery([
   [[136.767,1.818,39.453],[136.429,5.071,16.374],71],[[131.675,3.084,33.029],[143.72,18.024,32.221],76],
   [[138.66,4.972,78.35],[138.518,9.059,35.811],66]
  ],'Legends Way','Follow the crowd from Canal Street.','North Station')
  if(id==='show'){
   const pose=focus(v,[139.146,1.646,51.924],[146.891,4.199,53.526],64)
   const s=v.sound
   let n=0
   return selection(v,'The sound check',[
    ['Kick drum',()=>{s.tone(249,.166,.389,0,44);s.rush(1215,.775,.116,.09);n|=1}],
    ['Snare',()=>{s.rush(1962,.788,.221,.271);n|=2}],
    ['Hi-hat',()=>{s.rush(8794,1.458,.181,.097);n|=4}],
    ['Step away',v.done]
   ],{pose,tag:'Big Night Live',blurb:'Tap 1, 2 and 3 through the stage door. F for sound.',step(){
    if(n===7){v.complete();n=8}
   }})
  }
 }
 return {action,step,capture:K.capture,dispose:K.dispose}
}
