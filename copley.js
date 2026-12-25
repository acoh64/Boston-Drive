import * as T from 'three'
import {batch} from './architectural.js'
import {stoneArt,stonework,iron,granite} from './stonework.js'
import {site,bench,areaDetail} from './publicWorks.js'
import {ink,rect} from './panels.js'
import {trinity,oldSouth} from './copleyChurches.js'
import {library} from './copleyLibrary.js'
import {air} from './atmosphere.js'
import {nightMix} from './nightState.js'
import {finishStrips,finishPaint} from './shops/finishLine.js'
import {finishPatios} from './shops/finishBlock.js'
import {exeterBays} from './shops/exeter.js'
import {approachLots} from './shops/backBay.js'

const {cos,sin,PI}=Math
const angle=Math.atan2(-64.4,176.2)
const brass=0xa38250
export function squareLots(data,blocks){
 if(!blocks.length)return
 approachLots(data.buildings)
 // 500 Boylston. The pre-renovation survey bridges the open court
 // with the old colonnade. Trace the granite returns behind it.
 const p=data.buildings[58212]?.p
 if(p?.length===132&&p[93][0]===56.1){
  const c=176.2/Math.hypot(176.2,64.4),s=-64.4/Math.hypot(176.2,64.4)
  const court=[[255,28.5],[258.5,28.5],[260.6,29.27],[262.3,31.03],[264.1,33.8],
   [264.72,36.74],[264.68,39.68],[263.83,42.6],[262,45.06],[260.1,46.5],[257.72,47.14],
   [255.1,47.36],[247.66,47.84],[239,47.73],[231.2,47.58],[227.31,47.11],[225.29,46],
   [222.95,43.6],[221.59,39.83],[221.7,36.1],[222.74,32.91],[224.88,29.9],[227.31,28.61],[231.5,28.5],[231.5,27.11]]
  p.splice(94,5,...court.map(([x,z])=>[-192.8+c*x-s*z,434.4+s*x+c*z]))
 }
 // The survey outline includes the transportation building's cantilevered
 // office floors. Let the player walk beneath them along Park Plaza.
 const edge=data.buildings[58186]?.p
 if(edge?.length===96&&edge[0][0]===735.7){
  const c=Math.cos(1.28),s=Math.sin(1.28)
  edge.splice(81,7,...[[81.13,-11.348],[90.709,-11.228],[90.71,-17.118],[106.501,-17.118],
    [106.501,-11.021],[122.75,-11.432],[122.75,-14.696],[148.489,-14.696],[148.49,-11.679]]
   .map(([x,z])=>[620+c*x-s*z,166+s*x+c*z]))
 }
 // These small map outlines are the church porch and two subway entrances.
 // Keep them as solids and replace their generic shops with the ironwork.
 for(const id of [17356,8534])data.buildings[id].handBuilt=true
 // Change the collision shape under the filling-station canopy. The two
 // end islands have low posts. Keep the centre one in the footprint index.
 const b=data.buildings[61757]
 if(b) b.p=[[-.743,-4],[-.743,4],[.743,4],[.743,-4]].map(([dx,dz])=>{
  const x=206.598+dx,z=25.461+dz
  return [-1878+Math.cos(angle)*x-Math.sin(angle)*z,1048+Math.sin(angle)*x+Math.cos(angle)*z]
 })
 for(const block of blocks){
  block.rows=block.rows.filter(r=>{
   if(r.id!==67178&&r.id!==71121&&r.id!==70962&&r.id!==61757)return true
   block.nv-=r.nv;block.facets-=r.nf
   return false
  })
 }
}
function entrances(B,S,art){
 const {curve,ring}=stonework(B,art)
 const plaque=art.lights.plate('inbound',412,96,(c,w,h)=>{
  rect(c,0,0,w,h,'#efeedc');rect(c,0,0,w,h-23,'#117751')
  ink(c,'COPLEY',w/2,39,61,w-38)
  ink(c,'GREEN LINE    •    INBOUND',w/2,84,17,w-9,'#202627')
 })
 const disc=art.lights.plate('mbta',106,106,(c,w,h)=>{
  c.beginPath();c.arc(53,53,51,0,2*PI);c.fillStyle='#171717';c.fill()
  c.beginPath();c.arc(53,53,44,0,2*PI);c.fillStyle='#fffefa';c.fill()
  rect(c,20,23,66,14,'#191919');rect(c,46,32,14,54,'#191919')
 })
 const sign=art.lights.plate('outbound',426,87,(c,w,h)=>{
  rect(c,0,0,w,h,'#181c20');rect(c,0,0,w,17,'#098355')
  ink(c,'Copley',35,51,46,298,'#fff','bold','left')
  ink(c,'OUTBOUND',306,52,21,175)
 })
 const f=S.ground(-63.8,10.77,-1,0)
 const tint=0x25302e,edge=0x444843
 f.panel(0,.09,-3.13,4.42,2.817,0x232626)
 for(let i=0;i<7;i++)f.block(0,.11+i*.206,-2.943,.048+4,.054,.12,tint)
 f.block(0,-.066,-1.53,4.21,.114,3.363,0x383531)
 f.block(0,.036,.137,4.24,.016,.113,0xe6ac3e)
 for(const side of [-1,1]){
  const x=side*2.21
  f.block(x,-.11,-1.596,.41,.589,3.733,granite,4)
  f.beam([side*1.392,.906,-.2],[side*1.392,-.256,-2.601],.039,brass)
  for(const d of [-.02,-1.879,-3.34]){
   f.block(x,.287,d,.224,3.264,.257,tint)
   f.lathe(x,d,[[.172,3.4],[.246,3.626],[.153,3.882],[.037,4.16]],tint,8)
  }
  for(let i=0;i<17;i++)f.block(x,.488,-.219-i*.185,.034,2.774,.034,tint)
  for(const y of [.72,1.348,2.841,3.184,3.34])f.block(x,y,-1.662,.124,.078,3.445,tint)
  for(let j=0;j<17;j++){
   ring(f,x+side*.023,.778+j*.141,.136,.092,.022,edge,11)
  }
  f.block(x-.17*side,.458,.032,.539,2.744,.144,tint)
  S.post(-63.8-x,11,.263)
 }
 for(const z of [-3.273,-1.62,0]){
  curve(f,0,1.506,z,2.343,.108,tint,{depth:.16,steps:22})
  f.block(0,3.16,z,4.871,.221,.273,tint)
 }
 for(let j=0;j<14;j++){
  const top=(i,d)=>f.p(2.383*cos(.712+i*.12268),1.521+2.394*sin(.712+i*.12268),d)
  B.poly([top(j,-3.53),top(j,1.01),top(j+1,1.01),top(j+1,-3.53)],edge)
 }
 for(let x=-1.74;x<1.9;x+=.291)f.block(x,2.974,.127,.043,.524,.125,tint)
 f.block(0,3.433,.206,4.381,.088,.344,tint)
 plaque(f,0,2.695,.287,3.19,.687)
 f.lathe(0,-.77,[[.099,3.872],[.088,4.311],[.218,4.523],[.019,4.926]],tint,8)
 for(const x of [-1.354,-.674,0,.674,1.354])ring(f,x,3.657,.167,.119,.033,tint,14)
 for(const [x,z,u,v,w,l] of [[-74.18,13.5,-1,0,2.85,2.72],[-12.5,-17.809,1,0,4.148,11.12],[6.59,-25.03,0,1,4.413,7.185]]){
  const p=S.ground(x,z,u,v)
  p.block(0,-.2,-l*.5,w,.442,l,0x6e6f67)
  p.block(0,.176,-l*.5,w-.157,2.407,l-.15,0x759297,11)
  for(const side of [-1,1]){
   for(let j=0;j<=5;j++)p.block(side*w*.5,0,-l*j/5,.105,2.883,.12,edge)
   p.block(side*w*.501,1.207,-l*.5,.072,.113,l,edge)
   p.block(side*w*.501,2.251,-l*.5,.159,.22,l,edge)
  }
  p.block(0,2.773,-l*.5,w+.443,.163,l+.317,tint)
  p.block(0,2.389,.054,w+.309,.461,.3,tint)
  sign(p,0,2.302,.218,w*.944,.554)
  p.block(0,2.819,0,.123,.876,.094,edge)
  disc(p,0,3.338,.141,1.069,1.069)
  for(let k=0;k<=2;k++)p.block(-w*.5+k*w*.5,.091,0,.116,2.448,.092,edge)
  S.post(x,z,1.436)
 }
}
function kiosk(B,S,art){
 const x=19.877,z=22.318
 const f=S.ground(x,z),trim=0x898579
 const barker=art.lights.plate('arts',432,97,(c,w,h)=>{
  rect(c,0,0,w,h,'#e8e3ce')
  ink(c,'BosTix',w/2,51,76,w-40,'#922d2b','italic bold')
  rect(c,0,0,w,6,'#32352c');rect(c,0,h-6,w,6,'#32352c')
 })
 f.lathe(0,0,[[3.309,-.285],[3.298,.829],[2.952,.966],[2.944,3.746,0x637f84,11],
  [3.127,3.893],[3.84,4.098],[3.77,4.245],[.687,5.793,0x566963],[.675,6.205],[.071,6.664]],trim,8)
 for(let i=0;i<8;i++){
  const a=(i+.5)*PI/4,u=cos(a),v=sin(a)
  const p=S.ground(x-2.767*v,z+2.767*u,u,v)
  p.block(0,.897,.172,2.55,.153,.39,granite)
  p.block(-1.163,.856,.09,.163,3.136,.312,0x4d514c)
  p.block(0,1.164,.079,.07,2.214,.221,trim)
  if(i%2===0)barker(p,0,2.851,.144,2.314,.589)
  else{
   for(let k=0;k<3;k++){
    const q=k*.68-.714
    p.panel(q,1.261,.139,.615,1.116,[0xb65937,0x37554c,0xd4a852][k])
    for(let j=0;j<3;j++)p.panel(q,1.482+j*.132,.159,.414,.045,0xffefd5)
    p.panel(q,2.063,.154,.508,.189,0x272737)
   }
  }
 }
 S.post(x,z,3.047)
}

function courseLine(g,S,art,scene){
 const stroke=art.textures.plate('finish-line',1518,288,finishPaint)
 for(const [points,l,r] of finishStrips(g,S))stroke.strip(points,l,r)
 // Two small memorial installations on the north sidewalk. The two sites
 // remain clear of decorative props and all competition targets.
 for(const [x,count]of [[-131.94,1],[-318.78,2]]){
  const f=S.ground(x,-8.294)
  f.lathe(0,0,[[1.985,-.062],[1.984,.061],[.02,.061]],0x82745e,28)
  for(let i=0;i<count;i++){
   const q=(i-(count-1)*.5)*.806
   f.lathe(q,0,[[.387,.035],[.394,.753],[.323,1.638-i*.316],[.048,1.703-i*.315]],0x80776b,6,4)
   f.block(q,.1,.356,.315,1.221-i*.326,.038,0xa69e8f,5)
   S.post(x+q,-8.294,.33)
  }
  for(let i=0;i<4;i++){
   const a=.64+i*PI/2,X=1.556*cos(a),Z=1.349*sin(a),h=4.613+(i%3)*.63
   f.lathe(X,Z,[[.128,0],[.128,.246],[.067,h*.395],[.048,h-.271,0xffddb0,16],[.01,h]],0x614936,10)
   f.beam([X+.046,1.119,Z],[X+.047,h-.239,Z],.022,0x825f40)
  }
  S.light(scene,x,-8.294,3.19,0xffe4ad,.613)
  for(const d of [-3.38,3.38])S.tree(x+d,-8.283,.706,0xacad83)
 }
}
function square(B,S,art,scene){
 const {surface,path,ground,tree,post,light,line}=S
 const walk=0xdbc8ae,granite=0xbaa994,brick=0xae6950
 surface([[9,35],[66,48],[59,69],[29,71],[17,75],[10,73]],walk,5,.006,4.84)
 surface([[10,14],[18,10],[41,10],[22,29],[10,30]],brick,2,.006)
 surface([[20,27],[40,17],[70,37],[65,49],[20,37]],0xb2a591,4,.019)
 surface([[21,28],[41,19],[68,37],[64,47],[21,36]],0xc8b69e,5,.16)
 for(const [x,z,X,Z]of [[19,37,65,49],[65,49,70,36],[70,36,40,16],[40,16,19,27],[19,27,19,37]]){
  line(x,z,X,Z,.654,.391,-.033,granite,4)
  line(x,z,X,Z,.733,.089,.345,0xd4bca2)
 }
 path(14,77,171,11.734,5.13,walk,5,.036)
 path(28,74,13,14,4.2,walk,5,.033)
 path(11,79,17,79,9.823,walk,5,.018)
 path(11.5,11.2,168.3,11.2,5.694,0xad6451,2,.021)
 path(14,10.64,169,10.64,2.21,0xdac3a9,5,.029)
 path(24,71,65,70,4.428,walk,5,.024)
 path(63,70,101,74.8,4.299,walk,5,.024)
 path(75,14,60,74,2.87,walk,5,.026)
 path(41.427,15.5,102.8,54.176,3.459,walk,5,.031)
 path(102,47.1,102,82.3,3.298,brick,2,.024)
 path(101.5,47.388,170.05,13.9,3.234,brick,2,.024)
 surface([[73.49,13.606],[108.58,13.8],[106.24,34.24],[99.14,40.69],[82.33,40.33],[75.39,34.613]],0xc8af95,5,.036)
 for(let i=0;i<23;i++){
  if(i===9||i===12||i===13)continue
  tree(26+i*6.14,13.644,.813+(i%4)*.068,i%3===0?0xa3a947:0x788d3a)
 }
 for(let i=0;i<13;i++)tree(28+i*5.911,73.357+Math.max(0,i-6)*.712,.847,0x98a249)
 for(let i=0;i<8;i++)tree(118+i*5.49,35.34-i*2.281,.841,0x929a44)
 for(const [x,z]of [[26,30],[31,27],[32,35],[38,26],[42,35],[49,32],[53,40],[56,32],[62,37],[54,19],[65,21],[72,22],[108,19],[115,21],[126,20]])
  tree(x,z,1.089+(x%3)*.11,0x839c51,z>25?.111:0)
 for(const [x,z]of [[23,39],[28,40.43],[51,46.26],[55,47.2],[58,20],[95,39.664],[89,39.6],[107,24],[66,20],[86,18.5],[52,67.48],[45,67.48],[72,69.34]]){
  bench(ground(x,z),0,0,3.135,0xb17a43)
  post(x,z,.338)
 }
 const memorial=ground(42.81,15.235)
 memorial.lathe(0,0,[[2.24,-.064],[2.24,.086],[.01,.086]],0xada080,36)
 memorial.lathe(0,0,[[1.972,.091],[.01,.091]],0x7a6345,36)
 for(const q of [[73,23],[110,20],[21,48],[47,57],[63,45],[104,53],[24,70],[121,32],[98,67]]){
  const f=ground(...q)
  f.lathe(0,0,[[.159,-.091],[.183,.16],[.075,.256],[.073,3.912],[.223,4.05],[.146,4.089,0xffefc8,16]],iron,8)
  light(scene,...q,3.976,0xffdbb2)
  post(...q,.138)
 }
}

// Granite headwall, raised pool, carved runnels and ballistic jets.
// The two OSM basins are still physical water in the drive graph.
function fountain(B,S,group,scene){
 const {line,ground,light}=S
 const f=ground(91,24),edge=0xb6a697,bed=0x968475
 const p=f.p,stone=stonework(B)
 const ring=[[-12.75,0],[-12.68,8.53],[-7.96,13.18],[7.92,13.18],[12.67,8.53],[12.75,0]]
 const coords=[],cuts=[],tags=[]
 function quad(points,kind,uv=[0,0,1,0,1,1,0,1]){
  for(const i of [0,1,2,0,2,3]){
   coords.push(...points[i]);cuts.push(uv[2*i],uv[2*i+1]);tags.push(kind)
  }
 }
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[X,Z]=ring[i]
  line(x+91,z+24,X+91,Z+24,.61,.29,.012,edge,4)
  const mid=([x,z])=>[x*1.026,z*1.029]
  const [a,b]=mid(ring[i-1]),[c,d]=mid(ring[i])
  line(a+91,b+24,c+91,d+24,.215,.24,.01,0xa49382,4)
  const [q,r]=[x*1.204,z*1.19],[s,t]=[X*1.204,Z*1.19]
  line(q+91,r+24,s+91,t+24,.55,.405,.016,edge,4)
  for(let j=0;j<5;j++)S.post(91+x+(X-x)*j/5,24+z+(Z-z)*j/5,.34)
 }
 const at=a=>a.map(([x,z])=>p(x,.182,z))
 quad(at([ring[0],ring[1],ring[4],ring[5]]),0)
 quad(at([ring[1],ring[2],ring[3],ring[4]]),0)
 f.block(0,.017,-.822,25.728,1.281,1.724,bed,4)
 f.block(0,1.272,-.842,25.853,.233,2.051,edge,4)
 f.block(0,1.506,-1.583,18.338,.134,.636,edge,4)
 f.block(0,1.505,.029,18.452,.135,.431,edge,4)
 f.block(0,.017,-2.412,4.405,1.831,1.919,bed,4)
 f.block(0,1.847,-2.412,4.774,.18,2.111,edge,4)
 for(const s of [-1,1]){
  f.block(2.32*s,.027,-2.657,.691,2.263,1.198,edge,4)
  f.block(2.32*s,2.25,-2.657,.807,.069,1.305,bed)
 }
 quad([p(-9,1.56,-1.3),p(9,1.56,-1.3),p(9,1.56,-.105),p(-9,1.56,-.105)],0)
 for(let i=-8;i<=8;i++){
  const x=i*1.073
  f.block(x,.112,.266,.877,.227,.799,bed,4)
  f.block(x,.32,.151,.813,.606,.49,0x7d665a,4)
  stone.curve(f,x,.768,.384,.283,.131,edge,{depth:.215,steps:11})
  f.block(x,1.128,.296,.766,.254,.632,bed,4)
  f.block(x,1.318,.334,.893,.092,.663,edge)
  for(const q of [-.17,.17])f.block(x+q,1.326,.394,.07,.246,.607,edge)
  if(i%4===0)light(scene,x+91,25.7,.248,0xc8e8ff,.304)
  function stream(j,k){
   const t=j/14,r=.064+.025*sin(t*PI),a=k*PI/3
   return p(x+r*cos(a),1.523-1.356*t*t,.471+t*1.386+r*sin(a))
  }
  for(let j=0;j<14;j++)for(let k=0;k<6;k++){
   quad([stream(j,k),stream(j,k+1),stream(j+1,k+1),stream(j+1,k)],1,[k,j,k+1,j,k+1,j+1,k,j+1])
  }
  quad([p(x-.61,.19,1.29),p(x+.61,.19,1.29),p(x+.61,.19,2.5),p(x-.61,.19,2.5)],2)
  S.post(91+x,23.423,.824)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 geo.setAttribute('kind',new T.Float32BufferAttribute(tags,1))
 geo.setAttribute('uv',new T.Float32BufferAttribute(cuts,2))
 const mat=new T.ShaderMaterial({
  uniforms:{...air,bdNight:nightMix},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   varying vec2 unit;varying vec3 point;attribute float kind;varying float vKind;
   void main(){unit=uv;point=position;vKind=kind;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
   varying vec3 point;varying float vKind;varying vec2 unit;
   uniform sampler2D bdNoise;uniform float bdNight,bdTime,bdSnow,bdSeason;
   void main(){
    float t=bdTime;
    vec2 uv=point.xz;
    float c=texture2D(bdNoise,uv*.18+vec2(t*.08,-t*.055)).x;
    float n=texture2D(bdNoise,uv*.059+vec2(-t*.023,0.)).y;
    float d=1.-abs(normalize(cameraPosition-point).y);
    vec3 col=mix(vec3(.127,.183,.162),vec3(.565,.724,.86),clamp(n*(.11+.89*d*d)+.25*(c-.5),0.,1.));
    float a=1.,cold=max(bdSnow,step(2.9,bdSeason));
    if(vKind>.5){
     if(cold>.5)discard;
     if(vKind<1.5){
      float ripple=texture2D(bdNoise,vec2(unit.x*.075,unit.y*.024-t*.56+uv.x)).z;
      col=vec3(.601,.781,.892)*(.27+1.3*ripple);
      a=.461+ripple*.428;
     }else{
      float r=length(unit-.5);
      a=(1.-smoothstep(.08,.49,r))*(.436+.501*sin(47.*r-12.*t+c*4.))+c*.17*(1.-smoothstep(.07,.42,r));
      col=vec3(.885,.957,1.);
     }
    }else col=mix(col,vec3(.69,.766,.767),cold*.67);
    gl_FragColor=vec4(col*mix(vec3(1.),vec3(.193,.302,.45),bdNight),a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 })
 const water=new T.Mesh(geo,mat)
 water.name='Copley | Runnels and reflecting pool';group.add(water)
}

export function copley(scene,g,mat){
 const group=new T.Group(),art=stoneArt(),create=()=>batch(T,mat)
 const setting=b=>site(b,g,-192.8,434.4,angle)
 for(const [name,fn] of [['Trinity Church',trinity],['Old South Church',oldSouth],['Boston Public Library',library]]){
  const b=create()
  fn(b,setting(b).F,art)
  group.add(b.mesh(name))
 }
 const B=create(),S=setting(B)
 // This part of the tree survey has positions but no pavement openings.
 // Use the normal instanced mulch and iron beds on this straight block.
 const prior=g.skipTree
 g.skipTree=p=>{
  if(prior?.(p))return true
  if(!p.well&&p.source===2&&p.x> -372&&p.x< -178&&p.z>410&&p.z<515){
   const [x,z]=S.local(p.x,p.z)
   if(x> -178&&x<0&&Math.abs(z)>9&&Math.abs(z)<11.4){
    p.well=.536
    p.a=-angle-(z<0?PI:0)
   }
  }
  return false
 }
 exeterBays(S)
 finishPatios(g)
 entrances(B,S,art)
 kiosk(B,S,art)
 courseLine(g,S,art,scene)
 square(B,S,art,scene)
 fountain(B,S,group,scene)
 // Reserve the stair housings, outdoor dining, bike dock and memorials.
 // A block-wide exclusion here also removes both rows of mapped street
 // trees, the working double lamps and the fittings on the library side.
 S.clear((x,z)=>{
  if(x>6&&x<178&&z>6&&z<81)return true
  if(Math.abs(x+318.78)<6&&z> -12&&z< -6)return true
  if(x<=-178||x>=2||z<=-20||z>=16)return false
  if(z< -13.5||z>12.9)return true
  if(z>6.4&&x> -79&&x< -58)return true
  if(z< -5.7&&Math.abs(x+131.94)<6.83)return true
  return x< -159&&x> -177&&z< -7.6
 })
 group.add(B.mesh('Back Bay | Boylston, Dartmouth and Copley Square'))
 art.finish(group)
 return areaDetail(scene,'Copley Square',-172,446,612,group)
}
