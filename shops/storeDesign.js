import {prudentialDetail} from './prudential.js'
import {fenwayOrnaments} from './fenway.js'
import {parkDesign} from './parkPlaza.js'
import {bayCorner} from './bayVillage.js'
import {lowerHill} from './hill.js'
import {downtown} from './theater.js'
import {eastBay} from './hundred.js'
import {berklee} from './berklee.js'
import {fairfield} from './fairfield.js'
import {sakabayashi} from './finishBlock.js'
import {stonework} from '../stonework.js'
import {ink,rect} from '../panels.js'
import {cornice,gilded,upper,windowUnit,finials} from './elevations.js'
import {lettering,numberPlate} from './signs.js'
const {PI,sin,cos,round}=Math
const alabaster=0xe8decd,bronze=0x4e4032,iron=0x212225,pale=0xe9e2cc
const cream=0xdfd6bc,limestone=0xc1b39e,shadow=0x877a67,stone=0xb9ac92
const red=0xa05338,terracotta=0xb7674c,darkRed=0x894738

export function storeDesign(ctx,q,entry,door,signY){
 if(q.id===58767||q.id===58186&&q.street==='Park Plaza'&&q.opt.edge)return parkDesign(ctx,q)
 if([59519,59013,60311].includes(q.id))return bayCorner(ctx,q)
 if(q.hill)return lowerHill(ctx,q,entry,door)
 const {f,B,signs,print,outside}=ctx
 const {block,panel}=f
 const {width:w,kind,number:num,name,height:h,opt}=q
 const {column,curve,crest,ring}=stonework(B)
 const l=-w*.5,r=w*.5
 if([58242,16222,58334,58390,58917,58991,59038,62006,54542,71698,58820,71787].includes(q.id))return fenwayOrnaments(ctx,q,entry)
 if([58444,58474,58799,58186,59267,59261,1672,59220,58233].includes(q.id))return downtown(ctx,q,entry,door,signY)
 if([58332,58212,58446,54598,54538].includes(q.id))return eastBay(ctx,q)
 if([54504,61132,60680,58729,58647,59657].includes(q.id))return berklee(ctx,q)
 if(q.street!=='Boylston Street')return
 if([58547,60573,59623].includes(q.id)||q.id===58089&&q.axis> -534)return prudentialDetail(ctx,q)
 if(q.axis<-190 && q.axis>-390 && q.v<0)return fairfield(ctx,q)
 switch(num){
  case '671':{
   upper(ctx,q,{top:17.873,grain:5,levels:4,body:0xb4a797,shade:0xd5c5ac,n:3,size:.749,header:true,pier:stone,sashes:1,band:0xb39d82,dentils:true})
   const night=0x27272a
   block(0,3.984,.083,w,.465,.432,cream,5)
   block(0,4.28,.197,w,.19,.433,cream)
   for(const x of [l+.194,l+1.706,r-1.684,r-.193]){
    column(f,x,.273,3.059,1.426,.114,0xe5d9b7,0xb5a585)
    block(x,3.278,.364,.127,.991,.177,cream)
    ring(f,x,4.145,.519,.081,.056,limestone,10)
    block(x,4.297,.275,.355,.171,.631,cream)
   }
   block(0,3.419,.322,w-.266,.689,.222,0xd6cdaf)
   block(0,3.419,.433,w-.381,.043,.085,bronze)
   block(0,3.998,.441,w-.323,.031,.106,shadow)
   const plaque=signs.plate('marathon-cornice',944,109,(c,W,H)=>{
    rect(c,0,0,W,H,'#d0cebd');rect(c,0,43,W,48,'#353230')
    for(const [x,sz,s] of [[117,157,'673'],[472,502,'MARATHON PLACE'],[826,157,'671']]){
     rect(c,x-sz*.5,47,sz,39,'#c8c7b6')
     ink(c,s,x,68,34,sz-17,'#1f2023')
    }
   })
   plaque(f,0,3.465,.454,w-.269,.532)
   const transom=print.plate('marathon-shades',804,91,(c,W,H)=>{
    rect(c,0,0,W,H,'#dddccf')
    for(let j=0;j<35;j++){
     const x=(j*37)%827,y=52+32*sin(j)
     c.beginPath();c.ellipse(x,y,24,12,-.52,0,2*PI);c.fillStyle=['#46789985','#4c8c9e57','#ecce4977','#edd15b64'][j%4];c.fill()
    }
   })
   transom(f,0,2.981,.241,w-.423,.507)
   for(let i=-4;i<=4;i++)block(i*(w-.402)*.125,2.948,.289,.044,.569,.119,night)
   for(const x of [l+1.646,r-1.71])block(x,.031,.303,.103,3.466,.173,night)
   block(0,2.554,.236,w-3.371,.396,.219,0x494642)
   gilded(ctx,f,'MARATHON   SPORTS',0,2.558,.359,w-3.842,.407,'#d2bd88','bold 60px Georgia')
   const counter=signs.plate('hopkinton',336,180,(c,W,H)=>{
    rect(c,0,0,W,H,'#151816')
    ink(c,'C O U N T D O W N',168,32,25,296,'#eae9db')
    ink(c,'TO  BOSTON',168,149,38,302,'#eae9db')
   })
   counter(f,-1.262,1.722,.262,1.624,.716)
   // Use the annual Patriots’ Day start in Boston time for the display.
   const now=new Date()
   function race(year){
    const april=new Date(Date.UTC(year,3,1))
    return Date.UTC(year,3,15+(8-april.getUTCDay())%7,14)
   }
   const thisYear=now.getUTCFullYear()
   const next=race(thisYear)>now?race(thisYear):race(thisYear+1)
   const duration=Math.floor((next-now)/60000)
   const str=String(Math.floor(duration/1440)).padStart(3,'0')+'d  '+String(Math.floor(duration/60)%24).padStart(2,'0')+':'+String(duration%60).padStart(2,'0')
   const count=signs.plate('patriots-day',300,49,(c,W,H)=>{
    rect(c,0,0,W,H,'#180f14')
    c.shadowColor='#ff5839';c.shadowBlur=8
    ink(c,str,150,25,0,W-3,'#ff5132','bold 46px Menlo, monospace')
   })
   count(f,-1.262,1.988,.277,1.576,.221)
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=1.85*(j-1)
    panel(x,7.254+i*3.284,.293,1.398,.29,0xc7b698,5)
    for(let k=0;k<3;k++)ring(f,x+.384*(k-1),7.399+i*3.284,.33,.083,.037,shadow,10)
   }
   break
  }
  case '669':{
   upper(ctx,q,{top:22.51,grain:5,levels:5,body:0xc3baad,shade:cream,trim:.488,n:3,size:.829,header:true,pier:cream,sashes:2,band:0xc6bba6,muntins:true,dentils:true})
   const arc=(i,y,d)=>f.p((i/24-.5)*(w-.554),y+.465*sin(PI*i/24),d)
   for(let j=0;j<24;j++){
    B.poly([arc(j,3.894,.461),arc(j+1,3.894,.461),arc(j+1,4.169,.459),arc(j,4.169,.459)],j%2?alabaster:cream)
    B.poly([arc(j,3.817,.466),arc(j+1,3.817,.466),arc(j+1,3.894,.466),arc(j,3.894,.466)],iron)
   }
   for(let j=-6;j<=6;j++){
    const x=j*(w-.52)/12
    block(x,2.433,.266,.043,1.417+.397*cos(j*PI/12),.071,iron)
   }
   block(0,4.279,.331,2.879,.836,.38,cream,5)
   block(0,5.084,.404,3.126,.127,.513,limestone)
   for(const s of [-1,1])block(s*1.331,4.263,.464,.123,.797,.184,limestone)
   gilded(ctx,f,'GOODYEAR',0,4.392,.53,2.527,.598,'#8b7961','bold 56px Georgia')
   block(0,3.872,.149,w,.578,.465,cream,5)
   block(0,3.462,.419,w-.636,.316,.059,0x2c3034)
   panel(0,3.772,.432,w-.627,.158,0x2d3338)
   const words=lettering(signs,q,2.186,.818,{transparent:true})
   words(f,.152,2.831,.564,2.796,.859)
   break
  }
  case '665':
   sakabayashi(ctx,q)
   upper(ctx,q,{top:16.397,n:3,grain:5,body:0xdad1c2,shade:0xc2b69f,levels:3,size:.64,band:alabaster,keys:true,dentils:true})
   break
  case '659':
  case '655':
   upper(ctx,q,{top:num==='659'?18.929:22.458,n:num==='659'?3:2,body:alabaster,grain:5,shade:cream,levels:num==='659'?4:5,arch:4,balcony:4,band:0xd2c7b4,lit:.524,header:true})
   break
  case '647':
   upper(ctx,q,{top:15.827,n:3,body:red,shade:0xd4cbb6,levels:3,size:.613,division:.55,keys:true,dentils:true})
   break
  case '607':
   upper(ctx,q,{top:24.847,n:kind==='bank'?4:2,body:0xbfb6a3,grain:5,shade:0xc6b9a1,levels:5,size:.789,sashes:2,pier:stone,band:limestone})
   break
  case '587':
   upper(ctx,q,{top:19.862,body:0xb6a68c,shade:0xac9d80,grain:5,n:6,levels:4,sashes:2,division:.71,header:true,size:.807,lit:.778,pier:0xb6a58d})
   break
  case '581':
   upper(ctx,q,{top:33.001,body:0x968169,shade:0xbead92,grain:2,n:4,levels:8,size:.756,sashes:2,keys:true,pier:0x897960,arch:128,dentils:true})
   block(0,7.637,.194,w,.826,.391,cream,5)
   gilded(ctx,f,'W E S L E Y A N    B U I L D I N G',0,7.79,.403,w*.733,.506,'#8d816a','47px Georgia')
   for(const x of [-1.59,1.59])block(x,.202,.441,.28,4.218,.229,0x4c4c45)
   f.panel(0,3.546,.385,.922,.867,0xffffff,13)
   for(const [x,v]of [[-2.266,'583'],[0,'581'],[2.266,'579']])numberPlate(signs,f,v,x,2.553,.424,.654,.243)
   break
  case '575':{
   upper(ctx,q,{top:32.986,start:9.179,body:0x934b36,shade:0xe0cfb2,n:6,levels:7,size:.543,keys:true,arch:64,dentils:true,lit:.584})
   block(0,4.435,.073,w,4.648,.322,cream,5)
   for(let j=0;j<6;j++){
    const x=w*((j+.5)/6-.5),R=.771
    windowUnit(f,x,5.218,.316,1.552,2.194,0x9d9482,{frame:iron,muntins:true,sashes:2})
    curve(f,x,7.409,.521,R,.169,stone,{depth:.146})
    for(let k=0;k<12;k++){
     const pt=i=>f.p(x+R*cos(i*PI/12),7.409+R*sin(i*PI/12),.432)
     B.poly([pt(k),pt(k+1),f.p(x,7.405,.493)],0x383b3b)
    }
   }
   cornice(f,0,9.267,.352,w,alabaster,limestone,34)
   for(let i=0;i<81;i++)block(w*(i/81-.492),9.266,.514,.031,.883,.043,iron)
   block(0,10.13,.491,w,.065,.079,iron)
   for(const side of [-1,1])column(f,side*(r-.497),.26,4.672,4.364,.322,cream,shadow)
   break
  }
  case '569':
   upper(ctx,q,{top:14.016,start:4.979,depth:-2.06,body:0xd9cab0,shade:0xc9b79e,grain:5,n:3,levels:2,size:.539,division:.56,lit:.59})
   block(0,4.86,.32,w,.233,.54,iron)
   break
  case '565':
   upper(ctx,q,{top:22.021,body:0x824933,shade:stone,n:1,levels:4,size:.816,division:.16,lit:.821,sashes:4,band:0x654334,pier:0x874435})
   break
  case '563':
   upper(ctx,q,{top:18.943,body:0x884735,shade:0xddd0b6,n:1,levels:3,size:.844,lit:.865,sashes:3,band:alabaster})
   break
  case '557':
   upper(ctx,q,{top:19.13,body:0xb8ab98,grain:5,shade:0x9b8361,n:1,levels:3,size:.819,lit:.82,sashes:3,band:0xbba37b})
   break
  case '551':case '553':
   upper(ctx,q,{top:17.809,body:num==='551'?0x794130:0xbfa47a,shade:cream,n:3,levels:4,size:.646,lit:.658,band:cream,pier:0x92533f,sashes:1})
   break
  case '545':case '535':
   if(kind==='lobby')break
   upper(ctx,q,{top:22.775,body:0xcbb79b,grain:5,shade:alabaster,n:round(w/3),levels:5,lit:.768,size:.802,sashes:2,pier:0xbbb197,division:.698,band:0xc9b693})
   break
 }
}
