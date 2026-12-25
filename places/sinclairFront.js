import {duplex} from './duplex.js'
import {frontage} from './frontage.js'
import {addStore} from './entry.js'
import {ink,rect} from '../panels.js'
import {glassWall,glassEntry} from '../shops/flagships.js'
import {type} from './redSign.js'
import {shrub} from '../publicWorks.js'
import {clamp} from '../roads.js'

const {PI,sin,cos,max,round,abs}=Math
const wall=0xe3d7be,mortar=0xbdb8aa,iron=0x373538,inkBlack=0x1b1b1f,steel=0xbac3c1,copper=0x8a5740
const cladding=0x825f53,silver=0xb3a698,light=0xffdfac,glass=0xd1dae5
const top=9.002,steps=13,d0=4.798,run=3.998,rise=2.27
// Axis from the 2023 Harvard mesh, wall 7 at 50 Church. The music
// venue occupies the court to its right. The steps, main hall and upper
// gallery have independent ground levels.
export const sinclair=duplex({
 id:'sinclair',name:'The Sinclair',street:'Church Street',district:'Harvard Square',address:'52 Church St',
 short:'Church St',color:'#f8bc71',x:-3755.49,z:-2246.765,yaw:-2.6376862,y:top,
 outside:[14.536,2.623],exit:[14.619,4.529],start:[14.494,4.392,15.239,14.718],
 upstairs:'The Sinclair · Balcony',pace:3.07,pitch:.278,radius:5.157,range:69,
 threshold(a,d){if(a>12.21&&a<16.651&&d>3.896&&d<d0)return -rise}
},{
 limits:[-3.071,17.338,4.187,42.217],
 fixtures:[
  [-4,13.715,3,8.92],[15.801,18,3,8.892],
  [-4,13.46,3,10.228],[16.279,18,3,14.307],
  [-4,1.511,9,19.623],[1.1,13.368,9.916,11.661,1],[12.718,13.507,11.473,12.441],
  [12.711,13.58,13.973,18.909],[12.511,14.716,14.443,15.311],[16.041,18,14.391,15.634],
  [1.39,3.862,9.818,18.958],[5.39,8.77,15.63,19.664,1],[10.293,13.34,16.361,19.688,1],
  [-4,14.149,18.321,25.246],[16.583,18,15.353,26.282,1],
  [14.013,18,33.784,43],[12.292,14.146,27.852,33.837,1],
  [11.901,14.14,31.13,31.896,1],[-4,-.738,22,29.147],
  [.713,4.039,32.004,35.091,1],[.189,3.032,35.986,38.011],[6.602,14.6,36.395,38.304],
  [1.19,14,40.457,45]
 ],
 stations:[
  ['show','See the band',6.063,29.527,6.795,23.703,'song'],
  ['mix','Run sound',2.161,35.58,2.102,33.681,'mic'],
  ['merch','Merch table',15.961,20.223,17.675,20.289,'star'],
  ['lobby','Lobby bar',5.312,39.713,5.213,41.666,'drink'],
  ['club','52 Church',5.026,14.396,2.173,14.459,'seat']
 ],via:[[14.713,9.322],[13.983,13.293],[11.613,13.303],[15.269,14.049],[15.41,16.094],[15.344,27.172],
  [11.519,27.821],[10.722,32.615],[5.67,35.671],[5.117,38.77],[-.811,29.837],[-2.085,30.041]]
},{
 limits:[-2.892,15.71,9.875,42.36],fixtures:[
  [-4,1.823,8,23.431],[-3.6,12.182,18.501,23.822],[12.853,19,8,15.18],
  [1.416,11.495,20.26,35.78,1],[14,18,30.451,43],[1.851,14.275,39.606,44],
  [1.487,4.261,10.51,18.136,1],[4.053,13.241,9.149,11.568,1],
  [9.209,12.808,11.945,15.175,1],[4.942,8.156,12.237,15.076,1],
  [12.123,14.012,16.682,21.757],[15.337,17.73,16,24.162],
  [-.652,.364,25.176,26.229,1],[-.637,.361,28.876,29.787,1],[12.891,14.011,28.644,29.481,1]
 ],
 stations:[
  ['balcony','Mezzanine',.842,27.678,6.417,23.431,'look'],
  ['roof','Rooftop patio',8.673,16.503,15.423,15.816,'seat']
 ],
 via:[[-2.006,37.788],[.813,37.364],[12.339,37.566],[12.496,28.34],[12.371,22.614],
  [14.604,22.367],[14.59,16.076],[11.56,15.911],[8.617,16.421]]
},{x:-1.923,d:30.647,run:6.128,span:.683,rise:3.576})
const floor=sinclair.floor
sinclair.floor=(x,z,l=0)=>{
 const {d}=sinclair.local(x,z)
 return l||d>=d0+run?floor(x,z,l):top-rise*clamp((d0+run-d)/run,0,1)
}
sinclair.slope=(a,d)=>d<d0+run+.353?1:0
export function churchTenants(data,stores){
 addStore(stores,data,1218,sinclair,13.31,17.842,'music_venue',14.72)
 addStore(stores,data,1218,{...sinclair,name:'Workbar',address:'50 Church St'},-3.314,8.581,'office')
}


function signboard(V){
 const {f,art,S,B,scene}=V
 const dark=0x292629
 const board=art.plate('Letterboard',396,274,(c,w,h)=>{
  rect(c,0,0,w,h,'#171619')
  for(let j=0;j<7;j++)rect(c,0,14+j*41,w,3,'#787776')
  for(const [i,s]of ['TONIGHT','RIVER','STATIC'].entries()){
   const y=i*82+18
   for(let j=0;j<s.length;j++){
    const x=(w-s.length*33)*.5+33*j
    rect(c,x,y,32,75,'#373434')
    ink(c,s[j],x+16,y+38,51,28,'#ebe3ce','900')
   }
  }
 })
 f.block(15.672,3.911,-14.529,2.623,1.876,.256,iron)
 board(f,15.672,3.956,-14.391,2.544,1.799)
 for(let j=0;j<2;j++)f.block(18.524,2.299+j*3.128,-14.616,1.195,.084,.093,steel)
 // Black enamel blade. Two channel-letter faces and a bulb outline.
 const sign=art.plate('vertical blade',164,978,(c,w,h)=>{
  const trace=()=>{
   c.beginPath()
   c.moveTo(8,45);c.lineTo(28,37);c.bezierCurveTo(41,-1,124,-1,134,37);c.lineTo(156,45);c.lineTo(147,189)
   c.lineTo(135,217);c.lineTo(135,758);c.lineTo(148,792);c.lineTo(156,930)
   c.lineTo(126,944);c.bezierCurveTo(117,977,45,977,38,944);c.lineTo(7,930);c.lineTo(20,795);c.lineTo(27,758)
   c.lineTo(27,214);c.lineTo(19,188);c.closePath()
  }
  trace();c.fillStyle='#282323';c.fill()
  c.lineWidth=4;c.strokeStyle='#ddd4bd';c.stroke()
  ink(c,'The',83,78,58,111,'#f2eade','italic 53px Georgia')
  for(let i=0;i<8;i++){
   const s='SINCLAIR'[i],y=164+i*98
   ink(c,s,82,y+5,102,88,'#695e51','900')
   ink(c,s,82,y,102,88,'#f9e8b9','900')
   ink(c,s,82,y,85,68,'#bc9569','900')
   ink(c,s,82,y,77,59,'#ffefcb','900')
  }
 })
 const x=18.742,z=-14.181
 f.block(x,.99,z,.703,5.713,.273,dark)
 f.block(x,1.109,z,.611,5.661,.286,dark)
 sign(f,x,.766,z+.156,1.147,6.324)
 sign(S.F(x,z,-1,0,top),0,.766,.156,1.147,6.324)
 for(const s of [-1,1])for(let j=0;j<24;j++)f.block(x+s*.329,1.266+j*.223,z+.15,.032,.035,.059,light,16)
 const flag=art.plate('52 Church welcome',242,131,(c,w,h)=>{
  ;['#d33634','#ed8926','#f5cb38','#228251','#245ba6','#76447e'].forEach((col,j)=>rect(c,0,h*j/6,w,h/6+.7,col))
  ;['#242325','#915538','#6bc6ef','#ffbfbf','#faf5f0'].forEach((col,j)=>{
   c.beginPath();c.moveTo(0,-j*17);c.lineTo(104-j*22,65);c.lineTo(0,h+j*17);c.fillStyle=col;c.fill()
  })
 })
 const side=V.frame(13.147,-11.639,0,-1).f
 flag(side,0,3.209,.112,1.88,1.063)
 for(const [bar,width,n]of [[f,2.68,2],[side,4.84,4]]){
  for(let k=0;k<n;k++){
   const a=width*((k+.5)/n-.5)+(n===2?15.682:0)
   const y=n===2?5.954:4.507,d=n===2?-14.558:.105
   let prev
   for(let j=0;j<=9;j++){
    const t=j/9,p=[a,y+.306*sin(PI*t*.887),d+.751*t]
    if(prev)bar.beam(prev,p,.024,inkBlack)
    prev=p
   }
   bar.lathe(a,d+.741,[[0,y-.167],[.178,y-.141,light,16],[.18,y-.096],[.052,y+.048],[.058,y+.143],[0,y+.143]],iron,10)
  }
 }
 S.light(scene,15.75,-12.878,5.385,0xffe8b6,1.214)
 S.light(scene,18.69,-14.022,6.94,0xffc17b,.61)
}
function handrail(f,a,d,y,A,D,Y){
 const w=Math.hypot(A-a,D-d),n=Math.ceil(w/1.114)
 for(let i=0;i<=n;i++){
  const t=i/n,x=a+t*(A-a),z=-(d+t*(D-d)),h=y+t*(Y-y)
  f.block(x,h-.119,z,.057,1.189,.059,iron)
  f.block(x,h-.077,z,.087,.108,.086,inkBlack)
 }
 for(let j=0;j<13;j++){
  const v=.074+.082*j
  f.beam([a,y+v,-d],[A,Y+v,-D],j===12?.042:j===0?.018:.008,j===12?0x996f4e:iron,5)
 }
 const count=round(w/.105)
 for(let i=0;i<count;i++){
  const t=i/count,x=a+(A-a)*t,z=-(d+(D-d)*t),b=y+t*(Y-y)
  f.block(x,b+.074,z,.012,.971,.011,iron)
 }
}
function entryCourt(V){
 const {f,art,S,scene,B}=V
 const column=0xafa497,trim=0x3b4046
 // Landing at the top of thirteen risers. Both entrance paths have
 // a continuous opening through the door frames.
 for(let j=0;j<steps;j++){
  const z=-d0-(j+.5)*run/steps,h=rise*(j+1)/steps
  f.block(14.771,-rise-.219,z,2.77,h+.193,run/steps+.001,0xada59e,4)
  f.block(14.771,-rise+h-.042,z+.026,2.771,.042,.317,0xd0cabe,4)
  f.block(14.771,-rise+h-.041,z+.191,2.751,.025,.016,0x575758)
 }
 handrail(f,16.076,d0,-rise+.094,16.076,d0+run,.024)
 handrail(f,16.076,8.811,0,16.543,14.639,0)
 for(let j=0;j<2;j++){
  const a=j?13.49:15.993
  f.beam([a,-rise+.844,-d0+.164],[a,.824,-8.93],.032,steel,8)
  for(let k=0;k<3;k++)f.beam([a,-rise+.756,-d0-.101-k*1.68],[a,-rise+.916,-d0-.095-k*1.68],.038,iron)
 }
 f.block(14.838,-rise-.806,-11.708,3.714,rise+.762,6.239,column,4)
 f.block(14.822,-.053,-11.763,3.689,.054,6.118,0xccc7bd,5)
 for(let j=0;j<4;j++)f.block(14.885,.004,-9.69-j*1.319,3.014,.004,.009,0x8e8684)
 f.block(16.665,-rise-.806,-16.245,2.883,rise+.797,3.312,0x987463,4)
 f.block(15.526,-2.97,-16.211,4.79,2.969,3.344,0x5a4442,4)
 f.block(16.974,0,-14.742,1.832,7.249,.275,wall,4)
 f.block(13.873,0,-14.741,1.44,7.26,.264,wall,4)
 f.block(15.609,2.745,-14.754,2.281,4.512,.303,wall,4)
 for(let j=0;j<3;j++)f.block(15.602,3.718+j*1.378,-14.592,4.441,.013,.021,mortar)
 f.block(15.529,7.148,-14.76,4.867,.083,.442,steel)
 f.block(15.472,3.166,-13.749,5.153,.111,1.818,trim)
 f.block(15.472,3.082,-12.828,5.11,.187,.146,slateGray)
 for(let i=0;i<8;i++)f.block(13.26+.64*i,3.017,-13.678,.077,.19,1.746,iron)
 f.block(15.341,3.015,-13.904,.875,.033,.133,light,16)
 for(let side of [-1,1]){
  f.block(15.32+side*.919,0,-14.587,.069,2.782,.143,steel)
  const leaf=V.frame(15.32+side*.894,-14.592,.221,side*.975)
  glassEntry(leaf,-side*.425,.025,0,1,.852,2.216,steel)
  leaf.f.block(-side*.44,.93,.126,.851,.056,.049,iron)
  type(art,side>0?'52':'ALL AGES','#362e2b','bold',99,43,'#f4eddd')(leaf.f,-side*.472,1.324,.056,.261,.109)
 }
 glassWall(V,15.32,2.192,-14.579,1.877,.552,2,1,steel)
 f.block(17.845,.013,-16.448,.298,7.162,3.608,wall,4)
 f.block(15.548,4.778,-16.623,4.626,.243,3.967,mortar,4)
 // A former kitchen entrance faces the stairs. The deck sits on its roof.
 const side=V.frame(13.137,-8.608,0,-1)
 side.f.block(1.175,-rise-.135,-.192,5.166,rise+.169,.417,0xa9a79e,5)
 side.f.block(2.738,2.722,-.041,7.452,1.964,.218,wall,4)
 side.f.block(2.73,4.631,-.051,7.489,.062,.312,steel)
 glassWall(side,1.582,.032,.011,4.836,2.655,5,2,steel)
 glassWall(side,5.514,.03,.01,.937,2.659,1,2,steel)
 glassWall(side,4.574,2.186,.004,1.628,.496,2,1,steel)
 side.f.block(1.593,0,-.018,4.821,.699,.087,0x9d9e93,4)
 side.f.block(4.077,0,0,.077,2.37,.148,steel)
 side.f.block(5.239,0,0,.077,2.37,.148,steel)
 type(art,'52   C H U R C H','#f6efe1','900',247,55)(side.f,2.023,1.181,.073,1.386,.389)
 // Small satellite box office and the bed of roses in front.
 f.block(12.034,-rise-.341,-8.31,2.557,5.207,1.311,0x99988c,4)
 f.panel(12.069,-rise+.883,-7.638,2.323,2.501,glass,8)
 for(let j=0;j<4;j++)f.block(10.923+j*.753,-rise+.801,-7.596,.064,3.985,.104,steel)
 f.block(12.036,2.516,-7.612,2.392,.953,.126,0xd0c8b7)
 type(art,'BOX  OFFICE','#584539','bold',245,57)(f,12.035,2.682,-7.539,1.75,.493)
 f.block(11.533,-rise-.331,-3.901,3.057,.561,2.034,mortar,4)
 for(let i=0;i<8;i++){
  const x=10.556+(i%4)*.621,z=-3.604-.786*(i>>2)
  shrub(B,f,x,-rise+.303,z,.967,.814,i%2?0x4f6e3b:0x345637,i)
  for(let j=0;j<4;j++){
   const a=i*8.007+j*3.71
   f.lathe(x+sin(a)*.274,z+cos(a)*.297,[[.003,-rise+.903],[.052,-rise+.977],[0,-rise+1.003]],i%3===0?0xec6f83:0xc23736,5)
  }
 }
 f.block(11.723,-rise+.142,-3.874,.151,1.471,.095,iron)
 f.block(11.723,-rise+.977,-3.872,1.338,.742,.133,iron)
 type(art,'THE   SINCLAIR','#f3edcb','bold',307,67)(f,11.723,-rise+1.268,-3.799,1.232,.33)
 type(art,'52  CHURCH  ST','#e5ceb4','bold',259,54)(f,11.723,-rise+1.102,-3.799,.871,.146)
 S.surface([[9.241,1.394],[20.352,.317],[20.794,-14.71],[15.241,-15.625],[11.094,-10.162]],0xc7bfb2,4,.087)
 for(let j=0;j<5;j++)S.path(10,-.7-j*1.136,18.938,-.69-j*1.136,.019,0x8e8980,4,.09)
 S.clear((a,z)=>a>=7.719&&a<20.86&&z<2.916&&z> -18.256)
 for(let j=0;j<4;j++)S.post(10.474+.654*j,-3.525,.486)
 for(let j=0;j<6;j++)S.post(13.626+.39*j,-4.998,.301)
 S.light(scene,11.56,-5.794,4.496,0xffc19c,.74)
 signboard(V)
}
const slateGray=0x5d6369


function ribs({f,w},h,bands,solid=true,tint=cladding,d=.074){
 if(solid)f.block(w*.5,h,d-.271,w+.132,16.979-h,.521,tint,4)
 const n=round(w/.36)
 for(let i=0;i<=n;i++)f.block(w*i/n,h,d,.012,16.911-h,.03,0xaa9381)
 for(const y of bands){
  const cells=round(w/3.61),dx=w/cells
  for(let j=0;j<cells;j++){
   const x=dx*(j+.5),l=dx*.163
   f.panel(x,y,d+.038,dx+.019,2.021,j%3?0xc3cbd1:glass,8)
   f.panel(x,y,d+.061,l*2,2.017,0x46617e,11)
   for(const side of [-1,1]){
    f.block(x+side*l,y-.082,d+.154,.112,2.257,.391,mortar,4)
    f.block(x+side*dx*.5,y,d+.064,.035,2.033,.051,steel)
   }
   f.block(x,y+2.071,d+.183,l*2+.13,.113,.476,mortar,4)
  }
 }
 f.block(w*.5,16.901,d,w+.161,.109,.278,0xa99584)
}
function office(V){
 const {f,S,art,scene}=V
 const level=-1.889
 const full=V.along(-9.886,0,9.886,0)
 ribs(full,level+4.293,[4.352,8.46,12.737])
 const side=V.along(9.886,0,10.967,-9.371)
 ribs(side,level+4.191,[],true,0x7a594a)
 const back=V.along(10.967,-9.371,.172,-9.473)
 ribs(back,6.269,[8.46,12.737])
 const wing=V.along(.172,-9.473,1.251,-19.606)
 ribs(wing,3.487,[4.36,8.46,12.737])
 const upper=V.along(1.251,-19.606,18.01,-17.829)
 ribs(upper,7.115,[8.46])
 for(let j=0;j<6;j++){
  upper.f.block(1.383+j*2.784,12.716,.097,1.404,1.407,.168,mortar,4)
  upper.f.panel(1.383+j*2.784,12.753,.196,1.336,1.315,glass,8)
 }
 // Church Street storefront and recessed multi-tenant lobby at no. 50.
 f.block(-.117,level-.686,-1.973,20.083,.726,4.466,mortar,4)
 f.block(-.106,level+4.111,-1.96,20.441,.293,4.462,0xc7bdac)
 f.block(-.017,level-.241,-4.18,20.055,4.668,.317,0x6b615d)
 for(const x of [-9.683,-4.973,-2.387,7.335,9.558]){
  f.block(x,level-.243,-.578,.514,4.732,1.591,0xc3b5a3,4)
  for(let i=-4;i<=4;i++)f.block(x+.046*i,level+.022,.221,.013,4.318,.023,0x988878)
 }
 for(const [x,w,n]of [[-7.313,4.471,4],[2.473,9.409,8]]){
  glassWall(V,x,level+2.694,.083,w,1.447,n/2,1,slateGray)
  glassWall(V,x,level+.352,.123,w,2.26,n,1,copper,.116)
  f.block(x,level-.475,.047,w,.821,.298,mortar,4)
  f.block(x,level+2.556,.171,w,.151,.201,iron)
  for(let i=0;i<n;i++){
   const u=x+w*((i+.5)/n-.5)
   f.block(u,level+1.05,-1.351,w/n,.085,.604,0xb17841,1)
   f.block(u,level+1.139,-1.325,.465,.281,.056,iron)
   f.block(u,level+.056,-1.963,.102,.568,.134,inkBlack)
   f.block(u,level+.607,-2.018,.501,.106,.498,0x984a34)
   f.block(u,level+.64,-2.224,.514,.415,.106,0x934735)
   f.block(u,level+3.451,-1.342,.069,.767,.062,iron)
   f.lathe(u,-1.342,[[0,level+3.228],[.203,level+3.229,light,16],[.046,level+3.546],[0,level+3.547]],0xa37247,12)
  }
 }
 glassEntry(V,-3.723,level+.053,-1.329,2,1.938,2.802,iron)
 glassWall(V,-3.723,level+2.812,-1.317,2.038,1.412,2,1,iron)
 type(art,'50','#f9f5ef','500',134,98)(f,-3.711,level+3.107,-1.219,.961,.658)
 f.block(8.477,level+3.197,-.034,2.119,1.04,.377,0x3b3835)
 type(art,'workbar','#faf6ef','bold',266,66)(f,8.471,level+3.401,.192,1.885,.521)
 glassEntry(V,8.51,level+.063,-1.262,1,1.776,2.997,slateGray)
 side.f.block(4.637,level-.241,-.247,9.329,4.595,.505,cladding,4)
 f.block(-.201,level+3.283,-6.425,19.68,1.719,4.569,0x8e8075,4)
 // Blank brick side wall and clerestory on the Bonde side of the alley.
 const other=V.along(22.669,-17.73,20.711,.026)
 other.f.block(8.926,level-1.015,-.097,17.916,10.714,.374,0xae6450,2)
 for(let j=0;j<7;j++){
  const a=1.897+2.316*j
  other.f.block(a,level+7.26,.114,1.546,1.396,.181,silver,4)
  other.f.panel(a,level+7.409,.22,1.391,1.158,glass,8)
  other.f.block(a,level+7.248,.222,1.619,.121,.269,mortar,4)
 }
 for(const u of [3.021,6.821,13.124]){
  other.f.block(u,level+1.985,.151,.761,.642,.141,mortar)
  for(let j=0;j<7;j++)other.f.block(u,level+2.041+.077*j,.242,.642,.059,.069,slateGray)
 }
 S.light(scene,-3.725,.136,4.136,0xf4d296,.6)
}
export function churchFace(scene,g,mat){
 const V=frontage(scene,g,mat,sinclair)
 office(V);entryCourt(V)
 V.finish('Church Street · The Sinclair stair, marquee and 50 Church',194,6,-7)
}
