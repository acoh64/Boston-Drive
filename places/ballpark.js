import * as T from 'three'
import {site,areaDetail} from '../publicWorks.js'
import {batch} from '../architectural.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {type,mark} from './redSign.js'
import {floorPlan} from './space.js'
import {host} from './entry.js'
import {jerseySurvey,jerseyStreet} from './jerseyStreet.js'
import {baseballGrounds} from './diamond.js'
const {max,abs,hypot,round,sin,cos,PI}=Math
const yaw=-1.2189611175
const brick=0xbe7459,band=0x9f5542,lime=0xe4d5b5,pine=0x2e6458,patina=0x487d6d,iron=0x25312e,shutter=0x42746b
const common={district:'Fenway',street:'Jersey Street',short:'Jersey St',boston:true,x:-1940,z:852,yaw,color:'#ff5353'}
export const gameGate=floorPlan({
 ...common,name:'Fenway Park',address:'4 Jersey St',id:'fenway',y:3.976,range:88,
 outside:[.08,-2.53],start:[0,1.74,-1,13],exit:[0,.68,0,-5],
 limits:[-16.03,6.47,.46,14.336],
 fixtures:[[-16.4,-2.04,-1,2.16],[2.03,6.9,-1,2.16],
  [-5.45,-2.58,3.8,6.97],[2.45,5.28,3.8,6.97],[-12.08,-8.98,3.8,6.97],
  [-17,-14.1,2,14.55],[-9.54,-7.54,9.05,10.28],[-2.03,-.61,9.05,10.28],[5.037,6.82,9.05,10.28],
  [-10.57,-4.62,12.91,15],[1.45,7,12.91,15],[-16.85,-13.8,12.89,15]],
 stations:[
  ['bat','Home run derby',.305,12.93,.305,18,'ball'],
  ['view','Find a seat',-12.08,12.93,-12.08,18,'seat'],
  ['third','3rd Base Deck',-7.38,11.99,-7.38,15,'burger'],
  ['big','Big Concourse',3.26,11.99,3.26,15,'bag'],
  ['history','1912 ticket booth',-1.796,5.41,-5,5.41,'trophy']
 ]
})
export const jerseyStand=floorPlan({
 ...common,name:'Tasty Burger',address:'Jersey Street · Gate A',id:'jersey',groupId:'fenway',range:47,
 y:3.274,outside:[49.74,-4.68],start:[49.76,-5.06,49.7,-2],exit:[50.84,-5.63,53,-6],
 limits:[48.018,51.3,-5.81,-3.49],stations:[['order','Burgers & shakes',49.72,-3.996,49.72,0,'burger']]
})
export function parkSurvey(stores,data,blocks){
 // Leave the city model on the horizon and retain both surveyed footprints
 // for vehicle contacts. The close pass includes a completely open bowl.
 for(const id of [58187,67746]){
  const r=host(blocks,id)
  if(r)r.rebuilt=true
 }
 stores.rows=stores.rows.filter(a=>a[3]!==58187)
 jerseySurvey(stores,data,blocks,gameGate)
}
function champion(art,year,red){
 return art.plate('pennant '+year,71,276,(c,w,h)=>{
  rect(c,0,0,w,h,red?'#b7293a':'#122b48')
  rect(c,6,0,1,h,'#fff4cc77');rect(c,w-7,0,1,h,'#fff4cc77')
  c.translate(w/2,h/2);c.rotate(PI/2)
  c.font='900 49px Georgia';c.strokeStyle='#fff4df';c.lineWidth=4;c.textAlign='center';c.textBaseline='middle'
  c.strokeText(year,-42,1,147)
  ink(c,year,-42,1,49,147,red?'#13284b':'#be2230','900 49px Georgia')
  ink(c,red?'WORLD':'AMERICAN',81,-9,13,77,'#fff3db','900')
  ink(c,red?'CHAMPS':'LEAGUE',81,8,12,77,'#fff3db','900')
 })
}
function banner(B,S,art,x,z,base,year,red){
 const f=S.F(x,z,1,0,base)
 f.block(0,4.44,.12,.495,.42,.26,iron)
 f.beam([0,4.65,.19],[0,5.15,1.7],.064,iron)
 f.beam([0,4.47,.19],[0,5.05,1.57],.032,iron)
 f.beam([0,9.77,.16],[0,9.77,1.765],.04,iron)
 const draw=champion(art,year,red)
 for(const dir of [-1,1])draw(S.F(x-.009*dir,z+.972,0,dir,base),0,5.13,.005,1.34,4.625)
}
function windowBank(f,x,y,z,w,h,n,trim=0xe6e4d8){
 f.block(x,y,z,w,h,.16,0x60473d)
 f.panel(x,y+.06,z+.091,w-.145,h-.137,0xb6c0bd,8)
 for(let i=0;i<=n;i++)f.block(x+w*(i/n-.5),y,z+.112,i===0||i===n?.089:.064,h,.046,trim)
 for(let i=0;i<3;i++)f.block(x,y+[0,.508,.993][i]*h,z+.121,w+.04,.066,.061,trim)
 for(let i=0;i<n*3;i++)if(i%3)f.panel(x+w*(i/n/3-.5),y+.523*h,z+.13,.024,h*.463,trim)
}
function entryArch(B,f,x,open,style){
 const r=1.32,y=3.372
 for(let i=0;i<18;i++){
  const a=i*PI/18,b=(i+1)*PI/18
  const v=(t,k,d,h)=>f.p(x+k*cos(t),y+h*sin(t),d)
  B.poly([v(a,r,.306,.452),v(b,r,.306,.452),v(b,r+.227,.306,.824),v(a,r+.227,.306,.824)],i%2?0xb56147:0xc77252,2,[0,0,.11,0,.11,.178,0,.178])
  B.poly([v(a,r,.298,.452),v(b,r,.298,.452),v(b,r,-.152,.452),v(a,r,-.152,.452)],band)
  B.poly([f.p(x,2.932,.194),v(a,r,.194,.452),v(b,r,.194,.452)],style?0x283e3c:pine)
  f.beam([x+r*cos(a),y+.451*sin(a),.221],[x+r*cos(b),y+.451*sin(b),.221],.049,patina,4)
 }
 if(style){
  for(let k=-3;k<=3;k++){
   const a=k*.34
   f.block(x+a,3.065,.227,.043,.707-.156*a*a,.046,pine)
   for(let s of [-1,1])f.beam([x+a,3.08,.227],[x+a+s*.292,3.708-.159*a*a,.227],.021,patina,4)
  }
 }
 B.poly([[-.174,3.828],[.174,3.828],[.267,4.542],[-.267,4.542]].map(([a,h])=>f.p(x+a,h,.347)),lime,4)
 f.block(x,2.977,.112,2.76,.162,.276,pine)
 f.block(x,3.059,.209,2.71,.052,.133,patina)
 for(const i of [-1,1])f.block(x+1.312*i,-.13,.073,.128,3.223,.375,pine)
 if(!open)f.block(x,-.28,.029,2.566,3.304,.118,shutter,7)
 else{
  f.block(x,2.717,-.256,2.629,.351,.214,iron)
  if(open===2)return
  for(const i of [-1,1]){
   f.block(x+i*.827,0,-.426,.343,.91,.776,iron,4)
   f.block(x+i*.827,.93,-.446,.36,.126,.8,patina)
   f.block(x+i*.827,1.055,-.186,.26,.147,.118,0x68edd2,16)
   for(let k=0;k<3;k++)f.beam([x+i*.69,.686,-.336],[x+i*.176,.686+.287*sin(k*2*PI/3),-.336+.29*cos(k*2*PI/3)],.026,0xa7aaaa)
  }
 }
}
function historic(B,S,art){
 const f=S.F(0,0,1,0,3.976)
 const mid=-14.094
 for(const [p,r,start]of [[-34.69,-23.51,-32.14],[-23.51,-4.68,-21.026],[-4.68,6.51,-3.527]]){
  const main=p===-23.51,w=r-p,x=(p+r)*.5,west=p<-24
  const n=main?5:3
  const left=i=>start+i*(main?3.466:3.527)
  f.block(x,3.523,-.19,w,8.403,.75,brick,2)
  f.block(x,11.867,-1.669,w,.29,3.97,band,2)
  f.block(x,12.14,-1.669,w,.104,3.97,lime,4)
  if(main){
   for(let i=0;i<3;i++)f.block(mid,12.051+i*.319,-.083,13-i*1.113,.48,.77,brick,2)
   f.block(mid,11.58,.272,11.204,1.635,.175,lime,4)
   for(let j=0;j<3;j++)f.block(mid,13.194+j*.21,.184,11.165-3.654*j,.235,.513,j===2?lime:band,4)
   type(art,'F E N W A Y   P A R K','#894331','900 56px Georgia',724,79)(f,mid,11.823,.367,10.184,1.175)
   type(art,'1 9 1 2','#713a2d','900',140,55)(f,mid,13.508,.46,1.871,.345)
  }
  for(const [h,z,k]of [[.01,.153,.139],[6.269,.244,.103],[10.276,.249,.166],[11.183,.278,.21],[11.683,.262,.138]])if(h>0.1)f.block(x,h,z,w,k,.185,band,2)
  if(!main)for(let j=p+.215;j<r;j+=.321)f.block(j,11.405,.233,.189,.318,.226,brick,2)
  for(let j=p+.751;j<r-.154;j+=.644){
   const b=main?10.931:west?4.779:10.931
   B.poly([[0,-.13],[.17,0],[0,.13],[-.17,0]].map(([a,h])=>f.p(j+a,b+h,.266)),lime,4)
  }
  let leftEdge=p
  for(let i=0;i<n;i++){
   const a=left(i),L=a-1.336,R=a+1.336
   f.block((leftEdge+L)/2,-.731,-.19,L-leftEdge,4.286,.75,brick,2)
   f.block((leftEdge+L)/2,-.657,.026,L-leftEdge,.784,.504,lime,4)
   if(i>0){
    const b=(leftEdge+L)/2
    f.block(b,2.192,.278,.34,.661,.23,0x412e21)
    f.lathe(b,.453,[[.016,2.079],[.159,2.21],[.121,2.33],[.121,2.781,0xffe4ad,16],[.159,2.814],[.01,2.937]],iron,8)
    for(const c of [-1,0,1])f.block(b+c*.1,2.29,.557,.016,.51,.02,0x432f22)
   }
   entryArch(B,f,a,abs(a)<.1?2:(!west&&a>-16?1:0),!west)
   leftEdge=R
   if(!west)windowBank(f,a,4.702,.215,2.55,.827,2)
   f.block(a,5.939,.198,2.479,.303,.147,brick,2)
   if(main)windowBank(f,a,7.171,.236,2.883,2.336,3)
   else for(const k of [-1,1])windowBank(f,a+.734*k,7.272,.236,1.1,2.345,1)
  }
  f.block((leftEdge+r)/2,-.731,-.19,r-leftEdge,4.286,.75,brick,2)
  f.block((leftEdge+r)/2,-.657,.026,r-leftEdge,.784,.504,lime,4)
  for(const k of [p,r])if(k!==r||r===6.51){
   f.block(k,-.612,.081,.909,12.916,.521,brick,2)
   for(const h of [-.471,.471])f.block(k+h,.18,.196,.16,11.84,.373,band,2)
   for(let h=4.833;h<11;h+=.683)B.poly([[0,-.266],[.156,0],[0,.266],[-.156,0]].map(([a,H])=>f.p(k+a,h+H,.374)),lime,4)
   f.block(k,1.467,.334,.628,1.372,.114,0x483f32,4)
   for(let j=0;j<15;j++)f.panel(k,1.678+j*.066,.398,.417,.031,0xa88859)
  }
 }
 const blade=S.F(-23.605,1.048,0,1,4.113)
 blade.block(0,3.36,0,1.52,1.54,.125,pine)
 for(const k of [-1,1]){
  const face=S.F(-23.605,1.048,0,k,4.113)
  type(art,'G A T E','#aa2338','900 31px Georgia',142,48,'#f3ede0')(face,0,4.338,.068,1.369,.447)
  type(art,'A','#aa2338','900 69px Georgia',127,81,'#f3ede0')(face,0,3.445,.068,1.369,.902)
 }
 for(const [i,year]of [1903,1904,1912,1915,1916,1918,1946,1967,1975,1986,2004,2007,2013,2018].entries()){
  banner(B,S,art,i<4?-19.33+3.466*i:i<6?-1.764+(i-4)*3.527:i<10?9.87+3.397*(i-6):31.787+(i-10)*10.52,i<6?.26:i<10?-.301:-1.833,i<6?3.976:3.35,year,year!==1904&&(i<6||i>=10))
 }
}

function cart(B,S,x,y,art,letter,menus,color){
 const f=S.F(x,-1.901,1,0,y),w=9.962
 for(let j=0;j<12;j++){
  const l=w*(j/12-.5),r=l+w/12,c=j%2?pine:0x253d54
  B.poly([f.p(l,3.921,0),f.p(r,3.921,0),f.p(r,2.954,3.92),f.p(l,2.954,3.92)],c,4)
  f.panel((l+r)*.5,2.829,3.917,w/12,.134,c)
 }
 for(const i of [-1,1]){
  f.beam([4.87*i,3.89,0],[4.87*i,2.83,3.921],.046,iron)
  f.beam([4.87*i,3.32,0],[4.87*i,2.83,3.921],.015,iron)
 }
 for(let j=0;j<6;j++){
  const a=(j-2.5)*1.746
  f.beam([a,5.352,0],[a,5.238,.715],.027,lime)
  f.lathe(a,.749,[[.168,5.029],[.042,5.196],[.039,5.281]],lime,7)
  f.panel(a,5.02,.795,.164,.08,0xfff6cf,16)
 }
 type(art,letter,color,'900 59px Georgia',437,81)(f,0,4.018,.088,6.39,.94)
 f.block(.12,-.46,3.347,9.484,.475,2.966,0x9c9b8e,4)
 for(let i=0;i<2;i++){
  const a=(i-.5)*3.643-.126,m=menus[i],tasty=m==='Tasty Burger'
  f.block(a,0,3.661,3.521,.931,1.434,0x244e46,5)
  f.block(a,.947,4.206,3.574,.104,.85,0xb9b9ac,4)
  f.block(a,.204,1.599,3.392,1.75,.571,0x738077,4)
  f.block(a,1.33,1.937,3.39,.413,.158,0x313737)
  for(let n=0;n<8;n++)f.block(a-1.464+.416*n,1.365,2.019,.244,.086,.087,n%2?brick:lime)
  f.block(a,2.193,3.315,3.639,.679,2.304,0x183135)
  f.block(a,2.149,3.61,3.313,.055,.52,0xffebb3,16)
  for(const dir of [-1,1])f.block(a+dir*1.757,.927,4.39,.054,1.37,.054,iron)
  f.block(a+.981,1.05,4.027,.092,.269,.113,iron)
  f.block(a+.981,1.274,4.027,.433,.304,.107,iron)
  f.panel(a+.981,1.305,4.084,.355,.245,0x446269,32)
  const plate=art.plate('cart '+m,366,79,(c,w,h)=>{
   rect(c,0,0,w,h,'#eee6c9')
   rect(c,0,0,w,35,tasty?'#c64a32':'#143048')
   if(!tasty)ink(c,m.toUpperCase(),w/2,18,23,353,'#fffcee','bold 23px Georgia')
   const list=tasty?['HAMBURGER','CHEESEBURGER','MILK SHAKE']:['FENWAY','CLASSIC','BOSTON']
   for(let j=0;j<3;j++){
    ink(c,list[j],j*122+61,49,11,110,'#822922','800')
    rect(c,j*122+21,61,79,2,'#9d8868')
    rect(c,j*122+29,68,63,2,'#baa788')
   }
  })
  plate(f,a,2.195,4.476,3.496,.663)
  if(tasty)mark(art)(f,a,2.53,4.508,1.223,.471)
 }
 f.block(4.051,0,3.942,.768,2.062,.848,0x99372a)
 f.panel(4.051,.284,4.368,.698,1.619,0xb7b3a4,11)
 for(let j=0;j<5;j++)for(let k=0;k<5;k++){
  const a=3.781+.133*k,h=.337+.307*j
  f.block(a,h,4.38,.095,.217,.07,[0x7baabb,0xb42f2a,0xe8c97e][(j+k)%3])
  f.block(a,h+.186,4.38,.061,.072,.04,0xe1d9c3)
 }
}
function arcade(B,S,art){
 for(let i=0;i<7;i++){
  const x=13.218+10.49*i,z=i===0?-.375:i===1?-.967:-2.011,y=i===0?3.661:i===1?3.487:3.274
  const f=S.F(x,z,1,0,y)
  f.block(0,-.786,-.289,10.51,6.5,.57,brick,2)
  f.block(-5.026,.04,-.867,.47,11.57,2.004,brick,2)
  for(const [h,d,col]of [[5.719,.109,band],[5.819,.227,lime],[9.372,.095,band],[9.453,.616,brick],[10.043,.176,band],[10.234,.309,brick],[10.478,.194,lime]])f.block(0,h,-.36,10.58,d,.92,col,2)
  f.block(0,9.511,-6.23,10.54,.361,12.18,brick)
  f.block(0,5.819,-3.324,10.498,.198,6.39,0x9b8c79,4)
  if(i>0&&i<6){
   for(const a of [-3.57,0,3.57]){
    f.block(a,9.409,-1.338,.564,.103,.487,0xffeabe,16)
    for(const dir of [-1,1]){
     f.block(a+dir*.83,6.43,-1.511,.483,.163,.438,0x486470)
     f.block(a+dir*.83,6.522,-1.739,.493,.502,.091,0x366074)
     f.block(a+dir*.83,5.971,-1.495,.062,.49,.076,iron)
    }
   }
  }
  f.block(0,5.974,-5.32,10.498,3.53,.224,0x203933,7)
  for(let j=0;j<3;j++){
   const a=(j-1)*3.298
   f.block(a-1.586,5.992,-.416,.357,3.477,.976,brick,2)
   f.block(a,9.201,-.141,3.257,.222,.44,brick,2)
   if(i===0)windowBank(f,a,5.992,-.213,2.997,3.237,1,pine)
   else{
    for(let k=-3;k<4;k++)f.block(a+.463*k,6.043,.06,.021,.943,.022,iron)
    for(const t of [6.433,6.933])f.block(a,t,.061,3.334,.044,.056,band)
   }
   if(i<2||i===6){
    f.block(a,-.084,.026,2.763,3.596,.175,shutter,7)
    if(i!==6)windowBank(f,a,2.614,.062,2.753,.996,3,pine)
   }
  }
 }
 for(const [x,w,z]of [[7.334,1.683,-.28],[81.492,9.984,-1.165]]){
  const f=S.F(x,z,1,0,3.341)
  f.block(0,-.86,-1.142,w,11.249,2.192,pine,7)
  for(let h=0;h<10.7;h+=3.34)f.block(0,h,0,w+.194,.29,.254,patina)
  if(w>3)windowBank(f,0,4,.144,w-.514,2.627,6,patina)
 }
 ;[['El Tiante',['El Tiante','Cuban Sandwiches'],'#97a3be'],['Summer Time Grille',['Cabot','Ballpark Spirits'],'#f6d18b'],['TASTE of BOSTON',['Taste of Boston','Tasty Burger'],'#f57a6a'],['FENWAY FISH SHACK',['Cold Beer','Luke’s Lobster'],'#e7e4d6']].forEach(([text,m,c],j)=>cart(B,S,26.56+10.52*j,3.274,art,text,m,c))
}
function smith(f,n,w,label,art,y=0){
 const size=w/n
 f.block(w/2,y-1.728,-.42,w,12.627,.82,brick,2)
 f.block(w/2,y+10.784,-2.279,w,.363,5.056,band)
 f.block(w/2,y+11.111,-2.279,w,.172,5.146,lime,4)
 for(let i=0;i<n;i++){
  const x=(i+.5)*size
  f.block(x,y+.048,.055,size-.76,3.94,.21,pine)
  windowBank(f,x,y+.514,.186,size-1.36,3.06,3,pine)
  f.block(x-size/2+.07,y-.956,.094,.484,11.64,.45,band,2)
  f.block(x,y+4.085,.12,size-.837,.56,.357,iron)
  for(const k of [-.23,.23])windowBank(f,x+k*size,y+5.803,.134,size*.38,3.13,2)
 }
 f.block(w/2,y+4.94,.18,w,.316,.396,lime,4)
 if(label)type(art,label,'#ffe6b9','bold 40px Georgia',402,58)(f,w/2,y+4.072,.318,Math.min(10,w*.89),.6)
}
function walls(B,art,scene,g){
 const s=site(B,g,0,0)
 const edge=(l,r,y)=>[s.F(...l,(r[0]-l[0])/hypot(r[0]-l[0],r[1]-l[1]),(r[1]-l[1])/hypot(r[0]-l[0],r[1]-l[1]),y),hypot(r[0]-l[0],r[1]-l[1])]
 function rectangle(p,h,c){
  const tri=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const t of tri)B.poly(t.map(i=>[p[i][0],h,p[i][1]]),c,4,t.flatMap(i=>p[i].map(v=>v*.27)))
 }
 const corner=[[-1952.05,819.48],[-1959.2,800],[-1956.7,794.2],[-1935.5,767.6],[-1896.4,767.3]]
 for(let i=1;i<corner.length;i++){
  const [f,w]=edge(corner[i],corner[i-1],4.6)
  smith(f,[4,4,1,6,8][i],w,['','', 'GAME ON!','GAME ON!',"MAX & LEO’S"][i],art)
 }
 rectangle([...corner,[-1908,804],[-1935,823]],15.79,0x95928c)
 rectangle([corner[0],[-1935,823],[-1917,865],[-1937,858]],15.797,0x978c7d)
 const outline=[corner.at(-1),[-1896.4,764.9],[-1878,764.8],[-1878,761],[-1799,760.74],[-1799,765.25],[-1769,765.08],[-1768.7,767.8],[-1743,767.8],[-1735.5,771.9],[-1716,826.09],[-1722,827.9],[-1715.9,846.1],[-1723.8,863.3],[-1718,867.45],[-1724,867.11],[-1732,881.1],[-1909.11,932.4]]
 for(let i=1;i<outline.length;i++){
  const [f,w]=edge(outline[i],outline[i-1],3.06)
  if(i>13&&i<16){
   f.block(w/2,-.436,-.425,w,.571,2.13,0x998877,4)
   continue
  }
  const steel=i===4||i===6||i===10,h=i===4?11.6:i===6?8.4:i>15?9.06:i===2?11.65:12.744
  f.block(w/2,-1.734,-.336,w+.31,h+1.734,.672,steel?pine:brick,steel?7:2)
  const W=w/max(1,round(w/5.76))
  for(let j=0;j<w-.49;j+=W){
   f.block(j,-.86,.053,.445,h+.94,.424,steel?patina:band,steel?0:2)
   const a=j+W*.5
   if(W>4.16){
    if(i===8||i===2||i===16||i===13||i===6||i===17&&(j>121||j<19))f.block(a,-.371,.098,W-.915,3.814,.279,shutter,7)
    else if(!steel)f.block(a,.346,.092,W-.869,.494,.2,lime,4)
    if(!steel)windowBank(f,a,4.893,.078,W-1.166,2.009,3,pine)
    if(i===4||i===10){
     const top=h-.268
     for(let k=0;k<2;k++){
      f.beam([j+k*W,1.183,.25],[j+(1-k)*W,top,.25],.111,patina,4)
      f.beam([a,top-3.005,.32],[j+k*W,top,1.076],.074,pine,4)
     }
    }
   }
  }
  for(const H of [3.78,h-.444,h])f.block(w/2,H,.111,w+.259,.212,.701,steel?patina:lime,4)
  const label=({2:'GATE  E',4:'F E N W A Y   P A R K',6:'BLEACHER  BAR',8:'GATE  C',13:'GATE  B',16:'GATE  B',17:'F E N W A Y   P A R K'})[i]
  if(label){
   f.block(w/2,3.833,.411,Math.min(24,w*.93),1.176,.44,pine)
   type(art,label,'#fff8ec','900 57px Georgia',493,68)(f,w/2,3.887,.64,Math.min(21,w*.91),1)
  }
 }
 rectangle([[-1909.11,932.4],[-1732,881.1],[-1720,850],[-1776,872],[-1880,907],[-1915,911]],12.133,0x9c9183)
}
export function ballpark(scene,g,mat){
 const B=batch(T,mat),S=site(B,g,-1940,852,-yaw),group=new T.Group(),art=panelAtlas(2048)
 S.clear((x,z)=>x>-38&&x<86&&z>-2&&z<5.91||x>-86&&x<80&&z<-6&&z>-190)
 historic(B,S,art);arcade(B,S,art);walls(B,art,scene,g)
 jerseyStreet(scene,g,mat,gameGate)
 group.add(B.mesh('1912 entrance, championship banners & Jersey Street concessions'))
 for(const a of [-30.2,-13.95,2.25,19.63,31.18,43.72,59.3,72.04]){
  S.light(scene,a,1.001,3.905,0xffeabc,.541)
 }
 for(const a of [25.856,32.772,39.74,44.46,47.963,51.477,55.94,61.81]){
  S.post(a,2.631,.647)
 }
 const include=g.clearFixture
 g.clearFixture=(x,z)=>x>-1900&&x<-1746&&z>767&&z<880||include(x,z)
 baseballGrounds(group,mat)
 art.finish(group,'Fenway Park · box office, scoreboard & bleachers')
 areaDetail(scene,'Fenway Park · full bowl',-1837,849,578,group)
}
