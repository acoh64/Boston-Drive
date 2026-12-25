import * as T from 'three'
import {batch} from '../architectural.js'
import {panelAtlas,rect,ink} from '../panels.js'
import {sevenDoor,sevenHalf,sevenSpan} from './formation.js'

const white=0xeee9d9,green=0x267851,black=0x1e2628,rim=0x474b48
const roof=0xb1b6b2,aluminum=0xc6c3b4,slate=0x657171,glass=0x314551
const pair=[-1,1],{PI,cos,sin}=Math
const width=1.296
const doorways=[sevenDoor,3.874]

function nose(B,art){
 const f=B.frame(0,0)
 const row=(h,x,z)=>[x,h,z]
 // The two halves of the windscreen slope independently into a central
 // seam. Sweep a small radius around the cheek before meeting the sides.
 const profile=[
  [.543,5.393,1.29,black],[.624,5.443,1.305,rim],[.663,5.452,1.311,black],
  [.716,5.374,1.29,black],[.749,5.331,1.277,green],[1.661,5.303,1.296,green],
  [1.696,5.304,1.295,black],[1.75,5.299,1.296,white],[2.856,5.18,1.296,white],
  [2.938,5.274,1.29,white],[3.318,5.273,1.287,white],[3.386,5.189,1.232,white],
  [3.456,5.017,1.154,aluminum],[3.517,4.894,1.009,roof]
 ]
 for(const s of pair){
  let prev
  for(const [h,x,z,c] of profile){
   const ring=[[x,0],[x-.107,z*.685],[x-.139,z*.756],[x-.209,z*.837],
    [x-.338,z*.925],[4.611,z*.984],[4.47,z]].map(([a,l])=>row(h,a,l*s))
   if(prev)for(let i=1;i<ring.length;i++)B.poly([prev[i-1],prev[i],ring[i],ring[i-1]],c)
   prev=ring
  }
  B.poly([prev[0],prev[1],prev.at(-1),row(3.517,4.47,0)],roof)
  const pt=(z,y,e)=>[5.319-z*.116-(y-1.75)*.102+e,y,s*z]
  const window=(l,r,b,t,C,e)=>{
   const path=[[l,b],[r-.079,b],[r,b+.084],[r,t-.082],[r-.079,t],[l,t]]
   for(let i=2;i<path.length;i++)B.poly([path[0],path[i-1],path[i]].map(([z,y])=>pt(z,y,e)),C,C===glass?8:0)
  }
  window(.014,.917,1.775,2.874,black,.018)
  window(.042,.875,1.819,2.831,glass,.026)
  f.beam(pt(.043,2.838,.057),pt(.498,1.981,.057),.015,black,4)
  f.beam(pt(.224,1.825,.057),pt(.729,2.187,.057),.014,black,4)
  const cheek=(x,z)=>[x,1.81,s*z]
  for(const [a,z,X,Z] of [[4.528,1.307,4.797,1.262],[4.797,1.262,4.951,1.192],[4.951,1.192,5.091,1.076]]){
   const p=cheek(a,z),q=cheek(X,Z)
   B.poly([p,q,[X-.071,2.831,s*Z],[a-.071,2.831,s*z]],black)
   B.poly([[a+.016,1.866,s*(z+.009)],[X-.018,1.866,s*(Z+.028)],
    [X-.085,2.787,s*(Z+.028)],[a-.033,2.787,s*(z+.009)]],glass,8)
  }
  f.beam([4.51,2.826,s*1.283],[4.64,2.684,s*1.473],.018,aluminum)
  f.block(4.628,2.254,1.441*s,.074,.432,.182,black)
  f.block(4.588,2.285,1.441*s,.025,.366,.144,roof)
  // Round, recessed marker and headlight cups.
  const lamp=B.frame(5.189,-s*.802,0,-1)
  for(const h of [1.065,1.422]){
   lamp.beam([0,h,-.052],[0,h,.074],.145,aluminum,12)
   lamp.beam([0,h,.074],[0,h,.091],.123,black,12)
   const lens=h<1.2?0xaaae99:0x972a26
   disk(B,lamp,0,h,.093,.091,lens)
  }
 }
 const face=B.frame(5.306,0,0,-1)
 face.block(0,2.917,-.072,1.835,.411,.137,black)
 face.block(0,1.738,-.039,.045,1.139,.095,aluminum)
 const wc=art.plate('lift',87,87,c=>{
  rect(c,0,0,87,87,'#215196',5)
  c.strokeStyle='#ffffff';c.lineWidth=6
  c.beginPath();c.arc(34,54,22,.22,PI*1.47);c.stroke()
  c.beginPath();c.arc(32,14,7.5,0,2*PI);c.fillStyle='white';c.fill()
  c.beginPath();c.moveTo(31,21);c.lineTo(34,46);c.lineTo(56,46);c.lineTo(66,64);c.lineTo(77,60);c.stroke()
  rect(c,33,29,18,6,'white')
 })
 wc(face,-.496,.914,-.013,.237,.243)
 face.block(0,.276,-.082,.373,.304,.741,black)
 face.block(0,.293,.329,.284,.238,.124,rim)
 for(const s of pair){
  face.beam([s*.192,.636,-.298],[s*.065,.48,.217],.058,rim,7)
  face.beam([s*.406,.656,-.2],[s*.397,.281,.104],.034,black)
  face.block(s*.838,3.056,.012,.074,.076,.012,0x77e399,16)
 }
}

function disk(B,f,x,y,z,r,color){
 const pt=k=>f.p(x+r*cos(PI*k/6),y+r*sin(PI*k/6),z)
 for(let j=0;j<12;j++)B.poly([f.p(x,y,z),pt(j),pt(j+1)],color)
}


function half(B,G,art,mark){
 const f=B.frame(0,0),g=G.frame(0,0)
 nose(B,art)
 f.block(-.419,.775,0,9.826,.183,2.564,rim)
 f.block(-.41,3.061,0,9.78,.216,2.562,white)
 f.block(-.32,3.369,0,9.682,.123,2.27,roof)
 f.block(-.651,.242,0,4.802,.531,1.752,black)
 f.block(-5.013,.543,0,.216,2.653,2.491,black)
 f.block(-.676,3.469,0,4.224,.242,1.712,slate)
 for(let i=0;i<3;i++)f.block(-2.016+i*1.416,3.702,0,1.27,.109,1.528,roof)
 for(const s of pair){
  const v=s*width,side=B.frame(0,v,s)
  // Roof cove, equipment grille, drip rail and side mouldings.
  for(let j=0;j<6;j++){
   const rim=a=>[3.207+.316*sin(a*PI/12),s*(.982+.314*cos(a*PI/12))]
   B.poly([[-5.063,...rim(j)],[4.48,...rim(j)],[4.48,...rim(j+1)],[-5.063,...rim(j+1)]],white)
  }
  f.block(-.284,3.077,v,9.512,.043,.087,aluminum)
  f.block(-.2,2.996,s*.658,9.31,.045,.116,0xffedba,16)
  for(let j=0;j<3;j++)f.block(-.71,3.504+j*.055,.871*s,4.121,.024,.055,black)
  for(const x of [1.181,2.746]){
   f.beam([x,.337,s*.598],[x,.337,s*.84],.334,rim,10)
   f.beam([x,.337,s*.845],[x,.337,s*.866],.205,slate,9)
  }
  f.block(1.973,.222,s*.976,2.519,.303,.199,black)
  for(const x of [1.184,2.746])f.block(x,.314,s*1.082,.51,.202,.126,rim)
  f.block(-1.65,.351,s*1.122,2.564,.319,.164,green)
  for(let j=0;j<5;j++)f.block(-1.316,.395+j*.049,s*1.211,1.179,.014,.028,black)
  function band(a,b,n){
   const w=b-a,c=(a+b)/2
   f.block(c,.692,v,w,.976,.066,green)
   f.block(c,1.626,v,w,.038,.071,black)
   f.block(c,1.664,v,w,.164,.063,white)
   f.block(c,2.881,v,w,.302,.061,white)
   f.block(c,.713,v,w,.079,.088,aluminum)
   for(let k=0;k<=n;k++){
    const at=a+k*w/n
    f.block(at,1.674,v,.096,1.375,.064,white)
    if(k===n)continue
    const mid=at+w/n*.5
    for(const j of pair){
     f.block(mid+j*(w/n*.5-.073),1.825,v,.059,1.089,.071,black)
     f.block(mid,2.365+j*.558,v,w/n-.08,.069,.073,black)
     f.block(mid+j*(w/n*.5-.124),1.823,v,.024,1.063,.034,aluminum)
    }
    g.panel(mid,1.805,v,w/n-.12,1.113,0xabc8c6)
    f.block(mid,2.636,v,w/n-.135,.043,.045,rim)
    f.block(mid,.969,s*.886,.726,.437,.666,0x2b5954)
    f.block(mid,1.391,s*1.082,.719,.584,.181,0x42685a)
    if(k%3===1&&s<0)continue
    f.block(mid,1.418,s*.84,.386,.553,.293,k%2?0x3a485e:0x86583c)
    f.lathe(mid,s*.841,[[.086,1.96],[.122,2.077],[.114,2.224],[.122,2.254,0x362e18],[.072,2.324,0x362e18],[0,2.341,0x362e18]],(k+s)%2?0xb07952:0xe3ad73,7)
   }
  }
  band(-5.046,-4.289,1)
  band(-2.972,3.192,5)
  mark(art)(side,1.389*s,1.041,.046,.421,.421)
  for(const x of doorways){
   f.block(x,2.907,s*1.238,1.33,.286,.138,white)
   f.block(x,2.83,s*1.302,1.317,.068,.098,rim)
   f.block(x,2.881,s*1.339,.115,.062,.091,0xffaf49,16)
   f.block(x,.357,s*.979,1.29,.253,.566,rim)
   for(let k=0;k<3;k++){
    f.block(x,.397+k*.184,s*(1.195-k*.156),1.277,.171,.201,slate)
    f.block(x,.558+k*.184,s*(1.268-k*.156),1.277,.032,.059,0xe6c251)
   }
   f.block(x,1.062,s*.696,.054,1.822,.065,0xe4b048)
  }
 }
}
function gangway(B){
 const f=B.frame(0,0)
 for(let i=-5;i<=5;i++)f.block(i*.116,.534,0,.126,2.754,i%2?2.576:2.424,i%2?0x565953:0x2f3636)
 f.block(0,.273,0,1.87,.317,1.688,black)
 for(const s of pair){
  f.block(0,.198,s*.891,1.484,.336,.153,rim)
  f.beam([s*.578,.288,-.85],[s*.578,.288,.85],.277,rim,10)
 }
}
function pickup(B){
 const f=B.frame(0,0)
 f.block(0,3.537,0,2.272,.18,1.667,rim)
 for(const j of pair){
  f.beam([-.766,3.696,j*.335],[.694,4.535,j*.43],.048,black,6)
  f.beam([.694,4.535,j*.43],[-.571,5.143,j*.568],.034,rim,6)
  f.block(j*.764,3.732,0,.383,.176,1.317,slate)
  f.block(-.579+j*.112,5.148,0,.064,.057,1.636,black)
  f.beam([-.573,5.174,j*.816],[-.573,5.013,j*.999],.035,black,6)
 }
}
function folding(B){
 const f=B.frame(0,0)
 f.block(0,.342,0,.316,.429,.062,rim)
 f.block(0,.727,0,.316,.92,.064,green)
 f.block(0,1.649,0,.316,1.263,.061,white)
 for(const s of pair)f.block(.153*s,.325,0,.024,2.587,.083,black)
 for(const [y,h] of [[.829,.756],[1.746,.951]]){
  f.block(0,y,.036,.213,h,.012,black)
  f.panel(0,y+.036,.047,.161,h-.079,glass,8)
 }
}

export function olderStock(stream,mat,glassMaterial,lights,mark,signGraphic,capacity){
 const group=new T.Group(),art=panelAtlas(256)
 const visual=batch(T,mat),glaze=batch(T,glassMaterial),joint=batch(T,mat),roof=batch(T,mat),leaf=batch(T,mat)
 const lit=batch(T,lights),stop=batch(T,lights)
 half(visual,glaze,art,mark)
 gangway(joint);pickup(roof);folding(leaf)
 for(const s of pair){
  disk(lit,lit.frame(5.298,0,0,-1),s*.802,1.065,0,.092,0xfff1cd)
  disk(stop,stop.frame(5.298,0,0,-1),s*.802,1.422,0,.091,0xff1d0a)
 }
 const shell=stream(visual.mesh('Kinki Sharyo · cab'))
 const panes=stream(glaze.mesh('Kinki Sharyo · windows'))
 const paint=stream(art.finish(group,'Kinki Sharyo · markings')[0])
 const lead=stream(lit.mesh('Kinki Sharyo · headlamps')),rear=stream(stop.mesh('Kinki Sharyo · markers'))
 const pantograph=stream(roof.mesh('Kinki Sharyo · pantograph'))
 const centre=stream(joint.mesh('Kinki Sharyo · flexible joint'))
 const door=stream(leaf.mesh('Kinki Sharyo · folding doors'),capacity*16)
 const names=new Map(),serials=[]
 for(const n of [3701,3663,3694,3601,3711,3674]){
  const sheet=panelAtlas(256)
  const label=(s,col)=>sheet.plate(s,119,39,c=>ink(c,s,60,21,34,117,col))
  label(String(n),'#faf8ef')(visual.frame(5.309,0,0,-1),0,1.205,.025,.463,.138)
  for(const s of pair)label(n+' B','#313a38')(visual.frame(0,s*1.321,s),s*3.897,2.934,.04,.485,.128)
  serials.push(stream(sheet.finish(group,'Kinki Sharyo · '+n)[0]))
 }
 const fold=new T.Object3D(),matrix=new T.Matrix4()
 function sign(title){
  if(!names.has(title)){
   const art=panelAtlas(512)
   const panel=signGraphic(art,title)
   panel(visual.frame(5.306,0,0,-1),0,2.979,.011,1.49,.269)
   for(const s of pair)panel(visual.frame(0,1.331*s,s),-.213*s,2.895,.011,1.209,.185)
   names.set(title,stream(art.finish(group,'Kinki Sharyo · '+title)[0]))
  }
  return names.get(title)
 }
 function place({state,pose,put,at,core,title}){
  centre(core)
  const {dir,opening,island,seven}=state
  for(const s of pair){
   const base=put(pose(at+dir*s*sevenHalf,dir,sevenSpan),s)
   shell(base);panes(base);paint(base);sign(title)(base)
   serials[state.fleet%serials.length](base)
   if(seven===s)(s===1?lead:rear)(base)
   if(s===state.direction)pantograph(base)
   for(const i of pair){
    const open=i*s===(island?-1:1)?opening:0
    const angle=open*1.457
    // Four narrow leaves fold inwards in pairs about the outside jambs.
    for(const k of pair)for(const x of doorways)for(const n of [0,1]){
     fold.rotation.y=(i<0?PI:0)-i*k*(n?-1:1)*angle
     fold.position.set(x+k*(.632-(n+.5)*.316*cos(angle)),0,i*(1.304-.158*sin(angle)))
     fold.updateMatrix()
     door(matrix.multiplyMatrices(base,fold.matrix))
    }
   }
  }
 }
 return {place,sign}
}
