// The guy behind the wheel. Metres, feet at ground level, facing -Z.
// The whole outfit shares a skinned mesh, including the two handheld props.
const {sin,cos,PI,abs,max,min,sqrt,atan2,hypot}=Math,turn=2*PI
const green=0x077251,pine=0x064836,mint=0x229269,cream=0xfff3d8,gold=0xeeb959
const navy=0x152541,red=0xc53939,ink=0x1b1a26,gray=0xb5bdc4,shadow=0x767d8a
const skin=0xe39969,sun=0xf4ad7a,tan=0xc27652,beard=0x714233,hair=0x3e2825

// Original jersey numbers, cap embroidery and paper coffee sleeve.
function wardrobe(T){
 if(typeof document==='undefined')return null
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=1024
 const c=sheet.getContext('2d')
 function number(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  c.lineJoin='round'
  c.beginPath()
  for(const pts of [
   [2,24,26,0,144,0,168,24,168,220,144,244,26,244,2,220],
   [60,54,60,190,67,197,103,197,110,190,110,54,103,47,67,47],
   [198,147,285,0,355,0,355,148,377,148,377,194,355,194,355,244,278,244,278,204,299,204,299,194,198,194],
   [253,148,299,148,299,68]
  ]){
   c.moveTo(pts[0],pts[1])
   for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.closePath()
  }
  for(const [w,col] of [[19,'#efbc55'],[10,'#07543e']]){
   c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  c.fillStyle='#fff7de';c.fill('evenodd');c.restore()
 }
 c.textAlign='center';c.textBaseline='middle'
 for(const x of [0,512]){
  for(let i=0;i<6;i++){
   c.save();c.translate(x+256,740);c.rotate((i-2.5)*.111)
   c.font='900 92px Arial, sans-serif'
   c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#d79d36';c.fillStyle='#fff7de'
   c.strokeText('BOSTON'[i],0,-620,61);c.fillText('BOSTON'[i],0,-624,61);c.restore()
  }
  number(x+89,211,.89)
  for(let i=-1;i<=1;i++){
   c.beginPath();const h=i?11:15
   for(let j=0;j<10;j++){
    const a=PI*j/5,r=j%2?h*.46:h
    c.lineTo(x+256+i*40+r*sin(a),476-r*cos(a))
   }
   c.fillStyle='#efbc55';c.fill()
  }
 }
 c.font='900 197px Arial, sans-serif'
 c.lineWidth=13;c.strokeStyle='#ad282c';c.strokeText('617',256,645,418)
 c.fillStyle='#fff1d9';c.fillText('617',256,645,418)
 c.font='900 94px Arial, sans-serif'
 c.fillStyle='#e73572';c.fillText('ICED',640,630,231)
 c.fillStyle='white';c.fillRect(896,896,128,128)
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

export function townie(T,{pfd=false}={}){
 const root=new T.Group(),bones=[],P=[],indices=[],colors=[],uv=[],skinIndex=[],skinWeight=[]
 root.name='Boston • 04'
 const V=(...args)=>new T.Vector3(...args)
 function joint(name,parent,x=0,y=0,z=0){
  const b=new T.Bone()
  b.name=name;b.position.set(x,y,z)
  if(parent)parent.add(b)
  bones.push(b)
  b.slot=bones.length-1
  b.rest=b.position.clone()
  if(parent)b.rest.add(parent.rest)
  return b
 }
 const palette=new Map()
 function vertex(b,x,y,z,col,u=.9375,v=.0625){
  if(!palette.has(col))palette.set(col,new T.Color(col))
  const color=palette.get(col)
  P.push(x+b.rest.x,y+b.rest.y,z+b.rest.z)
  colors.push(color.r,color.g,color.b);uv.push(u,v)
  skinIndex.push(b.slot,0,0,0);skinWeight.push(1,0,0,0)
  return P.length/3-1
 }
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8)
 const point=V(),up=V(0,1,0),q=new T.Quaternion(),rot=new T.Euler()
 function shape(b,c,g,x,y,z,w,h,d){
  const a=P.length/3,m=g.attributes.position
  for(let i=0;i<m.count;i++){
   point.fromBufferAttribute(m,i)
   point.set(point.x*w,point.y*h,point.z*d).applyQuaternion(q)
   vertex(b,x+point.x,y+point.y,z+point.z,c)
  }
  for(const j of g.index.array)indices.push(a+j)
 }
 function box(b,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  q.setFromEuler(rot.set(rx,ry,rz));shape(b,c,cube,x,y,z,w,h,d)
 }
 function blob(b,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  q.setFromEuler(rot.set(rx,ry,rz));shape(b,c,sphere,x,y,z,w,h,d)
 }
 const pipe=new T.CylinderGeometry(1,1,1,7)
 function line(b,c,a,r,...pts){
  for(const t of pts){
   const delta=V(t[0]-a[0],t[1]-a[1],t[2]-a[2]),len=delta.length()
   q.setFromUnitVectors(up,delta.normalize())
   shape(b,c,pipe,(a[0]+t[0])/2,(a[1]+t[1])/2,(a[2]+t[2])/2,r,len,r)
   a=t
  }
 }
 const curve=(a,k)=>Math.sign(a)*abs(a)**k
 // Tailor cross sections from the hem up. Each row gives height, radii,
 // and optional front/back and lateral offsets from the bone axis.
 function cut(b,c,rings,k=1,n=16){
  const a=P.length/3
  for(const [y,w,d=w,z=0,x=0] of rings){
   for(let i=0;i<n;i++){
    const t=i*turn/n
    vertex(b,x+w*curve(sin(t),k),y,z-d*curve(cos(t),k),c)
   }
  }
  const end=a+n*(rings.length-1)
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   for(let f=a;f<end;f+=n)indices.push(f+i,f+n+i,f+n+j,f+i,f+n+j,f+j)
   if(i>0&&i<n-1)indices.push(a,a+i,a+j,end,end+j,end+i)
  }
 }
 function band(b,c,y,w,d,h,z=0,k=1){
  cut(b,c,[[y,w,d,z],[y+h,w,d,z]],k)
 }
 const map=wardrobe(T)
 function print(b,rings,back,arc,k,left,top,w,h){
  if(!map)return
  const n=18,start=P.length/3
  for(const [y,rx,rz,z=0] of rings){
   const v=(y-rings[0][0])/(rings[rings.length-1][0]-rings[0][0])
   for(let j=0;j<=n;j++){
    const a=arc*(2*j/n-1),side=back?1:-1
    const t=curve(sin(a),k)
    const m=vertex(b,side*rx*t,y,z+side*rz*curve(cos(a),k),0xffffff,
     (left+w*(.5+.5*t/curve(sin(arc),k)))/1024,1-(top+(1-v)*h)/1024)
    if(j&&m>start+n)indices.push(m-n-2,m-n-1,m,m-n-2,m,m-1)
   }
  }
 }
 const hip=joint('Pelvis',null,0,.868),body=joint('Spine',hip,0,.016)
 const head=joint('Head',body,0,.54,-.018)
 cut(hip,navy,[[-.09,.181,.105],[-.046,.209,.133,.01],[.045,.19,.116]],.79)
 // Gray sweatshirt, knit bands and a green basketball jersey.
 cut(body,gray,[[-.073,.218,.149],[-.061,.222,.151],[.326,.213,.137],[.456,.188,.114],[.505,.113,.103]],.79)
 cut(body,green,[[-.04,.228,.158],[-.008,.236,.161],[.088,.222,.154],[.191,.213,.15],
  [.312,.228,.158],[.402,.247,.14],[.462,.208,.116],[.49,.128,.11]],.79,28)
 for(const [y,h,c] of [[-.043,.013,pine],[-.03,.011,cream],[-.019,.008,gold]])
  cut(body,c,[[y,.241,.166],[y+h,.241,.166]],.79,28)
 for(const s of [-1,1]){
  box(body,pine,s*.219,.173,0,.028,.304,.103,0,0,s*.016)
  box(body,gold,s*.233,.16,0,.005,.32,.016,0,0,s*.016)
  box(body,cream,s*.203,.009,.074,.009,.025,.043,0,s*-.42)
 }
 const fabric=[[.026,.236,.163],[.088,.227,.158],[.191,.219,.154],[.312,.234,.162],[.384,.25,.149]]
 print(body,fabric,true,.793,.79,1,1,510,510)
 print(body,fabric,false,.793,.79,513,1,510,510)
 // Hood folded across the shoulders, drawstrings and double collar.
 blob(body,shadow,0,.444,.074,.217,.063,.104)
 blob(body,gray,0,.472,.064,.219,.072,.113)
 blob(body,0xd4d7d5,0,.507,.069,.185,.039,.089)
 band(body,tan,.453,.094,.083,.134,-.007)
 band(body,pine,.459,.125,.124,.032)
 for(const s of [-1,1]){
  line(body,cream,[s*.156,.473,-.076],.01,[s*.086,.423,-.121],[0,.402,-.145])
  line(body,gray,[s*.132,.494,-.061],.025,[s*.087,.448,-.113],[0,.42,-.129])
  const y=.355+s*.012
  line(body,cream,[s*.085,.454,-.126],.004,[s*.091,.405,-.148],[s*.116,y,-.151])
  box(body,gold,s*.116,y,-.152,.008,.021,.008)
 }

 // Cheeks, cropped hair, red ears, heavy brows and an uneven grin.
 cut(head,skin,[[.028,.058,.071,-.035],[.068,.105,.105,-.021],[.139,.138,.134,-.008],
  [.222,.139,.145],[.291,.132,.136],[.325,.105,.118]],.87,24)
 blob(head,hair,0,.187,.084,.146,.144,.092)
 cut(head,beard,[[.012,.058,.061,-.039],[.026,.086,.093,-.03],[.06,.11,.118,-.018],
  [.092,.123,.122,-.015],[.127,.134,.112,-.009]],.83,24)
 blob(head,skin,0,.133,-.109,.09,.064,.035)
 const eyes=joint('Blink',head,0,.19,-.128),mouth=joint('Voice',head,0,.084,-.146)
 for(const s of [-1,1]){
  blob(head,tan,s*.14,.142,0,.028,.041,.026)
  blob(head,sun,s*.144,.146,-.011,.024,.034,.017)
  blob(head,0xad5541,s*.15,.144,-.025,.009,.017,.006)
  blob(head,hair,s*.126,.204,.018,.025,.067,.103,0,s*.04)
  blob(head,beard,s*.13,.141,-.045,.009,.042,.024,.1)
  blob(head,skin,s*.078,.137,-.101,.052,.032,.027,0,s*-.456)
  blob(head,tan,s*.055,.189,-.134,.039,.027,.012,0,s*-.3)
  blob(eyes,cream,s*.055,0,-.008,.035,.021,.013,0,s*-.26)
  blob(eyes,0x334034,s*.05,.001,-.018,.016,.018,.007)
  blob(eyes,ink,s*.05,.001,-.024,.01,.013,.004)
  blob(eyes,cream,s*.05-.004,.007,-.028,.004,.004,.002)
  line(head,hair,[s*.018,.214,-.147],.01,[s*.063,.228+s*.005,-.142],[s*.099,.221,-.12])
  line(head,hair,[s*.001,.112,-.15],.008,[s*.038,.108,-.14],[s*.053,.094,-.132])
  for(let i=0;i<3;i++)blob(head,beard,s*(.068+i*.009),.143+.005*sin(i*2),-.131+i*.004,.0026,.0026,.003)
  for(let i=0;i<5;i++)blob(head,hair,s*(.032+i*.011),.052+sin(i*6)*.006,-.14+i*.004,.003,.005,.004)
  for(let i=0;i<4;i++)blob(head,hair,s*(.025+i*.029),.127-.012*cos(i*1.7),.134-.003*i,.037,.036,.036)
 }
 blob(head,skin,0,.159,-.145,.024,.042,.022,-.31)
 blob(head,sun,0,.139,-.158,.03,.021,.026)
 blob(mouth,0x3c1820,0,0,.006,.047,.024,.011,0,0,-.1)
 blob(mouth,0xc0565b,0,-.012,-.002,.029,.01,.004)
 blob(mouth,cream,0,.009,-.003,.04,.009,.004,0,0,-.07)
 // Backwards snapback. The number patch and bent bill face the chase camera.
 cut(head,navy,[[.238,.153,.166,.011],[.275,.162,.175,.006],[.332,.15,.156,.009],
  [.369,.097,.103,.01],[.382,.025,.028,.01]],1,24)
 band(head,0x263753,.237,.158,.173,.021,.009)
 for(let j=0;j<6;j++){
  const a=(j+.5)*turn/6,x=sin(a),z=cos(a)
  line(head,0x35435c,[x*.16,.246,.01+z*.17],.0026,[x*.164,.278,.006+z*.176],
   [x*.151,.334,.009+z*.157],[x*.098,.37,.01+z*.104],[0,.386,.01])
  blob(head,ink,x*.143,.342,.01+z*.146,.008,.005,.009)
 }
 blob(head,red,0,.382,.01,.019,.011,.019)
 blob(head,hair,0,.252,-.161,.076,.05,.012)
 box(head,red,0,.245,-.175,.145,.022,.013)
 for(let i=-3;i<=3;i++)blob(head,ink,.015*i,.245,-.182,.0036,.0036,.002)
 box(head,0xf9d998,-.058,.246,-.183,.022,.02,.004)
 print(head,[[.258,.168,.181,.006],[.28,.168,.181,.006],[.331,.156,.163,.009],[.35,.134,.142,.01]],true,.82,1,0,513,510,253)
 for(let i=0;i<12;i++){
  const x=t=>(t/6-1),p=(i,j,k)=>{
   const m=x(i),arc=sqrt(max(0,1-m*m))
   return [m*.146,.255-.033*m*m+j*(.006-.011*m*m)-.011*k,.07+j*(.078+.131*arc)]
  }
  for(const [a,b,d,e,c] of [[0,2,4,6,red],[1,5,3,7,navy],[4,6,5,7,red]]){
   const v=h=>vertex(head,...p(i+(h>>1&1),h>>2,h&1),c)
   const A=v(a),B=v(b),D=v(d),E=v(e)
   indices.push(A,D,B,B,D,E)
  }
 }

 // Cutoff cargos, striped tube socks, laces and thick running shoes.
 const legs=[],arms=[]
 for(const s of [-1,1]){
  const thigh=joint('Thigh '+s,hip,s*.116)
  const shin=joint('Calf '+s,thigh,0,-.405),shoe=joint('Sneaker '+s,shin,0,-.413)
  legs.push({thigh,shin,shoe,s})
  cut(thigh,skin,[[-.452,.072,.07],[-.388,.082,.08],[-.251,.091,.094]])
  blob(thigh,skin,0,-.397,-.019,.08,.084,.076)
  cut(thigh,0x253248,[[-.345,.108,.115],[-.313,.111,.114],[-.13,.116,.133],[.022,.109,.12]],.76)
  band(thigh,navy,-.352,.111,.12,.029,0,.76)
  box(thigh,navy,s*.109,-.213,.005,.022,.144,.162)
  box(thigh,0x39465a,s*.122,-.167,.005,.02,.048,.17)
  box(thigh,shadow,s*.133,-.174,.005,.006,.009,.044)
  box(thigh,0x324055,0,-.157,.124,.131,.101,.012,.06)
  box(thigh,0x3c495c,0,-.104,.134,.137,.022,.014)
  cut(shin,skin,[[-.371,.049,.058],[-.236,.07,.079,.014],[-.147,.081,.092,.015],[0,.074,.069]])
  cut(shin,cream,[[-.413,.065,.068],[-.363,.057,.064],[-.329,.061,.069],[-.307,.06,.068],[-.182,.084,.093,.013]])
  for(const [y,w,c] of [[-.241,.077,green],[-.216,.081,gold],[-.193,.085,cream]])
   band(shin,c,y,w,w+.011,.012,.012)
  cut(shoe,gray,[[-.093,.078,.15,-.057],[-.081,.083,.165,-.065],[-.062,.083,.168,-.067]],.66)
  cut(shoe,cream,[[-.075,.085,.166,-.066],[-.043,.087,.168,-.068],[-.017,.081,.163,-.066],
   [.01,.077,.119,-.025],[.063,.074,.083]],.7)
  blob(shoe,gray,0,-.021,-.167,.08,.034,.063)
  blob(shoe,navy,0,.028,-.073,.068,.047,.061)
  box(shoe,green,0,.004,.082,.085,.074,.018)
  box(shoe,gold,0,.018,.093,.05,.012,.006)
  for(let i=0;i<4;i++)box(shoe,cream,0,.006+.018*i,-.148+.019*i,.102,.008,.01,-.33,0,.04*(i%2?1:-1))
  for(const side of [-1,1])for(let i=-1;i<=1;i++)
   box(shoe,i===0?gold:green,side*.08,-.011,-.006+i*.034,.014,.057,.014,.56)
  const upper=joint('Shoulder '+s,body,s*.244,.417)
  const fore=joint('Elbow '+s,upper,0,-.31),hand=joint('Palm '+s,fore,0,-.309)
  arms.push({upper,fore,hand,s})
  blob(upper,shadow,0,-.024,0,.107,.111,.117)
  cut(upper,gray,[[-.329,.083,.078],[-.286,.094,.092],[-.235,.086,.088],[-.12,.099,.105],[-.044,.106,.11],[.031,.089,.097]])
  for(const [y,h,c,w] of [[-.157,.044,green,.099],[-.143,.012,gold,.1],[-.103,.018,pine,.103],[-.061,.012,cream,.107]])
   band(upper,c,y,w,w+.007,h)
  blob(fore,gray,0,-.01,0,.086,.092,.087)
  cut(fore,gray,[[-.254,.057,.063],[-.199,.075,.076],[-.162,.072,.079],[-.143,.081,.085],[-.069,.083,.084],[0,.084,.082]])
  band(fore,shadow,-.264,.062,.063,.052)
  band(fore,tan,-.303,.047,.048,.045)
  if(s<0){
   band(fore,navy,-.267,.066,.067,.032)
   box(fore,ink,-.067,-.25,.006,.022,.047,.056)
   box(fore,0x83b5ba,-.08,-.25,.006,.006,.037,.043)
   blob(hand,skin,0,-.003,0,.046,.075,.063)
   blob(hand,sun,s*-.021,.006,-.042,.031,.044,.034)
   for(let i=0;i<4;i++)blob(hand,skin,0,-.05,-.033+i*.022,.036,.036,.016)
  }else{
   blob(hand,skin,.011,0,.005,.041,.061,.065)
   blob(hand,sun,-.025,.026,.022,.039,.026,.026,-.98)
   for(let i=0;i<4;i++)blob(hand,i%2?skin:sun,-.018,.031-.022*i,-.039,.044,.014,.021)
  }
 }

 const coffee=joint('Large regular',arms[1].hand,-.037,0,-.002)
 cut(coffee,0xc88246,[[-.074,.038],[.091,.055]])
 cut(coffee,cream,[[-.068,.039],[-.042,.043],[-.036,.043]])
 band(coffee,0xf56a19,-.045,.044,.044,.009)
 band(coffee,0xdd356f,-.056,.043,.043,.01)
 band(coffee,0xffe8d2,.024,.055,.055,.062)
 print(coffee,[[.027,.057,.057],[.084,.057,.057]],true,1.1,1,513,513,254,253)
 print(coffee,[[.027,.057,.057],[.084,.057,.057]],false,1.1,1,513,513,254,253)
 for(let i=0;i<6;i++)box(coffee,i%2?0xe9c38c:0xe4d7be,sin(i)*.028,.09,cos(i)*.028,.021,.019,.022,.24,i,.09)
 band(coffee,0xe8dfcf,.092,.059,.059,.011)
 band(coffee,0xfef0ec,.103,.053,.053,.007)
 line(coffee,0xfc6828,[0,.1,0],.005,[.012,.213,-.021])
 const mic=joint('Karaoke mic',arms[1].hand,-.028,0,0)
 cut(mic,ink,[[-.114,.012],[.106,.022],[.116,.021]])
 band(mic,gold,.071,.021,.021,.009)
 blob(mic,0x9899a4,0,.128,0,.039,.049,.039)
 band(mic,0x322d37,.122,.04,.04,.01)
 band(mic,0x525761,.106,.036,.036,.004)
 band(mic,0x525761,.147,.036,.036,.004)
 const keys=joint('Keys',hip,-.211,-.016,.084)
 for(let i=0;i<10;i++){
  const p=t=>[.022*sin(t*turn/10),.022*cos(t*turn/10)-.022,0]
  line(keys,0xe0e1df,p(i),.004,p(i+1))
 }
 box(keys,ink,-.009,-.07,0,.039,.061,.024,0,0,-.19)
 box(keys,0xb7b4b4,-.009,-.07,.013,.024,.019,.004,0,0,-.19)
 box(keys,gold,.03,-.068,.004,.012,.061,.008,0,0,.33)
 box(keys,gold,.037,-.094,.004,.021,.012,.008)
 if(pfd){
  // Cut-away shoulders so that the helmsman can reach the sheet.
  cut(body,0xe7501d,[[.031,.228,.172],[.07,.254,.202],[.338,.268,.211],[.423,.231,.19],[.464,.182,.15]],.793,28)
  for(let k of [-1,1]){
   box(body,0xe85722,k*.159,.446,-.003,.114,.13,.209,-.07,0,-k*.12)
   box(body,cream,k*.156,.379,-.17,.073,.079,.029,-.16)
   box(body,cream,k*.143,.38,.168,.07,.079,.027,.19)
  }
  box(body,0x2e2e3b,0,.039,-.204,.021,.487,.035)
  for(let y of [.127,.269]){
   cut(body,0x212231,[[y,.272,.214],[y+.041,.271,.218]],.793,28)
   box(body,ink,0,y+.019,-.218,.089,.054,.029)
   box(body,shadow,0,y+.024,-.238,.052,.018,.017)
  }
  for(let s of [-1,1])box(body,cream,.101*s,.343,.193,.141,.061,.042,0,s*.25)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(skinWeight,4))
 geo.setIndex(indices);geo.computeVertexNormals()
 const cloth=new T.MeshLambertMaterial({map,alphaTest:.42,vertexColors:true})
 const avatar=new T.SkinnedMesh(geo,cloth)
 avatar.name='Boston • Driver'
 avatar.receiveShadow=true
 avatar.userData.sunCaster=4
 avatar.frustumCulled=false
 avatar.add(hip);avatar.updateMatrixWorld(true)
 avatar.bind(new T.Skeleton(bones))
 root.add(avatar)
 const ground=new T.CircleGeometry(1,24).rotateX(-PI/2),shade=[]
 for(let i=0;i<ground.attributes.position.count;i++)shade.push(.04,.028,.05,i===0?.62:0)
 ground.setAttribute('color',new T.Float32BufferAttribute(shade,4))
 const contact=new T.Mesh(ground,new T.MeshBasicMaterial({vertexColors:true,transparent:true,
  depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
 contact.scale.set(.465,1,.52);contact.position.y=.018
 root.add(contact)

 // Solve the elbow or knee toward a chosen pole. The ankle stays planted
 // while the hips sink and rise. The full cup stays level at the wrist.
 const down=V(0,-1,0),delta=V(),pole=V(),knee=V(),inverse=new T.Quaternion()
 function reach(a,b,c,x,y,z,px,py,pz){
  const u=-b.position.y,v=-c.position.y
  delta.set(x,y,z)
  const dist=min(u+v-.0001,max(abs(u-v)+.0001,delta.length()))
  const along=(u*u-v*v+dist*dist)/(2*dist)
  delta.normalize()
  pole.set(px,py,pz).addScaledVector(delta,-pole.dot(delta)).normalize()
  knee.copy(delta).multiplyScalar(along).addScaledVector(pole,sqrt(max(0,u*u-along*along)))
  delta.multiplyScalar(dist).sub(knee).normalize()
  a.quaternion.setFromUnitVectors(down,knee.normalize())
  inverse.copy(a.quaternion).invert()
  b.quaternion.setFromUnitVectors(down,delta).premultiply(inverse)
  c.quaternion.copy(a.quaternion).multiply(b.quaternion).invert()
 }
 let time=0,phase=0,walk=0,run=0
 function animate(dt,speed=0,singing=false,songBeat=null){
  contact.visible=true;keys.scale.setScalar(1)
  dt=min(.1,max(0,dt));time+=dt
  const velocity=singing?0:min(abs(speed),6),ease=1-Math.exp(-15*dt)
  walk+=(min(1,velocity/.96)-walk)*ease
  run+=(min(1,max(0,(velocity-1.82)/2.6))-run)*ease
  const length=.311+.183*run
  const lifting=cos(phase)
  phase=(phase+min(14,velocity/max(.095,walk*length)*PI*.5)*dt)%turn
  const step=sin(phase)*walk,beat=(songBeat??time*1.86)*turn,pulse=singing?sin(beat):0
  const breath=.005*sin(time*2.12),sway=singing?.044*sin(beat*.5):.012*sin(time*1.54)+.023*cos(phase)*walk
  const bounce=-step*step*(.061+.074*run)-.035*run+.021*pulse
  hip.position.set(sway,.869+bounce+breath,0)
  body.rotation.set(-.014-.058*walk-.19*run+.045*pulse,
   singing?.22*sin(beat*.5):.124*step+.022*sin(time*1.85),sway*.77,'YXZ')
  head.rotation.set(.026+.17*run+.046*sin(time*2.73)+pulse*.078,
   singing?-.126*sin(beat*.5):.19*sin(time*.82)*cos(time*1.68)-.105*step,.04*sin(time*2.1))
  mouth.scale.y=singing?.45+.61*abs(sin(beat*1.45)+.55*sin(beat*2.51)):.31
  eyes.scale.y=1-.94*max(0,1-abs((time+1.5)%3.29-1.71)/.083)
  keys.rotation.set(.056+.48*step+.084*pulse,-.67-.31*step,.13*cos(phase*2)*walk+sway)
  coffee.scale.setScalar(singing?0:1)
  mic.scale.setScalar(singing?1:0)
  for(const {s,thigh,shin,shoe} of legs){
   const travel=step*s,air=max(0,cos(phase)*s)*walk
   const lift=air*air*(.109+.195*run),stride=length*travel
   const pitch=.34*travel*air-.55*air*run
   const clearance=abs(sin(pitch))*(pitch>0?.091:.221)
   reach(thigh,shin,shoe,s*(.019+.039*Number(singing))-sway,
    .093-hip.position.y+max(clearance,lift),.023*s*(1-walk)-stride,0,0,-1)
   shoe.quaternion.multiply(q.setFromEuler(rot.set(pitch,-s*.091,0)))
  }
  for(const {s,upper,fore,hand} of arms){
   if(s>0){
    if(singing){
     reach(upper,fore,hand,-.157,.157+.02*pulse,-.337,.68,-1,.12)
     hand.quaternion.multiply(q.setFromEuler(rot.set(.88,.08,.25)))
    }else{
     reach(upper,fore,hand,.079-.03*walk,-.259+.073*run+.046*step,-.328+.073*step,.71,-1,.24)
     hand.quaternion.multiply(inverse.copy(body.quaternion).invert())
    }
   }else if(singing){
    reach(upper,fore,hand,-.341,-.06+.325*sin(beat*.5),-.304+.039*pulse,-.6,-1,.25)
    hand.quaternion.multiply(q.setFromEuler(rot.set(1.42,0,-.61)))
   }else{
    const swing=-step*(.294+.152*run)-.084-.16*run
    reach(upper,fore,hand,-.088-.019*walk,-.582+.094*abs(step)+.211*run,swing,-.54,.07,1)
    hand.quaternion.multiply(q.setFromEuler(rot.set(.19-.48*step+.71*run,0,-.14)))
   }
  }
  // The swinging shoe touches down as its cosine changes sign. This
  // also works across phase wrap and the transition from a walk to a run.
  return velocity>.17&&lifting*cos(phase)<0?Math.sign(lifting):0
 }
 // The seated origin is at the cushion, hips nine centimetres above.
 // Reuse the walking limb solver, including a planted pair of feet or
 // opposite cranks, without scaling or flattening the driver.
 function sit(dt,{turn=0,heel=0,gaze=0,crank=null,sail=0,drive=false,rim=false,rowing=false,lean=0}={}){
  time+=dt
  contact.visible=false;keys.scale.setScalar(0);coffee.scale.setScalar(0);mic.scale.setScalar(0)
  hip.position.set(0,.092,0)
  body.rotation.set(-.12+lean+.01*sin(time*2.41),gaze*.22,-heel,'YXZ')
  head.rotation.set(.054+.016*sin(time*3),gaze+.054*sin(time),-.022*cos(time*1.71))
  mouth.scale.y=.3;eyes.scale.y=1-.91*max(0,1-abs((time+1.5)%3.29-1.71)/.083)
  for(const {s,thigh,shin,shoe} of legs){
   const cycle=crank!=null
   reach(thigh,shin,shoe,s*.052,-.298+(cycle?s*.151*cos(crank):0),-.356+(cycle?.149*s*sin(crank):drive?-.234:0),0,1,-.79)
   shoe.rotation.x+=cycle?.172*sin(crank)*s:0
  }
  for(const {s,upper,fore,hand} of arms){
   if(sail)reach(upper,fore,hand,-s*.18+sail*.109,-.22,sail*s===1?.316+turn*.248:-.403,s,-1,.24)
   else if(rowing)reach(upper,fore,hand,-s*.049,-.259,-.372+s*.102*turn,s,-1,.22)
   else if(rim)reach(upper,fore,hand,-s*.051,-.038+s*.134*turn,-.183-s*.061*turn,s,-1,.24)
   else if(drive)reach(upper,fore,hand,-s*.09,-.121+s*.139*turn,-.54,s,-1,.22)
   else reach(upper,fore,hand,-s*.08,-.283,-.389,s,-1,.25)
   hand.quaternion.multiply(q.setFromEuler(rot.set(1.21,0,s*.41)))
  }
 }
 animate(0)
 return {root,animate,sit}
}
