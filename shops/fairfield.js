import {cornice,upper,windowUnit,pediment,fanlight,balustrade,finials} from './elevations.js'
import {stonework} from '../stonework.js'
import {ink,rect} from '../panels.js'

const cream=0xe7d8b8,light=0xe8decd,putty=0xd5c7ab,shale=0x494242,iron=0x232528
const terra=0xb56042,brick=0xa55339,burgundy=0x8d4736
const {round}=Math

// The Fairfield block. The two wings of 777 are one storey deeper at
// ground level. The pairs of relieving arches, frieze and roof addition
// all meet at the party line between the two new shop doors.
function court(ctx,q){
 const {f,B}=ctx,{ring}=stonework(B)
 const {panel,block}=f
 const {width:w}=q,first=q.kind==='cafe'
 const edge=(first?1:-1)*w*.5
 block(0,4.355,-.037,w,4.475,.449,brick,2)
 fanlight(B,f,0,4.587,.219,3.556,terra,{trim:0x8a4936,depth:.172,alt:0xb56c4f,bays:6})
 block(-edge*.94,.012,.237,.417,8.395,.484,brick,2)
 block(edge*.965,.011,.224,.331,4.655,.466,brick,2)
 if(!first){
  ring(f,edge,6.719,.279,.006,.618,putty)
  ring(f,edge,6.719,.309,.571,.129,0x97846c)
  ring(f,edge,6.719,.342,.681,.086,cream)
  ring(f,edge,6.719,.391,.483,.093,light)
  ring(f,edge,6.719,.42,.282,.053,cream)
 }
 block(0,8.319,.134,w,.257,.589,cream,5)
 block(0,8.517,.176,w,.119,.692,light)
 upper(ctx,q,{start:8.568,top:12.896,levels:1,n:3,body:brick,shade:cream,size:.568,lit:.51,keys:true,sill:.211,depth:.165,dentils:true})
 block(0,12.371,.212,w,.175,.548,0x9d8e73)
 // The projecting double-height piers continue onto the two outer floors
 // as very slim red ribs, with narrow ivory spandrels behind them.
 const side=first?-1:1
 const a=first?-4.055:-3.998
 const d=-1.393,glaze=d-.033
 block(0,12.85,d-.339,w,16.42,.381,0x885343,2)
 for(let j=0;j<3;j++){
  const x=a+w*(j+.5)/3,Z=glaze
  for(let k=0;k<5;k++){
   const h=12.983+3.132*k
   panel(x,h,Z,2.114,3.113,0xedebea,11)
   block(x,h,Z+.027,.064,3.126,.059,0x554748)
   if(k)block(x,h-.086,Z+.071,2.133,.483,.246,0xd8bfa5,6)
  }
 }
 for(let j=first?0:1;j<=3;j++){
  const x=a+w*j/3
  block(x,12.84,d+.107,.662,16.106,.558,0xae543c,2)
  block(x,12.843,d+.391,.458,16.03,.085,0xb55e42,2)
 }
 for(let k=0;k<=5;k++)block(0,13.053+k*3.119,d+.167,w,.21,.436,0x9e4532,2)
 block(0,28.481,d+.056,w,.609,.558,0x9f4c32,2)
 cornice(f,0,29.173,d+.116,w,brick,shale)
 // Four terraces at each end
 const x=side*(w*.5+2.20)
 block(x,12.98,-3.959,4.272,15.742,.422,0xada182,5)
 for(let k=0;k<5;k++){
  const y=12.99+3.098*k
  windowUnit(f,x,y+.2,-3.672,3.698,2.846,iron,{sashes:2,divide:0})
  if(k){
   block(x,y-.132,-2.683,4.416,.237,1.88,0xab9d8a)
   balustrade(f,x,y,-1.716,4.404,.928)
  }
 }
}
function wings(ctx,q){
 const {f,B}=ctx,{block}=f
 const abe=q.number==='793',w=q.width,off=abe?-1.418:-1.48
 const frame=abe?0x39261f:0x543020
 block(0,4.313,off-.217,w,8.052,.435,brick,2)
 if(abe){
  // Dark enclosed terrace projects to the rear of the diner's awning.
  block(0,4.369,.026,w,4.144,.173,0x393331)
  for(let j=0;j<5;j++){
   const x=(j-2)*w/5
   windowUnit(f,x,4.594,.157,w/5-.189,3.007,frame,{sashes:3,divide:.77})
   block(x,7.537,.201,w/5-.156,.596,.193,frame)
  }
  cornice(f,0,8.388,.106,w,frame,0x272222)
  block(0,8.127,-.675,w,.138,1.514,shale)
  for(const side of [-1,1])block(side*(w*.5-.103),4.403,-.697,.211,3.777,1.557,frame)
 }else{
  for(let j=-1;j<=1;j++){
   const x=w*j/3
   windowUnit(f,x,4.818,off+.111,1.979,2.477,cream,{sashes:2,divide:.784,headers:true})
   if(!j)pediment(B,f,0,7.584,off+.273,2.579,.547)
  }
  block(0,4.167,-.635,w,.237,1.873,putty)
  cornice(f,0,4.538,.062,w,putty,cream)
  for(const a of [-1,1])block(a*(w*.5-.23),0,.273,.419,4.109,.385,putty,5)
 }
 const n=abe?5:3
 upper(ctx,q,{start:8.379,top:12.298,n,levels:1,depth:off,body:brick,shade:cream,keys:true,quoin:true,size:.401,sill:.186,lit:.503,dentils:true})
 finials(f,-w/2+.15,w/2-.15,12.389,off-.013,round(w/.344),putty)
}

function hangingBay({f},x,y,d,w,h,tone){
 f.block(x,y,d+.452,w-.53,h,.96,tone,5)
 for(const j of [-1,1])f.block(x+j*(w/2-.312),y,d+.246,.624,h,.497,tone)
 for(let i=0;i<3;i++){
  const Y=y+i*h/3
  windowUnit(f,x,Y+.378,d+.976,w-.919,h/3-.765,tone,{sashes:2,divide:.63})
  for(const j of [-1,1])windowUnit(f,x+j*(w/2-.292),Y+.378,d+.57,.426,h/3-.763,tone)
  f.block(x,Y,d+.639,w-.23,.203,.859,tone)
 }
 cornice(f,x,y+h,d+.94,w,tone,tone)
}
export function fairfield(ctx,q){
 const {f,print}=ctx
 const {block,panel}=f,{number:n,kind,width:w}=q
 switch(n){
  case '795':
   upper(ctx,q,{n:5,top:9.788,levels:1,grain:2,body:brick,shade:putty,keys:true,division:.719,size:.642})
   break
  case '777':court(ctx,q);break
  case '761':case '793':wings(ctx,q);break
  case '755':{
   if(kind==='lobby'){
    for(const a of [-1,1])block(a*(w*.5-.144),.05,.247,.265,3.714,.375,brick,2)
    block(0,3.362,.454,w+.23,.067,1.327,iron)
   }
   if(kind==='fast_food'){
    const poster=print.plate('chicken',138,211,(c,W,H)=>{
     rect(c,0,0,W,H,'#c62932')
     for(let j=0;j<6;j++)rect(c,9,47+j*19,120,4,'#d43932')
     ink(c,'CANE’S',69,69,33,127,'#fff9e3','900')
     ink(c,'CHICKEN',69,104,29,127,'#fff9e3','900')
     ink(c,'FINGERS',69,141,29,127,'#fff9e3','900')
    })
    for(let j=0;j<2;j++)poster(f,1.388+j*1.397,.517,.13,1.116,1.584)
    const end=321.993-303.272
    const left=-w*.5
    upper(ctx,q,{from:left,to:left+end,top:27.589,levels:7,n:5,body:brick,shade:0x8c4b39,frame:0x493632,size:.806,lit:.685,division:.458,sashes:3,pier:brick,cap:iron})
    block(left+end*.5,3.879,.146,end,3.311,.273,0x252426)
    for(let j=0;j<5;j++){
     const x=left+end*(j+.5)/5
     windowUnit(f,x,4.213,.347,3.119,2.418,iron,{sashes:3,divide:0})
     block(left+end*j/5,3.904,.281,.347,3.833,.31,brick,2)
    }
   }
   break
  }
  case '745':{
   if(kind==='vacant'){
    upper(ctx,q,{top:22.499,n:3,levels:5,body:brick,shade:cream,frame:0x392927,depth:.192,quoin:true,keys:true,dentils:true,size:.411,lit:.567})
    hangingBay(ctx,0,11.419,.278,3.193,10.681,light)
    cornice(f,0,11.434,.224,w,light,putty)
    for(let j=-1;j<=1;j++)pediment(ctx.B,f,j*w*.322,6.889,.408,2.046,.514)
    for(let j=0;j<26;j++)panel(w*((j+.5)/26-.5),2.446,.179,w/26-.081,.593,[0x6f3131,0xcc9957,0x90322c][j%3])
   }else if(kind==='lobby'){
    upper(ctx,q,{from:-17.63,to:17.799,n:7,levels:5,start:4.511,top:23.936,depth:.38,grain:5,body:0xded1b5,shade:light,frame:0x5c4e3d,
     header:true,pier:cream,sashes:3,division:.815,size:.733,lit:.649,dentils:true,band:putty,quoin:true})
    for(let j=0;j<8;j++){
     const x=(j-3.5)*5.014
     block(x,4.308,.654,.773,18.46,.416,light,5)
     block(x,21.668,.826,.802,.442,.353,putty)
    }
    finials(f,-17.118,17.379,23.945,.096,75,light)
    for(const a of [-1,1])block(a*(w*.5-.274),0,.133,.643,4.544,.641,putty,5)
    cornice(f,0,4.756,.256,w+.07,putty,light)
    for(const a of [-1,1]){
     const x=a*8.694+1.652
     f.beam([x,4.125,.357],[x+.104,3.988,.357],.034,0xd12020)
     f.beam([x+.104,3.988,.357],[x+.285,4.361,.357],.034,0xd12020)
    }
   }
   break
  }
  case '729':{
   const left=q.name!=='',tone=left?0x414145:0x292b2c
   upper(ctx,q,{top:left?23.62:19.291,levels:left?5:4,body:left?cream:0x90715a,shade:left?light:putty,grain:left?5:2,keys:true,n:3,size:.577,arch:left?16:8})
   hangingBay(ctx,0,4.157,.281,w-.749,left?10.936:10.76,tone)
   break
  }
  case '725':case '717':case '715':
   upper(ctx,q,{top:18.799,n:3,levels:4,body:n==='715'?0x905645:brick,shade:cream,keys:true,header:n==='725',size:.511,arch:n==='715'?8:0,band:n==='717'?0xbc7747:0,dentils:true})
   break
  case '711':
   if(kind==='cafe'){
    const l=-w*.5-4.64,r=w*.5
    upper(ctx,q,{from:l,to:r,top:23.671,n:5,levels:5,body:0x91745f,shade:cream,grain:5,sashes:2,pier:0xc3a88a,header:true,size:.723,division:.725,band:putty,dentils:true})
    for(const x of [l,l+4.531,r])block(x,.1,.22,.199,4.507,.437,0xaa937b,5)
   }
   break
 }
}
