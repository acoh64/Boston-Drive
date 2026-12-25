import {black,steel,iron,sides} from './islands.js'
import {solid} from './shelter.js'

const yellow=0xfdb932,white=0xe8e8df,grille=0x333c3e,tire=0x191d20
const {cos,sin,PI}=Math

// A single low-floor, two-door bus standing at the Route 8 stop.
// The wheel circles are in the side plane, with recessed steel hubs.
export function coach(B,g,art,x,z){
 const y=g.height(x,z)+.044,c=.1036,s=.99462
 const f=B.frame(x,z,c,s,y)
 solid(g,f,12.21,2.58,3.274)
 f.block(0,.31,0,12.101,.969,2.414,white)
 f.block(0,1.267,0,12.129,1.562,2.503,black)
 f.block(0,2.821,0,12.048,.187,2.421,white)
 f.block(-3.671,2.976,0,4.425,.334,2.316,0xd0d1c8)
 for(const i of [-2.043,-.01,2.538])f.block(i,2.988,0,.84,.131,1.33,steel)
 for(const i of sides){
  const side=B.frame(x,z,c*i,s*i,y)
  side.block(0,.34,1.214,12.116,.559,.066,yellow)
  side.block(0,1.242,1.254,12.11,.129,.021,yellow)
  side.block(0,.894,1.241,12.111,.06,.02,grille)
  side.block(0,2.742,1.231,12.082,.14,.036,yellow)
  for(let j=0;j<9;j++){
   const X=i*(5.318-j*1.315)
   if(i===1&&(j===0||j===4))continue
   side.panel(X,1.433,1.266,1.218,1.165,j%2?0x35454c:0x384d56)
   side.panel(X,2.205,1.272,1.231,.052,grille)
   side.panel(X,2.282,1.271,1.191,.297,0x495e66)
  }
  for(const X of [-3.711,3.695]){
   const edge=(k,r,w)=>side.p(i*X+r*sin(k*PI/8),.519+r*cos(k*PI/8),w)
   for(const [r,R,w,W,t] of [[.604,.572,1.254,1.285,grille],[.526,.485,1.281,1.334,tire],
    [.485,.325,1.334,1.334,tire],[.327,.277,1.335,1.306,steel],[.277,.122,1.306,1.315,0x686e6b],
    [.122,.08,1.315,1.37,steel],[.08,.003,1.37,1.37,steel]]){
    for(let k=0;k<16;k++)B.poly([edge(k,r,w),edge(k+1,r,w),edge(k+1,R,W),edge(k,R,W)],t)
   }
   for(let k=0;k<8;k++){
    const t=k*PI/4
    side.panel(i*X+.218*sin(t),.49+.218*cos(t),1.334,.056,.069,black)
   }
  }
  art.t(side,i*1.769,.76,1.279,.549)
  side.panel(-4.892*i,.595,1.254,1.181,.514,grille,7)
  for(const X of [-5.3,-1.24,1.226,5.284])side.panel(X,.409,1.263,.148,.071,0xff893d,16)
  const end=B.frame(x,z,s*i,-c*i,y)
  end.block(0,.296,6.047,2.534,.191,.283,grille)
  end.panel(0,.501,6.088,2.435,.438,yellow)
  end.panel(0,.905,6.086,2.46,.318,white)
  if(i===1){
   end.panel(0,1.278,6.083,2.356,1.054,0x40565f)
   end.panel(0,1.272,6.097,.048,1.086,black)
   for(const a of sides){
    end.beam([.141*a,1.28,6.1],[.82*a,1.712,6.103],.022,black,4)
    end.block(1.214*a,2.172,6.048,.606,.067,.089,black)
    end.block(1.466*a,1.834,6.094,.169,.421,.107,black)
   }
  }else end.panel(0,1.355,6.078,2.306,.902,iron,7)
  art.display(end,0,2.373,6.095,2.234,.319)
  for(const a of sides){
   end.panel(a*.99,.605,6.123,.357,.202,i===1?0xfff8c7:0xdf3321,16)
   end.panel(a*1.062,2.789,6.097,.171,.061,0xf38f26,16)
  }
 }
 for(const X of [5.318,.058]){
  f.block(X,.282,1.271,1.283,2.363,.061,black)
  for(const s of sides){
   f.panel(X+.296*s,.409,1.308,.513,1.947,0x3d4f54)
   f.panel(X+.296*s,1.244,1.317,.51,.092,grille)
  }
 }
}
