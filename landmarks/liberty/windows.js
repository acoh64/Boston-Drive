import {ring,triangle,quoins,black,water,dressed,raised,pitch,cap} from './ashlar.js'

const {sin,cos,min,max,PI,sqrt,abs}=Math
const gold=0xb79e71,sash=0x29292f
// Iron grille independent of the reflective inner sash. Follow the arch
// when trimming the heads and the horizontal retainers.
export function bars(q,p,v,d=-.076,n=5,thick=.0146){
 const {f}=q,{x,y,w,h,base,r}=p
 for(let j=1;j<v;j++){
  const z=(j/v-.5)*w
  const top=base+r*sqrt(max(0,1-4*z*z/(w*w)))
  f.beam([x+z,y,d],[x+z,top,d],thick,black,4)
 }
 for(let j=1;j<n;j++){
  const Y=y+j*h/n
  const a=w*.5*(Y>base?sqrt(max(0,1-((Y-base)/r)**2)):1)
  f.block(x,Y-.014,d+.004,a*2,.033,.038,black)
 }
}
export function frame(q,p,tone=black,d=-.117){
 const {x,w,y,h,base,r,n}=p
 const {f}=q
 for(const s of [-1,1]){
  f.block(x+s*(w*.5-.027),y,d,.064,base-y,.083,tone)
  if(!s||s===1)continue
  f.block(x,y,d,w,.068,.063,tone)
 }
 if(r)ring(q,x,base,w*.5-.062,r-.062,d+.04,.069,tone,n,0,PI,.031,d-.056,0)
 else f.block(x,y+h-.065,d,w,.066,.076,tone)
}
export function fan(q,x,y,r,depth=-.111,tint=sash,count=13){
 for(let i=1;i<count;i++){
  const t=i*PI/count
  q.f.beam([x,y,depth],[x+r*cos(t),y+r*sin(t),depth],.0198,tint,4)
 }
 ring(q,x,y,r*.266,r*.266,depth+.024,.046,tint,16,0,PI,0,0,0)
}
export function head(q,x,y,w,h,smooth=true){
 const {f}=q
 f.block(x,y-.196,-.07,w+.238,.134,.477,raised,116)
 f.block(x,y-.053,-.082,w+.202,.061,.442,dressed,116)
 for(const s of [-1,1])for(let j=0;j<h;j++){
  const a=smooth?(j%2?.386:.728):(j%2?.394:.684)
  f.block(x+s*(w+a)*.5,y+j*pitch,.004,a,pitch-.012,smooth?.087:.104,quoins,116,.933+.05*sin(5*j+x))
 }
}
export function cell(V,q,p,light=true,barred=true){
 const {f}=q,{x,y,w,h,r,base}=p
 if(w>.617)V.windows.open(f,x,y-.007,-.284,w+.017,h+.047,Math.max(3,Math.round(h/.422)),1)
 else f.panel(x,y,-.269,w,h,0x3a413e)
 frame(q,p)
 if(barred)bars(q,p,Math.ceil(w/.149),-.062,Math.ceil(h/.612))
 if(!light)return
 if(r>.02){
  const d=.207
  ring(q,x,base,w*.5,r,.061,d,quoins,18)
  triangle(q,x,base+r,.098,.164,.493,cap-base-r,dressed)
  const H=max(0,cap-base-r-.48)
  if(H>.393)q.f.block(x,base+r+.186,.021,.244,H,.076,raised,116)
  f.block(x,base-.04,-.065,w,.097,.193,black)
  fan(q,x,base,w/2,-.107,black)
  head(q,x,y,w,Math.ceil((base-y)/pitch))
 }else{
  head(q,x,y,w,Math.round(h/pitch))
  f.block(x,y+h,-.036,w+.366,.282,.196,raised,116)
 }
}
function roundel(q,x,y,r,d,color,num=6){
 const {f}=q
 ring(q,x,y,r,r,d,.079,color,32,0,2*PI,.01,d-.095,0)
 for(let j=0;j<num;j++){
  const t=j*2*PI/num+PI/2
  f.beam([x,y,d-.025],[x+r*cos(t),y+r*sin(t),d-.025],.0221,black,5)
 }
}
// The high cell-block windows have a pair of round-headed lights and
// a six-light oculus above, all in the same outer arch.
export function great(V,q,p){
 const {x,y,w,h,base,r}=p
 const {f}=q
 V.windows.open(f,x,y,-.325,w,h+.006,22,3)
 frame(q,p,gold,-.177)
 const a=.5*w,b=(a-.171)*.5,j=base-.063
 for(const k of [-1,1]){
  const c=x+k*(a*.5-.026)
  ring(q,c,j,b,b,-.116,.101,gold,14,0,PI,.017,-.246,0)
  f.block(c,j-.07,-.163,b*2,.075,.071,sash)
  f.block(c,y+h*.329,-.161,b*2,.098,.102,sash)
  f.block(c,y+h*.644,-.161,b*2,.09,.101,sash)
  f.beam([c,j,-.147],[c,j+b,-.147],.022,black,4)
 }
 f.block(x,y,-.167,.133,j-y+.234,.131,gold)
 roundel(q,x,j+r*.628,r*.278,-.117,gold)
 for(let i=0;i<=3;i++){
  const a=PI*(.113+.258*i)
  f.beam([x+.283*w*cos(a),base+.283*w*sin(a),-.186],[x+.483*w*cos(a),base+.483*w*sin(a),-.186],.017,black)
 }
 ring(q,x,base,w*.5,r,.057,.323,quoins,24)
 triangle(q,x,base+r,.116,.243,.554,max(.81,cap-r-base),dressed)
 for(const sign of [-1,1])for(let j=0;j<18;j++){
  const l=j%2?.432:.743
  if(y+j*pitch>base-.234)break
  f.block(x+sign*(w+l)*.5,y+j*pitch,.007,l,pitch-.014,.123,quoins,116,.953+.066*cos(x-.657*j))
 }
}

export function rose(V,q,p){
 const {x,y,w,r,base}=p
 const {f}=q
 V.windows.open(f,x,y,-.371,w,w,7,1)
 ring(q,x,base,r-.023,r-.023,.047,.243,dressed,48,0,2*PI,.186,-.408)
 ring(q,x,base,r-.112,r-.112,-.052,.105,raised,40,0,2*PI,.068,-.217)
 for(let j=0;j<4;j++){
  const t=j*PI/2
  ring(q,x,base,r+.142,r+.142,.114,.326,dressed,9,t-.192,t+.192,.067)
  const u=x+r*.529*cos(t),v=base+r*.529*sin(t)
  roundel(q,u,v,r*.302,-.123,raised,8)
 }
 ring(q,x,base,r*.141,r*.141,-.127,.094,dressed,24,0,2*PI,.055)
 f.panel(x,base-.151,-.114,.255,.302,0x8b7968)
}
