// Distinctive upper floors of three surveyed street walls. All parts share
// the district's masonry atlas and are folded into its existing LOD batches.
export function centralUpper(b,key,w,h,fine){
 const {panel,block,beam}=b
 const ivory=0xede1cc,stone=0xc5b097,green=0x28433f,iron=0x202c30
 const belt=(y,height,d,color)=>block(w*.5,y,d*.5,w+.03,height,d,color)
 if(key===1797){
  // Essex corner. Six grouped arches with a terracotta pilaster between bays.
  belt(4.34,.137,.373,0xc77957)
  belt(4.48,.082,.296,ivory)
  belt(h-.28,.16,.283,ivory)
  const span=w/6
  for(let i=0;i<=6;i++){
   const pi=Math.min(w-.235,Math.max(.235,i*span))
   block(pi,4.46,.109,.457,h-4.154,.217,0xb15d44)
   for(const [y,height,color] of [[h-.51,.096,0xd8906b],[h+.23,.182,stone],[h+.39,.094,ivory]])
    block(pi,y,.132,.58,height,.322,color)
   if(fine){
    for(let j=-1;j<=1;j++)block(pi+j*.11,4.68,.225,.049,h-5.24,.06,0xd18158)
    for(let j=0;j<7;j++)panel(pi,4.97+j*.644,.262,.413,.019,0x7a4939)
   }
   if(i===6)break
   const x=(i+.5)*span,W=span-.89
   block(x,4.61,.067,W+.371,h-5.53,.125,ivory)
   panel(x,4.785,.136,W,h-6,iron)
   const ph=h-6.78
   for(const side of [-1,1]){
    const a=x+side*W*.393
    panel(a,4.88,.156,W*.175,ph,0xbacdd5,11)
    block(x+side*W*.28,4.84,.157,.113,ph+.09,.105,green)
    if(fine)for(let j=1;j<3;j++)block(a,4.88+ph*j/3,.184,W*.178,.057,.074,iron)
   }
   panel(x,4.87,.148,W*.52,ph,0xd2e2e4,11)
   for(let j=-2;j<=2;j++)panel(x+j*W*.103,4.88+ph-.47,.164,W*.094,.399,0xdaebe6,11)
   block(x,4.79+ph,.17,W,.116,.134,green)
   block(x,4.69,.137,W+.362,.121,.276,stone)
   const r=.45
   for(const side of [-1,1]){
    const start=x+side*(W/2-r)
    for(let j=0;j<6;j++){
     const ang=j*Math.PI/12,A=start+side*r*Math.cos(ang),y=h-1.66+r*Math.sin(ang)
     const a=ang+Math.PI/12,B=start+side*r*Math.cos(a),Y=h-1.66+r*Math.sin(a)
     beam([A,y,.17],[B,Y,.17],.054,ivory)
     panel((A+B)/2,(y+Y)/2,.161,Math.abs(B-A)+.01,h-1.182-(y+Y)/2,ivory)
    }
   }
   if(fine)for(let j=-4;j<=4;j++)beam([x+j*.297,h-1.33,.168],[x+j*.297+.091,h-1.53,.168],.045,green)
  }
  return true
 }
 if(key===1359){
  // Green cast-metal mezzanine over the brick piers at the station.
  belt(4.36,.13,.421,0x466059)
  belt(4.49,1.73,.221,0x142425)
  belt(6.17,.112,.335,green)
  belt(6.27,.157,.426,0x527066)
  const n=12
  for(let i=0;i<=n;i++){
   const x=(w-.253)*i/n+.128
   block(x,4.42,.246,.178,1.83,.196,0x294941)
   for(const y of [4.48,5.97])block(x,y,.264,.261,.135,.267,0x416158)
   if(i===n)break
   const l=x+w/n*.49
   panel(l,4.6,.233,w/n-.31,1.374,0x82999e,11)
   if(fine){
    for(const y of [4.89,5.18,5.47,5.76])panel(l,y,.26,w/n-.292,.045,iron)
    for(let j=-1;j<=1;j++)block(l+j*.62,4.55,.266,.04,1.45,.047,green)
   }
  }
  return false
 }
 if(key===1360){
  // Stone piers, apartment entry and glazed lobby east of the station.
  const L=8.56,R=w-.17
  block((L+R)/2,.056,.064,R-L,3.69,.115,green)
  panel((L+R)/2,.21,.129,R-L-.17,2.68,0xc7e0df,11)
  for(const a of [L,L+2.01,L+3.69,R]){
   block(a,.084,.154,.188,2.98,.262,green)
   block(a,2.87,.192,.286,.23,.327,stone)
  }
  for(const a of [.27,1.33,L-.114,R-.04]){
   block(a,.13,.118,.417,4.12,.221,ivory,4)
   block(a,.05,.137,.511,.312,.318,stone)
   block(a,3.77,.136,.5,.35,.317,ivory)
  }
  block(L+2.85,.087,.19,1.67,2.63,.132,iron)
  for(const s of [-1,1]){
   panel(L+2.85+s*.393,.189,.266,.73,2.37,0xc4d7d5,11)
   block(L+2.85+s*.13,.85,.29,.039,.67,.158,stone)
  }
  block((L+R)/2,3.09,.18,R-L,.622,.25,green)
  belt(3.789,.169,.312,stone);belt(3.96,.123,.381,ivory)
 }
 if(key===1357){
  // Low, continuous cream frieze with inset panels over two restaurant bays.
  panel(w/2,3.846,.075,w,h-3.86,0xe3d5bf,4)
  for(const [y,H,d] of [[3.859,.14,.358],[4.12,.096,.22],[h-.81,.11,.18],[h-.48,.164,.33],[h-.223,.181,.392]])
   belt(y,H,d,ivory)
  const cols=10
  for(let i=0;i<cols;i++){
   const x=(i+.5)*w/cols
   panel(x,4.57,.092,w/cols-.41,1.668,0xbaab95)
   panel(x,4.65,.112,w/cols-.55,1.51,0xe5d7c2,4)
   if(fine)for(let j=-1;j<=1;j++)block(x+j*.374,h-.711,.143,.211,.256,.175,ivory)
  }
  // Vacant bay beside Chipotle. Papered glazing and unlettered sign case.
  block(4.01,.048,.109,7.98,3.781,.217,0x333334)
  for(let j=0;j<6;j++)panel(.71+j*1.309,.37,.227,1.214,2.44,0xaab3b1,11)
  block(4,2.87,.19,7.97,.963,.29,ivory)
  panel(4,2.996,.346,7.61,.694,0xd3c5ac)
  return true
 }
 return false
}

// These frontages are outside the city mesh set. Windows and coping are
// drawn on the source street plane rather than extending the map collision.
export function avenueDetails(B,shops){
 const {frame}=B
 const stone=0xc7bfb1,ivory=0xeee5d7,forest=0x243532,iron=0x1d2429
 for(const id of [2023,2029,1555,1556,5541]){
  const bays=shops[id]?.store
  if(!bays?.length)continue
  const {ax,az,u,v}=bays.reduce((left,s)=>s.ax*s.u+s.az*s.v<left.ax*s.u+left.az*s.v?s:left)
  const w=Math.max(...bays.map(s=>(s.ax-ax)*u+(s.az-az)*v+s.w))
  const {panel,block,beam}=frame(ax,az,u,v)
  const band=(y,h,d,c)=>block(w*.5,y,d*.5,w+.07,h,d,c)
  if(id===2023){
   // H Mart's upper concrete grid and recessed twin strips of dark glazing.
   block(w*.5,4.34,.063,w,5.63,.133,0xc8c7c0,4)
   band(4.37,.072,.323,stone)
   for(let i=0;i<=8;i++){
    const x=i*w/8
    panel(x,4.49,.14,.023,5.41,0x817c79)
    for(const y of [4.77,5.98,8.51,9.66])
     for(const s of [-.12,.12])panel(x+s,y,.156,.036,.036,0x857e74)
   }
   for(const y of [5.27,6.28,9.11])band(y,.025,.158,0x867f7a)
   for(let i=0;i<2;i++){
    const x=w*(.255+.49*i),span=w*.435
    block(x,6.59,.145,span,2.24,.156,iron)
    for(let j=0;j<6;j++)panel(x+span*((j+.5)/6-.5),6.68,.232,span/6-.072,2.02,0x9bb4bc,11)
    block(x,6.51,.198,span+.12,.077,.183,stone)
   }
   band(9.823,.161,.271,iron)
  }else if(id===2029){
   block(w*.5,3.84,.074,w,4.32,.16,0x253137,2)
   for(let j=0;j<3;j++){
    const x=w*(j+.5)/3
    block(x,4.35,.163,1.48,2.73,.138,iron)
    panel(x,4.46,.239,1.28,2.48,0x919ea6,11)
   }
   band(7.93,.122,.286,iron)
   // Graphic painted side wall along the alley, with a cool leaf motif.
   const mural=frame(ax+u*(w+.083),az+v*(w+.083),v,-u)
   mural.panel(9.04,.15,.105,18,7.83,0x145469)
   for(let j=0;j<122;j++){
    const x=.23+j*.144,t=Math.sin(x*1.62),y=4.52+Math.sin(x*.66)*2.41
    mural.panel(x,.19,.125,.15,Math.min(7.68,y+.68*t),0x328e9a)
    mural.panel(x,y-.109,.14,.15,.25,0x8ec4b7)
    mural.panel(x,.18,.163,.15,1.18+.76*t,0x22546a)
   }
   for(let j=0;j<37;j++){
    const x=.72+j*.442,y=2.71+1.078*Math.sin(x*2.9),d=.18+.003*j
    const a=[x-.52,y-.7,d],b=[x+.73,y+.9,d]
    mural.beam(a,b,.055,0xf3c079)
    mural.beam([x-.4,y-.31,d],[x+.23,y+.68,d],.235,j%3===0?0x193c56:0x66b9a8)
   }
  }else if(id===1555){
   // The shallow brick block ends at Target. A heavy ornamental cornice
   // and a pressed metal transom separate the three shop units.
   block(w*.5,3.846,.084,w+.013,7.91,.182,0xac5940,2)
   band(3.86,.35,.27,0x706457)
   band(4.21,.142,.351,stone)
   for(let j=0;j<38;j++)block((j+.5)*w/38,3.887,.151,.146,.296,.311,0x968c76)
   for(const y of [4.81,8.12])for(let i=0;i<5;i++){
    const x=(i+.5)*w/5
    block(x,y,.17,1.63,2.36,.16,iron)
    for(const s of [-1,1])panel(x+s*.383,y+.088,.259,.702,2.194,0xc3cacf,8)
    for(const Y of [y-.085,y+2.357])block(x,Y,.208,1.87,.141,.292,stone)
   }
   for(let j=0;j<25;j++)block((j+.5)*w/25,11.048,.223,.151,.257,.223,stone)
   band(11.29,.127,.413,ivory);band(11.85,.142,.257,stone)
  }else if(id===1556){
   // Granite entrance surround at the upper-level dance studio.
   for(const x of [.174,2.729]){
    block(x,.09,.269,.254,4.28,.228,stone)
    block(x,3.91,.28,.374,.278,.31,ivory)
    block(x,.11,.278,.382,.36,.279,stone)
   }
   block(1.46,4.134,.261,3.047,.24,.432,stone)
   for(let j=0;j<11;j++)block(1.46,4.369+j*.041,.276,3.133-j*.27,.043,.22,ivory)
   for(let j=0;j<8;j++)panel(3.07+j*.777,.14,.335,.671,.204,0x847d71,4)
  }else if(id===5541){
   block(w*.5,3.851,.111,w,2.886,.242,ivory,4)
   band(4.16,.082,.34,stone);band(6.386,.141,.352,stone);band(6.647,.117,.327,forest)
   for(let i=0;i<16;i++){
    const x=(i+.5)*w/16
    panel(x,4.707,.248,w/16-.083,.879,iron)
    panel(x,4.764,.255,w/16-.169,.74,0x93bed3,11)
   }
  }
 }
}
