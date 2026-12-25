// Charles Street, flanking the former pub. The three-bay 151 and four-bay
// 145 elevations follow the 2020 existing-conditions photograph, p. 6 of
// https://www.bhcivic.org/uploads/5/4/1/9/54197411/147-149_charles_street_-_updated_powerpoint_11.2.20.pdf
// The farther shop bays and window contents are illustrative.
import {batch,dice} from './architectural.js'

const cream=0xe3d6bf,trim=0xc2af95,bronze=0xad8a51,iron=0x242024,brick=0xaa5c48
const red=0x864139,navy=0x26323a,pine=0x17403e,slate=0x38333a
function details(T,scene){
 const el=document.createElement('canvas')
 el.width=1024;el.height=1024
 const c=el.getContext('2d'),r=dice(151),map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const A=batch(T,new T.MeshBasicMaterial({map,alphaTest:.38,side:T.DoubleSide}))
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const circle=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 c.textAlign='center';c.textBaseline='middle'
 function type(x,y,w,h,text,color,face='Georgia'){
  c.save();c.font=face+', serif'
  c.translate(x,y);c.scale(w/Math.max(1,c.measureText(text).width),h/70)
  c.fillStyle=color;c.fillText(text,0,0);c.restore()
 }
 const gold='#efdbaf',ivory='#fff0d7'
 type(512,67,952,61,'BEACON HILL CLEANERS',gold,'95px Georgia')
 type(198,187,290,44,'Thai Cuisine',ivory,'italic 95px Georgia')
 type(512,188,295,65,'KING   &   I',ivory,'bold 95px Georgia')
 type(828,187,301,44,'Cocktail Lounge',ivory,'italic 95px Georgia')
 type(512,324,953,66,'CHARLES STREET LIQUORS',gold,'bold 95px Georgia')
 type(512,444,849,47,'FINE   WINES      •      SPIRITS',ivory,'95px Georgia')
 // Individual displays behind the sash frames. The lettering and all
 // the window art share a single small texture.
 for(let j=0;j<4;j++){
  const x=j*256
  const g=c.createLinearGradient(x,512,x,1024)
  g.addColorStop(0,'#151619');g.addColorStop(.38,j===0?'#746955':'#63432f')
  g.addColorStop(1,'#171419');box(x,512,256,512,g)
  if(j===0){
   box(x,650,256,7,'#251b15')
   for(let i=0;i<13;i++){
    const X=x+i*19,y=675+r()*47,d=110+r()*98
    c.strokeStyle='#302e27';c.lineWidth=2;c.beginPath();c.moveTo(X,651);c.lineTo(X,y);c.stroke()
    box(X,y,23,d,['#565b68','#c4b7ac','#776359','#454755','#a4b5b9'][i%5])
    box(X+1,y+3,4,d-8,'#ffedd744')
   }
  }else if(j===1){
   for(const t of [64,191]){
    box(x+t-2,516,4,112,'#13141a')
    circle(x+t,632,38,'#a23924');circle(x+t,635,29,'#e77629')
    for(let k=0;k<7;k++)box(x+t-27,610+k*8,54,2,'#fcbc55')
    box(x+t-22,667,44,6,'#402b1b')
    box(x+t-47,733,94,128,'#361812');box(x+t-41,740,82,112,'#ad8039')
    box(x+t-33,748,66,96,'#592e22')
    for(let k=0;k<6;k++)circle(x+t,814-k*11,21-k*3,'#d9aa57')
   }
   box(x,916,256,53,'#ac7e66');box(x,911,256,7,'#f9dfb0')
  }else{
   for(let i=0;i<4;i++){
    const y=660+i*102
    box(x,y,256,17,'#371e14');box(x,y,256,3,'#e7a951')
    for(let k=0;k<11;k++){
     const X=x+k*22+6,h=38+r()*21,col=['#54291b','#2e311c','#20201d','#725029'][Math.floor(r()*4)]
     box(X,y-h,16,h,col);box(X+4,y-h-19,8,22,col);box(X+4,y-h-22,8,8,k%2?'#a4422c':'#d89854')
     box(X+1,y-32,14,21,k%3?'#e8d4ae':'#954439')
     box(X+2,y-h+3,2,h-7,'#ffffff40')
    }
   }
  }
  for(let k=0;k<2;k++)circle(x+53+150*k,544,6,'#ffe9a4')
  for(let k=0;k<6;k++)box(x+r()*220,524,23+r()*13,478,'#9dbed211')
  box(x,512,256,512,'#28455938')
 }
 function draw(f,x,y,d,w,h,a,b,X,Y){
  const l=x-w/2,t=x+w/2,p=f.p
  A.poly([p(l,y,d),p(t,y,d),p(t,y+h,d),p(l,y+h,d)],0xffffff,0,
   [a,1024-Y,X,1024-Y,X,1024-b,a,1024-b].map(n=>n/1024))
 }
 return {
  sign:(f,x,y,d,w,h,k)=>draw(f,x,y,d,w,h,4,4+k*128,1020,124+k*128),
  pane:(f,x,y,d,w,h,k)=>draw(f,x,y,d,w,h,4+k*256,515,252+k*256,1021),
  finish(){const mesh=A.mesh('Charles Street • cleaners, Thai restaurant and wine shop');mesh.castShadow=false;scene.add(mesh)}
 }
}

// Alternating stone hoods, keyed lintels and drip courses.
function facade(f,l,r,cols,story,color,seed,detail=true){
 const {block,panel}=f,m=(l+r)/2,w=r-l,k=w/cols
 const rand=dice(seed)
 panel(m,-.35,0,w,story+.35,color,2)
 const cornice=story-.89
 for(const [off,h,d,col] of [[0,.104,.19,trim],[.127,.081,.28,cream],[.21,.336,.224,trim],
  [.55,.119,.54,cream],[.67,.168,.44,trim],[.84,.054,.565,cream]])block(m,cornice+off,d*.42,w,h,d,col)
 if(detail){
  const n=Math.round(w/.578)
  for(let j=0;j<n;j++){
   const x=l+(j+.5)*w/n
   block(x,cornice+.227,.294,.138,.263,.267,cream)
   block(x,cornice+.428,.326,.229,.112,.311,cream)
   for(let i=-1;i<=1;i++)block(x+i*.173,cornice+.044,.202,.092,.093,.13,cream)
  }
 }
 for(let level=0;level<3;level++){
  const h=level===2?1.646:2.03,y=4.312+level*(story-7.26)/2
  const win=Math.min(1.12,k*.605)
  if(level===0&&seed===145)block(m,y-.152,.092,w,.142,.219,cream)
  for(let j=0;j<cols;j++){
   const x=l+k*(j+.5),sash=seed===151?0xdcc8ae:0x56473d
   const head=y+h+.014
   panel(x,y-.037,.027,win+.057,h+.066,iron)
   panel(x,y,.043,win,h,sash)
   panel(x,y+.04,.055,win-.105,h-.11,rand()<.3?0xbcb7ae:0xf6e8db,11)
   const shade=rand()*.67
   if(shade>.2)panel(x,y+h-.096-shade,.062,win-.116,shade,rand()>.3?0xb4aa98:0xe0d4c4,1)
   panel(x,y+h*.472,.088,win,.055,sash)
   block(x,y-.116,.095,win+.239,.116,.273,trim,4)
   block(x,head,.048,win+.225,.226,.177,trim,4)
   if(level!==0||seed===151)block(x,head+.216,.09,win+.301,.069,.218,cream)
   if(level===0&&seed===151){
    block(x,head+.074,.105,.269,.254,.157,cream)
    block(x,head+.305,.117,.381,.076,.181,trim)
    block(x,head+.103,.181,.112,.167,.079,trim)
   }
   if(level<2&&seed!==151&&rand()<.182){
    block(x,y+.016,.214,.736,.497,.52,0xc7c2ad)
    panel(x,y+.061,.481,.627,.399,0xaaaaad,7)
   }
  }
 }
}
function windowBay(f,art,l,r,color,kind,n){
 const {panel,block}=f,w=r-l,x=(l+r)/2
 block(x,.019,.093,w,.529,.212,color)
 art.pane(f,x,.544,.139,w,2.22,kind)
 for(let i=0;i<=n;i++)block(l+i*w/n,.501,.193,.057,2.316,.100,color)
 for(const y of [.475,2.232,2.734])block(x,y,.217,w+.058,.084,.132,color)
 for(let j=0;j<n;j++){
  const t=l+(j+.5)*w/n
  panel(t,.099,.211,w/n-.116,.277,kind===0?trim:0x472d24)
  panel(t,.128,.217,w/n-.18,.217,color)
 }
}
function door(f,x,color,w=1.046){
 const {block,panel}=f
 block(x,.004,.061,w,.039,.664,trim,4)
 panel(x,.058,.049,w,2.73,color)
 panel(x,.625,.066,w-.213,1.571,0xf9eacf,11)
 panel(x,2.329,.066,w-.179,.377,0xf1ebe2,11)
 for(const edge of [-1,1]){
  block(x+edge*(w*.5-.032),.031,.103,.081,2.743,.186,color)
  panel(x+edge*w*.189,.178,.068,w*.316,.313,0x30221e)
 }
 block(x+w*.323,.884,.139,.038,.385,.098,bronze)
 block(x,2.192,.123,w,.124,.165,color)
}

function cleaners(T,B,art,b){
 const p=b.p
 // The northern block includes a narrow service passage. Only the
 // narrower, southerly part carries the three-bay cleaners elevation.
 const width=Math.hypot(p[3][0]-p[2][0],p[3][1]-p[2][1])
 const H=14.62,J=width-6.47
 b.handBuilt=true;b.h=H
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],w=Math.hypot(X-x,Z-z)
  const f=B.frame(x,z,(X-x)/w,(Z-z)/w),{block,panel}=f
  if(i!==2){
   panel(w/2,-.38,0,w,H+.38,brick,2)
   block(w/2,H-.126,.041,w,.135,.146,trim)
   if(i===4)for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const a=(j+.5)*w/4,y=4.34+k*2.951
    panel(a,y,.032,1.014,1.965,iron)
    panel(a,y+.054,.043,.916,1.867,0xe9dccc,8)
    block(a,y-.136,.072,1.154,.134,.244,trim)
   }
   continue
  }
  facade(f,0,J,2,H,0x904739,153,false)
  facade(f,J,w,3,H,0xa95546,151)
  block(w/2,3.472,.126,w,.327,.279,cream)
  block(w/2,3.817,.114,w,.134,.372,trim)
  block(w/2,3.952,.142,w,.079,.423,cream)
  block(w-.047,.08,.023,.094,3.38,.091,brick)
  block(.101,.021,.117,.145,3.51,.274,brick)
  const end=w-1.58
  windowBay(f,art,.412,J-1.248,cream,0,5)
  windowBay(f,art,J+.033,end-.069,cream,0,6)
  door(f,w-.822,cream,1.114)
  for(let i=-1;i<=1;i++)panel(w-.822+i*.219,2.322,.106,.027,.403,cream)
  door(f,J-.583,trim,1.218)
  // Raised gilded lettering under a narrow dark blue cap.
  const m=(J+end)*.5
  block((end+.331)/2,2.752,.211,end-.331,.633,.341,navy)
  art.sign(f,m,2.831,.389,end-J-.098,.441,0)
  for(const y of [2.804,3.328])panel(m,y,.398,end-J-.054,.017,bronze)
  for(const x of [J-.154,end+.011]){
   block(x,.078,.211,.226,3.331,.312,brick,2)
   block(x,2.27,.217,.158,.342,.285,bronze)
   panel(x,2.299,.371,.132,.286,0xffd387)
  }
  for(let j=0;j<3;j++){
   const a=.44+j*1.014
   panel(a+.378,2.799,.397,.872,.547,slate,7)
   block(a+.923,2.798,.24,.087,.556,.359,cream)
  }
 }
 const q=p.map(([x,z])=>new T.Vector2(x,z))
 for(const tri of T.ShapeUtils.triangulateShape(q,[]))B.poly(tri.map(i=>[q[i].x,H,q[i].y]),0x59545a)
}

function thai(B,f,art,l,r){
 const m=(l+r)*.5,w=r-l,{p,block,panel,beam}=f
 const L=l+.283,R=r-1.298
 for(const a of [l+.151,R+.067,r-.079])block(a,.006,.089,.162,3.866,.243,red,2)
 for(const t of [L+.024,R-.024])block(t,.108,.191,.087,3.393,.244,iron)
 windowBay(f,art,L+.114,m-.579,red,1,4)
 windowBay(f,art,m+.56,R-.119,red,1,2)
 door(f,m,red,1.164)
 door(f,r-.683,iron,.945)
 block(m,3.889,.091,w,.131,.364,trim)
 // Green canvas wrapping the restaurant windows with a white printed
 // valance and fixed side cheeks directly over the dark-red entry.
 B.poly([p(L,2.791,1.33),p(R,2.791,1.33),p(R,3.723,.187),p(L,3.723,.187)],pine)
 for(const a of [L,R]){
  B.poly([p(a,2.781,1.331),p(a,3.726,.177),p(a,2.781,.177)],0x193136)
  beam([a,2.715,1.33],[a,2.715,.101],.017,iron)
 }
 for(let i=1;i<6;i++){
  const a=L+(R-L)*i/6
  beam([a,2.799,1.325],[a,3.737,.185],.0065,0x2b4946,4)
 }
 panel((L+R)*.5,2.469,1.328,R-L,.325,0x132e2e)
 art.sign(f,(L+R)*.5,2.482,1.343,R-L-.086,.309,1)
 // Sandwich menu and the two window boxes.
 block(L+.748,1.087,.249,.544,.675,.112,bronze)
 panel(L+.748,1.118,.313,.466,.603,cream)
 for(let i=0;i<11;i++)panel(L+.741,1.198+i*.044,.327,i%3?.367:.254,.009,slate)
 const rnd=dice(33145)
 for(const a of [L+1.061,R-.574]){
  const width=a<m?1.621:.838
  block(a,.478,.334,width,.26,.366,iron)
  block(a,.719,.363,width+.046,.047,.388,navy)
  for(let k=0;k<26;k++){
   const x=a+(rnd()-.5)*width,y=.763+rnd()*.163,z=.33+rnd()*.092
   panel(x,y-.126,z,.109,.134,0x47572a)
   panel(x,y-.033,z+.051,.057,.067,[0xab79cb,0xe1b1db,0xf9e2d9][k%3])
  }
 }
}

function wine(f,art,l,r){
 const {block,panel,beam}=f,w=r-l,m=(l+r)/2
 block(m,2.763,.094,w,.97,.399,cream)
 for(const [y,h,b]of [[2.714,.103,.155],[3.524,.115,.311],[3.648,.097,.436],[3.745,.054,.317]])block(m,y,b*.5,w,h,b,trim)
 const L=l+1.443,R=r-1.209
 for(const x of [l+.723,r-.608])door(f,x,0x51342e,.976)
 const split=(L+R)*.5
 for(const [a,b,kind]of [[L,split-.634,2],[split+.63,R,3]]){
  windowBay(f,art,a,b,0x204339,kind,6)
  for(let i=0;i<2;i++)block(a+(b-a)*(.25+i*.5),.029,.177,.099,2.773,.279,pine)
 }
 door(f,split,pine,1.218)
 for(const x of [l+.065,L-.044,R+.044,r-.065]){
  block(x,.021,.17,.153,3.433,.297,cream,4)
  block(x,2.573,.211,.259,.153,.319,trim)
 }
 block(split,2.902,.359,R-L-.328,.589,.196,0x582e25)
 art.sign(f,split,2.933,.469,R-L-.533,.519,2)
 for(const x of [split-3,split,split+3]){
  beam([x,3.551,.292],[x,3.826,.798],.021,iron)
  beam([x,3.826,.798],[x,3.675,1.059],.023,iron)
  f.lathe(x,1.059,[[.042,3.721],[.078,3.68],[.144,3.557],[.147,3.533],[0,3.529,0xffe7b4]],iron,8)
 }
}
export function pubNextDoor(T,scene,B,f,buildings,catalog){
 const art=details(T,scene)
 const b=buildings[4889]
 const left=catalog.rows.find(row=>row[3]===4889&&row[0]==='Beacon Hill Cleaners')
 if(left&&b?.p.length===5&&b.p[0][0]===374.9&&b.p[0][1]===-731.5){
  cleaners(T,B,art,b);left[10]='custom'
 }
 const start=12.192,step=(f.w-start)/5,end=start+step
 for(let j=0;j<5;j++){
  const l=start+j*step,r=l+step
  facade(f,l,r,4,14.2,j%2?0xa24b40:0xb15644,145-2*j)
  if(j<3)continue
  windowBay(f,art,l+.241,r-1.476,j===3?pine:slate,j===3?3:1,6)
  door(f,r-.836,slate)
  f.block((l+r)/2,2.819,.079,step,.721,.371,j===3?pine:slate)
  f.block((l+r)/2,3.545,.11,step,.206,.41,cream)
  if(j===3)art.sign(f,(l+r)/2,2.94,.284,step-.801,.456,3)
  else for(let k=0;k<3;k++)f.panel(l+1.124+k*2.243,2.914,.281,1.938,.479,0x353738,7)
 }
 thai(B,f,art,start,end)
 wine(f,art,end,end+step*2)
 const shop=catalog.rows.find(row=>row[3]===13072&&row[0]==='Charles Street Liquors')
 if(shop){
  const [x,,z]=f.p(end+.201,0,0),[X,,Z]=f.p(end+step*2-.201,0,0)
  shop.splice(4,4,x,z,X,Z)
  shop[10]='custom'
 }
 art.finish()
}
