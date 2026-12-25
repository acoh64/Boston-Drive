// The four stairs around Dewey Square face in different directions.
// Sloping glass louvers join a low rear curb to a short, high ridge.
// The front lintel, ridge heights and tail each follow their own survey.
import {descent,doors,lift,pad,quad,bench,sides,metal,bright,frame,led,
 ink,stone,frost} from './kit.js'
import {word,fascia,roundel,totem} from './wayfinding.js'
import {terminal} from './terminal.js'
const {PI,min,round}=Math
const zinc=0x687c80,light=0x93c4ce,silver=0xc2d3d5,granite=0xacaba2,tan=0xb69674

function louvers(K,f,A,B,C,D,n){
 const mix=(a,b,t)=>a.map((x,j)=>x+(b[j]-x)*t)
 const q=(u,v)=>mix(mix(A,B,v),mix(D,C,v),u)
 const plate=(x,z,h=0)=>{const a=q(x,z);a[1]+=h;return a}
 const strip=(a,b,y,c,tile)=>quad(K.T,f,[plate(0,a,y),plate(0,b,y),plate(1,b,y),plate(1,a,y)],c,tile)
 quad(K.G,f,[A,B,C,D],light)
 f.beam(A,D,.069,zinc,6)
 f.beam(A,B,.093,bright,7)
 for(let j=0;j<n;j++){
  const u=j/n,v=(j+1)/n
  strip(u,u+.117/n,.042,silver,0)
  strip(u+.142/n,u+.186/n,.014,0xd1f0ed,16)
  for(const x of [.32,.664])quad(K.T,f,[plate(x,u),plate(x+.009,u),plate(x+.009,v),plate(x,v)],bright)
 }
}
function pyramid(K,p,h,H,tail,foot,belt){
 const {w,d}=p,{b,t,gl}=K.pair(p)
 const a=w/2,x=a-.153
 const y=3.216
 const crown=[0,H,-d*.249]
 const left=[0,tail,-d*.475]
 const cap=[0,foot+.188,-d+.083]
 descent(K,p,{belt,split:!belt,band:0xaf2831,wall:0xc2c4bc,sign:'Red   •   Silver'})
 b.block(0,-.41,-d+.132,w,foot+.43,.283,granite,4)
 b.block(0,foot-.058,-d+.132,w,.193,.315,zinc)
 for(const s of sides){
  const X=s*x
  b.block(X,-.467,-d/2,.303,foot+.443,d,granite,4)
  b.block(X,foot-.116,-d/2,.337,.186,d,zinc)
  b.block(X,foot+.061,-d/2,.353,.071,d,silver)
  b.block(X,-.163,-.219,.344,3.487,.414,zinc)
  t.block(X,.144,-.014,.128,2.863,.071,bright)
  t.block(X,.221,.054,.08,2.649,.053,led,16)
  const A=[X,y,.063],B=[X,foot+.087,crown[2]],C=[X,foot+.087,left[2]],D=[X,foot+.087,cap[2]]
  const front=[s*w*.193,h,.071]
  const lo=[s*x,foot+.08,.023]
  quad(K.G,gl,[lo,A,B],frost)
  t.beam(lo,B,.047,bright,6)
  b.beam(A,front,.081,silver,7)
  t.beam(A,B,.061,zinc,6)
  b.beam(front,crown,.087,silver,6)
  louvers(K,t,A,front,crown,B,9)
  louvers(K,t,B,crown,left,C,16)
  louvers(K,t,C,left,cap,D,15)
  quad(K.G,gl,[A,front,[0,h,.071],[0,y,.064]],frost)
  for(const m of [.393,.644,.876]){
   const x=X*m,z=.061,height=m<.419?h:y+(h-y)*(1-m)*1.62
   t.block(x,y,z,.047,height-y,.069,zinc)
  }
  // Low concealed troughs cast light up through the louvered glass.
  t.block(X-s*.094,foot+.123,-d/2,.16,.082,d-.296,led,16)
  for(const v of [.311,.485,.671])t.block(X,foot-.031,-d*v,.286,H*.061,.253,metal)
 }
 b.beam(crown,left,.133,zinc,8)
 b.beam(left,cap,.124,zinc,8)
 for(const y of [3.019,3.143])b.block(0,y,-.077,w+.14,.157,.373,bright)
 b.block(0,2.399,-.037,w-.298,.711,.171,zinc)
 t.block(0,2.326,-.113,w-.593,.08,.191,led,16)
 fascia(K,t,0,2.46,.127,w-.71,.639)
 // Mount the T disk on the transom below the glass prow.
 const diameter=min(1.094,h-3.357)
 t.block(0,3.181,.082,.079,h-3.196,.151,metal)
 roundel(K,p,0,(h+3.213)/2,.197,diameter,0,false)
 K.light(p,0,2.396,-.136,.493,0xcaefed)
 K.light(p,0,3.671,-.387*d,.62,0xabdfef)
}
function elevator(K,p){
 lift(K,p,{tone:zinc,roof:silver,h:3.797,name:'South Station   ↓'})
 const {b,t}=K.pair(p)
 const a=p.w/2,z=-p.d/2
 for(const s of sides){
  b.block(s*a,3.712,z,.121,.272,p.d+.33,zinc)
  for(let j=0;j<4;j++)t.block(s*a,.546+.728*j,z,.119,.071,p.d+.157,silver)
  const A=[s*a,3.861,.132],B=[s*a,3.861,-p.d-.132],C=[0,4.826,z]
  quad(K.G,t,[A,B,C],light)
  for(let i=1;i<=5;i++)t.beam([s*a,3.861,.132-i/5*(p.d+.264)],C,.039,metal)
 }
 for(const v of [.132,-p.d-.132]){
  const C=[0,4.826,z]
  quad(K.G,t,[[-a,3.861,v],[a,3.861,v],C],light)
  for(let i=0;i<5;i++)b.beam([-a+p.w*i/5,3.861,v],C,.049,bright)
 }
 t.block(0,3.214,.124,.951,.746,.216,metal)
 roundel(K,p,0,3.607,.294,.817,0,false)
}
function sideDoor(K,p,name,sign){
 const {w,d}=p,{b,t}=K.pair(p)
 const bus=name==='Bus Terminal'
 const c=bus?metal:0x827562
 const n=round((w-1.486)/1.078)
 b.block(0,-.274,-d+.144,w,4.702,.313,ink)
 b.block(0,2.372,-d/2,w,2.338,d+.075,c)
 b.block(0,4.333,-d/2,w+.416,.428,d+.766,granite,4)
 b.block(0,4.714,-d/2,w+.529,.139,d+.877,silver)
 for(const s of sides){
  const x=s*(w/2-.406)
  b.block(x,-.412,-d/2,.859,4.921,d+.237,granite,4)
  t.block(x,.071,-.083,.943,.512,.594,c)
  t.block(x,4.093,.075,.968,.246,.359,stone,4)
  t.block(x,1.862,.209,.184,.795,.218,led,16)
  t.beam([x,4.423,.096],[x,3.452,.997],.031,metal,5)
 }
 t.block(0,3.362,.346,w-.409,.147,1.363,c)
 t.block(0,3.319,.964,w-.743,.067,.089,led,16)
 for(let j=0;j<n;j++){
  const span=(w-1.69)/n,x=(j+.5-n/2)*span
  t.panel(x,.189,-d+.319,span-.049,2.379,frost,11)
  t.panel(x,3.544,.081,span-.071,.675,0x91a6ac,11)
 }
 doors(K,p,0,-.178,w-1.639,n,{color:bus?zinc:0x584d3e,open:2})
 if(sign)fascia(K,t,0,2.527,.172,w-1.721,.647)
 else{
  t.block(0,2.437,.048,w-1.665,.721,.153,ink)
  word(K,t,0,2.516,.143,w-1.798,.574,name.toUpperCase(),bus?'#2c3d55':'#344041')
 }
 t.block(-w/2+.379,3.54,.194,.13,.334,.424,frame)
 roundel(K,p,-w/2+.379,3.714,.452,.925,-.26,false)
 K.light(p,0,2.421,.143,.381)
}
export function southStation(K,E){
 terminal(K,E)
 pyramid(K,E.outmain,4.416,6.223,5.323,1.334,-1)
 pyramid(K,E.dewey,4.8,6.8,5.8,1.26,1)
 pyramid(K,E.reserve,3.97,6.03,5.09,1.85,0)
 pyramid(K,E.finctr,5,7.58,6.22,1.4,-2)
 for(const p of [E.deweyelev,E.outmainelev])elevator(K,p)
 const S=K.plaza(E.dewey)
 pad(S,-5.486,5.483,.163,3.211,granite)
 for(const x of [-4.112,-1.342,1.342,4.112])S.path(x,.165,x,3.215,.379,stone,4,.084)
 bench(K,E.dewey,-4.721,-4.122,3.084,PI/2)
 totem(K,E.finctr,4.816,.569,.269)
 sideDoor(K,E.atlantic,'Atlantic Avenue',true)
 sideDoor(K,E.summer,'Summer Street',true)
 sideDoor(K,E.bus,'Bus Terminal')
 sideDoor(K,E.usps,'South Station')
}
