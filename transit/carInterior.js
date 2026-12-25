import * as T from 'three'
import {batch} from '../architectural.js'
import {ink,rect,panelAtlas} from '../panels.js'
import {sides} from './subwayTrack.js'

const {PI,sin,cos}=Math
const white=0xf2eee0,wall=0xd8d7cf,shell=0xbabbb6,black=0x151919,blue=0x113a56
const jade=0x15443b,foot=0x655e55,tin=0x9b9c96,mustard=0xf7c54a,chrome=0xb7b6ac,amber=0xec7731
const metallic=6,cushion=7,rubber=4,tube=16
// Shading in the local frame keeps strip-light reflections attached
// to the fittings, rather than to a block of buildings outside.
export function interiorFinish(){
 return new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   attribute float finishId;
   varying float tag;
   varying vec3 p,v,n,c;
   void main(){
    p=position;c=color;n=normal;tag=finishId;
    v=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz)-p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }
  `,
  fragmentShader:`
   varying float tag;
   varying vec3 p,v,n,c;
   void main(){
    vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
    vec3 V=normalize(v);
    vec3 r=reflect(-V,N);
    vec3 L=normalize(vec3(.216,3.086-p.y,-p.z*.63));
    float a=1.-abs(dot(N,V));
    float e=(.51+.284*abs(N.z)+.29*abs(N.y)+.18*max(0.,dot(N,L)));
    float ceiling=1.-.31*smoothstep(2.87,3.024,p.y);
    float occlusion=.552+.448*smoothstep(.0,.82,p.y-.381);
    occlusion*=1.-.25*smoothstep(.99,1.262,abs(p.z));
    float led=.5+.5*sin(p.x*3.34);
    vec3 base=c*e*occlusion*ceiling*(.928+.131*led);
    float shine=pow(max(0.,dot(N,normalize(V+L))),22.);
    float line=pow(1.-clamp(abs(r.z+.13*r.y)*1.2,0.,1.),46.);
    if(tag>3.5&&tag<4.5){
     vec2 g=p.xz*58.3;
     float dots=1.-smoothstep(.297,.423,length(fract(g)-.5));
     float lod=1.-smoothstep(.337,1.07,length(fwidth(g)));
     base*=.965+.179*dots*lod;
     base+=.044*shine;
    }
    if(tag>5.5&&tag<6.5){
     vec3 reflection=vec3(.133,.151,.16)+.31*smoothstep(.23,.86,r.y)
      +.128*sin(r.y*11.24+r.z*9.88)+.057*sin(r.z*26.+p.x*.12);
     base=base*.223+reflection+.506*shine+.628*line;
    }else if(tag>6.5&&tag<7.5){
     base+=vec3(.092,.127,.12)*shine+vec3(.041)*line+.066*a*a;
    }else{base+=.021*shine;}
    if(tag>15.5)base=c*1.698;
    gl_FragColor=vec4(base*vec3(1.054,1.014,.977),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 })
}

function graphics(art,end){
 const logo=art.plate('map',854,144,(c,w,h)=>{
  rect(c,0,0,w,h,'#f4efe1')
  const green='#007149',charcoal='#222625'
  rect(c,1,1,w-2,h-2,'#f7f6f0')
  ink(c,'GREEN LINE',8,19,24,156,green,'900','left')
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
  const line=(x,y,a,b,size,col=green)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=size;c.strokeStyle=col;c.stroke()
  }
  for(const [i,label] of ['Boston College','Cleveland Circle','Riverside','Heath Street'].entries()){
   const y=48+i*25,x=i===3?341:196
   dot(19,y,11,green);ink(c,'BCDE'[i],19,y+1,16,17)
   ink(c,label,36,y,15,113,charcoal,'700','left')
   line(156,y,x,y,5);line(x,y,x+29,75,4)
  }
  line(209,75,734,75,7)
  for(const [i,label] of ['Kenmore','Hynes','Copley','Arlington','Boylston','Park St','Gov’t Center','Haymarket','North Station','Science Park','Lechmere'].entries()){
   const x=227+49*i,y=i%2?103:52
   dot(x,75,8,charcoal);dot(x,75,5,'white')
   ink(c,label,x,y,15,94,charcoal)
  }
  for(const [x,col,s] of [[472,'#c53530',1],[521,'#215aa0',-1],[570,'#e57524',1],[619,'#e57524',-1]]){
   line(x,75+s*9,x,75+s*18,8,col)
  }
  for(const j of sides){
   line(730,75,757,75+j*34,6)
   ink(c,j===-1?'Union Square':'Medford / Tufts',801,75+j*34,15,86,charcoal)
  }
 })
 const instructions=art.plate('warning',290,54,(c,w,h)=>{
  rect(c,0,0,w,h,'#f8f8ef')
  rect(c,0,0,48,h,'#b52d22')
  ink(c,'!',24,28,41,33)
  ink(c,'DO NOT LEAN ON DOORS',168,26,23,221,'#151817','800')
 })
 const emergency=art.plate('intercom',151,159,(c,w,h)=>{
  rect(c,0,0,w,h,'#ece9df')
  rect(c,0,0,w,40,'#a83125')
  ink(c,'EMERGENCY',75,22,21,139)
  ink(c,'INTERCOM',75,65,23,139,'#242426')
  ink(c,'Push to talk',75,119,20,132,'#242426')
 })
 const priority=art.plate('access',227,59,(c,w,h)=>{
  rect(c,0,0,w,h,'#233e5a')
  ink(c,'PRIORITY SEATING',113,19,23,213)
  ink(c,'Please offer this seat to others',113,43,15,213)
 })
 const number=art.plate('number',145,48,c=>ink(c,end>0?'3843A':'3843B',72,24,38,139,'#141a1b'))
 return {logo,instructions,emergency,priority,number}
}

// A rounded rectangular section is swept continuously from the front
// edge to the back. The stainless ends are separate from the vinyl pad.
function seat(B,f,x,s,y){
 const rings=[[-.266,.202,.013],[-.238,.26,.087],[-.226,.268,.099],[0,.268,.099],[.226,.268,.099],[.238,.26,.087],[.266,.202,.013]]
 function pad(height,z,w,h,lean){
  function p([l,t,a],i){
   const q=i*PI/6,b=sin(q)*h*a/.099,o=cos(q)*w*t/.268
   return f.p(x+l,y+height+b,s*(z+o+lean*b))
  }
  for(let k=1;k<rings.length;k++)for(let i=0;i<12;i++){
   B.poly([p(rings[k-1],i),p(rings[k],i),p(rings[k],i+1),p(rings[k-1],i+1)],jade,cushion,null,[.857,1,1,.852])
  }
  for(const j of sides){
   const e=j===1?rings.at(-1):rings[0]
   for(let i=0;i<12;i++)B.poly([p(e,i),p(e,i+1),f.p(x+e[0],y+height,z*s)],jade,cushion)
  }
 }
 pad(.438,.944,.267,.059,-.084)
 pad(.691,1.083,.081,.242,.126)
 f.block(x,y+.492,1.224*s,.539,.39,.061,0x686d66,metallic)
 f.block(x,y+.339,.934*s,.545,.091,.546,tin,metallic)
}

function grab(f,x,s,y,folded=false){
 const a=.657*s,b=.789*s,h=2.824
 const pole=(u,v,r=.021)=>u[2]===v[2]&&u[1]!==v[1]?
  f.lathe(x,u[2],[[r,u[1]],[r,v[1]]],chrome,14,metallic):f.beam(u,v,r,chrome,10)
 const t=folded?2.23:2.426
 pole([x,y,b],[x,t,b])
 pole([x,t,b],[x,t+.138,a])
 pole([x,t+.138,a],[x,h,a])
 for(const l of [y+.055,t-.067])f.lathe(x,b,[[.033,l-.052],[.033,l+.033],[.022,l+.041]],chrome,9,metallic)
 f.lathe(x,a,[[.03,h-.081],[.05,h-.026],[.049,h+.017]],chrome,10,metallic)
 if(folded)return
 pole([x,y+.791,b],[x,y+.791,1.248*s])
 f.block(x,y+.778,1.162*s,.049,.108,.111,tin)
}

function roof(f,len,datum){
 f.block(0,3.006,0,len,.114,2.562,wall)
 const n=Math.ceil(len/1.804)
 for(let i=0;i<n;i++){
  const x=len*((i+.5)/n-.5)
  f.block(x,2.999,0,.012,.012,2.372,0x8c8b83)
  for(const s of sides){
   f.block(x,2.922,s*.864,len/n,.111,.432,shell)
   f.block(x,2.905,s*.86,len/n-.044,.032,.32,0xfce7c5,tube)
   for(const u of [-1,0,1])f.block(x,2.899,s*.862+u*.083,len/n-.06,.007,.051,0xffedd1,tube)
   f.block(x,2.964,s*.471,len/n-.026,.068,.102,shell)
   f.block(x,2.944,s*.471,len/n-.046,.024,.073,black)
  }
 }
 for(const s of sides){
  f.block(0,2.787,s*1.204,len,.242,.201,wall)
  f.block(0,2.959,s*1.146,len,.097,.126,shell)
  f.block(0,2.783,s*1.116,len,.06,.057,tin)
  f.beam([-len/2,2.795,s*.661],[len/2,2.795,s*.661],.026,chrome,10)
  f.beam([-len/2,2.958,s*.552],[len/2,2.958,s*.552],.016,tin)
 }
 const x=datum
 f.block(x,2.985,0,.876,.025,.623,shell)
 for(let b=0;b<13;b++)f.block(x-.37+b*.061,2.975,0,.034,.011,.496,0x716e6a)
}

function windowBand(f,glass,s,start,end,y,count=1){
 const w=end-start,x=(end+start)*.5
 f.block(x,y,s*1.231,w,1.652-y,.129,wall)
 f.block(x,1.563,s*1.236,w,.047,.096,shell)
 f.block(x,1.614,s*1.206,w,.081,.103,black)
 f.block(x,2.757,s*1.207,w,.072,.103,black)
 for(let j=0;j<=count;j++)f.block(start+j*w/count,1.625,s*1.23,j%count?.049:.113,1.154,.116,black)
 glass.panel(x,1.656,s*1.235,w,1.106,0xd2e6e6)
}

function doorLeaf(material,glass){
 const group=new T.Group(),B=batch(T,material),f=B.frame(0,0),G=batch(T,glass)
 f.block(0,.445,0,.634,.922,.087,shell)
 f.block(0,2.576,0,.634,.266,.084,wall)
 for(const s of sides){
  f.block(.273*s,1.348,0,.096,1.262,.083,shell)
  f.block(.202*s,1.351,0,.044,1.249,.065,black)
  f.block(.313*s,.476,0,.032,2.314,.096,black)
  f.block(0,(s>0?2.557:1.344),0,.443,.049,.069,black)
 }
 G.frame(0,0).panel(0,1.365,0,.412,1.208,0xb8d8d7)
 group.add(B.mesh('Green Line · sliding panel'),G.mesh('Green Line · door glass'))
 return group
}

function doorway(f,s,x,y,sign,view){
 for(const j of sides){
  f.block(x+j*.696,y,s*1.231,.103,2.84-y,.149,wall)
  f.block(x+j*.642,y,s*1.15,.036,2.84-y,.04,tin)
 }
 f.block(x,2.618,s*1.143,1.337,.241,.208,wall)
 f.block(x,2.62,s*1.036,1.325,.034,.031,black)
 f.block(x+.523,2.724,s*1.02,.105,.049,.048,amber,tube)
 f.block(x,y,s*1.238,1.319,.036,.162,black)
 f.block(x,y+.039,s*1.20,1.328,.012,.073,mustard)
 sign.instructions(view,-s*x,2.647,-1.028,.814,.147)
}

function gangway(B,sign,end,x){
 // Headwall around the flexible connection between the high and low floors.
 const f=B.frame(x,0,0,-end)
 for(const s of sides){
  f.block(.941*s,.387,0,.634,2.633,.197,wall)
  f.block(.618*s,.409,0,.066,2.209,.222,tin,metallic)
  f.block(.892*s,.587,.104,.388,.843,.036,shell)
  f.block(.83*s,.635,.129,.27,.693,.03,wall)
  f.block(.798*s,1.844,.121,.148,.257,.054,shell)
  f.block(.798*s,1.87,.159,.118,.223,.042,black)
  f.block(.818*s,2.381,0,.375,.303,.197,wall)
  for(const h of [1.166,1.802])f.beam([.622*s,h,.142],[.626*s,h,.215],.028,chrome,9)
  f.beam([.626*s,1.166,.219],[.626*s,1.802,.219],.027,chrome,9)
 }
 f.block(0,2.49,0,1.286,.521,.209,wall)
 sign.number(f,0,2.834,.118,.382)
 sign.logo(f,0,2.574,.118,1.44)
 f.block(0,.41,0,1.261,.029,.22,tin)
}
function bulkhead(B,end,sign){
 const f=B.frame(3.28*end,0,0,end)
 f.block(0,.79,0,2.532,2.252,.164,wall)
 f.block(.13,.835,.113,.976,1.899,.092,black)
 f.block(.13,.864,.165,.878,1.832,.043,shell)
 f.block(.13,1.665,.197,.684,.871,.05,black)
 f.panel(.13,1.732,.23,.595,.749,0x314346,cushion)
 f.block(-.194,1.326,.205,.059,.31,.064,tin,metallic)
 f.block(-.81,1.148,.113,.571,1.312,.074,shell)
 for(let i=0;i<12;i++)f.block(-.812,1.246+i*.031,.159,.398,.012,.029,0x757773)
 f.block(.934,1.56,.133,.239,.543,.116,black)
 f.block(.935,1.745,.204,.132,.141,.056,0xc83a29)
 sign.emergency(f,.942,2.12,.092,.24)
 sign.number(f,0,2.807,.094,.363)
}

function endCar(group,B,G,art,end,slider,doors,people){
 const f=B.frame(0,0,end),glass=G.frame(0,0,end)
 const sign=graphics(art,end)
 const datum=.832
 roof(f,8.218,-1.912)
 f.block(.718,.613,0,5.492,.219,2.582,foot,rubber)
 f.block(-3.29,.362,0,1.932,.068,2.573,foot,rubber)
 // Steps down to the low-floor entrance and the wheelchair space.
 f.block(-2.248,.415,0,.453,.218,1.978,foot,rubber)
 for(const [x,h] of [[-2.496,.635],[-2.027,.838]])f.block(x,h,0,.056,.018,1.868,mustard)
 for(const s of sides){
  const view=B.frame(0,0,-end*s)
  windowBand(f,glass,s,-2.163,1.027,datum,2)
  windowBand(f,glass,s,2.425,3.338,datum)
  windowBand(f,glass,s,-4.119,-3.486,.431)
  for(const [x,y] of [[-2.85,.427],[1.718,datum]]){
   doorway(f,s,x,y,sign,view)
   for(const j of sides){
    const leaf=slider.clone()
    group.add(leaf)
    doors.push({leaf,x:end*(x+j*.317),toward:j*end,side:s*end})
   }
  }
  for(const x of [-2.096,1.034])grab(f,x,s,datum)
  grab(f,-3.618,s,.427,true)
  grab(f,-.821,s,datum,true)
  // Narrow heater box below five moulded seats.
  f.block(-.579,datum,s*.971,2.952,.318,.431,shell)
  for(let i=0;i<9;i++)f.block(-.579,datum+.024+i*.027,s*.752,2.675,.011,.035,0x646561)
  for(let i=-2;i<=2;i++)seat(B,f,i*.579-.574,s,datum)
  const u=-.574
  f.block(u,2.684,s*1.176,3.118,.147,.205,wall)
  sign.logo(view,-s*u,2.682, -1.061,1.544,.232)
  sign.priority(view,-s*(u+1.096),2.707,-1.052,.528)
  f.block(-2.057,.796,s*.962,.108,.742,.515,wall)
  f.block(-2.058,1.528,s*.963,.116,.041,.523,chrome,metallic)
  f.beam([-2.111,1.156,s*1.187],[-2.189,1.352,s*.817],.025,tin,9)
  f.block(-3.833,.893,s*1.184,.369,.473,.041,shell)
  f.block(-3.833,1.037,s*1.149,.156,.167,.039,blue)
 }
 gangway(B,sign,end,-4.132*end)
 bulkhead(B,end,sign)
 if(end>0){
  people.push([-.493,1,datum,706],[.599,1,datum,114],[-1.726,-1,datum,24])
 }else{
  people.push([1.732,-1,datum,11],[1.154,1,datum,117])
 }
}
function middle(B,G,art,people){
 const f=B.frame(0,0),glass=G.frame(0,0)
 roof(f,4.517,.112)
 f.block(0,.354,0,4.557,.073,2.571,foot,rubber)
 for(const s of sides){
  windowBand(f,glass,s,-2.226,2.226,.426,3)
  for(const x of [-1.878,.616,1.854])grab(f,x,s,.429)
  for(let i=-3;i<3;i++)seat(B,f,(i+.5)*.561,s,.426)
  f.block(0,.422,s*1.037,3.491,.362,.413,shell)
  for(let i=0;i<9;i++)f.block(0,.44+.029*i,s*.816,3.291,.012,.034,0x757775)
  gangway(B,graphics(art,s),s,s*2.226)
 }
 people.push([-.837,1,.424,137],[1.41,-1,.424,410])
}
export function shellSet(group){
 const material=interiorFinish()
 const window=new T.MeshBasicMaterial({
  vertexColors:true,color:0xd5efef,transparent:true,opacity:.059,side:T.DoubleSide,depthWrite:false
 })
 const slider=doorLeaf(material,window),doors=[],seats=[]
 const frames=sides.concat(0).map(i=>{
  const shell=new T.Group(),B=batch(T,material,true),G=batch(T,window),art=panelAtlas(1024)
  const riders=[]
  if(i)endCar(shell,B,G,art,i,slider,doors,riders)
  else middle(B,G,art,riders)
  for(const [x,s,y,seed] of riders)seats.push({shell,x,z:.912*s,side:s,y,seed})
  art.finish(shell,'Green Line · car diagrams')
  shell.add(B.mesh('Green Line · Type 8 interior'),G.mesh('Green Line · car glass'))
  group.add(shell)
  return shell
 })
 group.traverse(o=>{o.castShadow=o.receiveShadow=false})
 return {frames,doors,seats}
}
