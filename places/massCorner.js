// Prospect Street at Mass Ave. u runs toward Mass Ave along the shopfronts.
// Keep the city's roof triangles, deeper walls and upper bay. Fit the street
// elevation to the measured rebates, with the side entrance to the florist.
import walls from '../fabric.json' with {type:'json'}
import {frontage} from './frontage.js'
import {type} from './redSign.js'
import {glassEntry,glassWall} from '../shops/flagships.js'
import {ink,rect} from '../panels.js'
import {nightMix} from '../nightState.js'
import {sideShops,flowers,room,windows} from './villa.js'

const {sin,cos,PI,hypot}=Math
const cream=0xd8c9ab,mortar=0xe1d4ba,coal=0x20272a,pine=0x233c38,dark=0x18201e,gloss=0xc6cbc8
const brick=0xb7583f,sill=0xf1ebdf,siding=0xb9ac98,roof=0x605b51,stone=0xb5a68f
const plan={x:-2361.5267,z:-1310.2562,yaw:-2.25929713,y:4.856}
const record=walls.find(([k,id])=>id===1796)
const massStart=[18.984,-3.067],massAngle=.0189
const avenue=x=>[massStart[0]-sin(massAngle)*x,massStart[1]-cos(massAngle)*x]
function w([a,d]){
 return [plan.x+cos(plan.yaw)*a+sin(plan.yaw)*d,plan.z-sin(plan.yaw)*a+cos(plan.yaw)*d]
}
export function cornerStores(data,stores){
 const b=data.buildings[1796]
 if(b?.p[0][0]!==record[0][0]||b.p[0][1]!==record[0][1]||b.p.length!==record[0][2])return
 b.h=13.35
 for(const q of stores.rows){
  if(q[3]!==1796)continue
  // The directory has one entry for the shop even with windows on both streets.
  const edges={
   '647':[avenue(17.469),avenue(24.316)],
   '653':[avenue(9.937),avenue(14.718)],
   '655':[avenue(.229),avenue(9.55)],
   '16':[[-7.449,-3.382],[-3.751,-3.382]],
   '20':[[-19.961,-3.233],[-7.56,-3.389]]
  }[q[2]]
  if(!edges)continue
  q.splice(4,4,...w(edges[0]),...w(edges[1]))
  q[10]='custom'
 }
}

function backing(V){
 const {f,B}=V
 const dropped=[38,41,42,45,70]
 const verts=record[10].map(([x,z,h],i)=>[x,plan.y+(dropped.includes(i)?4.431:h),z])
 // Front triangles run all the way from underground to the eaves. Only
 // the original roofs, parapet upstands, party wall and back stay here.
 const remove=new Set(['6 7 8','6 7 9','8 35 37','35 36 37','35 36 38','35 38 39',
  '38 40 41','38 39 40','40 41 42','40 42 43','42 43 44','42 44 45',
  '11 70 71','11 45 70','11 12 72','11 44 72','73 74 75','72 73 74'])
 for(const tri of record[11]){
  if(remove.has([...tri].sort((a,b)=>a-b).join(' ')))continue
  const pts=tri.map(k=>verts[k])
  if(pts.every(p=>p[1]<plan.y))continue
  const [a,b,c]=pts
  const u=b[0]-a[0],v=b[2]-a[2],h=b[1]-a[1],U=c[0]-a[0],W=c[2]-a[2],H=c[1]-a[1]
  const ny=v*U-u*W,nx=h*W-v*H,nz=u*H-h*U
  const mag=hypot(ny,nx,nz)
  if(mag<.0002)continue
  const pitch=Math.abs(ny/mag),high=pts.every(p=>p[1]-plan.y>5.18)
  const tile=pitch>.05?pitch>.981?4:3:high?1:2
  const uv=pts.flatMap(([x,y,z])=>pitch>.05?[x/2.597,(z+.4*y)/2.51]:[(x*nz-z*nx)/mag/2.01,y/2.25])
  B.poly(pts,pitch>.05?roof:high?siding:0x9a7159,tile,uv)
 }
 // Close the rear parapets behind the new faces. The block steps up on
 // the left of the florist, and steps back again above the coffee shop.
 f.block(-13.828,3.973,-3.561,12.549,.866,.671,coal)
 f.block(-2.031,3.961,-3.658,11.155,1.236,.569,coal)
 f.block(11.175,4.21,-4.418,15.656,.207,2.743,0xbaad93,4)
 f.block(-7.98,4.748,-5.788,4.364,.459,4.872,0x55575b,4)
 f.block(3.551,2.843,-3.369,.391,2.355,1.096,stone)
 f.block(11.092,4.319,-5.83,15.498,.548,.626,siding,1)
 f.block(2.964,4.697,-5.383,.421,.574,.617,siding,1)
 const m=V.frame(...massStart,-sin(massAngle),-cos(massAngle)).f
 m.block(12.355,4.017,-.608,24.719,.408,1.079,0xbaa88b)
 m.block(12.349,4.314,-.78,24.714,.822,.94,0x9c8c74)
 for(const [x,d] of [[-.459,-7.977],[-13.783,-12.713],[2.482,-6.754]]){
  // Roof ventilation, conduit and a common steel curb.
  f.block(x,5.191,d,1.993,.116,1.447,0x41454b)
  f.block(x,5.276,d,1.857,.873,1.283,0x9a9a96,6)
  f.block(x-.353,5.32,d+.647,1.037,.729,.081,coal,7)
  f.block(x,6.129,d,1.898,.059,1.358,0xafb1ab)
  f.beam([x+.486,5.511,d+.666],[x+.486,5.118,d+1.271],.056,gloss)
 }
 // Low guardrail and roof access on the rear of the converted house.
 for(const y of [5.712,6.031,6.249])f.beam([-1.751,y,-7.37],[3.129,y,-7.37],.027,gloss)
 for(let j=0;j<=5;j++)f.beam([j*.972-1.751,5.161,-7.37],[j*.972-1.751,6.276,-7.37],.031,gloss)
}

function upper(V){
 function sash(b,x,y,w,h,tall,hasAC=false){
  b.block(x,y-.067,.032,w+.232,h+.198,.139,tall?stone:sill,4)
  b.panel(x,y+.008,.105,w+.097,h+.054,0x373630)
  b.panel(x,y+.036,.109,w,h,0xe5e4de,11)
  b.block(x,y+h*.52,.119,w+.053,.065,.056,tall?coal:sill)
  b.block(x,y-.066,.07,w+.294,.108,.284,tall?mortar:sill)
  if(tall){
   b.block(x,y+h+.05,.089,w+.387,.219,.216,sill,4)
   for(const s of [-1,1]){
    b.block(x+s*(w/2+.093),y+h-.247,.078,.189,.312,.189,mortar)
    b.block(x+s*(w/2+.063),y-.364,.104,.162,.294,.183,stone)
   }
  }else if(hasAC){
   b.block(x,y,.224,w*.881,.434,.542,0xc8c7bf,6)
   b.panel(x,y+.026,.501,w*.721,.351,0x43443e,7)
   for(const s of [-1,1])b.beam([x+s*w*.341,y,.427],[x+s*w*.341,y-.426,.031],.017,gloss)
  }else{
   for(let i=0;i<5;i++)b.panel(x,y+h-i*.037,.125,w,.025,0xaea99c)
  }
 }
 function house(b,w,centers,side=false){
  // The third floor has shorter, square sash.
  b.block(w/2,4.329,-.164,w,5.612,.343,siding,1)
  for(const a of [.089,w-.089])b.block(a,4.383,.047,.177,5.544,.163,sill)
  for(const [j,x]of centers.entries()){
   sash(b,x,5.16,.896,1.663,false,side&&j===1)
   sash(b,x,7.971,.892,1.199,false,side&&j===2)
  }
  for(const [y,h,d,c] of [[9.52,.157,.136,sill],[9.668,.132,.259,mortar],[9.794,.148,.432,sill],[9.918,.055,.432,gloss]]){
   b.block(w/2,y,0,w+.245,h,d,c)
  }
 }
 const side=V.along(3.117,-5.262,18.631,-5.602)
 const main=V.along(18.634,-5.6,18.384,-17.827)
 house(side.f,side.w,[1.44,4.779,7.124,13.803],true)
 house(main.f,main.w,[1.284,3.993,6.099,8.219,10.944])
 for(const b of [side,main]){
  b.f.beam([b.w-.288,4.693,.183],[b.w-.288,9.795,.183],.066,sill,9)
  b.f.beam([b.w-.288,4.693,.183],[b.w-.572,4.434,.089],.066,sill,9)
 }
 const bank=V.along(18.395,-17.814,18.485,-27.694)
 const w=bank.w,b=bank.f
 b.block(w/2,4.433,-.127,w,5.339,.308,brick,2)
 for(let i=0;i<5;i++)sash(b,w*(i+.5)/5,5.173,1.065,2.93,true)
 for(const [y,h,d,c] of [[8.933,.119,.154,stone],[9.132,.127,.207,mortar],[9.581,.198,.529,sill],[9.741,.117,.711,mortar]]){
  b.block(w/2,y,.029,w+.23,h,d,c,4)
 }
 for(let j=0;j<22;j++){
  const x=w*(j+.5)/22
  b.block(x,9.186,.123,.191,.403,.223,stone)
  b.block(x,9.387,.172,.224,.119,.355,mortar)
  b.block(x,9.494,.19,.257,.089,.419,sill)
 }
}


function neck(f,x,y,z,s=1){
 const p=(a)=>[x,y+.163*s*sin(PI*a),z+.506*s*a]
 for(let j=0;j<8;j++)f.beam(p(j/8),p((j+1)/8),.019,pine,6)
 const a=z+.506*s
 f.lathe(x,a,[[.033,y+.022],[.045,y-.057],[.084,y-.068],[.129,y-.149],[.136,y-.16],
  [.122,y-.177,coal],[.108,y-.168,0xffe7bf,16],[.002,y-.164,0xffe7bf,16]],pine,12)
}
function entablature(A,w,lamps,brackets){
 const {f}=A
 f.block(w/2,3.119,-.194,w,1.437,.545,cream,5)
 for(const [y,h,d,c] of [[3.147,.156,.231,stone],[3.301,.091,.191,mortar],[3.387,.036,.083,cream],[4.092,.076,.133,stone],[4.168,.106,.221,mortar],[4.282,.202,.397,cream],[4.469,.054,.531,stone]]){
  f.block(w/2,y,.051,w+.119,h,d,c,4)
 }
 for(const x of brackets){
  f.block(x,-.227,-.101,.442,3.402,.414,cream,5)
  for(const [y,h,z]of [[-.113,.241,.273],[2.891,.119,.246],[3.033,.092,.285]]){
   f.block(x,y,.022,z*2,h,.473,mortar,4)
  }
 }
 for(const x of lamps)neck(f,x,4.018,.147)
}
function plaque(A,l,r,label,col,paper=dark,font='bold',wide=.88){
 const {f,art}=A,w=r-l,x=(l+r)/2
 f.block(x,3.458,.116,w,.522,.104,paper)
 for(const h of [3.456,3.952])f.block(x,h,.181,w+.032,.024,.029,0x756963)
 const textWidth=(r-l)*wide
 const W=Math.max(148,Math.round(textWidth*117))
 for(const [a,y,z,g]of [[.026,3.461,.181,'#211c19'],[0,3.487,.205,col]]){
  type(art,label,g,font,W,68)(f,x+a,y,z,textWidth,.452)
 }
}
function coffee(V,A){
 const m=V.along(3.419,-2.918,...massStart)
 const {f,w}=m
 entablature(m,w,[1.071,5.169,6.552,7.934,9.316,10.698,12.08,13.462,14.843],[.219,w-.21])
 plaque(m,.653,w-.363,'DUNKIN’','#f6d898',pine,'900',.206)
 const face=6.528
 f.block(face/2,0,-.091,face,3.289,.293,cream,4)
 f.block(face/2,-.19,.083,face,1.081,.169,pine)
 for(let i=0;i<2;i++){
  const a=1.826+i*2.94
  f.block(a,1.202,.103,2.719,1.672,.117,stone)
  f.panel(a,1.249,.171,2.641,1.604,cream,4)
  for(const h of [1.211,2.821])f.block(a,h,.172,2.706,.037,.041,mortar)
 }
 // Open west and south windows. The actual bakery counter is visible
 // through the panes, with a short mobile-order vestibule between them.
 windows(m,face,w-.109,pine,{n:4,split:4,sill:.853,base:0x20302d,transom:2.572})
 plaque(A,.487,9.484,'DUNKIN’','#f5d697',pine,'900',.308)
 const B=A.f,door=4.89
 for(const s of [-1,1]){
  const l=s===-1?.22:6.063,r=s===-1?3.727:9.569
  windows(A,l,r,pine,{n:2,split:4,sill:.849,base:0x223130,transom:2.572})
  B.block(door+s*1.172,.001,.037,.369,3.196,.297,pine)
  B.block(door+s*.997,.037,-.662,.112,3.025,1.542,pine)
  const u=4.89+s*.942,d=-1.366
  const [X,Z]=avenue(u)
  const b=V.along(X,Z,X+d*cos(massAngle),Z-d*sin(massAngle))
  b.glass.panel(.645,.031,0,1.34,2.977,0xffffff)
  for(const h of [.067,.853,2.571])b.f.block(.633,h,0,1.347,.071,.114,pine)
  for(const a of [.022,1.245])b.f.block(a,0,0,.071,3.181,.122,pine)
 }
 B.block(door,3.107,-.618,2.422,.071,1.546,mortar)
 B.block(door,-.084,-.657,2.204,.093,1.515,0x756458,4)
 glassEntry(A,door,.021,-1.38,2,1.884,2.284,pine)
 glassWall(A,door,2.331,-1.38,1.838,.79,3,1,pine,.073)
 type(V.art,'655','#e2d8bd','bold',126,48)(B,door,2.472,-1.24,.433,.177)
 for(const s of [-1,1]){
  B.beam([door+s*.162,.832,-1.151],[door+s*.162,1.506,-1.151],.022,gloss,7)
  B.block(door+s*.486,.91,-1.277,.937,.058,.067,pine)
 }
 // Small vinyl hours and pickup instructions on the door.
 const label=V.art.plate('Pickup hours',177,206,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff1da');rect(c,0,0,w,33,'#e3711b')
  ink(c,'PICK UP',89,17,27,149,'#fff','900')
  for(const [j,t]of ['MOBILE','ORDERS','INSIDE','→'].entries())ink(c,t,88,62+j*37,33,149,'#603837','900')
 })
 label(B,door+.483,1.238,-1.279,.236,.285)
}
function banking(V,A){
 const {f,art}=A
 plaque(A,14.911,17.045,'649','#edd99f',coal,'bold 58px Georgia',.677)
 f.block(15.947,-.242,-2.484,2.806,3.831,.231,0x705848,2)
 for(const s of [-1,1])f.block(15.963+s*.969,0,-1.229,.188,3.511,2.49,0xc7b495,5)
 f.block(15.963,3.109,-1.292,2.179,.197,2.732,0x76705f)
 f.block(15.963,-.176,-1.37,2.493,.178,2.714,0x96826c,4)
 glassEntry(A,15.968,.016,-.855,2,1.892,2.364,coal)
 glassWall(A,15.968,2.399,-.855,1.883,.76,2,1,coal)
 const door=art.plate('Numbered lobby',272,105,(c,w,h)=>{
  rect(c,0,0,w,h,'#eae6dd');rect(c,8,7,w-16,h-14,'#901f20')
  ink(c,'649',135,34,48,104,'#f1ede5','bold 52px Georgia')
  ink(c,'MASSACHUSETTS AVE',136,78,21,241,'#f1ede5','bold')
 })
 door(f,15.969,1.321,-.751,1.117,.463)
 room(A,17.407,24.541,4.696,0xbba680)
 windows(A,17.422,22.464,0x1e302b,{n:3,split:3,sill:.49})
 glassEntry(A,23.443,.024,-.336,2,1.971,2.313,pine)
 glassWall(A,23.443,2.363,-.336,1.972,.723,3,1,pine)
 f.block(22.446,.02,-.134,.172,3.143,.504,pine)
 plaque(A,17.59,23.419,'Eastern Bank','#f4e4bb',0x193975,'bold 49px Georgia',.717)
 const mark=art.plate('bank rings',108,97,(c,w,h)=>{
  for(let i=0;i<6;i++){
   c.strokeStyle=i%2?'#e7d4a8':'#e6b447';c.lineWidth=3;c.beginPath()
   c.arc(54,49,42-i*5,.614+i*.2,5.99-i*.25);c.stroke()
  }
 })
 mark(f,18.107,3.496,.213,.439,.417)
 for(let j=0;j<3;j++){
  const x=18.181+j*1.337
  f.block(x,.036,-2.743,1.298,1.05,.833,0x80533e,4)
  f.block(x,1.082,-2.738,1.329,.071,.865,0xeedfc6)
  f.block(x,1.164,-2.713,.491,.299,.074,0x2b3943)
  f.panel(x,1.19,-2.671,.437,.222,0xaabfc9,32)
 }
 type(art,'Eastern Bank','#efe7d6','bold 55px Georgia',317,66)(f,20.641,1.623,-4.364,3.521,.756)
}


export function panes(mat){
 const parent=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'Mass Ave · reflected row'
 mat.onBeforeCompile=function(shader,renderer){
  parent.call(this,shader,renderer)
  shader.vertexShader='varying vec3 pane,wallN;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n pane=position;wallN=normal;')
  shader.fragmentShader='varying vec3 pane,wallN;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 n=normalize(wallN);
   vec3 incident=normalize(pane-cameraPosition);
   vec3 q=reflect(incident,n);
   float facing=abs(dot(n,incident));
   vec3 opposite=pane+q*(24./max(.13,facing));
   vec2 st=vec2(dot(opposite.xz,vec2(-n.z,n.x))*.282,(opposite.y-4.8)*.301);
   float edge=smoothstep(.0,.066,fract(st.x))*(1.-smoothstep(.916,1.,fract(st.x)));
   edge*=smoothstep(.028,.09,fract(st.y))*(1.-smoothstep(.658,.732,fract(st.y)));
   float shimmer=fract(59.*sin(dot(vec2(3.447,1.336),floor(st))));
   vec3 side=mix(vec3(.386,.359,.34),vec3(.031,.061,.073),edge);
   float height=3.74+4.*step(.57,sin(floor(st.x*.117)*16.48));
   float sky=smoothstep(height-.032,height+.064,st.y);
   float feet=1.-smoothstep(-.34,.31,st.y);
   vec3 gloss=mix(side,vec3(.78,.852,1.),sky);
   gloss=mix(gloss,vec3(.21,.2,.182),feet);
   vec3 cold=vec3(.053,.084,.101)*(.52+sky);
   cold+=edge*step(.735,shimmer)*(1.-max(feet,sky))*vec3(.803,.561,.337);
   outgoingLight=mix(gloss,cold,uWindowNight);
   diffuseColor.a=(.269+.485*pow(1.-facing,3.))*(1.-.41*uWindowNight);
   if(!gl_FrontFacing)diffuseColor.a*=.321;
   #include <opaque_fragment>
  `)
 }
}
export function massCorner(scene,g,mat){
 const V=frontage(scene,g,mat,plan,2048)
 const A=V.along(...massStart,...avenue(24.704))
 backing(V);upper(V)
 entablature(A,A.w,[2.197,3.943,5.718,7.488,10.532,12.211,13.929,16.629,17.99,19.632,21.273,22.927,24.162],
  [.214,9.789,14.727,17.246,24.469])
 coffee(V,A)
 banking(V,A)
 plaque(A,10.036,14.412,'CENTRAL SQUARE FLORIST','#f8e9c8',pine,'700',.943)
 const flowerFront=V.along(...avenue(9.929),...avenue(14.558))
 flowers(flowerFront,true)
 sideShops(V)
 panes(V.film)
 const name='655 Massachusetts · Central Square'
 const root=V.finish(name,1146,1,-15)
 for(const m of V.group.children)if(m.name.endsWith(' · signs')){
  const mat=m.material
  mat.customProgramCacheKey=()=> 'Prospect Street · lit lettering'
  mat.onBeforeCompile=shader=>{
   shader.uniforms.afterDark=nightMix
   shader.fragmentShader='uniform float afterDark;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*vec3(.83,.692,.527)*afterDark;
    #include <opaque_fragment>
   `)
  }
 }

 return root
}
