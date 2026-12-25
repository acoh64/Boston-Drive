import * as T from 'three'
import {batch} from '../architectural.js'
import {site,areaDetail,bench,shrub} from '../publicWorks.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {berryLogo,flight,cornerMural} from './berryArt.js'
import {berry as q} from './arrowPlan.js'
const {sin,cos,PI}=Math
const ivory=0xf0e8cb,trim=0xf7f3eb,gray=0x978976,stone=0xcac0ac,iron=0x2a2a2c,cream=0xe4d7b2,oak=0xb98d5a

function sash(f,x,y,w,h,shade=false,tone=0xa9aaaa,depth=0){
 f.panel(x,y,depth+.023,w,h,tone,8)
 f.block(x,y-.08,depth+.056,w+.224,.088,.145,trim)
 f.block(x,y+h,depth+.051,w+.233,.091,.121,trim)
 f.block(x,y+h+.088,depth+.077,w+.266,.035,.154,trim)
 for(const s of [-1,1]){
  f.block(x+s*(w*.5+.04),y,depth+.043,.091,h,.094,trim)
  if(shade){
   const a=x+s*(w*.5+.321)
   f.block(a,y-.037,depth+.047,.371,h+.136,.066,0x30383f)
   f.panel(a,y+.027,depth+.088,.293,h*.464,0x606368,7)
   f.panel(a,y+h*.546,depth+.088,.293,h*.451,0x565960,7)
  }
  f.panel(x+s*w/6,y,depth+.028,.018,h,trim)
 }
 f.block(x,y+h*.49,depth+.049,w,.051,.045,trim)
 for(const i of [1,3])f.panel(x,y+h*i*.25,depth+.028,w,.017,trim)
}
function platform(f,x,y,w,z=0){
 for(const a of [0,.978])f.block(x,y+a,z+.769,w,.043,.048,cream)
 for(let i=0;i<10;i++)f.block(x,y,z+.04+i*.078,w,.032,.044,0xa59675)
 for(let i=0,n=Math.ceil(w/.176);i<=n;i++){
  const a=x+w*(i/n-.5)
  f.block(a,y,z+.769,.017,1,.018,cream)
  if(i%7===0||i===n){
   f.block(a,y-.112,z+.367,.052,.121,.823,cream)
   f.beam([a,y-.571,z],[a,y-.064,z+.723],.021,cream)
  }
 }
 for(const s of [-1,1]){
  const a=x+s*w/2
  f.block(a,y+.97,z+.38,.042,.048,.796,cream)
  for(let j=0;j<5;j++)f.block(a,y,z+.076+j*.155,.018,.974,.018,cream)
 }
}
function escape(f,x,y,n,z=0){
 for(const a of [-.231,.231])f.block(x+a,y,z+.55,.043,n*.277,.033,cream)
 for(let j=0;j<n;j++)f.block(x,y+.024+j*.277,z+.55,.479,.025,.031,cream)
}
function lamp(f,x,y,d=0){
 const p=[[0,0],[.117,.047],[.221,.178],[.289,.256],[.397,.284],[.477,.208],[.487,-.031]]
 for(let i=1;i<p.length;i++){
  const a=j=>[x,y+p[j][1],d+p[j][0]]
  f.beam(a(i-1),a(i),.017,iron,6)
 }
 f.block(x,y-.071,d+.033,.133,.156,.083,iron)
 f.lathe(x,d+.485,[[0,y-.093],[.118,y-.105,0xfffcdb,16],[.173,y-.1,iron],
  [.176,y-.08],[.141,y-.071],[.107,y+.013],[.051,y+.024],[.038,y+.089],[0,y+.089]],iron,16)
}
function structure(B,f,S,E,M){
 // Low brick sill along Mass Ave. The Arrow side of the roof has been
 // extended upright over two floors and stepped back at the lot line.
 f.block(-1.33,2.674,-4.404,21.084,4.634,8.735,ivory,1)
 f.block(-1.253,7.267,-2.103,20.937,3.784,4.154,ivory,1)
 f.block(-6.418,2.717,.239,10.153,8.389,.612,ivory,1)
 for(const [x,z,w] of [[-6.417,.546,10.099],[3.94,-.024,10.558]]){
  f.block(x,2.682,z,w,.076,.22,gray)
  f.block(x,2.723,z,w,.101,.195,trim)
  f.block(x,2.803,z+.047,w,.055,.209,cream)
  f.block(x,10.767,z,w,.166,.367,trim)
  f.block(x,10.927,z,w+.207,.086,.568,cream)
  f.block(x,11,z,w+.26,.057,.622,0x8d877e)
  for(const s of [-1,1])f.block(x+s*(w/2-.091),2.775,z+.025,.144,8.021,.084,trim)
  for(let i=0;i<3;i++){
   const ff=S.F(0,z,1,0,q.y)
   const xs=x<0?[-10.307,-8.806,-7.172,-5.778,-3.901,-2.526]:
    [-.416,1.591,3.61,4.859,6.863,8.144]
   for(let j=0;j<xs.length;j++){
    const a=xs[j]
    const short=i!==2&&j===2&&x>0
    if(i===2&&((x<0&&j===1)||x>0&&(j<2||j>3)))continue
    const y=[3.371,6.061,8.921][i]
    if(i===2&&x<0&&j>=3)continue
    sash(ff,a,y+(short?.712:i===2?.257:0),short?.46:.729,i===2?1.012:short?.668:1.479,false,
     [0xcdd2cc,0x929a9b,0x88888a,0xefdecb,0xf7eee1][(j+3*i)%5])
    if(i===0&&j===4&&x>0){
     ff.block(a,y+.771,.091,.63,.449,.28,0x8c8880)
     ff.panel(a,y+.808,.235,.504,.377,0x292d33,7)
    }
   }
   if(x<0&&i===2){
    ff.block(-3.91,yTop,.054,3.18,1.315,.187,trim)
    for(const m of [-1,0,1])ff.panel(-3.91+.973*m,yTop+.091,.151,.923,1.097,0xbbbfc7,11)
   }
  }
  platform(f,x,5.341,w-.793,z)
  const X=x+(x>0?-3.4:-3.801)
  platform(f,X,8.613,2.244,z)
  escape(f,X+.704,5.331,16,z)
  if(x<0)escape(f,X-.747,2.709,11,z)
 }
 f.block(-1.235,11.014,-2.09,21.216,.112,4.477,0x827b6d,4)
 f.block(-6.43,11.055,.155,10.39,.095,.946,0x777367)
 // Gable and front pitch.
 const p=f.p
 B.poly([p(-12.077,7.355,-9.084),p(-12.077,11.157,-4.212),p(9.375,11.157,-4.212),p(9.375,7.355,-9.084)],0x716a61,3,[0,0,0,2,6,2,6,0])
 for(const s of [-1,1]){
  const x=s>0?9.216:-11.88
  B.poly([p(x,7.299,-8.794),p(x,11.085,-4.157),p(x,7.299,-4.157)],ivory,1,[0,0,1.93,1.577,1.93,0])
  f.beam([x,7.318,-8.973],[x,11.087,-4.33],.098,trim)
 }
 for(const [y,d,h,k,c]of [[6.962,0,.16,.153,cream],[7.147,.097,.114,.31,trim],[7.235,.198,.108,.484,trim],[7.297,.246,.064,.424,gray]]){
  M.block(10.49,y,d,21.26,h,k,c)
 }
 for(let i=0;i<108;i++)M.block(.04+i*.195,7.014,.11,.081,.132,.132,trim)
 for(let j=0;j<5;j++){
  const a=2.079+4.184*j
  for(const xx of [a-.936,a+.946])sash(M,xx,4.836,.826,1.364,true,0x9ca0aa)
  // Dormer side cheeks, pediment and boxed eaves.
  M.block(a,7.816,-2.343,1.137,1.604,3.082,ivory,1)
  sash(M,a,8.014,.718,1.131,false,0xb6bdc7,-.799)
  B.poly([M.p(a-.66,9.38,-.755),M.p(a+.66,9.38,-.755),M.p(a,9.77,-.755)],ivory,1)
  for(const s of [-1,1]){
   M.beam([a+s*.729,9.36,-.695],[a,9.82,-.695],.064,trim,6)
   B.poly([M.p(a+s*.733,9.363,-.677),M.p(a,9.825,-.677),M.p(a,9.825,-4.121),M.p(a+s*.733,9.363,-4.132)],0x776e61,3)
  }
 }
 E.panel(-4.37,2.694,.011,8.709,4.621,ivory,1)
 E.panel(-6.648,7.303,.011,4.118,3.701,ivory,1)
 for(const z of [-5.891,-2.136])sash(E,z,4.724,.821,1.499,true)
 sash(E,-4.355,8.027,.77,1.243,true)
 for(const x of [-9.756,-2.106,4.178]){
  f.block(x,9.891,-4.254,.514,1.694,.614,0x9c6251,2)
  f.block(x,11.509,-4.254,.653,.147,.761,stone)
 }
 for(const x of [-8.533,-1.93,3.619,6.811]){
  f.block(x,11.146,-2.647,.968,.714,.921,0x9b9a95,7)
  f.lathe(x,-2.647,[[.311,11.829],[.311,11.89],[0,11.89]],iron,13)
 }
}
const yTop=9.061
function display(f,x,start,y,w,h,k=trim,c=0xaeb1ab,panes=1){
 f.block(x,y-.121,start+.069,w+.267,.125,.211,k)
 f.block(x,y+h,start+.043,w+.236,.104,.138,k)
 for(let i=0;i<=panes;i++){
  const X=x+w*(i/panes-.5)
  f.block(X,y-.011,start+.036,i&&i<panes?.064:.105,h+.028,.109,k)
  if(i<panes)f.panel(X+w*.5/panes,y,start+.031,w/panes-.021,h,c,8)
 }
}
function sign(art,f,x,y,z,W,H,s,color='#242329',style='bold 71px Arial',bg=null){
 art.plate(s,332,104,(c,w,h)=>{
  if(bg)rect(c,0,0,w,h,bg,9)
  ink(c,s,w/2,h*.53,71,w*.95,color,style)
 })(f,x,y,z,W,H)
}
function massAve(B,M,art,S,f,E){
 M.block(10.47,-.311,-.654,21.046,1.171,1.302,0x815340,2)
 M.block(10.449,3.201,-.497,21.01,1.642,1.012,ivory,1)
 const spans=[[1.577,2.351],[6.651,2.748],[11.824,2.86],[16.764,2.426],[19.689,1.81]]
 let left=.007
 for(const [i,x]of [3.982,9.178,14.284,20.961].entries()){
  const a=x-.826
  M.block((left+a)/2,.817,-.253,a-left,2.475,.51,ivory,1)
  M.block(x+.825,1,-.03,.159,2.698,.128,trim)
  if(i===3)break
  M.block(x,3.254,-.127,1.819,.365,.342,ivory,1)
  M.block(x,3.374,.174,1.874,.148,.291,trim)
  M.block(x,3.529,.187,2.001,.05,.391,cream)
  M.block(x,1.139,-.487,1.568,2.241,.257,0x695e54)
  M.block(x,1.231,-.333,1.01,2.144,.062,i===0?0x734330:0x304245)
  if(i!==1)M.panel(x,1.641,-.296,.808,1.593,0xbdb3a8,11)
  for(const s of [-1,1])M.block(x+.739*s,.851,-.09,.14,2.52,.402,trim)
  for(let k=0;k<3;k++)M.block(x,.76+k*.144,.271-k*.142,1.301,.157,.63,stone,4)
  M.block(x-.42,2.19,-.243,.037,.273,.076,cream)
  lamp(M,x,3.636)
  sign(art,M,x,2.951,-.263,.404,.139,['1156','1158','1160'][i],'#fff7cb')
  left=x+.89
 }
 for(const [i,[x,w]]of spans.entries()){
  const y=i===0?1.221:1.061
  display(M,x,.019,y,w,3.12-y,trim,0xa8b1b1,i===1||i===2?2:1)
  // Window displays sit behind the vertical muntins.
  if(i===1){
   for(let j=0;j<6;j++){
    const a=x-1.083+j*.426,Y=y+.071+j%2*.052
    M.block(a,Y,.064,.303,.074,.067,0xc9baaa)
    M.lathe(a,.074,[[.129,Y+.074],[.167,Y+.292],[.083,Y+.377],[.062,Y+.471],[0,Y+.471]],0xe9decd,9)
    for(const s of [-1,1])M.beam([a+.121*s,Y+.349,.193],[a,Y+.175,.221],.007,0xc59140)
   }
   sign(art,M,x,1.742,.118,2.072,.222,'MARKET SQUARE JEWELERS','#e7d8b8','54px Georgia')
  }
  if(i===2)sign(art,M,x+.778,2.558,.109,.626,.309,'OPEN','#fa5541','italic bold 68px Arial','#20306e')
  if(i>2){
   art.plate('bubble teas',380,290,(c,w,h)=>{
    rect(c,0,0,w,h,'#f2e6d8')
    ink(c,'KUNG FU TEA',w/2,39,44,323,'#b6242a','bold')
    for(let j=0;j<6;j++){
     const a=37+j*61,b=96+(j%3)*21
     rect(c,a-2,b-24,5,37,'#201824')
     rect(c,a-24,b,49,102,['#cf6b67','#cf5572','#adbe88','#d9af6e','#e8b0b6','#874b3e'][j],8)
     rect(c,a-24,b+1,49,15,'#fffcf2')
     for(let k=0;k<10;k++)rect(c,a-22+k%5*9,b+85+(k%2)*8,7,7,'#3c2542',3)
    }
   })(M,x,1.216,.089,w*.97,1.666)
  }
 }
 M.block(15.33,3.303,.454,.033,.044,.988,iron)
 const blade=S.F(9.2-15.33,-9.413,0,-1,q.y)
 blade.block(0,2.34,0,.674,.831,.128,iron)
 for(let s of [-1,1]){
  const face=S.F(9.2-15.33,-9.413,0,-s,q.y)
  for(const [i,word]of ['KUNG','FU','TEA'].entries())sign(art,face,0,2.944-i*.254,.071,.579,.181,word,i===1?'#e34236':'#fff2df')
 }
 E.block(-3.023,-.491,-.14,6.101,3.168,.236,ivory,1)
 // The low lean-to housing the waffle shop, beside BerryLine's side café.
 f.block(10.919,.913,-5.43,3.434,2.687,5.699,ivory,1)
 f.block(10.919,-.634,-5.43,3.427,1.674,5.687,0x854930,2)
 const p=f.p
 B.poly([p(9.102,5.032,-2.475),p(12.845,3.544,-2.475),p(12.845,3.544,-8.496),p(9.102,5.032,-8.496)],0x766e5f,3)
 for(const z of [-2.538,-8.383]){
  B.poly([p(9.156,4.938,z),p(12.706,3.556,z),p(9.156,3.553,z)],ivory,1,[0,.603,1.446,0,0,0])
  f.beam([9.127,4.974,z],[12.811,3.536,z],.076,trim)
  f.block(10.911,3.44,z,3.69,.133,.211,trim)
 }
 const side=S.F(12.63,0,0,-1,q.y)
 side.panel(5.426,.976,.01,5.667,2.572,ivory,1)
 side.panel(5.426,-.295,.019,5.667,1.268,0x9a5e47,2)
 display(side,4.036,.021,1.24,1.84,1.97)
 display(side,6.618,.021,1.24,1.989,1.97)
 display(M,-2.533,-.488,1.314,1.022,1.833)
 M.block(-.975,.899,-.447,1.164,2.446,.323,0xeedfc2)
 display(M,-.971,-.277,1.14,.81,1.981,0xf1e5d7,0x979696)
 sign(art,M,1.576,1.566,.113,1.402,.296,"Zinneken’s",'#f49269','italic bold 84px Georgia')
 sign(art,M,-.975,3.196,-.197,.328,.141,'1154')
 lamp(M,-.96,3.536,-.409)
 const a=S.F(11.854,-7.864,0,-1,q.y)
 for(let i=0;i<4;i++){
  a.block(0,.229+i*.184,.201-i*.291,1.166,.191,.404,stone,4)
 }
}
function cafe(B,f,art,S){
 const plant=(x,z,t=1)=>{
  const g=S.ground(x,z)
  g.lathe(0,0,[[.187,0],[.243,.372],[.264,.407],[.264,.454],[.235,.456],[.207,.407],[0,.402,0x493526]],0xab7953,12)
  shrub(B,g,0,.37,0,.61,.683*t,0x829150,x)
 }
 f.block(-6.423,-.208,.374,10.184,2.929,.35,trim)
 f.block(-6.113,-.072,-2.344,11.665,2.815,4.412,ivory,1)
 f.block(-.718,-.212,1.311,1.445,2.979,.39,trim)
 f.block(-.701,2.744,1.114,1.62,.119,.932,0x746d62,3)
 for(let i=0;i<3;i++)display(f,-9.833+3.274*i,.564,.314,2.891,1.998,trim,0x949490,2)
 sign(art,f,-5.415,2.451,.6,.884,.253,'faro','#675642','82px Georgia')
 sign(art,f,-2.034,2.413,.605,.117,.198,'5')
 display(f,-.706,1.507,.333,1.188,1.996)
 for(let j=0;j<5;j++){
  const y=.403+.366*j
  f.block(-.719,y,1.588,1.067,.034,.109,oak)
  for(let k=0;k<3;k++){
   const x=-1.076+.346*k
   f.lathe(x,1.589,[[.058,y+.028],[.081,y+.167],[0,y+.171]],[0xead6be,0xa96741,0x728270][(k+j)%3],9)
   f.lathe(x,1.591,[[.028,y+.173],[.052,y+.225],[.048,y+.28],[0,y+.303]],0x808953,7)
  }
 }
 const side=S.F(0,0,0,-1,q.y)
 side.block(-.716,-.222,-.129,1.456,2.947,.253,trim)
 display(side,-.751,0,.08,1.042,2.28,0x5f584b)
 sign(art,side,-.742,1.972,.087,.675,.251,'faro','#f7f1e2','82px Georgia')
 f.block(1.841,-.308,-.188,3.677,3.017,.39,trim)
 display(f,1.743,.048,.119,2.931,2.186,trim,0x959996,3)
 f.block(2.09,.417,.317,1.778,.066,.385,stone)
 for(const x of [1.316,2.721])f.block(x,-.17,.325,.081,.594,.311,gray)
 f.block(1.79,-.134,.379,.736,.487,.384,0x245796)
 f.block(1.79,.322,.379,.764,.069,.414,trim)
 lamp(f,1.668,2.573,.086)
 for(const x of [-10.164,-7.131,-4.164]){
  const z=2.815-.145*x
  const ff=S.ground(x,z)
  for(let i=0;i<6;i++)ff.block(0,.751,-.348+.141*i,1.948,.056,.13,0x74503e)
  for(const s of [-1,1]){
   ff.block(0,.434,s*.798,1.976,.055,.341,0x775844)
   ff.block(s*.619,.319,0,.076,.119,1.838,0x614536)
   for(const j of [-1,1])ff.beam([s*.62,-.044,j*.57],[s*.62,.772,-j*.06],.051,0x5c4030,4)
  }
  ff.lathe(0,0,[[.025,.79],[.026,2.676],[.039,2.739],[0,2.784]],oak,9)
  ff.lathe(0,0,[[1.399,2.083],[1.399,2.166],[1.246,2.188],[.364,2.599],[.01,2.661]],0xe8d6b6,8)
  for(let i=0;i<8;i++)ff.beam([0,2.541,0],[1.399*cos(i*PI/4),2.156,1.399*sin(i*PI/4)],.009,oak)
  for(const xx of [-.51,.51])S.post(x+xx,z,.694)
  lamp(f,x,2.581,.59)
  const u=S.ground(x,z+1.235)
  u.block(0,-.055,0,1.438,.469,.434,0x876747,4)
  for(let j=0;j<3;j++)shrub(B,u,(j-1)*.526,.376,0,.604,.482+.18*cos(j+x),0x669253,x*j+5,5)
 }
 for(const [x,z,t]of [[-2.415,1.344,1],[-1.381,1.878,.56],[-.94,2.003,.51],[2.938,.841,2.717]])plant(x,z,t)
 const benchFrame=S.ground(3.103,1.497,0,1)
 bench(benchFrame,0,0,1.018,0x987452,iron)
}
function front(B,S,f,art){
 const logo=berryLogo(art),end=S.F(9.214,0,0,-1,q.y)
 f.block(8.358,-.54,.004,1.733,3.248,.189,trim)
 f.block(7.751,2.352,.117,2.959,.362,.162,trim)
 f.block(6.469,-.358,.043,.16,2.839,.261,trim)
 f.block(6.934,-.41,.108,1.067,.35,.965,stone,4)
 f.block(6.965,-.468,.736,1.231,.304,.431,0xb1a89a,4)
 f.block(8.342,2.278,.201,1.304,.449,.156,0x735448)
 logo(f,8.342,2.286,.285,1.302,.431)
 lamp(f,6.991,2.589,.186)
 end.block(1.352,2.217,.049,2.783,.565,.2,trim)
 for(const a of [.139,1.802,2.382])end.block(a,-.444,.032,a>2?.813:.272,2.77,.181,trim)
 end.block(1.064,-.421,.016,1.633,1.101,.17,trim)
 end.block(.921,2.289,.152,1.466,.453,.168,0x5c4938)
 logo(end,.921,2.294,.245,1.45,.439)
 flight(art)(f,8.346,.843,.115,1.575,1.106)
 cornerMural(art)(f,10.491,.193,-2.519,2.235,2.034)
 f.block(11.807,-.158,-2.502,.972,2.421,.149,trim)
 display(f,11.827,-2.386,.531,.732,1.592)
 for(const s of [-1,1])f.block(11.827+s*.113,.535,-2.308,.026,1.607,.035,trim)
 for(let i=0;i<4;i++)f.block(11.827,.801+i*.345,-2.303,.75,.029,.033,trim)
 lamp(f,11.824,2.569,-2.532)
 // Bay overhang has a shallow, hipped roof.
 const points=[[3.313,-.064],[3.313,1.767],[5.65,1.767],[6.565,1.079],[6.565,.023]]
 const p=f.p
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j]
  const tip=(a,y,k)=>p(a[0]*(1-k)+k*4.568,y,a[1]*(1-k)+k*.11)
  B.poly([tip(a,2.424,0),tip(b,2.424,0),tip(b,2.541,0),tip(a,2.541,0)],trim)
  B.poly([tip(a,2.542,0),tip(b,2.542,0),tip(b,2.791,.998),tip(a,2.791,.998)],0x746e5d,3)
  f.beam(tip(a,2.556,0),tip(b,2.556,0),.036,gray)
 }
 sign(art,f,5.558,1.923,1.729,.172,.243,'3')
 // Weathered steel patio stools and summer tables.
 for(const [x,z,red]of [[9.662,-.619,true],[10.531,-1.924,false]]){
  const u=S.ground(x,z),c=red?0xe75c57:0x87bf43
  u.lathe(0,0,[[.27,.086],[.263,.114],[.056,.162],[.052,.799],[.281,.835],[.362,.837],[.36,.897],[0,.897]],c,22)
  for(const a of (red?[.12,-.85]:[.23,1.694])){
   const X=x+cos(a)*.561,Z=z+sin(a)*.561,h=S.ground(X,Z)
   h.block(0,.539,0,.319,.052,.318,trim)
   h.block(0,.581,0,.093,.02,.028,gray)
   for(let s of [-1,1])for(let t of [-1,1]){
    h.beam([s*.174,0,t*.174],[s*.129,.559,t*.129],.022,trim,5)
    h.beam([s*.158,.213,t*.158],[s*.158,.213,-t*.158],.014,trim,6)
   }
  }
  S.post(x,z,.324)
 }
}
function paving(B,S,f){
 // Brick walks wrap both frontages, stopping at the real curb cut. The
 // setback has picnic tables and a planted triangle at the east end.
 const curb=x=>4.695-.34481*x
 const brick=0xc69277
 S.surface([[-13.119,-.322],[9.33,-.206],[9.33,-3.26],[12.658,-3.26],[12.67,-4.309],
  [37.481,-12.924],[38,-10.427],[36,curb(36)],[ -13.119,curb(-13.119)]],brick,2,.092,1.73)
 S.surface([[-13.418,-8.408],[12.04,-8.222],[13.963,-8.323],[26.196,-10.045],[15.144,-10.148],
  [-13.418,-10.201]],brick,2,.082,1.71)
 S.surface([[12.492,-4.037],[12.492,-8.451],[27.43,-10.202],[26.921,-8.947]],0x69513e,4,.067)
 for(let i=0;i<24;i++){
  const x=-12.9+2.09*i
  S.path(x,curb(x),x+2.091,curb(x+2.091),.169,0xb2aaa5,4,.097)
 }
 for(let j=0;j<6;j++){
  const x=13.631+.304*j,z=-5.92-.102*j
  const r=S.ground(x,z,.315,.949)
  r.block(0,-.008,0,4.21,.086,.173,stone,4)
 }
 for(const x of [15.51,19.262,23.661]){
  const z=curb(x)-3.828
  S.tree(x,z,.666,0x81a351,.127)
  for(let j=0;j<7;j++){
   const a=x+j%3-.87,b=z+.694*sin(3.817*j+x)
   shrub(B,S.ground(a,b),0,.095,0,.684,.605+.27*cos(j*x),0x5a8d38,x*j+2,6)
  }
 }
 const r=S.ground(12.568,-1.902)
 r.lathe(0,0,[[.269,.061],[.278,.878],[.303,.904],[.285,1.016],[.229,1.166],[.137,1.246],[0,1.264]],0x4a433d,18)
 r.block(0,.911,.227,.353,.18,.11,iron)
 S.post(12.565,-1.902,.276)
 for(const x of [16.7,20.671]){
  const z=curb(x)-2.826
  bench(S.ground(x,z,.945,-.328),0,0,1.984,0x775040,iron)
  S.post(x,z,.418)
 }
 S.clear((a,z)=>a> -12.807&&a<32.228&&z<curb(a)+.136&&z> -9.951)
}
export function arrow(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,q.x,q.z,-q.yaw),f=S.F(0,0,1,0,q.y)
 const E=S.F(9.221,-8.782,0,-1,q.y),M=S.F(9.2,-8.774,-1,0,q.y)
 const art=panelAtlas(2048)
 structure(B,f,S,E,M)
 massAve(B,M,art,S,f,E)
 cafe(B,f,art,S)
 front(B,S,f,art)
 paving(B,S,f)
 const reserved=g.sidewalkClaim
 g.sidewalkClaim=(x,z)=>{
  if(Math.abs(x-q.x)<39&&Math.abs(z-q.z)<39){
   const [a,k]=S.local(x,z)
   if(a>6.391&&a<33&&k>1.964-.345*a&&k<5.012-.345*a)return true
   if(a>6.31&&a<13.478&&k> -2.311&&k<1.904)return true
  }
  return !!reserved?.(x,z)
 }
 g.removeArrowHedge=(x,z)=>{
  if(Math.abs(x-q.x)>28||Math.abs(z-q.z)>28)return false
  const [a,k]=S.local(x,z)
  return a>10&&a<29&&k<1&&k> -11
 }
 for(const [x,z] of [[6.91,.585],[1.59,.517],[-7.653,.911],[10.783,-2.038],[-3.119,-9.35],[5.117,-9.25]]){
  S.light(scene,x,z,2.727,0xffd9a4,.439)
 }
 const group=new T.Group()
 group.add(B.mesh('Arrow Street · The storefronts at the bend'))
 art.finish(group,'Harvard Square · window displays and hand-painted signs')
 areaDetail(scene,'3 Arrow St · BerryLine, Faro and the Mass Ave shops',q.x,q.z,472,group)
}
