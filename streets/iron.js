import * as T from 'three'
import {press} from '../traffic/press.js'
import {nightMix} from '../nightState.js'
import {air} from '../atmosphere.js'

const {PI,sin,cos,pow}=Math,tau=2*PI
const iron=0x273134,black=0x1e2527,silver=0xb1b6b7,steel=0x737f85,satin=0x494f52
const zinc=0x818a8e,brass=0xae8249,ochre=0xb58b5f,timber=[0x886449,-1],bronze=0x293a37
export const sockets=[[-1.002,11.378],[0,11.838],[1.002,11.378],[-.148,7.121],[.148,6.868]]
// Positive 'coat' marks a light source. Negative marks wood grain.
// The same lamp is drawn at two levels of detail. The light center and
// profile stay put even when the bolts, conduit and finials disappear.
export function casting(style,fine){
 const {name,lamps}=style
 const P=press(false)
 const {pipe,block,sheet,oval}=P
 function collars(x,z,rings,metal=iron,n=fine?12:6){
  for(let j=1;j<rings.length;j++){
   const [a,b]=rings[j-1],[r,y,t]=rings[j]
   sheet(n,1,(u,v)=>{
    const w=a+v*(r-a)
    return [x+w*sin(tau*u),b+v*(y-b),z+w*cos(tau*u)]
   },t??metal)
  }
 }
 const bar=(x,z,y,Y,r,R=r,col=iron,n=fine?10:5,cap=false)=>pipe([x,y,z],[x,Y,z],r,col,n,R,cap)
 function arc(pt,r,ink=iron,n=8){
  let p=pt(0)
  for(let i=1;i<=n;i++){
   const q=pt(i/n)
   pipe(p,q,r,ink,5,r,false)
   p=q
  }
 }
 function scroll(Y,Z,w,h,s=1,depth=0){
  arc(t=>{
   const a=PI*t*2.306
   return [depth,Y+sin(a)*h*(1-.88*t),Z+s*w*cos(a)*(1-.88*t)]
  },.021,iron,14)
 }
 function footing(metal,tall=false){
  if(!fine){
   bar(0,0,-.203,1.126,tall?.17:.19,.118,metal)
   return
  }
  block(0,.016,0,.472,.152,.472,metal)
  const motif=[[.226,.081],[.229,.161],[.199,.186],[.199,.221],[.151,.272],[.111,.612],[.092,1.12],[.132,1.153],[.132,1.187],[.091,1.203]]
  collars(0,0,motif,metal)
  for(const s of [-1,1])for(const q of [-1,1])bar(s*.187,q*.187,.066,.138,.019,.018,steel,6,true)
  for(let i=0;i<9;i++){
   const a=i*tau/9
   pipe([.144*sin(a),.281,.144*cos(a)],[.099*sin(a),1.123,.099*cos(a)],.014,metal,5,.009,false)
  }
  block(0,.706,.12,.094,.242,.036,black)
  block(0,.706,.139,.082,.227,.011,metal)
  for(const y of [.61,.801])block(0,y,.147,.017,.016,.003,zinc)
 }
 function cap(x,y,z,r=1){
  if(!fine){bar(x,z,y,y+.134*r,.092*r,.033*r,iron);return}
  collars(x,z,[[.128,0],[.095,.041],[.072,.123],[.094,.167],[.063,.202],[.011,.241]].map(([w,v])=>[w*r,y+v*r]))
 }
 function shaft(metal,height,fluted=false){
  bar(0,0,-.173,height,fluted?.106:.131,.071,metal)
  footing(metal)
  if(!fine)return
  for(const y of [.876,height-.37,height-.147])bar(0,0,y,y+.046,.098,.098,metal,12,true)
  if(fluted){
   for(let j=0;j<8;j++){
    const a=j*PI/4
    pipe([sin(a)*.089,1.196,cos(a)*.089],[sin(a)*.069,height-.365,cos(a)*.069],.013,metal,5,.009,false)
   }
  }
 }
 function acorn([x,y,z,color],wide){
  const glass=[color,2.164]
  const size=wide?1.039:.895
  if(!fine){
   oval(x,y,z,.233*size,.301*size,.233*size,glass,7,4)
   bar(x,z,y+.168*size,y+.414*size,.221*size,.034*size,black)
   bar(x,z,y-.401*size,y-.219*size,.081*size,.168*size,iron)
   return
  }
  const rings=arr=>collars(x,z,arr.map(([r,h,c])=>[r*size,y+h*size,c]),iron,12)
  rings([[.061,-.494],[.088,-.434],[.106,-.429],[.113,-.377],[.147,-.331],[.154,-.302],
   [.136,-.269],[.163,-.221,glass],[.214,-.158,glass],[.241,-.046,glass],[.233,.105,glass],
   [.209,.168,glass],[.183,.206,glass],[.204,.222],[.207,.252],[.177,.268],[.126,.279],
   [.142,.305],[.104,.339],[.074,.388],[.05,.394],[.043,.438],[.016,.499]])
  oval(x,y+size*.436,z,.057,.079,.057,iron,8,5)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   const side=(u,v)=>[x+u*size*sin(a),y+v*size,z+u*size*cos(a)]
   pipe(side(.093,-.409),side(.164,-.248),.014,satin,4,.006,false)
   pipe(side(.121,.308),side(.051,.403),.013,satin,4,.004,false)
  }
 }
 function postTop(){
  const twin=name==='double',h=lamps[0][1]
  shaft(iron,twin?h-.514:h-.337,true)
  for(const lens of lamps)acorn(lens,twin)
  if(twin){
   pipe([0,h-.518,-.634],[0,h-.518,.634],.064,iron,6)
   cap(0,h-.538,0,.774)
   for(const s of [-1,1]){
    bar(0,s*.634,h-.602,h-.271,.048,.059)
    pipe([0,h-1.182,0],[0,h-.52,s*.597],.052,iron,6)
    if(fine){
     scroll(h-.639,.315*s,.152,.153,s)
     scroll(h-.909,.209*s,.139,.131,s)
     arc(t=>[0,h-1.307+.732*pow(t,.552),s*.635*t*t],.029,satin)
     bar(0,s*.634,h-.635,h-.57,.061,.043,brass,7,true)
    }
   }
  }
 }


 function streetLantern(){
  const gas=name==='gas'
  const [,y,,color]=lamps[0]
  const glass=[color,gas?1.597:1.763]
  shaft(gas?black:bronze,y-.312,true)
  if(gas){
   bar(0,0,y-.379,y-.276,.083,.167,black)
   if(fine){
    // Original round top gas lantern with a skirt, crown vents, ladder
    // rest, ceramic burner and four bright mantles inside smoked glass.
    pipe([-.367,y-.595,0],[.367,y-.595,0],.024,iron,8)
    for(const s of [-1,1])oval(.367*s,y-.595,0,.037,.037,.037,iron,7,4)
    collars(0,0,[[.083,y-.399],[.117,y-.318],[.15,y-.307],[.202,y-.284],[.204,y-.259]],black)
    for(const s of [-1,1])for(const r of [-1,1]){
     const x=s*.164,z=r*.057
     bar(x,z,y-.272,y+.262,.014,.013,black,5)
     bar(x*.554,z,y-.103,y+.076,.024,.031,[color,4.8],6,true)
    }
    for(let j=0;j<9;j++){
     const a=j*tau/9
     bar(.187*sin(a),.187*cos(a),y+.187,y+.247,.027,.019,brass,5)
    }
    collars(0,0,[[.244,y+.211],[.244,y+.25],[.209,y+.261,satin],[.137,y+.413],[.149,y+.421],
     [.139,y+.447],[.073,y+.457],[.061,y+.546],[.176,y+.567],[.054,y+.603],[.003,y+.653]],black,12)
   }else bar(0,0,y+.231,y+.584,.234,.043,iron)
   collars(0,0,[[.123,y-.29],[.19,y-.21],[.192,y+.21],[.205,y+.249]],glass)
  }else{
   collars(0,0,[[.153,y-.317],[.198,y-.243],[.311,y+.206,glass],
    [.335,y+.206],[.335,y+.247],[.094,y+.561]],black,6)
   cap(0,y+.53,0,.717)
   for(let i=0;i<6;i++){
    const a=i*PI/3
    pipe([.191*sin(a),y-.273,.191*cos(a)],[.317*sin(a),y+.232,.317*cos(a)],fine?.023:.024,iron,4,.02,false)
   }
   if(fine){
    collars(0,0,[[.065,y-.466],[.114,y-.391],[.177,y-.366],[.173,y-.293],[.209,y-.279]],bronze,6)
    bar(0,0,y+.185,y+.216,.341,.338,satin,6)
   }
  }
 }
 function pendant(){
  const small=name==='hook'
  const y=lamps[0][1],h=small?y+.729:y+.925
  shaft(iron,h+.081)
  cap(0,h+.02,0,small?.771:1.135)
  for(const [x,,z,color]of lamps){
   if(small){
    arc(t=>[0,h-.529+.602*sin(PI*t),z*t],.049,iron,fine?11:5)
   }else{
    pipe([0,h,0],[0,h,z+.071*Math.sign(z)],.044,black,7)
    pipe([0,h-1.186,0],[0,h,z*.661],.034,iron,6)
    bar(x,z,y+.291,h+.074,.037,.034,black,7)
    if(fine){
     const s=Math.sign(z)
     arc(t=>[0,h-1.254+1.218*sin(t*1.569),s*1.454*(1-cos(t*1.569))],.031,satin,11)
     scroll(h-.227,s*.378,.271,.221,s)
     scroll(h-.639,s*.21,.145,.176,s)
     for(const H of [h-1.209,h-.067,h+.048])bar(0,0,H,H+.092,.114,.116,black,9,true)
     cap(x,h+.048,z,.535)
    }
   }
   const shade=[color,2.798]
   if(fine){
    collars(x,z,[[0,y-.154],[.152,y-.123,shade],[.206,y-.056,shade],[.244,y+.046,shade],[.308,y+.062],
     [.309,y+.107],[.227,y+.134],[.183,y+.231],[.178,y+.317],[.119,y+.32],[.122,y+.386],[.066,y+.48],
     [.069,y+.521],[.041,y+.579]],iron)
   }else{
    oval(x,y,z,.236,.15,.236,shade,7,3)
    bar(x,z,y+.022,y+.396,.298,.081,iron,7)
   }
  }
 }


 function disk(){
  const color=lamps[0][3]
  const y=lamps[0][1]
  shaft(black,y-.163)
  bar(0,0,y-.277,y+.082,.116,.136,[color,1.692],fine?12:7,true)
  bar(0,0,y+.089,y+.134,.396,.176,satin,fine?15:7,true)
  if(fine){
   bar(0,0,y+.139,y+.252,.137,.084,black)
   for(const s of [-1,1])arc(t=>[s*.121,y+.076+.279*sin(PI*t),.171*cos(PI*t)],.013)
   collars(0,0,[[.088,y-.463],[.116,y-.405],[.104,y-.344],[.133,y-.279]],black)
  }
 }
 function metalMast(){
  const brown=name==='boxes'||name==='box',shell=brown?0x54463a:0x33393b
  const y=lamps[0][1]
  if(brown){
   block(0,y/2,0,.199,y+.496,.197,shell)
   block(0,.126,0,.381,.337,.371,black)
  }else shaft(shell,y+.246)
  for(const [,h,z,color]of lamps){
   const dir=Math.sign(z)
   const len=brown?.633:.547
   pipe([0,h+.137,0],[0,h+.137,z-dir*.201],.052,shell,6)
   block(0,h+.121,z,brown?.539:.361,brown?.237:.158,len,shell)
   block(0,h,z,brown?.459:.293,.048,len-.067,[color,3.14])
   if(fine){
    if(brown)block(0,h+.19,z*.5,.094,.089,Math.abs(z),shell)
    else bar(0,0,h+.019,h+.228,.099,.102,shell)
    block(0,h+.236,z-dir*.096,.086,.078,.126,silver)
    for(let j=0;j<7;j++)block(0,h+.194,z+(.429-.137*j)*len,.251,.047,.024,satin)
    for(const s of [-1,1])block(.142*s,h-.023,z,.029,.041,.448,shell)
   }
  }
 }
 function head(lamp,mount,street=false){
  const [,h,z,color]=lamp,sg=Math.sign(z)
  const Y=street?h-.644:h-1.104,joint=street?1.226:1.734
  const end=[0,h+.107,z-.257*sg]
  pipe([0,Y,0],[0,h+.083,sg*joint],.047,mount,6,.041)
  pipe([0,h+.083,sg*joint],end,.043,mount,6,.042)
  if(!street){
   pipe([0,Y-.451,0],[0,h+.083,sg*joint],.029,mount,5)
   if(fine)pipe([0,Y-.19,sg*.216],[0,Y+.191,sg*.216],.021,mount,5)
  }
  const lens=[color,3.36]
  if(!fine){
   block(0,h+.117,z,.381,.183,.773,mount)
   block(0,h,z,.289,.069,.577,lens)
   return
  }
  for(const y of [Y,Y-.429])bar(0,0,y-.044,y+.066,.151,.151,satin,9,true)
  // Tapered die-cast driver enclosure and sealed diode dish, facing down.
  sheet(15,6,(t,v)=>{
   const a=tau*t,y=sin((v-.5)*PI),r=.004+cos((v-.5)*PI)
   return [.229*sin(a)*r*(.913+.134*cos(a)*sg),h+.121+.121*y,z+.473*cos(a)*r]
  },mount)
  block(0,h+.062,z-.219*sg,.314,.102,.396,zinc)
  block(0,h+.018,z+.061*sg,.361,.063,.475,satin)
  block(0,h-.014,z+.048*sg,.292,.038,.412,lens)
  for(let j=0;j<6;j++)block(0,h-.034,z+sg*(.067*j-.124),.288,.007,.008,steel)
  bar(0,z-.133*sg,h+.197,h+.284,.054,.059,steel,8,true)
  bar(0,z-.133*sg,h+.281,h+.317,.049,.043,0x505865,8,true)
 }
 function single(){
  const dark=name==='avenue',y=lamps[0][1],z=lamps[0][2]
  const metal=dark?0x3d4750:0x868e92
  bar(0,0,-.244,y+.16,.124,.067,metal,fine?11:6,true)
  if(fine){
   block(0,.047,0,.413,.23,.409,metal)
   bar(0,0,.127,.637,.181,.124,satin,10,true)
   block(0,.585,.142,.147,.357,.025,zinc)
   block(.097,1.841,0,.061,.109,.113,brass)
   for(const s of [-.148,.148])for(const a of [-.148,.148])bar(a,s,.047,.259,.021,.021,satin,6,true)
  }
  if(dark){
   const y=lamps[0][1]
   arc(t=>[0,y-.647+.788*sin(PI*t/2),z*(1-cos(PI*t/2))],.058,metal,fine?12:6)
   pipe([0,y-.281,0],[0,y+.082,z],.019,black,5)
   block(0,y+.083,z,.448,.163,.768,metal)
   block(0,y-.022,z,.357,.047,.691,[lamps[0][3],3.33])
  }else for(const l of lamps)head(l,silver,name==='street')
 }

 function service(){
  // Half lap, branch and brace irons, earth straps and two sets of
  // insulators. All five cable centers depend on these seat heights.
  bar(0,0,-.25,11.645,.173,.11,timber,fine?13:7,true)
  block(0,11,0,.156,.171,2.514,timber)
  for(const s of [-1,1]){
   pipe([0,10.127,s*.073],[0,11,.791*s],.031,steel,4)
   if(fine)block(.066,10.992,s*1.18,.039,.119,.066,steel)
  }
  for(const [i,[z,y]] of sockets.entries()){
   const high=i<3
   const base=high?i===1?11.59:11.061:y-.128
   if(!high)block(0,y-.088,z,.133,.153,.219,satin)
   bar(0,z,base,y,.041,.034,satin,6,true)
   if(fine){
    for(let j=0;j<(high?3:2);j++){
     const h=y-.061*j
     bar(0,z,h-.072,h,.094,.057,high?0x506d6f:0x302c25,8,true)
    }
    bar(0,z,y,y+.043,.063,.054,steel,7,true)
   }else if(high)bar(0,z,y-.182,y+.024,.081,.071,0x506d6f)
  }
  if(fine){
   for(const y of [2.238,5.9,7.328,8.096,10.234]){
    const r=.172-.0053*y+.005
    bar(0,0,y,y+.023,r,r,steel,10,true)
   }
   pipe([-.163,.01,0],[-.103,11.36,0],.011,0x493528,5)
   // Yellow utility ID stamp with black block digits.
   block(0,2.133,.16,.129,.104,.013,0xe5ae44)
   for(let i=-2;i<=2;i++)block(.021*i,2.133,.168,.015,.054,.002,satin)
   block(.162,1.83,0,.016,.173,.081,0xc1beb2)
   block(.171,1.83,0,.005,.091,.047,0x393229)
   // Slack loop and spliced service drop under the main.
   arc(t=>[-.177,6.771+.319*cos(tau*t*1.971),.489*sin(tau*t*1.971)],.019,black,25)
   pipe([-.171,6.377,-.271],[-.171,6.377,.219],.061,black,7)
   for(const y of [6.699,6.896])block(-.112,y,.011,.159,.026,.934,steel)
  }
  if(name.startsWith('transformer')){
   for(const h of [8.47,9.37])block(0,h,-.213,.341,.114,.422,steel)
   const z=-.449
   bar(0,z,8.426,9.449,.333,.333,0xadb3af,fine?16:7,true)
   bar(0,z,9.423,9.528,.37,.356,steel,fine?16:7,true)
   if(fine){
    bar(0,z,8.42,8.488,.351,.346,silver,16,true)
    block(-.007,8.943,-.788,.238,.192,.033,0x595e62)
    block(-.006,8.954,-.808,.206,.067,.012,0xe2ddd3)
    for(const s of [-1,1]){
     for(let k=0;k<5;k++){
      const y=9.521+k*.062
      bar(.166*s,z,y,y+.063,.07,.044,0x5b4840,7,true)
     }
     bar(.166*s,z,9.793,9.886,.023,.026,brass,6,true)
     arc(t=>[.166*s+.458*s*sin(t*PI),9.88+1.501*t,z*(1-t)+s*t],.013,black,12)
     arc(t=>[.114*s+.238*s*sin(t*PI),9.873-2.751*t,z*(1-t)-t*.15],.017,black,13)
    }
   }
  }
  if(lamps.length)head(lamps[0],silver)
 }
 function pearls(){
  shaft(black,4.08,true)
  cap(0,4.078,0,.87)
  for(const [x,y,z,color]of lamps){
   const metal=iron
   const s=Math.sign(x)
   pipe([0,4.018,0],[x,4.018,0],.048,metal,6)
   bar(x,0,3.944,4.467,.071,.093,metal,7)
   arc(t=>[x*sin(t*PI*.5),3.382+.634*t,0],.029,metal,fine?10:5)
   oval(x,y,z,.286,.292,.286,[color,1.992],fine?15:8,fine?9:5)
   if(fine){
    collars(x,0,[[.07,4.09],[.083,4.211],[.136,4.26],[.123,4.31],[.167,4.396],[.154,4.427]])
    arc(t=>[x*(1-.517*t),4.042+.169*sin(t*1.1*PI),0],.019,satin)
    arc(t=>[s*(.337+.226*(1-t)*cos(PI*2*t)),3.851+.161*(1-t)*sin(PI*2*t),0],.02,iron,12)
   }
  }
 }
 if(style.timber)service()
 else if(['acorn','double','gardens'].includes(name))postTop()
 else if(['gas','torch'].includes(name))streetLantern()
 else if(['pendant','boulevard','hook'].includes(name))pendant()
 else if(name==='pearls')pearls()
 else if(name==='disk')disk()
 else if(['black','selux','box','boxes'].includes(name))metalMast()
 else single()
 const geom=P.finish()
 const c=geom.attributes.color
 const finish=new T.BufferAttribute(new Float32Array(c.count),1)
 const colors=new T.BufferAttribute(new Float32Array(3*c.count),3)
 for(let i=0;i<c.count;i++){
  colors.setXYZ(i,c.getX(i),c.getY(i),c.getZ(i))
  finish.setX(i,c.getW(i))
 }
 geom.setAttribute('color',colors)
 geom.setAttribute('lampCoat',finish)
 geom.name=(fine?'Close ':'Distant ')+name
 return geom
}

// Keep the light out of the lower post at night. Darken the foot
// slightly, then use low grazing highlights for rain-darkened iron.
export function ironwork(){
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:29,specular:0x303334,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'cast-lamps'
 mat.onBeforeCompile=s=>{
  s.uniforms.lampPower=nightMix
  s.uniforms.wetIron=air.bdRain
  const common='varying vec4 fitting;\n'
  s.vertexShader=common+'attribute float lampCoat;\n'+s.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   fitting=vec4(position,lampCoat);
   vColor.rgb*=mix(.599,1.,smoothstep(-.032,.181,position.y));`)
  s.fragmentShader=common+'uniform float lampPower,wetIron;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    if(fitting.w<-.5){
     vec3 v=fitting.xyz;
     float knots=sin(23.1*v.x+17.*v.z+v.y*2.)*.015;
     vec2 uv=vec2(v.x+.768*v.z+knots*.37,v.y)*vec2(387.,3.1);
     float fade=1.-smoothstep(1.,18.,fwidth(uv.x));
     float tooth=fract(sin(dot(floor(uv),vec2(8.73,50.37)))*5179.32);
     float grain=sin(uv.x*.36+.94*sin(uv.y*3.11)+uv.y*.71);
     diffuseColor.rgb*=1.+fade*(.34*(tooth-.5)+.124*grain);
     diffuseColor.rgb*=.87+.13*smoothstep(.37,2.1,v.y);
    }else if(fitting.w==0.)diffuseColor.rgb*=1.-wetIron*.21;
   `)
   .replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=max(0.,fitting.w)*lampPower*diffuseColor.rgb;
   `)
   .replace('#include <specularmap_fragment>',`
    #include <specularmap_fragment>
    specularStrength*=fitting.w<-.5?.189:1.+wetIron*2.7;
   `)
 }
 return mat
}
