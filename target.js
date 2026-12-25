// 564 Massachusetts Avenue. Local a runs towards Harvard Square and d points
// into the avenue. The shopfront cuts across the curve under the second floor.
import {batch,finishes} from './architectural.js'

export function addTarget(T,scene,atlas=finishes(T)){
 const B=batch(T,atlas)
 const {hypot,PI,sin,cos}=Math,L=hypot(15,12.1),u=-15/L,v=-12.1/L
 const front=B.frame(-2270.2,-1172.8,u,v),p=front.p
 const R=4.1,angle=PI/2,steps=24
 const pearl=p(R,0,-R),side=B.frame(pearl[0],pearl[2],v,-u)
 const polar=(t,d=0)=>[(R+d)*sin(t),(R+d)*cos(t)-R]
 function along([a,d],[b,e]){
  const [x,,z]=p(a,0,d),w=hypot(b-a,e-d)
  return B.frame(x,z,((b-a)*u-(e-d)*v)/w,((b-a)*v+(e-d)*u)/w)
 }
 const chalk=0xeee7d7,trim=0xfff8e8,soffit=0xded4bf,iron=0x232930,black=0x101721,
       bronze=0x484549,stone=0xa39889,brick=0x994f41,red=0xe91428,wine=0x890f22
 const end=19.27,length=38.62
 const back=[[R,-42.72],[-.22,-42.61],[-11.16,-42],[-11.21,-42.22],[-18.48,-42],
             [-18.48,-34.68],[-33.91,-34.69],[-34.29,-25.77],[-end,-25.81],[-end,0]]
 const arc=Array.from({length:steps+1},(_,i)=>polar(i*angle/steps))
 function slab(poly,y,c){
  for(const tri of T.ShapeUtils.triangulateShape(poly.map(q=>new T.Vector2(...q)),[])){
   B.poly(tri.reverse().map(i=>p(poly[i][0],y,poly[i][1])),c,4,tri.flatMap(i=>poly[i].map(n=>n/3)))
  }
 }
 slab([...arc,...back],8.61,0x716f6c)
 slab(arc,3.12,soffit)
 // Party walls, roof coping, and the low rear wing on Pearl.
 for(let i=1;i<back.length;i++){
  const a=back[i-1],b=back[i],f=along(a,b),w=hypot(b[0]-a[0],b[1]-a[1])
  f.panel(w/2,-.15,0,w,9.41,brick,2,[.56,.56,.98,.98])
  f.block(w/2,9.26,0,w+.09,.14,.22,bronze)
  if(w>5&&i!==9)for(let j=2;j<w-1;j+=3.4){
   f.panel(j,5.62,.03,1.17,1.94,0xb4b7b9,11)
   f.block(j,5.54,.055,1.28,.1,.16,stone)
  }
 }
 // Continuous mouldings, with mitred curved sections and real undersides.
 function sweep(y,Y,near,far,color,start=-end,stop=length){
  function ring(d,h){
   return [p(start,h,d),...arc.map(([a,b])=>p(a*(1+d/R),h,b*(1+d/R)+d)),p(R+d,h,-R-stop)]
  }
  const outer=ring(far,y),top=ring(far,Y),inner=ring(near,y),lip=ring(near,Y)
  for(let k=1;k<outer.length;k++){
   B.poly([outer[k-1],outer[k],top[k],top[k-1]],color,0,null,[.89,.89,1,1])
   B.poly([inner[k-1],inner[k],outer[k],outer[k-1]],color,0,null,.78)
   B.poly([top[k-1],top[k],lip[k],lip[k-1]],color)
  }
  for(const k of [0,outer.length-1])B.poly([inner[k],outer[k],top[k],lip[k]],color)
 }
 sweep(3.12,5.78,-.15,0,chalk)
 sweep(5.53,5.61,-.01,.064,soffit)
 sweep(5.61,5.73,-.01,.106,trim)
 sweep(8.22,9.26,-.14,0,chalk)
 sweep(8.25,8.34,-.01,.078,trim)
 sweep(8.35,8.48,-.01,.16,trim)
 sweep(8.48,8.53,-.01,.176,0x71847c)
 sweep(9.24,9.4,-.16,.096,bronze)
 // Upper ribbon glazing. Dark transoms above the much brighter panes.
 function ribbon(f,a,w,n,seed){
  const c=a+w/2,unit=(w-.37)/n
  f.panel(c,5.72,-.075,w,2.52,black)
  for(const edge of [a+.092,a+w-.092])f.block(edge,5.74,-.058,.184,2.49,.159,chalk)
  for(let j=0;j<n;j++){
   const x=a+.185+(j+.5)*unit,tint=[0xf5faff,0xcbdbe7,0xdcdada,0xb8c7d8,0xfff3d5][(seed+j)%5]
   f.panel(x,5.795,-.05,unit-.02,2.36,tint,11)
   f.panel(x,7.53+.07*(seed%3),-.042,unit-.063,.62-.07*(seed%3),0x657487,11)
   if(j)f.block(x-unit/2,5.78,-.018,.043,2.43,.073,iron)
  }
  f.block(c,5.738,-.012,w-.32,.063,.132,bronze)
 }
 for(let i=0;i<3;i++){
  const l=arc[i*8],r=arc[i*8+8]
  ribbon(along(l,r),0,hypot(r[0]-l[0],r[1]-l[1]),2,3+i)
 }
 for(let j=0;j<5;j++)ribbon(front,-end+j*end/5,end/5,4,j+1)
 for(let j=0;j<7;j++)ribbon(side,j*3.9,3.9,4,2*j)
 let pier=27.3
 for(let j=0;j<3;j++){
  const edge=28.24+j*3.52
  side.panel((pier+edge)/2,5.755,0,edge-pier,2.49,chalk)
  ribbon(side,edge,2.48,2,2*j)
  pier=edge+2.48
 }
 side.panel((length+pier)/2,5.755,0,length-pier,2.49,chalk)
 // A projecting enamel edge above the doors and folded canvas over the shops.
 sweep(3.135,4.005,-.035,.145,red,-.09,.14)
 sweep(3.137,3.178,.14,.153,wine,-.09,.14)
 function shop(f,a,b,n,plinth){
  const w=b-a,x=(a+b)/2,unit=w/n,q=f.p
  f.panel(x,-.14,-.128,w,3.29,black)
  f.block(x,-.12,-.02,w,.79,.18,plinth,plinth===brick?2:0)
  f.block(x,.655,-.03,w,.053,.22,bronze)
  for(let i=0;i<n;i++){
   const k=a+unit*i
   f.panel(k+unit/2,.706,-.072,unit-.023,2.395,i%4===2?0xe3ddd4:0xcddeed,11)
   f.panel(k+unit/2,2.58,-.057,unit-.077,.43,0x76838b,11)
   f.block(k,.68,-.029,.063,2.45,.111,iron)
  }
  f.block(b,.68,-.029,.063,2.45,.111,iron)
  f.block(x,3.14,.085,w,.859,.18,red)
  f.panel(x,3.15,.181,w,.04,wine)
  for(let i=0;i<n;i++){
   const l=a+unit*i,r=l+unit
   B.poly([q(l,2.57,1.02),q(r,2.57,1.02),q(r,3.135,.04),q(l,3.135,.04)],i%2?0xc40e2c:0xc0112b,0,null,[1,1,.63,.63])
   f.panel((l+r)/2,2.443,1.02,unit,.127,0xbe142c)
  }
  for(let i=0;i<=n;i+=2){
   const k=a+unit*i
   f.beam([k,2.46,.024],[k,2.535,1.021],.017,iron)
   f.beam([k,2.523,1.016],[k,3.085,.028],.019,iron)
  }
  f.beam([a-.02,2.45,1.021],[b+.02,2.45,1.021],.025,bronze)
 }
 shop(front,-17.98,-.87,12,brick)
 front.block(-18.625,-.11,-.12,1.29,3.25,.24,chalk)
 front.block(-.43,-.11,-.156,.86,3.25,.36,brick,2)
 side.block(.37,-.11,-.114,.74,3.25,.242,chalk)
 shop(side,.74,12.88,8,iron)
 side.block(13.21,-.11,-.11,.66,3.25,.24,chalk)
 shop(side,13.54,23.05,6,iron)
 side.panel((length+23.05)/2,-.13,-.01,length-23.05,3.27,brick,2,[.62,.62,1,1])
 for(const [a,w,h] of [[24.56,1.48,2.42],[29,3.9,2.84],[34.75,3.94,2.84]]){
  side.block(a,-.03,.02,w,h,.149,iron)
  side.panel(a,.029,.103,w-.16,h-.15,0xa59e95,w>2?7:0)
  side.block(a,h,.14,w+.25,.11,.44,stone)
  if(w<2)side.block(a+.4,.95,.145,.22,.035,.074,bronze)
 }
 // Angled entrance, including the sliding doors, transom and steel stiles.
 const door=along(arc[0],arc[steps]),width=R*Math.SQRT2,m=width/2
 door.block(m,-.09,.117,width,.207,.611,stone,4)
 door.panel(m,.102,-.135,width,3.03,black)
 for(let i=0;i<6;i++){
  const x=(i+.5)*width/6
  door.panel(x,.259,-.074,width/6-.042,2.265,i===1||i===4?0xc0c9d0:0x96a8bd,11)
  door.panel(x,2.639,-.074,width/6-.04,.405,0x847b73,11)
  door.panel(x,1.326,-.045,width/6-.077,.048,0xb5b5b0)
  if(i===2||i===3)door.block(x+(i===2?.381:-.381),.87,-.004,.033,.56,.063,stone)
 }
 for(let j=0;j<=6;j++)door.block(j*width/6,.114,-.034,.065,3.01,.133,iron)
 for(const [y,h] of [[.113,.156],[2.51,.128],[3.035,.089]])door.block(m,y,-.02,width,h,.105,iron)
 for(const x of [m-1.56,m+1.56])door.block(x,3.09,.323,.29,.035,.17,0xffe3a0,16)
 // Street number on the transom, drawn as metal strokes in the same batch.
 door.panel(m,2.708,.038,.55,.256,black)
 const digits=[[[1,2],[0,2],[0,1],[1,1],[1,0],[0,0]],
               [[1,2],[0,2],[0,0],[1,0],[1,1],[0,1]],
               [[0,2],[0,1],[1,1],[1,2],[1,0]]]
 digits.forEach((path,i)=>{
  for(let j=1;j<path.length;j++){
   const [l,h]=path[j-1],[r,k]=path[j]
   door.panel(m+(i-1)*.142+(l+r-1)*.046,2.731+.092*Math.min(h,k),.054,
              Math.abs(r-l)*.092+.024,Math.abs(k-h)*.092+.024,trim)
  }
 })
 // Raised rings and centre disc. Their visible sides are a darker red.
 function bullseye(f,x,y,d,r,segments){
  const pt=(s,t,h)=>f.p(x+r*s*cos(t),y+r*s*sin(t),d+r*h)
  for(let j=0;j<segments;j++){
   const l=j*2*PI/segments,h=(j+1)*2*PI/segments
   for(const radius of [1,2/3,1/3]){
    B.poly([pt(radius,l,-.13),pt(radius,h,-.13),pt(radius,h,.136),pt(radius,l,.136)],wine)
   }
   B.poly([pt(1,l,.136),pt(1,h,.136),pt(2/3,h,.136),pt(2/3,l,.136)],red,32)
   B.poly([pt(0,0,.136),pt(1/3,l,.136),pt(1/3,h,.136)],red,32)
  }
 }
 bullseye(door,m,4.78,R-m+.021,.678,56)
 // Blade sign perpendicular to the Mass Ave facade.
 const blade=along([-16.97,1.62],[-16.97,0])
 front.beam([-16.97,4.24,1.48],[-16.97,4.24,.006],.038,iron)
 for(const d of [.61,1.239])front.beam([-16.97,4.24,d],[-16.97,4.011,d],.019,iron)
 blade.block(.697,3.021,0,1,.99,.225,trim)
 for(const sign of [-1,1]){
  const q=along([-16.97,.923+.5*sign],[-16.97,.923-.5*sign])
  bullseye(q,.5,3.516,.114,.436,28)
 }
 // Rooftop plant and rear brick flue measured separately from the parapet.
 front.block(2.5,8.58,-36.55,3.18,2.43,8.1,chalk)
 front.block(2.5,11.01,-36.55,3.31,.095,8.24,bronze)
 front.block(-10.55,8.57,-41.36,1.38,9.1,1.48,brick,2)
 front.block(-10.55,17.67,-41.36,1.49,.18,1.59,stone)
 for(const d of [-8,-15,-30])for(const a of [-5.5,-9.8]){
  front.block(a,8.58,d,2.52,1.25,3.61,0xababa6)
  front.panel(a,8.78,d+1.816,2.2,.88,0x747678,7)
  front.block(a,9.83,d,2.62,.11,3.72,0xbebcb7)
 }
 scene.add(B.mesh('Target · Central Square'))
}

// Watermark Central, 425 Massachusetts Avenue. The retail level and street
// signs belong to the existing block. Coordinates are stations along Mass Ave
// and perpendicular offsets, in metres, derived from the Cambridge roof survey.
export function marketCentral(T,scene,atlas=finishes(T)){
 const B=batch(T,atlas)
 const point=([s,d])=>[-2340+(-.782*s+.623*d)/.999653,-1243+(-.623*s-.782*d)/.999653]
 const milk=0xedece5,glaze=0xd9dad7,taupe=0xa17f76,brick=0x93726c,steel=0x444b53,
       edge=0xafb1ac,roof=0x777e80,shades=[0xe3eaf5,0xc3d5e2,0xfffbeb,0xcedeea,0xf1f6ff]
 const tower=[[-256.68,23.45],[-268.08,23.69],[-268.08,24.65],[-299.3,24.41],
              [-293.57,46.92],[-264.54,47.13],[-264.55,46.30],[-256.68,46.3]]
 const east=[[-298.34,28.16],[-312.64,28.34],[-308.01,46.81],tower[4]]
 const street=[[-256.68,19.40],[-282.27,19.27],[-282.27,24.59],[-256.68,24.59]]
 const ledge=4.78,wingTop=22.9,top=60.3
 const level=k=>k<=6?4.8+k*(wingTop-4.8)/6:wingTop+(k-6)*(top-wingTop)/12
 function envelope(outline,y,Y,finish,cap=roof){
  const xy=outline.map(point)
  for(const tri of T.ShapeUtils.triangulateShape(xy.map(a=>new T.Vector2(...a)),[])){
   B.poly(tri.reverse().map(i=>[xy[i][0],Y,xy[i][1]]),cap)
  }
  xy.forEach(([x,z],i)=>{
   const [X,Z]=xy[(i+1)%xy.length],w=Math.hypot(X-x,Z-z)
   const f=B.frame(x,z,(X-x)/w,(Z-z)/w)
   const c=typeof finish==='function'?finish(f,w,i):finish
   f.panel(w/2,y,0,w,Y-y,c,c===taupe||c===brick?2:0,[.82,.82,1,1])
  })
 }
 // Every bay has an independent tint and a split sash. Some narrow bays
 // have anodised infill alongside the glass. The corners receive wrap windows.
 function bays(f,w,n,from,to,seed,masonry=false,corner=0){
  const pitch=w/n
  for(let k=from;k<to;k++){
   const y=level(k),h=level(k+1)-y
   for(let j=0;j<n;j++){
    const hash=j*11+k*43+seed*23,first=!j&&corner<0,last=j===n-1&&corner>0
    const thin=!first&&!last&&n>4&&(j===1||j===n-3&&seed%2)
    const width=pitch*(first||last?.935:thin?.41:masonry?.706:.74)
    const x=first?width/2:last?w-width/2:(j+.5)*pitch
    const base=y+.48,H=h-.97,split=x+width*(seed%2?.111:-.111)
    f.panel(x,base,.058,width,H,shades[hash%5],hash%11===0?8:11)
    if(!thin)f.panel(split,base+.028,.088,.054,H-.056,steel)
    if(thin&&masonry)f.panel(x+.337*pitch,base,.045,.2*pitch,H,glaze)
    if(masonry||k<6)f.panel(x,base-.06,.081,width+.04,.074,edge)
   }
  }
 }
 function belt(f,x,w,y,h,n,depth){
  f.block(x,y,depth*.45,w,h,depth,steel)
  for(let i=0;i<n;i++)f.panel(x-w/2+(i+.5)*w/n,y+.17,depth+.01,w/n-.027,h-.34,shades[i%5],11)
  for(const a of [y,y+h-.138])f.block(x,a,depth*.52,w+.04,.138,depth+.112,edge)
 }
 envelope(tower,ledge,top,(f,w,i)=>{
  if(w<2)return steel
  const dark=i===0||i===6||i===7
  const start=i===0?5:0
  const division=[3,0,10,7,9,0,2,6][i]
  bays(f,w,division,start,18,i,dark,i===2?1:i===3?-1:0)
  // Dark horizontal lounges wrap the sharp southeast corner.
  if(i===2||i===3){
   const a=i===2?14.6:17.3,b=i===2?9.7:8.6
   belt(f,i===2?w-a/2:a/2,a,level(6),level(7)-level(6),6,.24)
   belt(f,i===2?w-b/2:b/2,b,level(15)+.169,2.84,4,.18)
  }
  if(i===7)belt(f,w/2,w-.32,level(15)+.169,2.84,9,.157)
  return dark?brick:milk
 })
 // Two separate podium heights preserve the white slot at the lobby.
 function podium(f,w,i,rows,n){
  f.block(w/2,level(rows)-.11,0,w,.11,.22,edge)
  if(!n)return taupe
  bays(f,w,n,1,rows,8+i,true)
  const spans=Math.max(1,Math.round(n*.5))
  for(let j=0;j<spans;j++){
   const x=(j+.5)*w/spans,b=w/spans-.62
   f.panel(x,4.79,.082,b,2.216,steel)
   for(let k=0;k<3;k++)f.panel(x+(k-1)*(b-.16)/3,4.82,.114,(b-.24)/3,1.854,glaze,11)
   f.panel(x,6.67,.126,b-.09,.296,0x66656a,7)
  }
  return taupe
 }
 envelope(east,ledge,wingTop,(f,w,i)=>podium(f,w,i,6,[4,5,4,0][i]))
 envelope(street,ledge,level(5),(f,w,i)=>podium(f,w,i,5,[8,1,0,1][i]))
 // Ribbed rooftop screen turns the corner and stands above the roof deck.
 const screen=[tower[2],tower[3],tower[4],tower[5],[-264.54,46.5],[-292.78,46.19],
               [-298.35,25.12],[-268.08,25.39]]
 envelope(screen,top,64.8,(f,w,i)=>{
  if(i<3){
   const count=Math.round(w/.39)
   for(let j=0;j<count;j++)f.panel((j+.5)*w/count,top,.038,.067,4.5,j%9?0xc6c7c4:0x9faaa8)
  }
  return milk
 },glaze)
 envelope([[-259.05,26.56],[-274.19,26.4],[-274.09,46.98],[-265.29,47.02],[-265.29,45.26],[-259,45.26]],top,64.1,glaze)
 for(const [s,d,w,h,Y] of [[-292,31,3,6,64.84],[-285,27.9,5.6,2.4,62.6],[-287.2,36.4,7.8,4.5,62.2],
                            [-277.6,30.93,2.5,3.78,65.2],[-278,37.57,2.63,3.63,65.2]]){
  envelope([[s+w,d],[s,d],[s,d+h],[s+w,d+h]],top,Y,(f,b)=>{
   f.panel(b/2,top+.13,.025,b-.18,Y-top-.3,0x828887,7)
   return edge
  })
 }
 scene.add(B.mesh('Watermark Central · 425 Massachusetts Avenue'))
}
