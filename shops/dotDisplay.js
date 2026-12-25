import {upper,cornice,gilded,windowUnit} from './elevations.js'
import {boxFlowers,doorTree} from './sidewalk.js'
import {fitout} from './showcases.js'
import {lettering} from './signs.js'
import {bench} from '../publicWorks.js'
import {rect,ink} from '../panels.js'

const ebony=0x262629,ivory=0xf3ecde,stone=0xc9bca7,wood=0x58372b,steel=0xb4b6af,brick=0x974e39

export function dotDisplay(ctx,q,entry,wall,atrium){
 switch(q.opt.design){
  case 'twoTwoFour':restaurant(ctx,q,entry,wall);return true
  case 'dunkinLane':coffee(ctx,q,entry,wall);return true
  case 'polishDeli':market(ctx,q,entry,wall);return true
  case 'collegiate':school(ctx,q,atrium);return true
  case 'service':workshop(ctx,q,wall,atrium);return true
  case 'bankLane':bank(ctx,q,entry,wall);return true
  case 'yard':front(ctx,q);return true
 }
 return false
}

function restaurant(ctx,q,entry,wall){
 const {f,outside,detail,micro}=ctx
 const {panel,block}=f
 const w=q.width
 fitout(ctx,q,-2.958,1.173)
 upper(ctx,q,{start:3.661,top:9.495,depth:.186,levels:2,sill:.141,lit:.624,n:4,body:0x955444,shade:0x663c32,frame:0x4b392e,size:.499})
 block(0,3.494,.201,w,.239,.594,0x453932)
 block(0,3.243,.173,w,.268,.464,0xbfaa87)
 gilded(ctx,f,'RESTAURANT       ✳ 224 BOSTON',-.835,3.225,.41,6.22,.328,'#533f33','32px Georgia')
 for(const [x,y,W,H]of [[-3.86,-.285,.559,3.53],[-2.899,2.452,1.727,.812],[-1.98,-.39,.749,3.671],[.378,-.38,4.039,1.387],[.378,2.96,4.15,.301]]){
  block(x,y,.04,W,H,.37,0x818dab,1)
 }
 block(-2.919,-.224,.168,1.486,.317,.692,stone,4)
 entry(ctx,-2.949,.099,.125,1,1.148,2.32,wood)
 for(const x of [-3.583,-2.313])block(x,.066,.228,.125,2.45,.286,wood)
 block(-2.949,2.421,.214,1.534,.129,.318,wood)
 for(const x of [-1.68,.445,2.481])block(x,-.141,.246,.124,3.38,.266,ivory)
 for(const [y,w] of [[.918,.18],[2.936,.103]])block(.409,y,.231,4.13,w,.317,ivory)
 for(const x of [-.623,1.459]){
  wall(ctx,x,1.066,.13,1.96,1.893,4,3,ebony,.032)
  boxFlowers(micro,outside,x,.453,.463,1.789,0x62412e)
  boxFlowers(micro,outside,x,2.594,.049,1.282,0x897964)
  detail.lathe(x,-.421,[[.014,2.477],[.018,2.702],[.004,3.352]],wood,6)
  detail.lathe(x,-.421,[[.063,2.387],[.128,2.445],[.105,2.562],[.019,2.614]],0xffda99,8,16)
 }
 block(3.35,-.18,.115,1.68,3.435,.487,brick,2)
 panel(3.34,.185,.362,1.043,2.231,0x553428)
 panel(3.34,1.022,.368,.774,1.298,0xadb7b7,11)
 block(3.34,-.125,.528,1.352,.358,.68,stone)
 for(const s of [-1,1])block(3.34+s*.405,.32,.391,.059,2.04,.094,wood)
 block(3.74,1.27,.44,.074,.139,.125,steel)
 doorTree(outside,2.605,.691)
}

function market(ctx,q,entry,wall){
 const {f,r,signs,outside}=ctx,{block}=f
 const w=q.width,iron=0x292626
 fitout(ctx,q,3.59,1.121)
 block(0,3.467,.042,w,.794,.431,0x94503a,2)
 block(0,4.209,.152,w+.161,.116,.475,0xa69880)
 for(const [x,X] of [[-9.611,-8.792],[-6.115,-.201],[5.773,9.622]]){
  block((x+X)*.5,-.247,.063,X-x,4.314,.51,0x924e38,2)
 }
 block(-7.455,3.041,.085,2.761,.852,.428,0x934e39,2)
 entry(ctx,-7.413,.062,.182,1,1.046,2.143,iron)
 for(const a of [-8.34,-6.52])wall(ctx,a,.083,.132,.788,2.172,1,1,iron)
 wall(ctx,-7.425,2.219,.124,2.667,.822,3,1,iron)
 block(-3.076,.09,.331,1.071,2.217,.124,0x633f2e)
 block(-3.076,.311,.406,.856,1.836,.09,0x857a5c)
 gilded(ctx,f,'118',-7.41,1.152,.292,.436,.211)
 block(1.46,-.215,.115,3.354,1.278,.419,brick,2)
 block(1.46,1.04,.236,3.489,.099,.36,0xa48670)
 wall(ctx,1.474,1.147,.144,3.314,1.699,3,1,iron)
 entry(ctx,4.422,.067,.134,1,1.236,2.727,iron)
 for(const a of [3.424,5.42])wall(ctx,a,.079,.145,.681,2.706,1,1,iron)
 block(2.777,2.786,.205,6,1.351,.579,0x62453a)
 for(let i=0;i<32;i++)block(-.162+i*.187,2.798,.503,.023,1.328,.032,0x593c35)
 gilded(ctx,f,'DJ’s market',2.164,2.881,.554,4.752,1.007,'#ad8e78','54px Georgia')
 gilded(ctx,f,'120',4.428,2.305,.225,.515,.197,'#fff5d5')
 const deli=signs.plate('polish',193,179,(c,w,h)=>{
  rect(c,0,0,w,h,'#eee8cd');rect(c,0,143,w,35,'#c43032')
  ink(c,'POLISH',96,38,36,161,'#88322e')
  ink(c,'DELI',96,98,69,163,'#352d24','bold 57px Georgia')
 })
 deli(f,2.413,1.377,.211,.867,.746)
 bench(outside,1.151,.829,2.874,0x5a3326)
 doorTree(outside,3.073,.693)
 for(let k=0;k<3;k++){
  r.block(1.5,1.216+k*.286,-.383,3.164,.033,.392,0xa08056)
  for(let i=0;i<10;i++){
   const a=.154+i*.282
   r.lathe(a,-.354,[[.089,1.257+k*.286],[.087,1.433+k*.286],[.032,1.485+k*.286]],i%3?0x80472c:0x88904c,6)
   r.panel(a,1.291+k*.286,-.264,.132,.096,i%2?0xffdf98:0xe8ddc1)
  }
 }
}

function coffee(ctx,q,entry,wall){
 const {f,signs}=ctx,{block}=f
 const w=q.width,gray=0x47464c,silver=0xaea9a8,tangerine=0xe37328
 block(0,3.489,-.013,w,2.092,.384,gray,6)
 block(0,5.549,.033,w+.112,.09,.561,0x34343a)
 const n=8,d=w/n
 for(let j=0;j<n;j++){
  const x=(j-3.5)*d,W=d-(j===3||j===4?.146:.665)
  block(x,-.315,.056,d,.564,.515,gray,6)
  if(j===1){
   entry(ctx,x,.09,.134,2,W,2.537,silver)
   wall(ctx,x,2.609,.123,W,.721,2,1,silver)
  }else wall(ctx,x,.193,.125,W,3.112,2,2,silver)
  for(const z of [-1,1])block(x+z*(d+W)*.248,-.134,.024,(d-W)*.508,5.608,.635,gray,6)
  block(x,3.287,.135,W,1.61,.332,ivory,6)
  block(x,3.241,.31,W+.008,.219,.3,tangerine,32)
  block(x,3.21,.31,W,.04,.296,0xffedbd,16)
 }
 block(0,3.338,.46,4.356,3.073,.963,wood)
 for(let j=0;j<13;j++){
  const c=[0xb78965,0x91614d,0xdeac83,0x795649,0xa16c4e][(j*3)%5]
  block(0,3.388+.184*j,.94,4.383,.166,.071,c)
 }
 block(0,5.663,.92,4.37,.811,.212,ivory)
 block(0,6.375,.437,4.514,.113,1.243,0x444242)
 lettering(signs,q,4.5,.949,{transparent:true})(f,0,5.539,1.046,4.451,1.022)
 block(-2.678,3.342,.89,9.909,.101,1.414,0xe35c26)
}

function bank(ctx,q,entry,wall){
 const {f}=ctx
 fitout(ctx,q,0,1.91)
 entry(ctx,0,.097,.034,2,1.823,2.449,steel)
 for(const s of [-1,1]){
  wall(ctx,1.579*s,.286,.033,1.234,2.211,1,2,steel)
  f.block(2.618*s,-.312,.034,.866,3.664,.53,brick,2)
 }
 f.block(0,2.491,.034,5.968,1.051,.532,brick,2)
 f.block(0,2.527,.262,4.19,.817,.136,0x215187)
 gilded(ctx,f,'Rockland Trust',0,2.589,.332,4.044,.671,'#fff')
 f.block(0,3.392,.269,6.128,.133,.782,ivory)
}

function workshop(ctx,q,wall,atrium){
 const {f,r,glass}=ctx,{panel,block}=f,w=q.width
 const trim=0xf0e9db
 atrium(ctx,q)
 const mass=q.id===55000,auto=q.id===71772,high=!!(mass&&!q.name)
 const color=mass||auto?brick:ivory,finish=mass||auto?2:4
 const height=mass?5.106:auto?5.317:4.158
 const n=mass&&q.name?5:auto?3:4,offset=w/n
 const base=auto?3.011:mass?3.44:3.267
 block(0,base-.11,.021,w,height-base,.519,color,finish)
 block(0,height-.19,.102,w+.245,.109,.524,mass||auto?ebony:steel)
 for(let j=0;j<n;j++){
  const a=offset*(j-(n-1)/2),width=offset-.772,door=mass&&j===n-1||auto&&j===0
  if(j===0)block(a-offset/2+.155,-.224,.03,.463,base+.468,.561,color,finish)
  block(a+offset/2-.102,-.246,.031,j===n-1?.593:.801,base+.568,.57,color,finish)
  if(door){
   block(a,.041,.148,width,.959,.227,color,finish)
   block(a,2.321,.087,width,.953,.314,color,finish)
   wall(ctx,a-.539,.919,.109,width-.981,1.446,2,2,ebony,.043)
   block(a+width/2-.47,-.21,.144,1.061,2.511,.33,0x423b35)
   panel(a+width/2-.47,1.15,.313,.746,.963,0x595659,8)
  }else{
   const h=base*.372
   block(a,.047,.068,width,h,.114,trim,6)
   wall(ctx,a,h,.105,width,base-h,3,3,trim,.073)
   for(let i=0;i<6;i++)block(a,.146+.156*i,.131,width,.031,.036,steel)
   if(!mass&&!auto)block(a,base+.163,.297,width-.069,.273,.137,j%2?0xa66236:0xdda67d)
   // Bench tools, timber, utility lights and hose reels behind the sash.
   r.block(a,.122,-2.18,width-.271,.836,.818,mass?0x324a72:0xb47549)
   r.block(a,.952,-2.18,width-.224,.081,.86,0xd4b683)
   for(let k=0;k<6;k++){
    r.block(a-.924+k*.421,1.031,-2.212,.368,k%3?.39:.652,.379,k%3?0x934236:0x7b7a74)
    r.block(a-.924+k*.421,1.203,-2.006,.271,.089,.032,ivory)
   }
   r.block(a,base-.129,-1.223,1.66,.069,.207,0xfff6ef,16)
  }
 }
 if(mass||auto){
  const side=mass?(high?0:-w*.219):0
  if(mass)for(const s of [-1,1])for(let j=0;j<3;j++)block(side+5.756*s,3.931+j*.154,.352,2.88,.147,.096,[0xe69b29,ivory,0x30488b][j])
  if(!mass)block(0,base+.312,.288,13.589,1.183,.2,0x374337)
  gilded(ctx,f,mass?'MASS  MOTORS':'ANDREW SQUARE AUTO GLASS',side,base+.343,.408,mass?7.994:13.242,mass?.741:.968,'#fff',mass?'italic bold 54px Arial':'bold 52px Arial')
  if(high)upper(ctx,q,{start:height-.203,body:0xad5a41,levels:1,top:9.107,n:6,size:.683,sashes:2,shade:0x854027,lit:.511,sill:.23})
 }
}

function school(ctx,q,atrium){
 const {f,r}=ctx,{block}=f,w=q.width
 atrium(ctx,q)
 const cuts=[-w/2,-w/2+8.61,w/2-9.851,w/2]
 for(let i=0;i<3;i++){
  const a=cuts[i],b=cuts[i+1],d=i===1?-1.146:.271,mid=(a+b)*.5
  const tone=i===1?0xad907b:0x9e5e46
  upper(ctx,q,{from:a,to:b,start:3.221,top:15.437,depth:d,n:i===1?8:4,levels:3,sill:.16,
   size:.66,shade:ivory,frame:ivory,body:tone,band:i===1?0:0xd2c6b8,recess:1.261,division:.346,lit:.529})
  block(mid,2.835,d-.421,b-a,.528,.994,stone,6)
  for(let j=0;j<=2;j++){
   const x=a+(b-a)*j/2
   block(x,-.177,d-.386,.649,3.192,.706,tone,2)
   block(x,2.544,d-.371,.771,.34,.838,stone)
  }
  r.block(mid,3.131,-4.31,1.864,.087,.25,0xfffbe1,16)
 }
 gilded(ctx,f,'BOSTON COLLEGIATE CHARTER SCHOOL',-.591,10.683,-1.113,14.671,.759,'#242d4a')
 for(let j=0;j<20;j++)r.block((j-9.5)*1.659,.06,-5.04,.116,.025,4.6,ivory)
}

function front(ctx,q){
 const {f,B}=ctx,{panel,block,beam,lathe}=f,w=q.width
 if(q.id===64924){
  block(0,-.29,-.11,w,4.594,.651,0x659ece)
  block(0,0,.218,w,1.229,.064,0xf1b33e)
  for(let x=-w/2;x<w/2;x+=.204){
   block(x,1.189,.24,.032,3.099,.051,0x83afd7)
   block(x,.045,.268,.024,1.198,.043,0xf9bd5c)
  }
  block(0,4.268,.184,w+.128,.133,.353,0x2d3945)
  block(3.48,2.18,.263,5.856,1.336,.162,0x2a5e91)
  block(3.48,2.151,.27,5.856,.208,.161,0xf5bb36)
  gilded(ctx,f,'Gentle Movers',3.48,2.357,.348,5.791,1.032,'#fff','italic 54px Georgia')
 }else if(q.id===54959){
  const white=0xe8ebea
  block(0,-.373,-.27,w,28.834,1.16,white,6)
  // Blue battlements and the two thin courses of the storage tower.
  for(let j=-15;j<=15;j++){
   for(let h=0;h<3;h++)if(!(j%3===1&&h))block(j,27+h*.468,.368,.945,.422,.135,(j+h)%2?0x6391bc:0x395b80)
   block(j,7.536,.338,.541,.346,.076,0xadb2b7)
   block(j,7.852,.407,.994,.079,.28,0xbabec1)
   block(j,7.6,.333,.032,19.483,.034,0xc6cbca)
  }
  for(const y of [8,21.6,28.476])block(0,y,.332,w+.074,.058,.219,0x878e97)
  for(const x of [-9.71,-6.77,7.1,9.98]){
   block(x,18.417,.522,.109,4.662,.145,0x696f72)
   block(x,20.123,.761,.631,2.551,.342,0xb9bcbc)
   block(x,17.32,.433,.72,.64,.364,0x848b8d)
  }
 }else if(q.id===55016){
  const red=0xb75f49
  block(0,-.35,-.063,w,12.584,.917,red,2)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=(i-1)*10.633+(j-1.5)*1.706
   for(let k=0;k<2;k++){
    if((j===0&&i===2||i===1&&j===3)&&k===0)continue
    if(k===1&&i===1&&j===3)continue
    windowUnit(f,x,2.67+k*4.398,.43,1.05,2.421,0x934736,{divide:.521})
    panel(x,4.33+k*4.398,.528,1.048,.795,0x433936)
   }
  }
  cornice(f,0,11.819,.595,w,0xede2c8,ivory,54)
  const main=7.911
  panel(main,1.834,.447,1.593,2.605,0x583c32)
  for(let k=0;k<10;k++)block(main,-.251,.376+.132*k,2.236,2.17-k*.191,.37+.282*k,0xb19f8a,4)
  for(const s of [-1,1])beam([main+s*.967,2.917,.43],[main+s*.967,1.112,3.017],.049,ebony)
  const x0=-10.028
  // Exterior fire stair. Every flight has treads, stringers and railings
  // on both faces, with a level landing outside the upper door.
  for(let j=0;j<3;j++){
   const y=j*2.378,x=x0+4.346*j
   for(let k=0;k<13;k++)block(x+k*.243,y+k*.183,1.687,.256,.054,1.215,ebony)
   block(x+3.654,y+2.32,1.682,1.214,.084,1.263,ebony)
   for(const d of [1.086,2.298]){
    block(x+3.13,-.334,d,.094,y+3.746,.084,ebony)
    for(let i=0;i<4;i++){
     const h=[-.031,.539,.736,1.002][i]
     beam([x,y+h,d],[x+3.13,y+h+2.374,d],i?.019:.054,ebony,4)
     block(x+3.714,y+h+2.35,d,1.226,.049,.066,ebony)
    }
    for(let i=0;i<3;i++)block(x+i*1.053,y+.781*i,d,.042,1.079,.047,ebony)
   }
  }
  panel(2.429,7.101,.427,1.314,2.57,0x574232)
  panel(2.429,8.145,.44,.934,1.318,0x89918d,11)
  block(2.45,7.034,.864,1.393,.174,1.228,ebony)
  block(2.991,-.141,2.291,.077,8.472,.077,ebony)
  for(const h of [7.65,7.84,8.134])block(3.011,h,1.342,.052,.035,1.936,ebony)
  for(const s of [-1,1]){
   panel(main+s*.374,2.22,.46,.652,1.926,0x5e483f)
   panel(main+s*.374,2.928,.49,.563,1.253,0xb6c4b6,11)
   block(main+s*.081,2.794,.536,.042,.246,.081,steel)
   block(main+s*.819,1.864,.483,.07,2.626,.174,0x583c32)
   block(main+s*.963,.064,2.909,.044,1.181,.062,ebony)
  }
  panel(4.389,3.712,.437,3.634,1.714,ivory)
  gilded(ctx,f,'JOHN PAUL II',4.392,4.59,.453,3.39,.57,'#2a406d')
  gilded(ctx,f,'POLISH SCHOOL',4.392,4.119,.452,3.169,.341,'#96392e')
 }else if(q.id===54921){
  block(0,-.456,-.06,w,10.142,.572,0xb36f57,2)
  block(0,0,.132,w,1.116,.349,0x928378,4)
  block(0,9.367,.032,w+.377,.422,1.41,0xe4cfa9,5)
  for(const y of [2.589,6.827])for(const x of [-10.836,-5.99,6.11,10.958])
   windowUnit(f,x,y,.267,4.152,1.872,0x674236,{sashes:4,divide:.352})
  block(0,-.052,1.381,2.671,1.087,2.286,0xbcb19e,4)
  for(let j=1;j<=6;j++)block(0,-.063,2.423+.264*j,2.658,1.09-j*.163,.314,stone)
  for(const s of [-1,1]){
   block(.489*s,.996,.254,.947,2.802,.205,ivory)
   panel(.482*s,2.366,.372,.617,1.064,0x52616a,11)
  }
  lathe(0,.192,[[.1,5.136],[2.842,5.197],[2.841,5.544],[.13,5.555]],stone,32)
  panel(14.448,3.5,.238,1.989,1.183,0x615e5b)
  gilded(ctx,f,'verizon',14.442,3.597,.268,1.827,.703,'#fff')
 }else history(ctx,q)
}

function history(ctx,q){
 const {f}=ctx,{panel,block,lathe}=f
 const w=q.width,m=0xf4ebd5,c=0xffefa9,green=0x304839
 block(0,-.416,-.032,w,1.781,.681,0xa99a86,5)
 block(0,1.341,-.032,w,6.495,.632,m,1)
 for(const s of [-1,1])for(const h of [2.249,5.362])for(const x of [2.411,4.763]){
  const a=s*x
  windowUnit(f,a,h,.329,.981,1.647,m,{muntins:true,frame:m})
  for(const d of [-1,1]){
   block(a+d*.786,h,.37,.443,1.717,.103,green)
   for(let j=0;j<12;j++)panel(a+d*.785,h+j*.137,.444,.341,.036,0x1e3329)
  }
 }
 block(0,1.274,1.177,3.774,3.409,2.125,m,1)
 for(const s of [-1,1]){
  const x=1.519*s
  lathe(x,2.217,[[.259,1.34],[.219,1.496],[.152,1.597],[.132,4.22],[.227,4.342],[.206,4.483]],m,10)
  block(.446*s,1.348,2.32,.879,2.459,.187,green)
  for(let j=0;j<3;j++)panel(.446*s,1.445+j*.785,2.421,.703,.641,0x435e4a)
  panel(s*.131,2.345,2.446,.082,.152,0xbfaa67)
  panel(1.164*s,1.654,2.276,.332,1.92,0x777e7a,11)
  block(4.898*s,7.792,-3.058,1.109,2.992,.798,ivory,2)
  block(4.898*s,10.743,-3.058,1.181,.116,.86,c)
 }
 panel(0,3.839,2.277,2.558,.397,0x88a6ac,11)
 for(let j=-4;j<=4;j++)block(.291*j,3.844,2.311,.046,.407,.079,m)
 block(0,4.391,1.512,4.195,.423,2.313,ivory)
 block(0,4.774,1.512,4.315,.135,2.483,0x5a5748)
 windowUnit(f,0,5.328,.354,1.49,1.751,m,{muntins:true,frame:m,sashes:2})
 cornice(f,0,7.953,.295,w+.35,m,m,36)
 for(let j=0;j<8;j++)block(0,-.118,2.642+j*.259,3.82,1.47-j*.158,.444,stone,4)
}
