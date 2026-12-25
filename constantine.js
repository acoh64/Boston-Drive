// Sts. Constantine and Helen, Cambridge. The surveyed walls and cap centers
// are in fabric.json. Stone courses, fenestration, crosses and copperwork
// follow the parish's centennial photograph, including the low hall beside it.
// https://www.stsconstantineandhelen-cambridge.org/assets/images/StConstantine-Helen.jpg
const {sin,cos,PI,hypot,min}=Math
const copper=0x81a8a7,patina=0x486d6c,rim=0x949494,iron=0x242329,slate=0x414345

export function domes(B,V){
 // Fit the caps on their measured axes. Keep the drum of the central dome
 // and the squared tower cornices underneath the two smaller hemispheres.
 for(const i of [12,50,79]){
  const [x,z]=V[i],main=i===12
  const f=B.frame(x,z,-.628,.778)
  const base=main?14.72:15.14,r=main?4.47:1.97,h=main?4.09:1.81
  const rings=[[r*.95,base-.06],[r+.079,base,patina],[r+.033,base+.088]]
  for(let k=1;k<=7;k++){
   const a=PI*k/14
   rings.push([r*cos(a),base+h*sin(a),k%2?copper:0x7e9fa3])
  }
  f.lathe(0,0,rings,copper,main?24:16)
  const top=base+h,span=main?1.27:1.06,bar=span*.205
  f.lathe(0,0,[[bar*.9,top-.04],[bar*.97,top+.076],[bar*.52,top+.146]],patina,10)
  f.block(0,top+.057,0,bar,span,bar,copper)
  for(const [w,d] of [[span*.8,bar*.86],[bar*.86,span*.8]])
   f.block(0,top+span*.572,0,w,bar,d,copper)
 }
}

function roundTop(B,f,x,y,d,w,height,color,segments=9){
 const p=i=>f.p(x-w*.5*cos(PI*i/segments),y+height*sin(PI*i/segments),d)
 const mid=f.p(x,y,d)
 for(let i=0;i<segments;i++)B.poly([mid,p(i+1),p(i)],color)
}

function windowBay(B,f,x,y,w,h,fine,arch=true){
 const {panel,block}=f,top=y+h-(arch?w/2:0)
 if(arch){
  roundTop(B,f,x,top,.086,w+.28,w*.5+.14,0xb6a998)
  roundTop(B,f,x,top,.116,w,w*.5,iron)
  roundTop(B,f,x,top,.134,w-.128,w*.5-.064,0x48545d)
 }
 panel(x,y,.092,w+.132,top-y+.027,0x514b49)
 panel(x,y+.056,.125,w-.07,top-y-.073,0x88939e,8)
 block(x,y-.09,.135,w+.31,.127,.22,rim)
 if(fine){
  for(const s of [-1,1])panel(x+s*w*.167,y+.062,.142,.028,h-.158,slate)
  panel(x,top-.055,.151,w,.067,slate)
 }
}

// Alternating warm brown and cool gray split-face blocks with uneven joints.
function stone(f,w,y,H,seed,a=0){
 const palette=[0x818a95,0x848889,0x969ba0,0x717680,0x978c82,0x8f969d,0x9f8266,0xa3a7a6,0x737d8b]
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let b=y;b<H-.06;){
  const h=min(H-b,.292+.194*rand())
  for(let x=0;x<w-.084;){
   const l=min(w-x,.397+.484*rand())
   const light=b<2?.78:1
   f.panel(a+x+l*.5,b+.012,.032,l-.024,h-.024,palette[Math.floor(rand()*palette.length)],4,
    [light*.88,light*.88,light,light])
   x+=l
  }
  b+=h
 }
}

function hall(B,f,w,fine){
 const n=Math.round(w/2.84),step=w/n
 const {panel,block}=f
 panel(w/2,0,.045,w,5.87,0x936b56,2)
 block(w/2,5.705,.085,w+.14,.18,.228,patina)
 for(let i=0;i<n;i++){
  const x=step*(i+.5),W=step*.64
  roundTop(B,f,x,4.496,.084,W+.16,.782,0x654534)
  roundTop(B,f,x,4.496,.102,W,.674,0xdcded6)
  panel(x,.283,.103,W,4.237,iron)
  for(let j=0;j<2;j++)panel(x,.327+2.479*j,.127,W-.131,1.637,0xb6d0d7,11)
  panel(x,2.01,.147,W-.064,.762,0x3372a0)
  if(fine){
   panel(x,.34,.17,.058,1.62,slate)
   panel(x,2.812,.17,.058,1.62,slate)
   block(x,.173,.137,W+.176,.119,.232,0xaca293)
  }
 }
}

function porch(B,f,w,fine){
 const {panel,block,beam,p}=f,m=w/2
 const peak=p(m,14.97,.057),eave=p(m,14.97,-2.33)
 B.poly([p(0,13.343,.057),p(w,13.343,.057),peak],0x879099,5,[0,0,3.4,0,1.7,.68])
 for(const a of [0,w]){
  B.poly([p(a,13.343,.057),peak,eave,p(a,13.343,-2.33)],patina,3)
  beam([a,13.343,.084],[m,14.971,.084],.094,patina)
 }
 for(const j of [-1,0,1]){
  const x=m+j*2.292
  windowBay(B,f,x,6.387,1.04,1.61,fine,false)
  roundTop(B,f,x,4.07,.107,2.024,1.064,0x352e2b)
  panel(x,1.43,.108,2.024,2.65,0x352e2b)
  if(j===0){
   panel(x,1.464,.138,1.755,2.55,0x624331,10)
   block(x,1.429,.182,.055,2.633,.08,iron)
  }else{
   panel(x,1.454,.145,1.837,2.587,0x46545a)
   for(let u=-3;u<=3;u++)panel(x+u*.3,1.456,.17,.051,2.62+Math.sqrt(.92-(u*.3)**2),0xddd3bb)
   for(let k=0;k<12;k++)panel(x,1.53+k*.312,.171,k<9?1.84:k===9?1.79:k===10?1.48:.845,.054,0xddd3bb)
  }
 }
 panel(m,5.377,.147,5.012,.45,0xd1c9ba)
 panel(m,9.97,.075,1.11,1.363,0xd3cfc6)
 roundTop(B,f,m,11.333,.075,1.11,.55,0xc8c3b9)
 block(m,9.843,.13,1.337,.127,.277,rim)
 block(m,0,.495,7.41,1.441,.989,rim,5)
 for(let k=0;k<8;k++)block(m,0,2.79-k*.24,6.32,.214+k*.175,.248,0xa6a39e,4)
 for(const j of [-1,1]){
  const a=m+j*3.055
  block(m+j*1.128,3.365,.262,.194,.497,.241,iron)
  panel(m+j*1.128,3.405,.39,.13,.339,0xffdea7,16)
  beam([a,1.135,2.832],[a,2.356,1.08],.042,iron)
  for(let k=0;k<8;k++)block(a,.204+k*.175,2.79-k*.24,.034,.951,.034,iron)
  block(a,2.316,.583,.052,.081,1.123,iron)
 }
}

export function parish(B,walls,fine){
 for(const [ax,az,bx,bz,base,h] of walls){
  const w=hypot(bx-ax,bz-az),f=B.frame(ax,az,(bx-ax)/w,(bz-az)/w)
  const {block,panel}=f
  if(h===5.88){hall(B,f,w,fine);continue}
  if(base===13.53){
   windowBay(B,f,w*.5,13.703,.716,.91,false)
   continue
  }
  if(h===2.95){
   panel(w/2,0,.033,w,2.92,0x916451,2)
   block(w*.5,2.648,.173,w+.145,.304,.459,0x406f8c)
   if(w>4){
    panel(w*.34,0,.079,1.512,2.568,0x34689b,10)
    panel(w*.738,.77,.095,1.59,1.59,0x89adce,11)
   }
   continue
  }
  const side=w>24,front=h===13.53&&base<0,tower=h===15.12
  if(fine&&(tower||front||side)){
   stone(f,w,Math.max(.03,base),h-.111,Math.round(ax*100))
  }
  if(!front&&!side)block(w/2,h-.139,.079,w+.145,.132,.219,patina)
  if(tower){
   for(const y of [4.469,9.27,12.396])if(y>base)windowBay(B,f,w/2,y,1.09,1.885,fine)
  }else if(front)porch(B,f,w,fine)
  else if(side){
   // Each long surveyed side includes the bottom of the bell tower.
   // Carry that first bay through the cornice to its true 15 m height.
   const a=base<0?w-4.22:0
   if(fine)stone(f,4.22,h-.111,14.98,793,a)
   block(a+2.11,14.982,.079,4.35,.133,.224,patina)
   block((base<0?-.5:.5)*4.22+w/2,h-.141,.079,w-4.21,.133,.224,patina)
   for(const y of [4.469,9.27,12.396])windowBay(B,f,a+2.11,y,1.09,1.885,fine)
   for(const t of [6.86,10.81,14.13,17.41,21.08]){
    const x=base<0?w-t:t
    windowBay(B,f,x,8.85,1.037,1.407,fine,false)
    if(base<0)windowBay(B,f,x,3.314,1.13,2.64,fine)
   }
  }
 }
}
