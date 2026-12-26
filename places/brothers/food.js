import {finish as M} from '../fitout.js'
import {chrome,white} from './room.js'
const {sin,cos}=Math
const bun=0xbc6932,top=0xe49b4e,sesame=0xf3d397,greens=0x629238,
 salmon=0xed845b,seaweed=0x192e21,rice=0xffefd8,roast=0x94472d

// Real faces on the slices and open rice rolls keep the cases readable
// when the player is right up against the glass.
export function deliTray(f,piece,x,y,z,kind,k){
 for(let j=-1;j<=1;j++){
  const Z=z+.204*j
  if(kind===0){
   // Three rolls with separate crusts, turkey, lettuce, tomato and cheese.
   piece(x,y+.019,Z,.204,.029,.074,bun)
   piece(x,y+.042,Z,.211,.021,.083,0xe9b999)
   for(let i=-1;i<2;i++){
    piece(x+i*.141,y+.065,Z,.091,.02,.084,greens,-j+i*.46)
    piece(x+i*.107,y+.079,Z,.078,.019,.076,0xbd3320)
   }
   f.block(x,y+.085,Z,.362,.01,.143,0xf5cd6d)
   piece(x,y+.105,Z,.203,.053,.076,top)
   for(let i=-2;i<=2;i++)piece(x+i*.054,y+.158-.006*Math.abs(i),Z+.021*cos(i),.011,.004,.005,sesame,j)
  }else if(kind===1){
   for(let i=-1;i<=1;i++){
    const X=x+i*.139
    f.lathe(X,Z,[[.062,y],[.064,y+.094],[0,y+.094]],k?seaweed:rice,7,M.enamel)
    f.lathe(X,Z,[[.048,y+.094],[0,y+.096]],k?rice:salmon,7)
    f.block(X-.006,y+.096,Z,.028,.012,.037,greens)
    f.block(X+.015,y+.096,Z,.019,.016,.033,k?salmon:seaweed)
    if(!k)piece(X,y+.11,Z,.048,.017,.077,salmon,.183)
   }
  }else if(kind===2){
   piece(x,y+.028,Z,.185,.034,.079,roast)
   piece(x,y+.046,Z,.18,.029,.076,0xc86c46)
   for(let i=-2;i<=2;i++)piece(x+.054*i,y+.071-.004*i*i,Z,.006,.004,.063,0x743f2c,.18)
   piece(x+.143,y+.068,Z+.017,.039,.008,.017,0x5f8428,j)
  }else{
   piece(x,y+.046,Z,.216,.056,.086,k?salmon:0xf2d8bc)
   for(let i=-2;i<=2;i++)piece(x+i*.049,y+.103-.004*i*i,Z,.005,.003,.061,0xffdfc1,-.315)
   f.lathe(x-.108,Z+.01,[[.052,y+.087],[.052,y+.106],[.043,y+.106,white],[0,y+.107,0xf6d45b]],0xf5d333,8)
   piece(x+.087,y+.104,Z,.07,.01,.022,greens,.542)
  }
 }
}

export function pan(f,piece,x,hot,i,y=1.063){
 const color=[0x638e2c,0xbe3720,0xefac3e,0xa6bd43,0x3a762c,0xea8029,0xe4c985,0x88402d][i]
 if(hot&&i%3===1){
  f.lathe(x,.418,[[.213,y-.038],[.239,y+.01],[.214,y+.034],[.211,y+.016],[0,y+.016,color]],chrome,12,M.steel)
  for(let j=0;j<7;j++)piece(...f.p(x+sin(j)*.135,y+.023,.422+cos(j)*.134),.028,.008,.026,sesame,j)
  return
 }
 f.block(x,y-.033,.421,.507,.041,.508,hot?0x915436:0x374717)
 for(let n=0;n<16;n++){
  const X=x+(n%4-1.5)*.121,Z=.423+(Math.floor(n/4)-1.5)*.121
  const Y=y+sin(i+n)*.011
  if(!hot){
   if(i===1||i===5){
    piece(...f.p(X,Y+.026,Z),.05,.052,.051,color,n)
   }else{
    piece(...f.p(X,Y+.02,Z),.081,.036,.067,color,2.2*n,.29*sin(n))
    piece(...f.p(X,Y+.049,Z),.069,.024,.044,n%3?color:0x92aa51,n,-.21)
   }
  }else if(i%3===0){
   piece(...f.p(X,Y+.027,Z),.068,.056,.073,i?roast:0xcc9157,n*.4)
   if(n%2)piece(...f.p(X,Y+.071,Z),.036,.011,.017,greens,n)
  }else{
   f.block(X,Y,Z,.098,.04,.108,i===2?top:0xe3ae71)
   piece(...f.p(X,Y+.044,Z),.04,.011,.039,color,n)
  }
 }
}
