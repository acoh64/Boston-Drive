import {tau,mix,steel,seal} from './press.js'

const {sin,cos}=Math
const tire=[0x202127,-9],rim=[0xc4c4be,-2],lip=[0xe3e1d9,-2],spoke=[0xcdd0d5,-2]
export function wheel(B,side,z,r,W,style,close){
 const {panel,sheet,joint,pipe,tri}=B
 const bus=style===5
 const count=close?24:12,offset=bus?.343:.284
 const x=side*(W-r*offset-.004)
 const at=(t,a,d)=>[x+side*r*d,r*(1+a*cos(t)),z+r*a*sin(t)]
 joint([x,r,z,1])
 function band(a,b,c,d,col,n=count){
  sheet(n,1,(u,v)=>at(side*u*tau,mix(a,c,v),mix(b,d,v)),col)
 }
 function disc(a,d,m,n=count){
  const p=at(0,0,d)
  for(let i=0;i<n;i++)tri(p,at(side*tau*i/n,a,d),at(side*tau*(i+1)/n,a,d),m)
 }
 // Three shoulders and a shallow recessed sidewall. The grip, brakes and
 // alloy are all centred on the real spindle so they turn together.
 band(.99,-offset,1,-offset+.067,tire)
 band(1,-offset+.067,1,offset-.08,tire)
 band(1,offset-.08,.936,offset+.021,tire)
 const R=bus?.626:style===4?.614:style===3?.669:.701
 if(!close){
  band(.936,offset+.021,R,offset+.027,tire)
  disc(R,offset+.028,0x51565c)
  for(let i=0;i<6;i++){
   const a=i*tau/6
   panel(at(a-.39,.163,offset+.056),at(a+.389,.163,offset+.056),at(a+.184,R,offset+.03),at(a-.183,R,offset+.03),rim,side>0)
  }
  disc(.19,offset+.061,lip,8)
  joint()
  return
 }
 band(.936,offset+.021,.849,offset+.038,tire)
 band(.849,offset+.038,R+.039,offset+.006,tire)
 band(R+.039,offset+.006,R,offset+.011,0x0c1014)
 band(.97,-offset,.265,-offset,seal)
 band(.265,-offset,.265,-offset-.31,seal,8)
 band(.263,offset-.11,.622,offset-.11,0x797a75,16)
 disc(.58,offset-.096,0x5b5856,16)
 band(R,offset+.011,R-.03,offset+.037,lip)
 band(R-.03,offset+.037,R-.064,offset+.029,spoke)
 band(R-.064,offset+.029,R-.061,-offset+.015,seal)
 const countArms=bus?10:[5,5,8,6,6,10,5][style]
 joint([x,r,z,2]) // loose cover or alloy centre
 if(bus){
  band(.391,offset-.156,.422,offset+.03,rim)
  disc(.401,offset+.033,rim)
 }else{
  for(let i=0;i<countArms;i++){
   const a=i*tau/countArms
   const split=style===1||style===0
   for(const k of (split?[-1,1]:[0])){
    const v=a+k*.118
    const w=split?.087:style===2?.169:style===3?.14:.226
    const y=offset+.011,u=offset+.031
    const a0=v-w-.01,b0=v+w+.01,c0=v+k*.104+.02+w,d0=c0-w*2
    panel(at(a0,.192,y),at(b0,.192,y),at(c0,R-.035,u),at(d0,R-.035,u),spoke,side>0)
    panel(at(a0,.192,y-.068),at(a0,.192,y),at(d0,R-.035,u),at(d0,R-.035,u-.073),0x6d7476,side<0)
    panel(at(b0,.192,y-.068),at(b0,.192,y),at(c0,R-.035,u),at(c0,R-.035,u-.073),0x858787,side>0)
   }
  }
 }
 const hub=bus?.309:.212
 band(hub,offset-.094,hub,offset+.031,rim,14)
 disc(hub,offset+.031,rim,14)
 disc(hub*.53,offset+.038,steel,12)
 for(let i=0;i<(bus?8:5);i++){
  const a=i*tau/(bus?8:5)
  pipe(at(a,hub*.776,offset+.028),at(a,hub*.776,offset+.051),.011,0x3c4045,5,.008,true)
 }
 joint()
}
