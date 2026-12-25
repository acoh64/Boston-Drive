import {bays,doorCenters,signs,floorY,leafWidth,seatPitch,trim,cream,tin,steel,black,seal,dark,light,
 glow,rubber,chrome,coach,cloth,grille,rod} from './layout.js'

const {PI,cos,sin}=Math
const frame=0x8b8c89,vinyl=0x292635,wall=0xe6e3d9,slate=0x4b5353

// Shaped cushions, piping and rolled stainless seat pans. The outer
// surfaces are continuous around the turn from the skirt to the pad.
function cushion(B,x,s,y,z,w,h,back){
 const shapes=[
  [-.037,.014,frame,chrome],[-.018,.001,steel,chrome],[-.003,0,steel,chrome],
  [.002,.013,steel,chrome],[.017,.023,vinyl,coach],[.032,.032,vinyl,cloth],[.043,.06,vinyl,cloth]
 ]
 const point=(u,v,d)=>back?[x+u,y+v,s*(z+.147*v-d)]:[x+u,y+d-.033*v,s*(z+v)]
 let prev
 for(const [d,n,col,t] of shapes){
  const ring=[],r=.075-.54*n
  for(let j=0;j<4;j++){
   const u=(w*.5-r-n)*(j===1||j===2?-1:1),v=(h*.5-r-n)*(j<2?1:-1)
   for(let k=0;k<3;k++){
    const a=(j+k*.5)*PI/2
    ring.push(point(u+r*cos(a),v+r*sin(a),d))
   }
  }
  if(prev)for(let i=0;i<12;i++){
   const j=(i+1)%12
   B.poly([prev[i],prev[j],ring[j],ring[i]],col,t,null,[.81,.81,1,1])
  }
  prev=ring
 }
 const center=point(0,0,.037)
 for(let i=0;i<12;i++)B.poly([prev[i],prev[(i+1)%12],center],vinyl,cloth)
}
function bench(B,f,x,s,count){
 const w=seatPitch*count
 f.block(x,floorY,s*1.177,w-.048,.392,.374,0x908e88,coach)
 f.block(x,1.538,s*1.084,w,.071,.485,frame,chrome)
 f.block(x,1.26,s*.984,w-.112,.249,.018,slate,coach)
 for(let j=0;j<6;j++)f.block(x,1.281+j*.039,s*.963,w-.156,.012,.028,tin,chrome)
 for(let j=0;j<count;j++){
  const u=x+seatPitch*(j-(count-1)/2)
  cushion(B,u,s,1.612,1.089,.492,.491,false)
  cushion(B,u,s,1.876,1.268,.492,.421,true)
 }
}
function pole(B,f,x,s,end){
 const h=end?2.724:2.647,z=.811*s
 const top=.629*s
 rod(B,[[x,1.192,z],[x,h,z],[x,h+.055,z-.013*s],[x,h+.094,z-.045*s],
  [x,h+.177,top+.039*s],[x,h+.214,top+.009*s],[x,h+.264,top],[x,3.403,top]],.0194,steel,chrome,12)
 f.lathe(x,z,[[.062,1.182],[.062,1.193],[.032,1.217],[.027,1.276],[.02,1.28]],steel,10,chrome)
 f.lathe(x,top,[[.02,3.317],[.035,3.353],[.046,3.371],[.046,3.415]],steel,10,chrome)
 for(const y of [1.858,2.064,h-.043])f.lathe(x,z,[[.024,y],[.024,y+.034],[.019,y+.037]],tin,8,chrome)
 rod(B,[[x,1.884,z],[x,1.884,.867*s],[x,1.936,1.268*s]],.018,steel,chrome)
 if(!end)return
 // Low partition and the curved handhold at the end of the bank.
 f.block(x,1.414,s*1.078,.043,.625,.531,frame,chrome)
 f.block(x,1.451,s*1.083,.053,.547,.463,trim,coach)
 rod(B,[[x,2.056,z],[x,2.104,z+.033*s],[x,2.251,s*1.237],[x,2.258,s*1.348]],.018,steel,chrome)
}
function seats(B,art){
 const f=B.frame(0,0)
 for(const s of signs){
  const face=B.frame(0,0,-s)
  for(const x of bays){
   bench(B,f,x,s,7)
   for(const a of signs){
    pole(B,f,x+.75*a,s,false)
    pole(B,f,x+1.793*a,s,true)
   }
  }
  bench(B,f,-9.345,s,3)
  pole(B,f,-8.551,s,true)
  art.priority(face,-s*(-8.781),2.529,-1.344,.529)
  art.priority(face,-s*(s*5.151+1.522),2.486,-1.345,.531)
  // Thin reveals where the white wall panels meet the gasket.
  for(const x of bays)for(const a of signs){
   f.block(x+a*1.849,1.211,1.343*s,.009,1.937,.017,frame)
   f.block(x+a*1.214,2.046,1.344*s,.022,1.037,.023,tin,chrome)
  }
 }
 bench(B,f,9.329,-1,2)
 pole(B,f,8.755,-1,true)
}
function overhead(B,art){
 const f=B.frame(0,0)
 f.block(-.637,3.41,0,19.265,.081,1.721,cream,coach)
 f.block(-.642,3.332,0,19.261,.082,.427,wall,coach)
 for(const s of signs){
  const z=s*.81
  f.block(-.644,3.307,z,19.27,.127,.438,frame,coach)
  f.block(-.643,3.327,.498*s,19.279,.096,.118,trim,coach)
  f.block(-.644,3.291,1.019*s,19.263,.055,.051,tin,chrome)
  f.block(-.643,3.034,1.34*s,19.276,.091,.058,trim,coach)
  f.block(-.647,3.076,1.296*s,19.273,.038,.039,steel,chrome)
  rod(B,[[-9.963,3.109,.629*s],[8.954,3.109,.629*s]],.02,steel,chrome,12)
  for(let j=-6;j<=5;j++){
   const x=(j+.124)*1.562
   f.block(x,3.288,z,1.523,.053,.341,light,glow)
   f.block(x,3.279,z,1.481,.012,.148,0xfff6dc,glow)
   f.block(x,3.32,.485*s,1.416,.016,.079,dark,coach)
   for(const a of [-.027,0,.027])f.block(x,3.315,.485*s+a,1.4,.011,.008,tin)
   f.block(x+.775,3.405,.31*s,.009,.026,.178,frame)
  }
  // Recessed sloping cards above the windows. Read them from the aisle.
  const face=B.frame(0,0,-s)
  const a=(x,w,u,v,d)=>face.p(x-w*.5+u*w,3.087+v*.217,-1.301+.285*v+d)
  function strip(x,w,d=0){
   return [a(x,w,0,0,d),a(x,w,1,0,d),a(x,w,1,1,d),a(x,w,0,1,d)]
  }
  B.poly(strip(.638*s,19.268,-.019),trim,coach)
  for(const [i,bay] of bays.entries()){
   const x=-s*bay
   for(const side of signs){
    const center=x+.821*side,w=1.579
    B.poly(strip(center,w+.044),frame,chrome)
    const card=art.cards[(i*2+(s<0?3:0)+(side>0?1:0))%6]
    card.face(strip(center,w,.01))
   }
  }
  for(const x of doorCenters){
   const d=-s*x
   B.poly(strip(d,1.816),frame,chrome)
   art.diagram.face(strip(d,1.784,.011))
  }
  for(const j of [-1,1]){
   const d=j*8.79
   B.poly(strip(d,1.202),wall,coach)
  }
 }
 for(let i=-3;i<=2;i++){
  const x=i*3.092+.172
  f.block(x,3.325,0,2.596,.038,.383,cream,coach)
  B.poly([[x-1.228,3.319,-.159],[x+1.228,3.319,-.159],[x+1.228,3.319,.159],[x-1.228,3.319,.159]],0xc3c3b7,grille)
  f.block(x+1.569,3.311,0,.31,.037,.31,tin)
  f.lathe(x+1.569,0,[[.135,3.31],[.123,3.296],[.107,3.289],[.004,3.289]],0x686b65,12,grille)
 }
}
function floor(B,art){
 const f=B.frame(0,0)
 f.block(0,floorY-.045,0,20.608,.045,2.727,0x42444a,rubber)
 for(const s of signs){
  f.block(0,floorY+.001,s*.704,20.414,.003,.007,seal)
  const face=B.frame(0,0,-s)
  for(const x of doorCenters){
   // Inset yellow edges, grooves and the aluminum threshold.
   const w=leafWidth*2
   f.block(x,1.179,s*1.375,w,.006,.269,0xa5a59d,chrome)
   f.block(x,1.181,s*1.199,w,.004,.078,0xedbb38,coach)
   for(let k=0;k<4;k++)f.block(x,1.186,s*(1.255+.034*k),w,.003,.007,dark)
   f.block(x,3.057,s*1.316,w,.119,.14,seal,coach)
   art.warning(face,-s*x,3.063,-1.242,.772,.105)
   for(const a of signs){
    f.block(x+a*.698,1.213,1.334*s,.032,1.952,.053,steel,chrome)
    f.block(x+a*.687,1.219,1.302*s,.013,1.915,.014,seal)
    const pad=x+a*.708
    f.block(pad,1.206,1.302*s,.037,.143,.048,dark)
   }
  }
 }
}
function intercom(B,art,x,z,e){
 const face=B.frame(x,0,0,e)
 face.block(z*e,1.764,.069,.225,.447,.078,frame,chrome)
 face.block(z*e,1.782,.111,.184,.414,.018,dark,coach)
 face.panel(z*e,1.956,.128,.151,.209,0x959691,grille)
 face.block(z*e,1.827,.124,.074,.076,.022,0xc02527,coach)
 art.intercom(face,z*e,2.255,.097,.289)
}
function endDetails(B,art){
 const f=B.frame(0,0)
 // The operator is on the right. Leave the window on the other side
 // open to the passenger area, as on the No. 3s.
 const face=B.frame(8.986,0,0,1)
 face.block(.742,floorY,0,1.23,2.239,.108,wall,coach)
 face.block(.198,floorY,.051,.181,2.198,.074,frame,chrome)
 face.block(.662,1.191,.065,.774,2.059,.054,steel,chrome)
 face.block(.662,1.214,.094,.697,2.007,.026,trim,coach)
 face.block(.659,2.142,.111,.527,.877,.026,black,coach)
 face.block(.659,2.184,.129,.459,.792,.019,slate,coach)
 face.block(.427,1.871,.123,.161,.04,.046,tin,chrome)
 art.end(face,.653,1.635,.116,.497)
 art.badge(face,.644,3.048,.127,.321)
 intercom(B,art,8.964,1.204,1)
 f.block(9.624,floorY,.254,1.241,2.216,.083,wall,coach)
 f.block(9.021,1.185,.194,.117,2.125,.069,steel,chrome)
 const rear=B.frame(-10.191,0,0,-1)
 const boundary=B.frame(10.216,0,0,1)
 for(const j of signs){
  rear.block(.901*j,floorY,-.029,1.007,2.233,.072,wall,coach)
  rear.block(.427*j,1.183,.008,.059,2.033,.047,tin,chrome)
  rear.block(.867*j,1.221,.013,.616,.879,.029,tin)
  rear.block(.867*j,1.256,.035,.546,.791,.027,wall)
  for(let i=0;i<10;i++)rear.panel(.867*j,1.402+.045*i,.054,.423,.021,frame)
  const u=.464*j
  rod(B,[[u,1.897,-10.172],[u,1.943,-10.09],[u,2.69,-10.09],[u,2.741,-10.171]],.02,steel,chrome)
 }
 for(const [end,sign] of [[rear,-1],[boundary,1]]){
  end.block(0,1.193,.006,.771,.891,.065,tin,chrome)
  end.block(0,1.219,.043,.671,.817,.033,wall,coach)
  end.block(0,3.085,.008,.821,.224,.058,trim)
  for(const j of signs)end.block(.337*j,2.084,.015,.096,1.006,.069,tin,chrome)
  end.block(.248,1.82,.072,.124,.033,.047,tin,chrome)
  art.exit(end,0,1.604,.071,.484)
  if(sign>0)continue
  art.badge(end,-.923,2.671,.022,.42)
  art.logo(end,-.923,2.211,.019,.313)
 }
 rear.block(0,3.154,-.014,2.794,.249,.119,trim,coach)
 intercom(B,art,-10.171,-1.007,-1)
}

export function furnished(B,art){
 floor(B,art)
 overhead(B,art)
 seats(B,art)
 endDetails(B,art)
}
