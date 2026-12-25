// Distinctive Cambridgeport details at Central Square, Hamilton and Memorial.
const {PI,sin,cos}=Math
function station(B){
 const {block,panel,beam}=B.frame(-3230.96,-296.16,.797,-.604)
 block(0,4.18,0,15.99,.64,7.89,0xf6f5ea)
 block(0,4.64,0,16.04,.133,7.93,0xf3c238)
 block(0,4.23,0,16.06,.085,7.96,0xc82e24)
 for(const x of [-5,0,5]){
  block(x,.05,0,2.36,.192,1.61,0xb3aca2)
  block(x,.11,0,.48,4.28,.59,0xe7e0d4)
  for(const d of [-.74,.74]){
   block(x,.16,d,1.32,1.99,.5,0xf9f4ed)
   block(x,.16,d,1.29,.766,.54,0xcc3528)
   block(x,.929,d,1.27,.851,.55,0x383c41)
   block(x,1.88,d,1.41,.355,.61,0xffcb2d)
   block(x,1.29,d,.59,.379,.58,0xa3b7b5)
  }
 }
 const s=B.frame(-3242.9,-312.8,.633,-.774)
 for(const x of [-4.56,-1.52,1.52,4.56]){
  for(const z of [-1.05,0])s.block(x,0,z,.107,17.02,.105,0x564e3e)
  for(let i=0;i<8;i++){
   s.beam([x,i*2,-1.05],[x,i*2+2,0],.042,0x433f34)
   if(x<4)s.beam([x,i*2,-1.05],[x+3.04,i*2+2,-1.05],.036,0x4f4534)
  }
 }
 const yellow=0xffc416,red=0xd72821
 const curve=[[-3.63,9.08],[-5.87,14.28],[-5.68,15.92],[-5.12,16.24],[-4.27,18.05],[-3.59,18.32],[-2.95,19.54],[-1.36,19.94],[0,20.68],[1.36,19.94],[2.95,19.54],[3.59,18.32],[4.27,18.05],[5.12,16.24],[5.68,15.92],[5.87,14.28],[3.63,9.08],[-3.63,9.08]]
 for(let j=1;j<curve.length;j++){
  for(const z of [.06,.23])s.beam([...curve[j-1],z],[...curve[j],z],.135,yellow)
  if(j>=3&&j<15)s.beam([curve[j][0]*.52,9.1,.09],[...curve[j],.09],.1,yellow)
 }
 for(let h=9.23;h<20.51;h+=.32)s.block(0,h,0,(h<14?3.68+(h-9)*.44:5.91-(h-14)**2*.128)*2,.076,.1,yellow)
 const paths=[[[1,2],[0,2],[0,1],[1,1],[1,0],[0,0]],[[0,2],[0,0],[0,1],[1,1],[1,2],[1,0]],[[1,2],[0,2],[0,1],[.83,1],[0,1],[0,0],[1,0]],[[0,2],[0,0],[1,0]],[[0,2],[0,0],[1,0]]]
 paths.forEach((path,j)=>{for(let k=1;k<path.length;k++){
  const pt=([x,y])=>[-4.51+j*1.92+x*1.34,12.75+y*1.26,.48]
  s.beam(pt(path[k-1]),pt(path[k]),.203,red,8)
 }})
}
function cornerShops(B,b,L){
 const {p,block,panel}=b
 const tint=0xfaf8e9
 for(const x of [L*.136,L*.501,L*.861]){
  block(x,3.569,.12,4.25,6.704,.22,tint,1)
  for(let j=0;j<3;j++){
   const a=x+[-2.16,-1.248,1.248][j],u=x+[-1.248,1.248,2.16][j],z=j===0?.195:1.057,v=j===2?.195:1.057
   const P=p(a,0,z),Q=p(u,0,v),l=Math.hypot(Q[0]-P[0],Q[2]-P[2])
   const f=B.frame(P[0],P[2],(Q[0]-P[0])/l,(Q[2]-P[2])/l)
   f.panel(l/2,3.46,0,l,6.8,tint,1)
   for(const h of [3.53,6.778,10.096])f.block(l/2,h,.032,l+.063,.117,.128,0xf9f9ee)
   for(const y of [4.15,7.49]){
    for(let m=0;m<(j===1?2:1);m++){
     const step=l/(j===1?2:1),at=(m+.5)*step
     f.panel(at,y,.036,step-.146,1.968,tint)
     f.panel(at,y+.109,.05,step-.306,1.778,0xeef4f4,8)
     f.block(at,y-.025,.063,step-.122,.092,.179,tint)
    }
   }
   for(const h of [10.24,3.49])B.poly([p(a,h,z),p(u,h,v),p(u,h,0),p(a,h,0)],tint)
  }
 }
 block(L/2,10.18,.053,L+.19,.18,.374,tint)
 for(let x=.1;x<L;x+=.337)block(x,10.045,.113,.112,.137,.193,tint)
}
export function features(B,key){
 if(key===16803)station(B)
 if(key===429){
  const s=B.frame(-2458.13,-1214.87,.767,.642)
  s.lathe(0,0,[[4.036,24.73],[4.03,25.01],[3.8,25.32],[3.75,26.12],[3.67,26.14]],0x805244,8)
  for(let i=0;i<4;i++){
   const h=30.3+i*3.27,r=3.54*(51.31-h)/26.64
   s.lathe(0,0,[[r+.17,h],[r+.15,h+.39]],0xb5aa90,8)
  }
 }
}
export function shopfront(B,b,key,L){
 if(key===11583&&L>26)cornerShops(B,b,L)
 if(key===16514&&L>12&&L<20){
  const {block,panel}=b
  for(let j=0;j<3;j++){
   const x=L*(.18+j*.307)
   panel(x,.09,.15,3.64,3.46,0xeaeced,7)
   for(let k=-1;k<=1;k++)panel(x+k*1.1,2.03,.164,1.01,.55,0xdfe6ed,11)
   for(const s of [-1,1])block(x+1.91*s,.05,.161,.24,3.62,.24,0xefefe7)
  }
 }
}
