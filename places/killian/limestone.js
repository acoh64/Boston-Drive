import {stoneText} from '../rogers.js'

const {min,max,round,abs,cos,sin,PI}=Math
export const stone=0xddd3bd,pale=0xeee5d2,lintel=0xd2c7af,granite=0xaba699,edge=0x948b79,shadow=0x716c61
export const bronze=0x373736,iron=0x25282b,brass=0xb3a16d,white=0xfff9d9,concrete=0xcec6b5
export const top=19.86
// Heights are relative to the floor of Lobby 10. Slender accents at a
// distance are kept in the main model. Individual blocks use the fine pass.
export function cornice(f,x,y,z,w,step=0,small=false){
 const q=small?.614:1
 for(const [offset,h,depth,color]of [
  [0,.134,.148,edge],[.13,.182,.267,pale],[.308,.31,.218,shadow],[.61,.151,.498,pale],
  [.756,.259,.694,stone],[1.009,.171,.816,pale],[1.17,.094,.539,edge],[1.262,.148,.38,lintel]]){
  const d=depth*q
  f.block(x,y+q*offset,z+d*.5-.026,w+2*d*step,h*q,d+.075,color)
 }
}
export function brackets(f,x,y,z,w,small=false){
 const q=small?.614:1
 const n=round(w/(.353*q))
 for(let k=0;k<n;k++)f.block(x+w*((k+.5)/n-.5),y+.312*q,z+.214*q,.184*q,.316*q,.485*q,pale)
}
export function window(V,f,x,y,z,w,h,ny=16,levels=3){
 f.panel(x,y-.059,z-.02,w+.238,h+.131,shadow)
 V.sash.open(f,x,y,z,w,h,ny,levels)
 for(const s of [-1,1])f.block(x+s*(w*.5+.084),y-.095,z+.084,.145,h+.289,.323,stone,4)
 f.block(x,y-.196,z+.131,w+.446,.209,.468,pale)
 f.block(x,y+h+.134,z+.127,w+.271,.102,.424,lintel)
 for(let i=1;i<levels;i++)f.block(x,y+h*i/levels-.049,z+.018,w,.097,.077,0xaaa692)
}
export function pier(f,x,y,z,width,h,plain=false){
 f.block(x,y,z+.034,width,h,.591,stone,5)
 for(const [o,a,W,depth,col]of [
  [0,.234,.38,.844,granite],[.227,.126,.274,.723,pale],[.35,.103,.152,.761,lintel],
  [.452,.146,.197,.735,pale],[h-.554,.106,.089,.71,lintel],[h-.455,.119,.207,.839,pale],
  [h-.34,.192,.271,.89,stone],[h-.161,.166,.446,1.044,pale]
 ]){
  if(plain&&o>.25)continue
  f.block(x,y+o,z+.041,width+W,a,depth,col)
 }
}
export function passage(f,x,z,w=2.706){
 f.panel(x,0,z,w,3.7,0x161b21)
 for(const sign of [-1,1]){
  const a=x+w*.25*sign
  f.panel(a,.392,z+.023,w*.405,2.109,0x536677,11)
  for(const m of [-1,1])f.block(a+m*(w*.25-.081),0,z+.039,.162,2.789,.121,bronze)
  for(const [y,h]of [[.021,.38],[1.083,.174],[2.461,.314]])f.block(a,y,z+.083,w*.5,h,.124,bronze)
  const b=a-w*.126*sign
  f.block(b,.94,z+.196,.067,.531,.067,brass)
  for(const y of [.952,1.437])f.block(b,y,z+.146,.07,.072,.083,brass)
  f.panel(a,2.782,z+.054,w*.469,.862,0x939a93,11)
 }
 f.block(x,2.718,z+.063,w+.155,.153,.26,bronze)
 f.block(x,3.649,z+.072,w+.211,.101,.311,bronze)
}
export function bay(V,f,x,step=4.17,z=.19,mode=0){
 const w=step*.664
 // 0 laboratory, 1 two-storey pavilion, 2 central stair window,
 // 3 courtyard and 4 MIT door at the head of a stair.
 const landing=mode===1||mode===4
 if(mode===3){
  for(let k=0;k<4;k++)window(V,f,x,.618+k*4.137,z,w*.864,3.241,5,1)
  return
 }
 const big=mode===2
 const head=big?14.278:10.949
 window(V,f,x,landing?.03:.484,z,w,head-(landing?.03:.484),big?20:16,big?3:2)
 if(!big)window(V,f,x,12.072,z,w*.755,2.511,4,1)
 if(landing)passage(f,x,z+.096,w*.984)
 else{
  f.panel(x,-1.584,z+.176,w*.418,.986,shadow)
  V.sash.open(f,x,-1.511,z+.184,w*.366,.897,2,1)
 }
}
export function podium(f,x,z,w,y=0){
 f.block(x,-3.573,z,w,3.62+y,.56,0xbab2a1,5)
 f.block(x,y-.32,z+.19,w+.032,.294,.475,edge)
 f.block(x,y-.243,z+.22,w+.039,.206,.592,pale)
 f.block(x,y-.037,z+.17,w+.033,.149,.482,granite)
}
export function garland(f,x,y,z,r=.628){
 for(let i=0;i<24;i++){
  const a=i*PI/12,b=(i+1)*PI/12
  f.beam([x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z],.088*r/.63,edge,5)
  f.block(x+r*.961*cos(a),y+r*.961*sin(a),z+.022,.118*r/.63,.122*r/.63,.126,stone)
 }
}
export function inscription(V,f,x,y,z,w,name,h=.946){
 stoneText(V.art,name,min(1976,max(517,name.length*56)),'#8f836f')(f,x,y,z,w,h)
 for(const s of [-1,1])garland(f,x+s*(w/2+.711),y+h*.5,z,h*.304)
}
export function stairs(V,f,x,z,w,from,n,run,rail=true){
 for(let j=0;j<n;j++){
  const h=from*(1-(j+1)/n)
  const Z=z-(j+.5)*run/n
  f.block(x,from-.46,Z,w,h-from+.46,run/n+.004,granite,4)
  f.block(x,h-.059,Z+.009,w+.015,.059,run/n+.035,concrete,4)
 }
 if(rail)for(const s of [-1,1]){
  const a=x+w*s*.236
  for(let i=0;i<4;i++){
   const u=i/3
   f.block(a,from*(1-u)-.055,z-u*run,.05,1.046,.051,iron)
  }
  f.beam([a,from+.938,z+.145],[a,.938,z-run-.174],.033,iron,7)
  f.beam([a,.938,z-run-.174],[a,.938,z-run-.746],.033,iron,7)
 }
}
export function roof(f,x,z,w,d,sy=0){
 f.block(x,sy,z,w,.326,d,0x626563,4)
 for(const s of [-1,1]){
  f.block(x+s*(w*.5-.124),sy,z,.241,.62,d,lintel)
  f.block(x,sy,z+s*(d*.5-.114),w,.596,.231,stone)
 }
 const n=max(1,Math.floor(w/16.5))
 for(let i=0;i<n;i++){
  const a=x+(i-(n-1)*.5)*15.8
  f.block(a,sy+.274,z,7.131,1.611,4.855,0x898b89,4)
  f.block(a,sy+1.792,z,7.255,.156,5.001,0xd9d9d3)
  for(const s of [-1,1]){
   f.block(a,sy+.652,z+s*2.462,6.539,.83,.092,0x424342)
   for(let j=0;j<4;j++)f.block(a,sy+.679+.211*j,z+s*2.501,6.598,.047,.101,0x959795)
   for(const q of [-1,1]){
    const X=a+s*1.812,Z=z+q*1.264
    f.lathe(X,Z,[[.983,sy+1.929],[.983,sy+2.188],[.879,sy+2.188],[.831,sy+2.141],[.01,sy+2.143,0x393a39]],0xa7a9a5,12)
   }
  }
 }
}
