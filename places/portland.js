import {ink,rect} from '../panels.js'
import {shrub} from '../publicWorks.js'
import {glassWall,glassEntry} from '../shops/flagships.js'
import {cornice,windowUnit} from '../shops/elevations.js'
import {frontage} from './frontage.js'
import {harp} from './causeway.js'
import {north,highLamp} from './gardenGate.js'
import {cutFront,host} from './entry.js'
import {type} from './redSign.js'

const {abs,min,max,round,sin,cos,PI,hypot}=Math
const iron=0x353337,black=0x222325,coal=0x454446,venetian=0x2e614c,light=0x57846d
const brick=0xb1684c,sand=0x94553e,pink=0xd7c1ab,brown=0xac8576,glass=0xceDEf3,slate=0x8c9391
const butter=0xffe1a8,steel=0xa9a89b,bronze=0x725043

export function portalSlots(blocks,stores){
 const a=host(blocks,58229),b=host(blocks,58642)
 if(a){
  a.trimmed=(x,z)=>north.local(x,z).d<43
  cutFront(a,north,-43.682,44.512,9.809,10.619,2.194,33.096)
  cutFront(a,north,-44.122,-36.469,18.867,10.786,2.188,33.096)
  cutFront(a,north,-36.684,-27.212,14.536,10.786,2.188,33.096)
 }
 if(b){
  b.trimmed=(x,z)=>{
   const {a,d}=harp.local(x,z)
   return d<4.656||a>-33.967&&d<16.385
  }
  cutFront(b,harp,-73.921,-29.283,4.369,4.408,1.16)
  cutFront(b,harp,-34.231,-29.01,4.436,16.256,1.131)
 }
 for(const s of stores.rows){
  if(s[3]!==58642||s[9]!=='Causeway Street')continue
  s[10]='custom'
 }
}

function bands(f,l,r,y,z,h=4.409){
 const w=r-l,c=(r+l)*.5,n=round(w/1.511)
 f.block(c,y-.023,z-.511,w+.055,h+.046,1.056,pink,4)
 f.block(c,y+1.445,z+.031,w,.519,.048,brown,4)
 f.block(c,y+h-.164,z+.037,w,.119,.057,0x9e7467)
 for(let i=0;i<=n;i++){
  const x=l+w*i/n
  if(i<n)f.panel(x+w/(2*n),y+h-1.537,z+.038,w/n,1.359,glass,8)
  f.block(x,y,z+.047,.024,h,.028,0xaa9484)
  f.block(x,y+h-1.56,z+.065,.044,1.427,.074,0xada4a2)
 }
 f.block(c,y+h-1.589,z+.082,w,.069,.071,0x94857c)
}
function federal(V){
 const {B,S,scene,art}=V
 const {f,glass:g}=V.along(-43.462,-33.358,44.111,-32.697,3.006)
 for(const [x,z]of [[-42.346,23.348],[-27.585,23.101]])S.post(x,-z,.187)
 for(let j=0;j<4;j++){
  const l=[23.454,15.619,7.783,.008][j],y=5.285+4.312*j
  bands(f,l,87.567,y,j===0?-3.557:.233,4.327)
  f.block((l+87.567)/2,y-.013,-5.393,87.567-l,.164,10.956,pink,4)
  if(j<3){
   const side=V.along(-43.455+l,-33.231,-43.525+l,-44.965,3.006)
   bands(side.f,0,11.801,y,0,4.33)
  }
 }
 f.block(43.726,22.318,-.074,87.695,.522,1.2,pink,4)
 for(const [l,h]of [[0,4],[7.731,3],[15.566,2],[23.341,1]]){
  for(let j=0;j<h;j++)bands(f,l,l+7.89,.956+j*4.315,-10.483)
 }
 f.block(43.806,.841,-6.347,87.62,.256,15.633,0xbf9d87,4)
 f.block(10.073,.522,-8.379,20.439,1.007,5.664,0xb09880,4)
 // Lobby glazing steps back behind the raised terrace.
 for(let k=0;k<11;k++){
  const a=5.669+7.45*k
  const z=k<3?-9.914:k===3?-6.369:-4.214
  f.block(a,.828,z-1.073,7.694,4.533,.381,k<5?0x494340:0xcebdac,4)
  if(k>1){
   const col=0x72614c
   glassWall({f,glass:g},a,1.049,z,7.564,4.231,5,1,col)
   if(k===2||k===3){
    glassEntry({f,glass:g},a,1.04,z+.123,4,4.499,2.894,col)
    f.block(a,3.952,z+.595,6.989,.151,1.581,0x827360,4)
    f.block(a,3.338,z+.189,5.463,.642,.092,0x3e3939)
    type(art,'O’ N E I L L     •     10   C A U S E W A Y','#e5e1ce','600',417,61)(f,a,3.311,z+.278,4.829,.499)
   }
   f.block(a,4.982,z-.403,4.832,.046,.071,butter,16)
   f.block(a-3.69,.911,z-1.211,.297,4.469,3.857,pink,4)
  }
  if(k===1)for(let i=0;i<2;i++)f.block(a-3.568,.793,-5.177-i*4.16,.994,12.989,1.317,pink,5)
 }
 f.block(20.634,.92,-10.691,42.055,22.821,.486,0xa9887c,4)
 // Folded wall of the western tower on O’Neill Way.
 const end=V.along(-57.921,-32.704,-56.527,-32.462,3.001)
 const face=V.along(-56.46,-32.503,-49.621,-39.418,3.001)
 const returnWall=V.along(-49.69,-39.402,-43.413,-33.389,3.001)
 const long=V.along(-61.958,-51.848,-58.284,-47.425,3.001)
 for(const {f,w}of [end,face,returnWall,long]){
  f.block(w*.5,-.241,-.157,w+.144,6.058,.672,pink,5)
  for(let i=0;i<10;i++)bands(f,0,w,5.337+4.172*i,.198,4.187)
  f.block(w*.5,46.997,-.045,w+.187,.526,.624,pink,4)
 }
 const cap=V.along(-58.138,-47.526,-57.969,-32.739,3.001)
 for(let i=0;i<11;i++)bands(cap.f,0,cap.w,1.186+4.183*i,.146,4.197)
 const wall=V.along(-54.698,-34.577,-44.097,-34.971,3.001).f
 wall.block(5.396,.227,-1.117,10.964,5.626,2.741,pink,5)
 type(art,'THOMAS P. O’NEILL, JR.','#3a322b','bold',572,48)(wall,5.387,3.411,.311,8.972,.631)
 type(art,'FEDERAL BUILDING','#3a322b','bold',436,48)(wall,5.387,2.796,.311,7.271,.571)
 wall.block(5.54,.029,.945,10.932,1.154,1.711,0xad7964,4)
 for(let j=0;j<12;j++)shrub(B,wall,.622+j*.891,.935,.994,1.262,1.013,j%2?0x82944e:0x728352,j*91)
 for(let i=0;i<=10;i++){
  const a=2.207+i*8.441,h=i===0?17.244:i===1?13.524:9.842
  f.block(a,.948,-.875,1.146,h-.802,1.476,0xe3d6c4,4)
  f.block(a,.96,-.875,1.211,.173,1.51,bronze,4)
  f.block(a,h-.181,-.875,1.31,.312,1.536,0x857564)
  for(let j=1;j<h/1.689;j++)f.block(a,j*1.689,-.875,1.159,.018,1.488,0xd1baa2)
  if(i<10){
   for(let j=1;j<=4;j++){
    const x=a+j*1.694
    f.block(x,h-.088,-1.478,.323,.036,.312,butter,16)
   }
  }
 }
 for(let j=0;j<7;j++){
  const y=.142*j-.098
  f.block(43.842,y,2.768-j*.371,87.911,.212,.449,0xbd9582,4)
  f.block(43.842,y+.191,2.953-j*.371,87.94,.031,.091,0xcda898)
 }
 for(let j=0;j<15;j++){
  const x=1.761+6.048*j
  if(j%3!==1){
   const a=[x,.898,3.045],b=[x,1.865,.297]
   f.beam(a,b,.026,bronze,6)
   f.beam(a,[x,.083,3.045],.033,bronze,6)
   f.beam(b,[x,1.845,-.315],.03,bronze)
   f.beam([x,1.845,-.315],[x,.893,-.315],.028,bronze)
  }else{
   f.block(x,.021,1.562,2.044,.918,3.309,brown,4)
   for(const side of [-1,1]){
    const a=x+.93*side
    B.poly([f.p(a,.848,3.21),f.p(a,.848,-.181),f.p(a,1.977,-.181),f.p(a,.939,3.21)],brown)
    f.beam([a,1.967,-.218],[a,.949,3.196],.114,pink,6)
   }
   shrub(B,f,x,.849,1.19,1.715,.694,0x769445,j)
   S.tree(x-43.423,-31.807,.516,0x9fae41,.919)
  }
 }
 S.clear((a,z)=>a<45.355&&a> -58.554&&z< -24.457&&z> -38)
 S.surface([[-58.48,-24.996],[45.111,-24.654],[45.611,-33.312],[-57.963,-34.474]],0xb1aa9c,4,.092)
 S.path(-58.532,-24.984,45.22,-24.654,.26,0xd1ccbe,4,.101)
 for(let i=0;i<65;i++){
  const x=-57.713+1.575*i,z=-25.614+i*.007
  const q=S.ground(x,z)
  q.lathe(0,0,[[.209,.027],[.202,1.168],[.171,1.196],[0,1.202]],0x6e5b51,10)
  for(let j=0;j<3;j++)q.lathe(0,0,[[.204,.922+j*.059],[.204,.952+j*.059]],0x4f3e35,10)
  S.post(x,z,.213)
  if(i%2===0)S.path(x,z+.58,x,-30.872,.014,0x817b74,4,.094)
 }
 for(let i=0;i<8;i++){
  const x=-54.562+i*13.6
  highLamp(S,scene,x,-27.823)
  S.post(x,-27.823,.128)
 }
}


function arch(B,f,x,y,z,r,h){
 // The upper sash follows the segmental brick arch. Divide the glass
 // into three panes and project the voussoirs out from the bond.
 const seg=34
 for(let i=0;i<seg;i++){
  const a=i*PI/seg,b=(i+1)*PI/seg
  const p=(t,rise,d=0)=>f.p(x+(r+rise)*cos(t),y+(h+rise)*sin(t),z+d)
  const q=t=>f.p(x+r*cos(t),y,z)
  B.poly([q(a),p(a,0),p(b,0),q(b)],0xbfcbdc,8)
  for(const [u,v,d,c]of [[0,.093,.044,venetian],[.096,.338,.115,i%2?sand:brick],[.338,.452,.181,0x96553b]]){
   B.poly([p(a,u,d),p(a,v,d),p(b,v,d),p(b,u,d)],c)
   B.poly([p(a,u,-.026),p(a,u,d),p(b,u,d),p(b,u,-.026)],0x674531)
   B.poly([p(a,v,d),p(a,v,-.012),p(b,v,-.012),p(b,v,d)],brick)
  }
 }
 for(const s of [-1,1]){
  const a=x+s*r/3
  f.block(a,y-.032,z+.073,.189,h*.958,.147,venetian)
  f.block(a,y-.032,z+.169,.065,h*.964,.114,light)
 }
 f.block(x,y+h*.43,z+.036,r*1.77,.08,.094,venetian)
}
function pole(B,f,x,y,z,c){
 f.block(x,y,z,.154,1.171,.291,c)
 for(const h of [y+.12,y+.987]){
  f.block(x,h,z+.179,.239,.086,.357,c)
 }
 f.lathe(x,z+.373,[[0,y+.029],[.109,y+.221],[.122,y+.944,butter,16],[.147,y+.99],[.039,y+1.115],[0,y+1.146]],c,8)
 for(let j=0;j<4;j++)f.block(x+.092*cos(j*PI/2),y+.173,z+.373+.092*sin(j*PI/2),.019,.779,.022,c)
}
function greenBlock(ctx,n=3){
 const {f,B}=ctx
 const w=ctx.w/n
 f.block(w*n/2,4.127,-.317,w*n+.069,20.351,.991,brick,2)
 cornice(f,w*n/2,24.437,.18,w*n+.194,sand,0x8a5742,13*n)
 for(const y of [4.061,7.771]){
  f.block(w*n/2,y,.311,w*n+.031,.332,.356,venetian)
  f.block(w*n/2,y+.318,.368,w*n+.035,.075,.491,light)
  f.block(w*n/2,y-.099,.366,w*n+.041,.079,.382,0x324233)
 }
 for(let i=0;i<=n;i++){
  const x=i*w,a=x+(i===0?.303:i===n?-.352:0)
  f.block(a,-.311,-.353,i===0||i===n?1.048:1.224,8.171,1.676,brick,2)
  f.block(a,7.822,.443,i===0||i===n?1.068:1.231,.217,.398,sand,2)
  f.block(a,8.063,.346,i===0||i===n?1.074:1.173,13.783,.503,brick,2)
  if(i<n){
   const u=x+w*.5
   const pane=(w-1.372)/3
   for(let j=0;j<3;j++){
    const p=4.397+(j===0?0:.844)
    if(j<2){
     for(let k=-1;k<=1;k++)windowUnit(f,u+k*pane,p,.222,pane-.114,j===0?.849:2.413,venetian,{frame:venetian,divide:j===0?0:.554})
    }
    const y=8.523+j*3.769
    for(let k=-1;k<=1;k++){
     windowUnit(f,u+k*pane,y,.262,pane-.399,2.862,sand,{frame:venetian,divide:.583})
     for(let s=-1;s<=1;s++)f.block(u+k*pane+.53*s,y+2.883,.37,.451,.253,.177,sand,2)
    }
   }
   const h=19.692
   f.block(u,h-.334,.337,w,.331,.491,sand,2)
   const r=w*.419
   f.panel(u,h-.121,.325,2*r,1.523,glass,11)
   for(let j=-1.5;j<=1.5;j++)f.block(u+j*2*r/3,h-.131,.443,.176,1.532,.189,venetian)
   f.block(u,h+.155,.457,2*r,.091,.121,venetian)
   arch(B,f,u,h+1.381,.317,r,2.105)
  }
  for(let j=0;j<4;j++){
   const y=8.099+j*3.744
   f.beam([a-.137,y-.107,.612],[a+.127,y+.111,.612],.029,coal)
   f.beam([a+.135,y-.111,.611],[a-.131,y+.107,.611],.029,coal)
   f.block(a,y-.068,.61,.089,.136,.081,iron)
  }
  if(i>0&&i<n)pole(B,f,a,2.038,.541,black)
 }
}
function windowGoods({f,art},a,w,seed,food){
 const tones=[0xd64027,0xb13122,0x63793c,0x8a4926,0x1f6d8b,0xf0ba58,0xf9eac2]
 for(let j=0;j<4;j++){
  const y=.542+j*.419
  f.block(a,y,-2.826,w,.055,.469,0x564e47)
  f.block(a,y-.032,-2.568,w,.039,.035,butter,16)
  const n=round(w/.257)
  for(let k=0;k<n;k++){
   const u=a+w*((k+.5)/n-.5),v=(seed+j*5+round(k*.563))%7
   f.block(u,y+.064,-2.721,.208,food?.243:.157,.189,tones[v])
   f.panel(u,y+.136,-2.623,.156,.047,0xeee5c6)
  }
 }
}
function convenience(ctx){
 const {f,glass,art,B}=ctx,w=ctx.w
 f.block(w*.5,-.216,-2.119,w+.045,.234,4.512,0xa89175,4)
 f.block(w*.5,3.991,-2.117,w+.061,.224,4.502,0xcac1ad)
 f.block(w*.5,-.115,-4.117,w+.049,4.256,.161,0xa79f91,5)
 for(let j=0;j<3;j++)f.block(w/2,3.948,-.797-j*1.332,w-.393,.042,.076,0xffeabe,16)
 for(let j=0;j<3;j++){
  const a=w*(j+.5)/3,W=w/3-1.247,l=a-W/2,r=a+W/2
  f.block(l,-.141,-1.717,.115,4.231,4.21,j===0?0xe7bd95:0xc5b29e)
  f.block(r,-.161,-1.717,.132,4.214,4.213,0xd0c7bc)
  f.block(a,3.586,.32,W,.511,.213,venetian,4)
  f.block(a,3.179,-3.742,W,.638,.096,j===0?0xbc8052:venetian)
  type(art,j===0?'FRESH BAKED':'DRINKS    &    SNACKS','#fff2d5','bold',285,49)(f,a,3.233,-3.654,3.499,.392)
  for(let k=-2;k<=2;k++){
   const x=a+k*.835
   f.block(x,2.32,-3.783,.786,.71,.161,0x4e4534)
   f.panel(x,2.36,-3.693,.706,.623,[0xfe8556,0x45aa77,0xf2ce68][(k+2)%3],16)
  }
  glassWall(ctx,a,2.754,.184,W,.821,5,1,venetian)
  const span=j===0?1.126:j===1?0:2.246
  if(span){
   glassEntry(ctx,a,.024,-.534,j===0?1:2,span,2.731,venetian)
   for(const side of [-1,1]){
    const A=a+side*(span+W)*.25,D=(W-span)/2
    f.block(A,.014,.186,D,.476,.146,venetian)
    glassWall(ctx,A,.479,.214,D,2.284,2,1,venetian)
    f.block(a+side*span*.5,.018,-.124,.096,2.746,.881,venetian)
   }
  }else{
   f.block(a,.011,.181,W,.468,.139,venetian)
   glassWall(ctx,a,.478,.175,W,2.287,5,1,venetian)
   for(let k=0;k<4;k++){
    const u=a+W*(.186*k-.313)
    const msg=art.plate('deal '+k,111,139,(c,w,h)=>{
     rect(c,0,0,w,h,k%2?'#168552':'#439b44')
     ink(c,['COFFEE','FIZZ','SNACKS','CHILL'][k],w/2,26,23,w*.911)
     ink(c,['$2','89¢','$1','ICE'][k],w/2,76,56,w*.926)
     ink(c,'7-ELEVEN',w/2,117,13,w*.832)
    })
    msg(f,u,1.217,.249,.636,.827)
   }
  }
  if(j===0){
   const sign=art.plate('Chip City',478,74,(c,w,h)=>{
    ink(c,'CHIP CITY',w*.5,h*.48,69,w*.777,'#fff6eb','900')
    for(const a of [.062,.938]){
     c.fillStyle='#fff6eb';c.beginPath();c.arc(a*w,h*.45,20,0,2*PI);c.fill()
     rect(c,w*a-3,h*.46,6,32,'#fff6eb')
    }
   })
   sign(f,a,3.591,.621,3.797,.539)
   B.poly([f.p(l,2.984,1.021),f.p(r,2.984,1.021),f.p(r,3.59,.421),f.p(l,3.59,.421)],0x25272a)
   f.block(a,2.854,1.025,W,.162,.067,black)
   for(const s of [-1,1]){
    const x=a+s*1.312
    f.block(x,.06,-1.332,1.131,.963,.8,0xd6ae86,1)
    f.block(x,1.037,-1.316,1.173,.052,.876,0xefdfcb)
    for(let k=-3;k<=3;k++)f.lathe(x+.144*k,-1.122,[[.064,1.089],[.068,1.118],[0,1.127]],0xc97937,8)
   }
   type(art,'COOKIES','#fffef5','bold',208,69)(f,l+.841,1.707,.274,.926,.302)
   f.block(l-.736,.043,.544,.798,2.846,.184,slate)
   f.block(l-.73,2.86,.568,.833,.232,.298,pink)
   type(art,'95','#fff','bold',60,34)(f,l-.756,1.896,.656,.153,.085)
  }else{
   windowGoods(ctx,a,W-.172,j*7,true)
   if(j===2)type(art,'7-ELEVEN','#fcffff','bold',317,59,'#1e4035')(f,a,2.833,.31,2.998,.641)
   for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=a+s*(W+span)*.25
    f.panel(u,1.119+.049*i,.283,(W-span)/2,.055,[0x1c7953,0xe35925,0xf1aa28][i])
   }
  }
 }
}


function ironBlock(ctx){
 const {f,w,B,art}=ctx
 const pale=0xd9c7ad,red=0x9a5441
 f.block(w*.5,4.052,-.303,w,17.431,.92,red,2)
 f.block(w*.5,-.294,-2.049,w,.359,4.497,0xa9a099,4)
 f.block(w*.5,4.046,-2.057,w,.34,4.505,iron,4)
 f.block(w*.5,-.16,-4.15,w,4.568,.306,0x80604d,4)
 for(const side of [.043,w-.032])f.block(side,-.19,-2.071,.127,4.389,4.657,iron)
 f.block(w*.5,3.428,.287,w,.77,.391,iron)
 f.block(w*.5,4.166,.352,w,.077,.479,coal)
 f.block(w*.5,3.367,.359,w,.081,.408,black)
 for(let i=0;i<9;i++){
  const a=w*((i+.5)/9)
  windowUnit(f,a,4.226,.216,w/9-.156,2.838,iron,{frame:iron,divide:.637,sashes:2})
  for(let k=0;k<4;k++)windowUnit(f,a,8.194+k*3.203,.226,1.421,2.132,k===3?0x804737:0x785041,{frame:iron,divide:.517})
 }
 cornice(f,w*.5,7.47,.167,w+.074,red,iron)
 cornice(f,w*.5,21.346,.211,w+.11,sand,iron,37)
 const names=['PNC BANK','North Station Liquors','QDOBA'],width=[7.469,7.689,w-15.158]
 let x=0
 for(let i=0;i<3;i++){
  const span=width[i],a=x+span*.5,edge=x+span
  const center=a+(i===0?-1.905:i===2?1.021:.526),door=i===0?2.446:1.651
  const backing=i===0?0x945027:i===1?0x383334:0xac977a
  f.block(a,.014,-3.943,span,3.997,.179,backing)
  f.block(a,3.849,-2.044,span-.743,.053,.132,butter,16)
  for(let j=-2;j<=2;j++){
   const X=a+1.177*j
   f.block(X,2.394,-3.685,1.062,.656,.215,coal)
   f.panel(X,2.44,-3.572,.99,.548,i===0?0x3997b4:i===1?0x525e63:0xe29735,i===0?16:4)
   for(let k=0;k<4;k++)f.panel(X,2.531+.094*k,-3.557,.68-.059*k,.028,butter,16)
   f.block(X,3.319,-1.588,.038,.8,.034,iron)
   f.lathe(X,-1.588,[[0,3.339],[.213,3.368,butter,16],[.216,3.418],[.051,3.552],[0,3.557]],iron,10)
  }
  f.block(a,3.986,-.479,span-.576,.033,.065,butter,16)
  f.block(edge,-.241,-1.511,.502,4.294,4.262,iron)
  for(const b of [x+.067,center-door*.5,center+door*.5,edge-.114]){
   f.block(b,.028,.314,.212,3.376,.417,iron)
   f.block(b,.061,.423,.304,.49,.341,black)
   f.block(b,3.042,.42,.303,.314,.349,iron)
   for(let j=0;j<3;j++)f.block(b,3.175+j*.076,.453,.366,.048,.377,coal)
  }
  f.block(center,2.796,-.528,door,.541,2.047,0x463e39)
  glassEntry(ctx,center,.082,-1.397,2,door,2.699,black)
  for(let side of [-1,1]){
   const X=center+side*door*.5,A=side===1?edge:x
   f.block(X,.016,-.627,.184,3.27,1.871,black)
   const u=(X+A)/2,W=abs(X-A)-.177
   if(W<.35)continue
   f.block(u,.043,.257,W,.584,.214,iron)
   f.block(u,2.695,.307,W,.647,.236,iron)
   glassWall(ctx,u,.676,.379,W,2.011,max(1,round(W/2.615)),1,black,.091)
   if(i===1)windowGoods(ctx,u,W-.222,4,false)
   if(i===2){
    for(let j=-2;j<=2;j++)f.block(u+j*.371,1.152,-2.379,.287,.059,.294,0xf2e2bb)
    f.block(u,.115,-2.436,W-.127,.939,.941,0x724d35,1)
    f.block(u,1.069,-2.426,W-.055,.074,1.108,slate)
   }
   const ad=art.plate('Portland '+i+side,159,219,(c,w,h)=>{
    rect(c,0,0,w,h,['#27374b','#a89462','#efd3a7'][i])
    ink(c,['PNC',side<0?'NORTH':'STATION','QDOBA'][i],w/2,32,34,w*.9)
    ink(c,['BANK',side<0?'LOCAL':'CRAFT',side<0?'BOWLS':'TACOS'][i],w/2,h*.774,26,w*.914)
    if(i===0){
     ink(c,'ATM',w/2,h*.459,48,w*.814,'#eb7f35')
    }else if(i===1){
     for(let j=0;j<3;j++){
      const x=22+j*43
      rect(c,x,71-8*(j%2),29,62+8*(j%2),['#386975','#d69547','#235049'][j],4)
      rect(c,x+3,83,23,35,'#e9ddbd')
      ink(c,'B',x+15,101,13,22,'#152339')
     }
    }else{
     c.beginPath();c.ellipse(79,99,59,42,0,0,2*PI);c.fillStyle='#bf6927';c.fill()
     for(let j=0;j<37;j++){
      c.beginPath();c.arc(79+cos(2.4*j)*7.65*Math.sqrt(j),99+sin(2.4*j)*4.7*Math.sqrt(j),7,0,2*PI)
      c.fillStyle=['#f5c057','#668231','#7b361e','#efde9a'][j%4];c.fill()
     }
    }
    ink(c,'—  BOSTON  —',w/2,h*.903,12,w*.83)
   })
   if(W>.845)ad(f,u+W*.193,.887,.413,min(1.269,W*.477),1.632)
  }
  const logo=type(art,names[i],['#e3e6f8','#eb4238','#ffad14'][i],i===2?'900':'bold',i===1?542:317,67)
  logo(f,a+(i===0?.243:i===2?-.729:0),3.427,.542,i===0?3.445:i===1?6.816:3.186,.717)
  if(i===0)f.block(a-1.896,3.538,.544,.534,.519,.207,0xf39742,16)
  if(i===2)type(art,'M E X I C A N   E A T S','#48392d','bold',256,49,'#eee8d1')(f,a+2.154,3.558,.521,2.391,.338)
  const X=i===0?x+.386:x+.559
  const tone=i===0?0x304d89:i===1?0x8e3031:0x263049
  f.block(X,3.434,1.093,.187,.719,1.286,tone)
  if(i===0){
   f.lathe(X,1.609,[[.121,.024],[.126,3.524]],0xcb623a,11)
   f.block(3.241,.13,-1.995,1.911,.854,.661,0xb49e85)
  }
  for(let j of [-1,1]){
   const [xx,,zz]=f.p(X,0,1.097),[XX,,ZZ]=f.p(X,0,1.097+j)
   const q=B.frame(xx,zz,XX-xx,ZZ-zz,2.999)
   type(art,['PNC','Liquors','QDOBA'][i],i===2?'#ffb631':'#fff','900',142,53)(q,0,3.529,.109,1.059,.484)
  }
  x=edge
 }
}
function portlandFace(ctx){
 const {w,f,art}=ctx
 greenBlock(ctx,5)
 for(let i=0;i<5;i++){
  const u=w*(i+.5)/5,W=w/5-1.246
  f.block(u,-.232,-.421,W+.457,4.394,.829,i<2?0xc0c4bc:0x3b3f3b)
  f.block(u,.013,.084,W+.161,.463,.194,venetian)
  glassWall(ctx,u,.421,.18,W,3.526,5,1,venetian)
  if(i===0){
   f.panel(u,.472,.219,W,2.218,glass,8)
   for(const [k,c]of [0x1d7554,0xea7234,0xf2ae29].entries())f.panel(u,1.149+.052*k,.254,W,.055,c)
   type(art,'7-ELEVEN','#eee','bold',242,59,'#307857')(f,u,1.453,.271,1.536,.376)
  }else if(i===2){
   f.panel(u,.027,.299,2.672,2.344,glass,8)
   glassEntry(ctx,u,.027,.361,2,2.731,2.469,venetian)
   type(art,'PORTLAND STREET','#f6e7c8')(f,u,2.777,.272,2.705,.343)
  }
 }
}


function boulevard(V,g){
 const {S,scene,B,art}=V
 S.clear((x,z)=>x< -29.05&&x> -75.27&&z> -.54&&z<3.419)
 for(const x of [-65.991,-51.434,-44.298,-35.733]){
  const q=S.ground(x,2.329)
  q.block(0,.048,0,1.372,.057,.892,iron)
  for(let i=0;i<12;i++)q.block(i*.113-.62,.106,0,.029,.019,.814,black)
  S.tree(x,2.327,.759,0x88a049,.082);S.post(x,2.327,.19)
 }
 for(let x of [-50.573,-36.855,-71.932])highLamp(S,scene,x,2.689)
 S.surface([[-74.433,.1],[-29.601,.048],[-29.608,3.606],[-73.948,3.199]],0xb9afa4,4,.089,1.91)
 for(let i=0;i<26;i++){
  const x=-73.499+1.696*i
  S.path(x,0,x,3.249,.021,0x7e756b,0,.091)
 }
 for(let x of [-47.31,-69.664]){
  const q=S.ground(x,2.774)
  q.block(0,0,0,.811,1.124,.539,0x363535,4)
  q.block(0,1.121,0,.845,.097,.574,iron)
  q.panel(0,.157,.28,.67,.648,x<-60?0xb53849:0x2f6481)
  type(art,'BOSTON','#f4eac9')(q,0,.391,.293,.554,.101)
  q.block(0,.893,.272,.592,.154,.026,0x17171a)
  S.post(x,2.774,.329)
 }
 // Two-way median bikeway. Leave intersections open, even though the
 // parallel survey centrelines are separate from one another.
 const mid=x=>14.398+.0076*x
 const prev=g.sidewalkClaim
 g.sidewalkClaim=(x,z)=>{
  if(prev?.(x,z))return true
  if(x<941||x>1185||z< -1312||z> -1114)return false
  const [a,d]=S.local(x,z)
  return a<82&&a> -177&&abs(d-mid(a))<1.983
 }
 for(let [l,r]of [[-77.391,-28.812],[-15.351,28.241],[44.685,81.113],[-129.634,-94.633],[-176.131,-148.895]]){
  const z=mid(l),Z=mid(r)
  S.path(l,z,r,Z,2.992,0x9f9e93,4,.067)
  S.path(l,z,r,Z,2.322,0x5f605c,4,.075)
  for(let j of [-1,1]){
   const zz=z+j*1.301
   // Gently raised dividers separated at the crossings.
   const n=round((r-l)/1.759)
   for(let i=0;i<n;i++){
    const x=l+(r-l)*(i+.5)/n
    S.ground(x,mid(x)+1.343*j,.99997,.0076).block(0,.018,0,(r-l)/n-.018,.153,.39,0xc7bfae,4)
   }
   const x=j===1?r-2.741:l+2.741
   const c=mid(x)+.579*j
   S.path(x-.532*j,c,x+.406*j,c,.09,0xf1e7d4,0,.082)
   for(let s of [-1,1])S.path(x+.438*j,c,x+.094*j,c+.252*s,.081,0xf1e7d4,0,.082)
   S.path(l,zz,r,Z+j*1.301,.091,0xf5ead1,0,.086)
  }
  for(let a=l+.649;a<r-1;a+=3.19)S.path(a,mid(a),a+1,mid(a+1),.074,0xe1b754,0,.08)
 }
 for(let x of [-31.992,-12.091,24.218,-72.773,48.193]){
  const y=mid(x)-1.333,q=S.ground(x,y)
   q.lathe(0,0,[[.151,.137],[.148,.204],[.08,.225],[.058,4.673]],0x706e66,10)
   q.block(.247,4.594,0,.549,.111,.147,slate)
   q.block(.437,4.548,0,.388,.04,.182,butter,16)
   S.light(scene,x,y,4.536,0xf7edd5,.423)
   S.post(x,y,.127)
 }
}
export function westEnd(scene,g,mat){
 const O=frontage(scene,g,mat,north,1024)
 federal(O)
 O.finish('O’Neill · granite colonnade and steps',289,2,-34)
 const V=frontage(scene,g,mat,harp,1024,2.999)
 const green=V.along(-50.328,.134,-29.645,.409)
 greenBlock(green);convenience(green)
 ironBlock(V.along(-73.69,.259,-50.314,.123))
 portlandFace(V.along(-29.626,.402,-32.419,-37.761))
 boulevard(V,g)
 V.finish('Causeway and Portland · bank, liquor store, Qdoba, Chip City and 7-Eleven',268,-61,0)
}
