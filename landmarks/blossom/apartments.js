import {fenestration} from '../curtain.js'
import {shrub} from '../../publicWorks.js'
import {ink,rect} from '../../panels.js'

const {sin,round}=Math
const offwhite=0xede9df,pale=0xdcdacc,frame=0x4a5258,blue=0x667580,floor=0xbebcaf
const gray=0xbcb8ac,green=0x417e71
export const apartments=`
 float occ=dice(seed+3.2);
 float on=step(.52,occ);
 float trimWall=step(wall.y,.121);
 vec3 roomPaint=mix(vec3(.69,.627,.519),vec3(.673,.704,.773),dice(seed));
 vec3 interior=mix(roomPaint,vec3(.165,.104,.075),trimWall);
 if(depth>6.3&&wall.y>.377&&wall.y<1.219&&wall.x>.601&&wall.x<2.445)
  interior=vec3(.037,.031,.034)+vec3(.025,.062,.144)*on;
 float light=step(length(vec2(.5*room.x-wall.x,depth-3.4)),.335)*lampY*on;
 vec2 cover=local+dir*.19;
 float curtain=step(cover.x/extent.x,dice(seed+1.09)*.614);
 float roll=step(height*(.423+.58*dice(seed+61.)),cover.y);
 vec3 cloth=mix(vec3(.693,.684,.596),vec3(.378,.511,.499),dice(seed+19.));
 float fold=.859+.077*sin(cover.x*28.1)+.049*cos(cover.x*71.);
 float shut=max(roll,curtain);
 float litRoom=.803+.206*dice(seed+9.23);
 vec3 tungsten=mix(vec3(.78,.92,1.),vec3(1.,.59,.291),smoothstep(.12,.623,dice(seed+13.)));
 vec3 inner=mix(interior*litRoom,cloth*fold,shut*.864)*mix(vec3(.719,.786,.923),tungsten,uNight);
 inner+=light*vec3(2.33,1.674,1.21)*(1.-.79*shut);
 inner*=smoothstep(-.106,.24,min(local.y,height-local.y));
 float ev=mix(.163,.014+.712*on,uNight);
`

function sash(V,q,e,x,y,w,h,n=1,hasSill=true){
 e.aperture(x,y,w,h,.194,{splay:.009,stone:floor})
 const {f}=q
 V.windows.open(f,x,y,-.188,w,h,1,1)
 if(hasSill)f.block(x,y-.065,-.035,w+.147,.076,.209,frame)
 for(let i=0;i<n;i++)f.panel(x+w*((i+1)/n-.5)-.037,y,-.133,.073,h,frame)
}
function glass(V,q,x,y,w,h,n){
 const {f}=q
 for(let i=0;i<n;i++){
  const a=x+w*((i+.5)/n-.5)
  V.windows.open(f,a,y,-.016,w/n+.031,h,1,1)
  f.block(a-.5*w/n,y,.016,.059,h,.112,frame)
 }
 f.block(x,y,.013,w,.103,.126,frame)
 f.block(x,y+h-.128,.024,w,.152,.161,blue)
}

function balcony(V,q,x,y,w,i){
 const f=q.f,h=.167,d=1.538
 f.block(x,y-.177,.725,w,h,1.71,0xd5d0c1,4)
 const painted=0x7d7f79
 for(const z of [.085,.995])f.block(x,y+z,d,w-.094,.065,.064,painted)
 for(const t of [-1,1]){
  f.block(x+t*(w/2-.064),y+.985,d/2,.068,.072,d,painted)
  for(let z=0;z<3;z++)f.block(x+t*(w/2-.064),y,z*d*.5,.051,1.058,.048,painted)
  if(t===1)q.glass.panel(x,y+.048,d-.025,w-.152,.941,0x617c83)
 }
 for(let a=-5;a<=5;a++)f.block(x+w*a*.08,y+.096,d,.028,.899,.026,painted)
 if(sin(i*15.72+x*3)<-.136){
  const a=x+w*.308
  f.lathe(a,.786,[[.184,y],[.26,y+.297],[.256,y+.354],[0,y+.361]],i%2?0xa16347:0x635851,8)
  shrub(q.B,f,a,y+.317,.786,.608,.633,0x638445,i,4)
 }
 if(i%4===1||i%5===2){
  const a=x-w*.246
  f.block(a,y+.358,.794,.597,.091,.536,0x7e6146)
  f.block(a,y+.412,.521,.595,.385,.079,0x75543e)
  for(const t of [-1,1])f.block(a+t*.226,y,.74,.04,.363,.392,frame)
 }
}

// Vesta, by the Blossom footbridge. One glazed end steps out beyond
// the masonry face. Keep the narrow balcony slots open to the street.
function vesta(V){
 const story=(51.7-8.026)/13
 const storeys=go=>{for(let j=0;j<13;j++)go(j,8.026+j*story)}
 function band(q,dx,w){
  const {f}=q
  const n=Math.max(1,round(w/3.191))
  for(let j=0;j<15;j++){
   const y=j===0?3.331:8.026+(j-1)*story,h=j===0?4.695:j===14?3.197:story
   glass(V,q,dx+w/2,y,w,h,n*2)
   f.block(dx+w/2,y+h-.437,.014,w,.409,.124,0x768991)
   f.block(dx+w/2,y+h-.127,.069,w,.146,.193,frame)
  }
 }
 function tile(q,bays,left,right,pair=-1,last=false){
  const {f,w}=q
  const e=fenestration(q,2.821,51.709,{tint:offwhite,left,right,scale:3.558})
  const step=(right-left)/bays
  storeys((j,y)=>{
   for(let i=0;i<bays;i++){
    const x=left+(i+.5)*step,patio=i===pair
    const width=patio?step*.813:i===3||bays<5?step*.716:step*.575
    sash(V,q,e,x,y+(patio?.092:.673),width,patio?2.808:2.186,width>2?2:1,!patio)
    if(patio)balcony(V,q,x,y+.092,step-.176,j)
   }
   f.panel((left+right)*.5,y-.036,.004,right-left,.034,0xbdbdb5)
  })
  if(right-left>4.1){
   e.aperture((left+right)/2,3.715,right-left-.56,3.931,.247,{splay:0})
   V.windows.open(f,(left+right)/2,3.715,-.224,right-left-.56,3.934,2,1)
   for(let a=left+.341;a<right-.181;a+=1.571)f.block(a,3.737,-.142,.072,3.934,.076,frame)
  }
  for(let i=1;i<bays;i++)e.seam(false,left+step*i,0xc5c3bd,.024)
  if(last)f.block(w*.5,51.548,-.148,w+.054,.163,.411,gray,4)
  e.finish()
 }
 const corner=V.along(-228.74,-10.24,-216.93,-10.49)
 band(corner,0,corner.w)
 const front=V.along(-253.01,-11.01,-228.88,-12)
 tile(front,7,0,front.w,6,true)
 const end=V.along(-257.79,-12.72,-253.15,-12.83)
 band(end,0,end.w)
 const side=V.along(-216.93,-10.49,-218.52,-34.33)
 band(side,0,6.847)
 tile(side,4,6.847,side.w,0)
 const rear=V.along(-218.52,-34.33,-247.58,-32)
 tile(rear,8,0,rear.w,2,true)
 const back=V.along(-249.29,-31.62,-258.54,-31)
 tile(back,3,0,back.w,-1,true)
 const north=V.along(-258.54,-31,-258.31,-21.12)
 tile(north,3,0,north.w,1,true)
 const northEnd=V.along(-257.96,-19.88,-257.79,-12.72)
 band(northEnd,0,northEnd.w)
 for(const [a,b,x,z]of [[-247.58,-32,-247.55,-30.84],[-247.55,-30.84,-249.27,-30.74],
  [-249.27,-30.74,-249.29,-31.62],[-258.31,-21.12,-257.01,-21.16],[-257.01,-21.16,-256.99,-19.91],
  [-256.99,-19.91,-257.96,-19.88],[-253.15,-12.83,-253.01,-11.01],[-228.933,-12.04,-228.74,-10.24]]){
  const q=V.along(a,b,x,z)
  const h=a>=-229?54.901:51.71
  q.f.block(q.w/2,1.847,-.116,q.w+.087,h-1.844,.268,h>52?blue:pale,4)
 }
 V.f.block(-255.934,51.691,-16.445,4.528,3.195,7.138,blue)
 const {f}=side
 f.block(15.82,3.699,-.084,4.597,3.697,.262,frame)
 glass(V,side,15.82,3.863,4.375,3.413,4)
 f.block(15.82,7.818,1.423,6.526,.284,3.463,frame)
 V.art.plate('Vesta',390,85,(c,w,h)=>{
  rect(c,0,0,w,h,'#3a4043')
  ink(c,'V E S T A',w*.5,h*.52,59,301,'#e1dfcb','55px Georgia')
 })(f,15.82,7.736,3.183,2.884,.628)
 V.S.light(V.scene,-216.276,-26.161,3.749)
}


function emerson(V){
 // Window ribbons in the green spandrels, with plainer punched windows
 // on the narrow returns. There is a pale set-back edge above the bays.
 function wall(line,bays=[],end=false){
  const q=V.along(...line),{f,w}=q
  const h=end?48.459:52.315,H=48.445
  const e=fenestration(q,1.518,h,{tint:gray,tile:4,scale:5.079})
  const row=(H-8.124)/13
  for(let j=0;j<13;j++){
   const y=8.124+j*row
   if(end){
    for(const x of [2.51,7.187,14.6,19.41])sash(V,q,e,x,y+.58,1.928,1.818,2)
   }else{
    for(const [x,wid,depth]of bays){
     f.block(x,y,depth*.5,wid,row,depth+.066,green,4)
     f.block(x,y+row-.074,depth+.041,wid+.157,.106,.185,0xd8dbcb)
     const n=round(wid/3.26)
     for(let k=0;k<n;k++){
      const a=x+wid*((k+.5)/n-.5)
      V.windows.open(f,a,y+.895,depth+.047,wid/n-.079,1.726,1,1)
      f.panel(a,y+.894,depth+.077,.069,1.722,frame)
     }
    }
    for(const x of [3.477,30.013,w-3.543]){
     if(!bays.some(([a,l])=>Math.abs(a-x)<l*.5+1.14))sash(V,q,e,x,y+.842,2.133,1.872,2)
    }
   }
  }
  for(let i=0;i<round(w/4);i++){
   const x=(i+.5)*w/round(w/4)
   sash(V,q,e,x,4.923,3.144,2.637,2,false)
  }
  f.block(w*.5,H-.213,-.063,w+.401,.224,.406,pale)
  e.finish()
 }
 wall([-283.49,-51.96,-221.95,-56.69],[[17.34,20.613,1.991],[43.96,20.481,1.922]])
 wall([-223.47,-78.56,-285.4,-73.87],[[20.69,15.74,1.987],[41.93,15.35,2.508]])
 wall([-221.95,-56.69,-223.47,-78.56],[],true)
 wall([-285.4,-73.87,-283.49,-51.96],[],true)
 const q=V.along(-283.49,-51.96,-221.95,-56.69)
 q.f.block(3.651,8.181,2.478,6.682,.338,5.821,gray,4)
 for(const s of [-1,1])q.f.block(3.651+s*2.917,4.383,4.981,.423,3.918,.433,offwhite,4)
 V.S.light(V.scene,-277.864,-50,3.332)
}

function riverTower(V){
 // Keep the close, inset second skin out of the stairwell openings.
 // The roof and ventilation spines come from the city height model.
 const points=[[-328.76,-14.75],[-294.91,-17.29],[-297.44,-50.21],[-331.53,-47.75]]
 for(let k=0;k<4;k++){
  const q=V.along(...points[k],...points[(k+1)%4])
  const {w,f}=q,side=k%2===1
  const e=fenestration(q,2.559,71.211,{tint:offwhite,tile:4,scale:4.229})
  const base=8.662,pitch=(66.502-base)/20
  for(let j=0;j<20;j++){
   const y=base+j*pitch
   const centers=side?[4.25,13.508,w-13.508,w-4.25]:[4.561,8.253,w-8.253,w-4.561]
   for(const [i,x]of centers.entries()){
    const width=(i===1||i===2)&&!side?1.12:2.18
    sash(V,q,e,x,y+.624,width,1.588,width>2?2:1)
   }
   const opening=(a,width)=>{
    const h=1.814
    e.aperture(a,y+.546,width,h,.307,{splay:.013})
    const n=round(width/2.514)
    for(let i=0;i<n;i++){
     const x=a+width*((i+.5)/n-.5)
     V.windows.open(f,x,y+.552,-.303,width/n+.018,h,1,1)
     f.block(x-width*.5/n,y+.545,-.168,.077,h,.217,frame)
    }
    f.block(a,y+.407,-.131,width+.117,.159,.721,0x839197,4)
    f.block(a,y+.336,.144,width+.11,.086,.33,frame)
   }
   if(side){opening(8.96,6.42);opening(w-8.96,6.42)}
   else opening(w/2,14.815)
  }
  const q0=w/2
  e.aperture(q0,4.899,w-2.895,3.361,.273)
  V.windows.open(f,q0,4.899,-.262,w-2.895,3.361,1,1)
  for(let a=1.423;a<w-1;a+=2.62)f.block(a,4.848,.039,.139,3.369,.281,blue)
  for(let a=2.247;a<w;a+=4.13)e.seam(false,a,0xc8c5bf,.021)
  f.block(q0,66.453,0,w+.153,.127,.224,pale)
  f.block(q0,71.143,-.207,w+.07,.088,.463,offwhite)
  if(k===0){
   for(const a of [5.531,w-5.531]){
    f.block(a,3.14,1.024,10.85,3.822,2.227,0xd2ccb8,4)
    for(let j=0;j<24;j++)f.block(a,4.457+j*.081,2.149,9.975,.044,.091,frame)
    f.block(a,6.863,1.058,10.963,.146,2.267,0xc5c0b3)
   }
  }
  e.finish()
 }
}

export function residences(V){
 vesta(V);emerson(V);riverTower(V)
}
