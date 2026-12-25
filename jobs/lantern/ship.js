import {panelAtlas,ink,rect} from '../../panels.js'
import {glass,wood,granite,copper,cloth} from './finish.js'

const {PI,abs,sin,cos,max,min}=Math
const tar=0x202830,black=0x151a20,inkBlack=0x111317,hawser=0x463a34
const white=0xf0efe8,chalk=0xd1cec1,oak=0xaf8655,hemp=0xb39a6f,bronze=0x9e6543
const gild=0xd4ac61,rope=0x5a5143,iron=0x4a4f51,gun=0x343b3d
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>a.map((e,k)=>mix(e,b[k],t))

// Approximate, lofted half-breadths in metres from bow to stern. Tuck in
// the waterline aft and let both gunwales rise with the sheer of the deck.
const form=[
 [-30.12,.24],[-29.35,1.82],[-28.5,2.92],[-27,4.016],[-25.35,4.79],[-23,5.58],
 [-20,6.102],[-16.2,6.41],[-12.45,6.56],[-6.8,6.63],[0,6.594],[6.42,6.45],
 [11.96,6.302],[16.3,6.144],[20.02,5.923],[23.735,5.74],[26.9,5.503],[30.05,5.157]
]
function radius(z){
 for(let i=1;i<form.length;i++){
  const [a,r]=form[i-1],[b,s]=form[i]
  if(z<=b)return mix(r,s,(z-a)/(b-a))
 }
 return form.at(-1)[1]
}
const sheer=z=>.775*(z/30)**2
const deck=z=>5.181+sheer(z)
const skin=(z,y,side,lip=0)=>{
 const low=max(0,1-y/3.64)
 const beam=radius(z)*(1-.126*low*low-.124*max(0,y-3.18)/3.13)
 const run=z-low*(4.45*(max(0,z-13)/17.05)**2-2.36*(max(0,-z-14)/16.12)**2)
 return [side*(beam+lip),y+(1-min(1,low))*sheer(z),run]
}
function hull(B,D){
 const f=B.frame(0,0),d=D.frame(0,0)
 const levels=[[-.931],[.32,bronze,copper],[.433,black],[1.683,tar,wood],[1.791,black],
  [3.613,white,wood],[4.948,tar,wood],[5.032,chalk],[5.225,black],[6.238,tar,wood],[6.337,black]]
 for(let j=1;j<form.length;j++){
  const a=form[j-1][0],b=form[j][0]
  B.poly([skin(a,5.176,-1),skin(b,5.176,-1),skin(b,5.176,1),skin(a,5.176,1)],oak,wood)
  for(const side of [-1,1]){
   for(let k=1;k<levels.length;k++){
    const [y,c,finish]=levels[k],u=levels[k-1][0]
    const points=[skin(a,u,side),skin(a,y,side),skin(b,y,side),skin(b,u,side)]
    if(side<0)points.reverse()
    B.poly(points,c,finish,null,[.82,1,1,.82])
   }
   f.beam(skin(a,6.34,side),skin(b,6.34,side),.094,chalk)
   for(const y of [1.73,3.66,5.061])d.beam(skin(a,y,side),skin(b,y,side),.056,y===5.061?chalk:black)
   const n=Math.ceil((b-a)/1.25)
   for(let k=0;k<n;k++){
    const z=mix(a,b,k/n)
    d.beam(skin(z,6.336,side),skin(z,6.859,side),.044,tar,4)
   }
   for(const y of [6.628,6.856])d.beam(skin(a,y,side),skin(b,y,side),.026,hemp,4)
  }
 }
 for(const z of [form[0][0],form.at(-1)[0]]){
  for(let k=1;k<levels.length;k++){
   const [h]=levels[k],[y]=levels[k-1]
   B.poly([skin(z,y,-1),skin(z,y,1),skin(z,h,1),skin(z,h,-1)],h<.4?bronze:tar,h<.4?copper:wood)
  }
 }
 for(const side of [-1,1]){
  // Main battery with projecting lips to the recessed black ports. Keep
  // the large dark openings, not every fitting, in the distant silhouette.
  for(let j=0;j<15;j++){
   const z=-23.159+j*3.274
   const port=(b,w,y,h,e,c)=>{
    const pts=[skin(z-w,y,side,e),skin(z-w,y+h,side,e),skin(z+w,y+h,side,e),skin(z+w,y,side,e)]
    b.poly(pts,c)
   }
   port(B,.674,2.006,1.179,.066,black)
   port(D,.553,2.114,.963,.097,inkBlack)
   const muzzle=skin(z,2.626,side,.769),aft=skin(z,2.626,side,-.076)
   const cap=(r,s,i)=>[muzzle[0]+s*side,muzzle[1]+sin(i*PI/4)*r,muzzle[2]+cos(i*PI/4)*r]
   d.beam(aft,muzzle,.171,gun,8)
   d.beam(lerp(aft,muzzle,.82),muzzle,.206,iron,8)
   for(let k=0;k<8;k++){
    D.poly([cap(.206,.002,k),cap(.206,.002,k+1),cap(.102,.008,k+1),cap(.102,.008,k)],iron)
    D.poly([cap(.102,0,k),cap(.102,0,k+1),muzzle],inkBlack)
   }
   if(j>=2&&j<=12){
    port(D,.626,5.329,.854,.066,inkBlack)
    d.beam(skin(z,5.753,side,-.026),skin(z,5.753,side,.435),.151,gun,7)
   }
  }
  // The curved head rails, hawseholes and paired catheads under the bowsprit.
  const trail=[[-5.19,4.75,-24.41],[-4.772,5.348,-27.019],[-3.104,5.685,-29.32],[-1.187,6.961,-32.923],[-.185,8.077,-34.167]]
  for(const rise of [0,.555,.93])for(let k=1;k<trail.length;k++){
   const p=j=>[-trail[j][0]*side,trail[j][1]+rise,trail[j][2]]
   d.beam(p(k-1),p(k),rise?.076:.112,rise?white:tar)
   if(k<trail.length-1)d.beam(p(k),[-trail[k][0]*side,trail[k][1]-.1,trail[k][2]],.052,chalk)
  }
  d.beam(skin(-24.34,5.777,side,-1.01),[7.43*side,7.227,-25.981],.246,black)
  d.beam([7.412*side,7.314,-25.956],[6.02*side,3.87,-25.36],.067,iron)
  d.beam([6.2*side,4.91,-25.44],[5.87*side,2.13,-24.04],.145,black)
  for(const s of [-1,1]){
   d.beam([5.87*side,2.13,-24.04],[5.99*side,2.45+s*.177,-24.22+s*.931],.109,iron)
  }
 }
 f.beam([0,.008,-27.82],[0,8.145,-34.111],.24,tar,6)
 d.beam([0,3.706,-31.037],[0,8.082,-34.383],.104,chalk,6)
 for(const [z,w,l] of [[-13,2.17,2.4],[-8,3.48,5.42],[9,2.63,3.926],[24,2.32,1.79]]){
  d.block(0,deck(z)-.067,z,w,.327,l,0x89694c,wood)
  d.block(0,deck(z)+.253,z,w-.14,.028,l-.15,black)
  for(let a=-w/2+.18;a<w/2;a+=.257)d.block(a,deck(z)+.289,z,.07,.041,l-.13,oak)
 }
}


function stern(B,D,group){
 const f=B.frame(0,0),d=D.frame(0,0)
 f.block(0,3.82,29.717,9.563,3.948,.972,black,wood)
 f.block(0,1.292,28.083,.293,2.472,2.249,tar)
 d.beam([0,-.282,26.83],[0,3.818,29.825],.25,tar)
 // The stern galleries have six framed lights and two angled quarter bays.
 for(let j=0;j<6;j++){
  const x=(j-2.5)*1.403,y=4.436+.027*x*x
  f.block(x,y,30.216,1.219,1.517,.127,chalk)
  f.panel(x,y+.077,30.327,1.076,1.354,0x3d4545,glass)
  for(const v of [-1,1])d.panel(x+.185*v,y+.077,30.391,.036,1.354,chalk)
  for(let i=1;i<4;i++)d.panel(x,y+.077+i*.339,30.395,1.076,.043,chalk)
  d.block(x,y-.072,30.284,1.312,.112,.24,white)
 }
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const z=29.77-1.12*j,x=side*(5.008+j*.13)
   const b=D.frame(x,z,-side*.112,-side*.994)
   b.block(0,4.059,0,1.269,2.74,.668,black,wood)
   b.panel(0,4.677,.369,1.061,1.515,white)
   b.panel(0,4.739,.403,.867,1.378,0x455260,glass)
   for(let k=1;k<4;k++)b.panel(0,4.739+k*.344,.44,.879,.037,white)
   for(const v of [-1,1])b.panel(.141*v,4.739,.44,.037,1.378,chalk)
   b.block(0,6.429,.21,1.127,.169,.762,white)
   b.block(0,4.326,.21,1.127,.155,.686,white)
   b.block(0,3.962,.091,.981,.317,.478,iron)
  }
  d.block(4.705*side,4.271,30.272,.119,3.302,.152,white)
 }
 for(const h of [4.113,6.174,7.492,7.666]){
  const p=k=>[k*.597,h+.024*k*k*(h>7?.083:.28),30.306]
  for(let k=-8;k<8;k++)d.beam(p(k),p(k+1),.043,h===7.492?gild:chalk)
 }
 f.block(0,3.105,30.037,5.448,1.064,.174,tar)
 const art=panelAtlas(512,{brightness:.645})
 const ivory='#efece0'
 art.plate('Nameside',464,86,(c,w,h)=>{
  rect(c,0,0,w,h,'#181e24')
  for(const y of [5,h-9])rect(c,0,y,w,4,'#caaa67')
  ink(c,'C O N S T I T U T I O N',w/2,h*.532,46,w-26,ivory,'bold 38px Georgia, serif')
 })(d,0,3.128,30.176,5.367,.914)
 art.plate('Federal eagle',480,94,(c,w,h)=>{
  rect(c,0,0,w,h,'#161c22')
  function path(points,c0=ivory){
   c.fillStyle=c0;c.beginPath()
   for(const [x,y] of points)c.lineTo(x,y)
   c.closePath();c.fill()
  }
  c.save();c.translate(w/2,0)
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   path([[0,46],[62,17],[133,13],[69,38],[49,59],[16,66]])
   for(let k=0;k<8;k++)path([[39,56-k*3],[61,28-k],[117-k*8,32+k*5],[68,46+k*2]])
   for(let i=0;i<3;i++){
    const cx=153+31*i
    path(Array.from({length:10},(_,i)=>[cx+sin(i*PI/5)*(i%2?6:14),37-cos(i*PI/5)*(i%2?6:14)]))
   }
   c.restore()
  }
  path([[-23,54],[-13,30],[-29,27],[-19,18],[-4,17],[14,36],[8,61],[29,86],[-30,86],[-9,62]])
  path([[-21,40],[22,40],[15,68],[0,78],[-15,68]],'#99504a')
  path([[-21,40],[22,40],[18,52],[-18,52]],'#384c6b')
  for(const i of [-1,0,1])path([[i*8-1,52],[i*8+1,52],[i*8+2,71-4*abs(i)],[i*8-2,71-4*abs(i)]])
  c.restore()
 })(d,0,6.336,30.302,8.74,1.081)
 art.finish(group,'Charlestown · transom carving')
}


function ensign(D,origin,w){
 // The canton, thirteen stripes and star field share a continuous UV phase
 // at the seams. Their free edges undulate in the city's shader clock.
 const h=w*.526,fly=w*.392,canton=7*h/13
 const point=(x,y)=>[origin[0]+x,origin[1]-y-.128*x,origin[2]+.119*x+.08*sin(x*2)]
 function patch(x,y,X,Y,c){
  const n=Math.ceil((X-x)/.366)
  for(let i=0;i<n;i++){
   const l=mix(x,X,i/n),r=mix(x,X,(i+1)/n)
   D.poly([point(l,y),point(l,Y),point(r,Y),point(r,y)],c,cloth,[l/w,0,l/w,0,r/w,0,r/w,0])
  }
 }
 for(let j=0;j<13;j++)patch(j<7?fly:0,h*j/13,w,h*(j+1)/13,j%2?white:0xae3234)
 patch(0,0,fly,canton,0x31486c)
 for(let j=1;j<=9;j++){
  for(let k=j%2?1:2;k<=11;k+=2){
   const x=k*fly/12,y=j*canton/10,a=.0087*w
   for(const v of [-1,1]){
    const p=(dx,dy)=>{
     const q=point(x+dx,y+dy)
     q[2]+=.023*v
     return q
    }
    D.poly([p(-a,0),p(0,a),p(a,0),p(0,-a)],white,cloth,[(x-a)/w,0,x/w,0,(x+a)/w,0,x/w,0])
   }
  }
 }
}

const yards=[
 {z:-17.15,top:53.22,low:23.02,high:37.93,w:12.98,r:.454},
 {z:2.476,top:57.61,low:25.53,high:41.37,w:14.84,r:.499},
 {z:18.219,top:44.77,low:21.75,high:33.7,w:9.37,r:.356}
]
function spars(B,D){
 const f=B.frame(0,0),d=D.frame(0,0)
 const line=(a,b,r=.041,tone=rope,coarse=false)=>(coarse?f:d).beam(a,b,r,tone,coarse?4:3)
 function sag(a,b,dip,w,color,n=7){
  let p=a
  for(let i=1;i<=n;i++){
   const t=i/n,q=lerp(a,b,t)
   q[1]-=dip*(4*t*(1-t))
   line(p,q,w,color)
   p=q
  }
 }
 for(const [i,{z,top,low,high,w,r}] of yards.entries()){
  f.lathe(0,z,[[r,deck(z)-.01],[r*.964,low-3],[r*.922,low+1.86,black],
   [r*.692,low+2.09,black],[r*.663,high-1.88],[r*.548,high+1.19,tar],
   [r*.413,high+1.22,tar],[r*.347,top-8.01,oak],[r*.155,top-.114,hemp],
   [r*.203,top-.064,bronze],[r*.128,top+.061,gild]],white,10)
  for(let k=0;k<7;k++){
   const y=deck(z)+1.12+k*(low-deck(z)-5)/6
   d.lathe(0,z,[[r+.009,y],[r+.009,y+.115]],0x757774,8)
  }
  d.lathe(0,z,[[r+.171,deck(z)-.053],[r+.171,deck(z)+.441],[r+.037,deck(z)+.77]],tar,10)
  for(const [y,L] of [[low,r*5.2],[high,r*2.857]]){
   f.lathe(0,z,[[r,y-.922],[L*.89,y-.367],[L,y-.172],[L,y+.093],[r,y+.104]],black,10)
   for(let k=0;k<10;k++){
    const at=(j,h)=>[L*.939*sin(j*PI/5),y+h,z+L*.939*cos(j*PI/5)]
    d.beam(at(k,.082),at(k,.744),.031,tar,4)
    d.beam(at(k,.742),at(k+1,.742),.037,iron,4)
   }
  }
  const rig=[[low-2.087,w,r*.609],[high-6.021,.806*w,r*.465],
             [high+1.216,.599*w,r*.283],[top-6.131,.425*w,r*.218],[top-2.074,.318*w,r*.144]]
  for(const [j,[y,L,R]] of rig.entries()){
   const center=[0,y,z-r-.293]
   for(const s of [-1,1]){
    const tip=[s*L,y+.106,z-r-.046]
    f.beam(center,lerp(center,tip,.76),R,black,7)
    f.beam(lerp(center,tip,.747),tip,.679*R,tar,6)
    d.beam(lerp(center,tip,.942),tip,.708*R,chalk,6)
    const lift=[0,j===4?top:rig[j+1][0],z-.104]
    line(tip,lift,.03,hemp)
    if(j<3){
     sag(center,lerp(center,tip,.918),.724,.031,hawser)
     const far=[s*3.2,deck(z)+.68,z+(i===2?-11:11)]
     line(tip,far,.031,hemp)
     for(const k of [.19,.484,.711]){
      const p=lerp(center,tip,k)
      d.beam(p,[p[0],p[1]-.621,p[2]],.034,oak,3)
     }
    }
   }
  }
  for(const s of [-1,1]){
   const reach=radius(z)+.551,span=i===2?4.65:6.23
   d.block(s*(reach-.499),4.74+sheer(z),z+1.272,1.202,.18,span+.44,black,wood)
   function shrouds(L,R,A,C,n,rows){
    for(let k=0;k<=n;k++){
     const a=lerp(L,R,k/n),b=lerp(A,C,k/n)
     line(a,b,.0456,black,k===0||k===n)
     if(rows>30){
      d.beam(a,lerp(a,b,.077),.079,bronze,5)
      d.beam(lerp(a,b,.05),lerp(a,b,.065),.146,black,6)
      line(a,[a[0]-.663*s,a[1]-1.51,a[2]],.074,tar)
     }
    }
    for(let k=1;k<rows;k++){
     const t=k/rows
     line(lerp(L,A,t),lerp(R,C,t),.023,hawser)
    }
   }
   const bottom=4.833+sheer(z)
   shrouds([reach*s,bottom,z+1.26-span*.5],[reach*s,bottom,z+1.26+span*.5],
    [.74*s,low+1.228,z-.417],[.74*s,low+1.228,z+.413],i===2?7:10,44)
   shrouds([r*4.67*s,low+.14,z-.89],[r*4.67*s,low+.14,z+.876],
    [.51*s,high+.785,z-.126],[.51*s,high+.785,z+.158],5,28)
   for(const [y,dist] of [[high,.29],[top-8,.589],[top-2,.913]]){
    const e=skin(z+dist*7.56,5.097,s,.244)
    line([0,y,z],e,.04,tar,y===high)
    line(lerp([0,y,z],e,.94),e,.078,bronze)
   }
  }
 }
 for(let k=1;k<yards.length;k++){
  const a=yards[k-1],b=yards[k]
  for(const [y,h] of [[b.low,7.36],[b.high,a.low-1],[b.top-6,a.high-3]]){
   line([0,y,b.z],[0,h,a.z],.057,black,true)
   line([.31,y-.21,b.z],[.322,h-.11,a.z],.033,hawser)
  }
  sag([0,a.top,a.z],[0,b.top,b.z],2.265,.034,hawser)
 }
 // Bowsprit, jibboom and back ropes.
 const fore=[0,6.24,-22.6],tip=[0,15.024,-52.317]
 for(const [a,b,r,c] of [[0,.425,.426,white],[.419,.804,.264,oak],[.798,1,.159,tar]]){
  f.beam(lerp(fore,tip,a),lerp(fore,tip,b),r,c,8)
 }
 for(let k=0;k<8;k++){
  const n=.064+k*.047
  d.beam(lerp(fore,tip,n),lerp(fore,tip,n+.013),.449,tar,8)
 }
 for(const [t,h] of [[.432,22.91],[.597,32.134],[.786,37.89],[.938,44.273],[1,49.45]]){
  const end=lerp(fore,tip,t)
  line(end,[0,h,yards[0].z],.051,tar,true)
  line(end,[0,1.689,-29.044],.047,black)
  for(const s of [-1,1])line(end,[s*6.445,5.031,-19.91],.031,hawser)
 }
 // Mizzen boom and gaff. Leave the stern approach clear above the colors.
 f.beam([0,7.806,18.217],[0,10.34,40.62],.193,tar,8)
 f.beam([0,18.773,18.228],[0,27.891,34.573],.142,black,7)
 line([0,33.74,18.228],[0,27.891,34.573],.058,black,true)
 line([0,27.891,34.573],[0,10.34,40.62],.048,rope)
 f.beam([0,7.43,29.386],[0,19.418,31.877],.092,chalk,7)
 ensign(D,[0,19.42,31.87],6.58)
}


function berth(B,D){
 const f=B.frame(0,0),d=D.frame(0,0)
 const pile=(x,z,h)=>{
  d.lathe(x,z,[[.216,-.721],[.218,h-.144],[.242,h-.137,chalk],[.242,h,chalk],[.02,h+.041,chalk]],0x51483d,7,wood)
 }
 // A strip of Pier 1, with a narrower floating walk on the opposite side.
 // Both end before the mapped service road. The pilings remain in water.
 const first=[[-11.93,36.4,-12.89],[-12.21,23.4,-19.97],[-12.574,5.134,-30.13],
  [-12.849,-11.39,-38.709],[-13.286,-47.63,-42.048],[-13.568,-65.6,-42.314]]
 for(let i=1;i<first.length;i++){
  const [a,z,x]=first[i-1],[b,w,y]=first[i]
  B.poly([[x,.836,z],[a,.836,z],[b,.836,w],[y,.836,w]],0xb8b5a8,granite)
  B.poly([[a,-.652,z],[b,-.652,w],[b,.836,w],[a,.836,z]],0x686862,granite)
  d.beam([a,.667,z],[b,.667,w],.164,hawser,5)
  for(const h of [1.346,1.836])d.beam([a-.12,h,z],[b-.12,h,w],.036,tar,4)
 }
 for(let i=1;i<=41;i++){
  const z=36.4-i*2.43,x=-11.949-i*.04
  d.block(x-.137,.826,z,.072,1.068,.072,black)
  if(i%2===0)pile(x+.296,z,1.159)
  if(i%6===1){
   d.lathe(x-1.536,z,[[.364,.817],[.321,.966],[.174,1.086],[.183,1.237],[.356,1.244],[.356,1.349],[.015,1.377]],black,8)
  }
 }
 // Three lines to shore, gangways and a small apron.
 for(const [z,X,Z] of [[-26,-13.37,-35],[-16,-13.22,-7],[25,-12.94,33]]){
  const p=skin(z,4.322,-1)
  for(const k of [-.11,.132])d.beam([p[0],p[1],p[2]+k],[X,1.086,Z+k],.086,rope)
 }
 for(const z of [-11,13]){
  const a=[-5.73,deck(z)+.277,z],b=[-15.873,.934,z+3.77]
  const point=(t,x,h)=>{
   const p=lerp(a,b,t)
   return [p[0]+x*.336,p[1]+h,p[2]+x*.942]
  }
  D.poly([point(0,-.96,0),point(0,.96,0),point(1,.96,0),point(1,-.96,0)],0xa8a69e,wood)
  for(const side of [-1,1]){
   for(let j=0;j<=11;j++)d.beam(point(j/11,.91*side,-.094),point(j/11,.91*side,1.018),.053,iron,4)
   for(const h of [0,.441,1.012])d.beam(point(0,.91*side,h),point(1,.91*side,h),h?.045:.133,chalk,4)
  }
 }
 f.block(14.019,.079,28.672,1.914,.575,42.99,0x94816a,wood)
 f.block(13.021,-.48,1.936,6.92,1.125,13.02,0x997c5e,wood)
 for(let k=0;k<=14;k++){
  const x=13.23+.037*k,z=48.777-k*2.846
  if(k%2===0)pile(x-.27,z,1.447)
  d.block(x,.631,z,.057,1.031,.068,iron)
 }
 for(const y of [1.111,1.615])d.beam([13.085,y,48.778],[13.841,y,8.22],.04,chalk,4)
 for(const x of [9.782,16.171])for(const z of [-4.24,1.856,7.649])pile(x,z,1.346)
}
export function frigate(B,D,details){
 berth(B,D)
 hull(B,D)
 stern(B,D,details)
 spars(B,D)
}
