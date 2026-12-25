import * as T from 'three'
import {batch} from '../architectural.js'
import {panelAtlas,rect,ink} from '../panels.js'
import {rod} from '../rapid/cars/layout.js'
import {mph} from '../rapid/service.js'
import {nightMix} from '../nightState.js'
import {carriagePose} from './formation.js'

// Breda Type 8, A end. Local X runs forward, Z to the operator's right
// and Y is the height above the rail. The desk is part of the car body.
const {PI,sin,cos,min,max,round}=Math
const black=0x12191c,edge=0x263034,base=0x424b50,metal=0x99a3a2,pale=0xdfdbcc
const paint=0x798687,chrome=6,vinyl=7,light=16
const pair=[-1,1]
function trim(){
 return new T.ShaderMaterial({
  uniforms:{dim:{value:0},doors:{value:0}},side:T.DoubleSide,vertexColors:true,
  vertexShader:`
   attribute float finishId;
   varying float tag;
   varying vec3 p,n,c,eye;
   void main(){
    tag=finishId;p=position;c=color;n=normal;
    eye=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz)-p;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform float dim,doors;
   varying float tag;
   varying vec3 p,n,c,eye;
   void main(){
    vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),V=normalize(eye);
    vec3 R=reflect(-V,N),L=normalize(vec3(1.25,1.68,-.39));
    float shine=pow(max(0.,dot(N,normalize(L+V))),31.);
    float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
    float band=exp(-22.*abs(R.y-.65+R.z*.12));
    float ao=1.-.32*smoothstep(.96,1.34,abs(p.z));
    vec3 col=c*(.54+max(0.,dot(N,L))*.64+N.y*.2)*ao+shine*.075+edge*.028;
    if(tag>5.5&&tag<6.5){
     float steel=.22+.13*sin(R.y*9.)+.15*sin(17.*R.z)+.27*smoothstep(.4,.9,R.y);
     col=vec3(.88,.96,1.)*(steel+.5*shine+.45*band)+c*.12;
    }else if(tag>6.5&&tag<7.5){
     col+=.035*band+.029*edge;
    }
    col*=mix(vec3(1.06,1.042,.995),vec3(.274,.316,.377),dim);
    if(tag>15.5)col=c*1.49;
    if(tag>17.5)col=c*(.19+1.8*max(0.,tag<18.5?-doors:doors));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
}

function frame(B,art){
 const f=B.frame(0,0)
 // Split windshield, moulded black gaskets, inset aluminium catch and
 // tapered corner glasses. There is no reflective overlay in dry weather.
 f.block(4.072,.73,0,.107,1.007,1.913,base)
 f.block(4.045,1.709,0,.123,.056,1.902,black)
 f.block(4.064,1.755,0,.036,1.007,.031,black)
 f.block(4.035,1.758,0,.024,1.042,.015,metal,chrome)
 f.block(4.047,2.716,0,.133,.215,1.91,edge)
 f.block(4.007,2.705,0,.097,.023,1.882,black)
 f.block(4.043,2.631,0,.053,.095,.074,base)
 f.block(3.986,2.636,0,.081,.023,.058,black)
 f.block(3.154,2.908,0,1.769,.152,2.516,pale)
 f.block(3.722,2.809,0,.682,.109,2.196,base)
 f.block(3.885,2.753,0,.215,.071,1.961,black)
 f.block(3.239,.732,0,1.717,.115,2.444,edge)
 f.block(2.319,.834,0,.087,2.101,2.479,paint)
 f.block(2.391,.84,.674,.078,1.979,.819,metal)
 f.block(2.44,1.578,.667,.049,.958,.705,edge)
 f.block(2.467,1.623,.667,.026,.865,.619,0x23373e,vinyl)
 f.block(2.483,1.319,.389,.051,.197,.052,metal,chrome)
 f.block(2.554,.823,-.28,.325,.525,.452,base)
 f.block(2.787,1.286,-.28,.612,.159,.515,edge,vinyl)
 f.block(2.521,1.404,-.28,.164,.782,.483,black,vinyl)
 f.block(2.532,2.186,-.28,.117,.079,.193,metal,chrome)
 f.block(2.536,2.234,-.28,.156,.194,.36,edge,vinyl)
 for(const s of pair){
  const a=.906*s,b=1.219*s
  f.block(4.055,1.724,a,.084,1.087,.068,edge)
  f.block(4.004,1.745,.879*s,.047,.991,.028,black)
  f.beam([3.963,2.747,a],[3.508,2.747,b],.064,black,8)
  f.beam([4.061,1.692,a],[3.485,1.692,b],.082,base,8)
  f.beam([4.024,2.714,a],[3.529,2.714,b],.021,edge,8)
  f.beam([3.477,2.743,b],[3.548,1.646,b],.047,black,8)
  const cheek=[f.p(4.073,1.716,a),f.p(3.492,1.716,b),f.p(3.492,.824,b),f.p(4.073,.824,a)]
  B.poly(cheek,base)
  B.poly([f.p(4.073,2.716,a),f.p(3.492,2.716,b),f.p(3.492,2.936,b),f.p(4.073,2.936,a)],base)
  f.block(2.918,.844,b,1.211,.84,.135,base)
  f.block(2.918,1.657,b,1.225,.038,.143,black)
  f.block(2.918,2.709,b,1.225,.249,.154,paint)
  f.block(2.918,2.681,b,1.225,.046,.164,black)
  f.block(2.425,1.67,b,.105,1.054,.173,edge)
  // Sun blind, roller and thumb pull above each half of the windshield.
  f.beam([3.925,2.734,.029*s],[3.925,2.734,.864*s],.034,base,16)
  f.block(3.959,2.675,.452*s,.023,.076,.822,edge)
  f.block(3.958,2.667,.452*s,.032,.017,.823,black)
  f.block(3.959,2.636,.466*s,.018,.041,.053,black)
  for(let n=0;n<4;n++)f.block(3.944,2.643+.006*n,.466*s,.016,.003,.039,paint)
  f.block(3.878,2.691,.857*s,.099,.084,.039,metal)
  f.block(3.853,2.695,.856*s,.024,.072,.017,black)
  for(let i=0;i<8;i++)f.block(3.749+.019*i,2.804,.678*s,.009,.012,.323,black)
  // Low sill vents and a pair of curved exterior mirror brackets.
  for(let j=0;j<7;j++)f.block(3.923+j*.013,1.766,.524*s,.008,.007,.44,edge)
  rod(B,[[3.462,2.628,b],[3.635,2.383,1.42*s],[3.752,2.355,1.452*s]],.016,metal,chrome)
  f.block(3.753,1.938,1.453*s,.089,.422,.192,black)
  f.block(3.698,1.953,1.453*s,.022,.39,.161,0x586f78,vinyl)
 }
 const fleet=art.plate('fleet',170,48,c=>{
  rect(c,0,0,170,48,'#d4d2bf')
  ink(c,'3843 A',85,26,39,158,'#151915','bold 39px monospace')
 })
 fleet(B.frame(2.498,0,0,-1),-.676,2.596,.012,.337)
}

function wipers(root,material){
 const arms=[]
 for(const side of pair){
  const B=batch(T,material),f=B.frame(0,0)
  f.beam([0,0,0],[0,.183,.496*side],.009,black,6)
  f.beam([0,.013,.067*side],[0,.181,.445*side],.004,metal,5)
  f.beam([0,.18,.49*side],[0,.214,.458*side],.011,black,6)
  f.beam([0,.139,.139*side],[0,.246,.702*side],.008,black,6)
  f.beam([0,.154,.222*side],[0,.214,.458*side],.004,edge,5)
  f.beam([0,.214,.458*side],[0,.225,.637*side],.004,edge,5)
  const mesh=B.mesh('Breda · windshield wiper')
  mesh.position.set(4.094,1.724,.066*side)
  root.add(mesh);arms.push([side,mesh])
 }
 // Two swept sectors stay clear in the rain. Drops gather around the
 // margins and the unswept strip across the top, away from the rails.
 const weather=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{wet:{value:0},time:{value:0}},
  vertexShader:`
   varying vec2 p;
   void main(){
    p=vec2(position.z,position.y-1.724);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 p;
   uniform float wet,time;
   float hash(vec2 id){
    vec3 d=fract(id.xyx*vec3(.0937,.0813,.351));
    d+=dot(d,d.yzx+22.67);
    return fract((d.x+d.y)*d.z);
   }
   void main(){
    vec2 q=vec2(abs(p.x)-.066,p.y);
    float r=length(q),a=atan(q.y,q.x);
    float clean=smoothstep(.178,.212,r)*(1.-smoothstep(.731,.754,r))
     *smoothstep(.18,.36,a)*(1.-smoothstep(1.27,1.47,a));
    vec2 cell=p*vec2(36.,32.);
    float seed=hash(floor(cell)),age=fract(seed*13.+time*.241);
    vec2 delta=fract(cell)-vec2(.2+.6*seed,.23+.51*fract(seed*43.)-.12*age*age);
    float l=length(delta),size=.077+fract(seed*85.)*.122;
    float alpha=(1.-smoothstep(.62,1.,l/size))*(1.-smoothstep(.85,1.,age))*(.1+.9*age);
    float glint=1.-smoothstep(.0,.107,length(delta+size*vec2(.34,.52)));
    gl_FragColor=vec4(vec3(.44,.57,.62)+glint*.47,alpha*wet*(.55-clean*.53));
   }`
 })
 const glass=batch(T,weather)
 for(const s of pair)glass.poly([[4.08,1.761,.021*s],[4.08,1.761,.86*s],[4.08,2.717,.86*s],[4.08,2.717,.021*s]],0xffffff)
 const drops=glass.mesh('Breda · rain on the windscreen')
 root.add(drops)
 return (wet,t)=>{
  drops.visible=wet>.12
  weather.uniforms.wet.value=wet
  weather.uniforms.time.value=t
  const cycle=t*(.27+wet*.397)
  const sweep=wet>.12?.5-.5*cos(min(1,(cycle-Math.floor(cycle))*1.26)*PI*2):0
  for(const [s,o] of arms)o.rotation.x=-s*(1.041*sweep-.109)
 }
}

// Both inclined faces are modelled in true dimensions. Switch caps,
// legends, needles and screw heads use the same normal as their mounting.
const facing=(x,y,tilt)=>(u,v,e=0)=>[x+v*sin(tilt)-e*cos(tilt),y+v*cos(tilt)+e*sin(tilt),u]
const panel=facing(3.715,1.697,.442),tray=facing(3.479,1.605,1.2)
const corners=(p,u,v,w,h,e)=>[p(u-w/2,v-h/2,e),p(u+w/2,v-h/2,e),p(u+w/2,v+h/2,e),p(u-w/2,v+h/2,e)]
function pad(B,p,u,v,w,h,d,col,base=0,tag=0){
 const a=corners(p,u,v,w,h,base),b=corners(p,u,v,w,h,d)
 for(let i=0;i<4;i++)B.poly([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],col,tag,null,.76)
 B.poly(b,col,tag)
}
function disc(B,p,u,v,d,r,color,tag=0,depth=.003,n=16){
 const point=(i,e)=>p(u+cos(i*PI*2/n)*r,v+sin(i*PI*2/n)*r,e)
 for(let i=0;i<n;i++){
  const a=point(i,d),b=point(i+1,d)
  B.poly([point(i,d-depth),point(i+1,d-depth),b,a],color,tag,null,.71)
  B.poly([a,b,p(u,v,d)],color,tag)
 }
}
function screw(B,p,u,v,d){
 disc(B,p,u,v,d,.0045,metal,chrome,.002,8)
 B.poly(corners(p,u,v,.005,.001,d+.0002),black)
}
function tag(art,p,s,u,v,w,h,d,background='#202629',color='#f5f0dc'){
 const width=max(60,round(w/h*31))
 const plate=art.plate(s,width,32,c=>{
  rect(c,0,0,width,32,background,3)
  ink(c,s,width*.5,17,24,width-7,color,'bold 24px Arial')
 })
 plate.face(corners(p,u,v,w,h,d))
}

function gauge(root,B,art,material,u,r,pressure=false){
 const v=.124,limit=pressure?160:60,step=pressure?20:5
 const arc=n=>PI*(1.233-1.466*n/limit)
 const label=pressure?'PSI':'MPH'
 const diameter=r*2
 pad(B,panel,u,v,diameter+.021,diameter+.022,.008,edge)
 for(const s of pair)for(const j of pair)screw(B,panel,u+s*(r-.002),v+j*(r-.002),.01)
 disc(B,panel,u,v,.017,r+.003,metal,chrome,.011,48)
 disc(B,panel,u,v,.022,r-.003,black,0,.009,48)
 const plate=art.plate(label,262,262,c=>{
  function dot(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
  dot(131,131,130,pressure?'#e5e4d9':'#11191c')
  const paper=pressure?'#161e20':'#ebf1c8'
  for(let i=0;i<=limit;i+=step/5){
   const a=arc(i),major=i%step===0
   const r=major?95:104
   c.beginPath();c.lineWidth=major?3:1.6;c.strokeStyle=pressure||i<=45?paper:'#dc673a'
   c.moveTo(131+r*cos(a),131-r*sin(a))
   c.lineTo(131+114*cos(a),131-114*sin(a));c.stroke()
   if(major)ink(c,String(i),131+79*cos(a),131-79*sin(a),18,34,paper,'bold')
  }
  ink(c,label,131,181,21,60,paper)
  ink(c,pressure?'BRAKE':'SPEED',131,207,13,80,paper)
 })
 plate.face(corners(panel,u,v,diameter-.015,diameter-.015,.024))
 disc(B,panel,u,v,.038,.011,metal,chrome,.012,16)
 disc(B,panel,u,v,.04,.007,black)
 const pointer=batch(T,material)
 pointer.poly([[-.17*r,-.003,0],[.8*r,-.0014,0],[.81*r,.0014,0],[-.17*r,.003,0]],pressure?0xb73821:0xff6b30,pressure?0:light)
 const needle=pointer.mesh(pressure?'Breda · brake pressure':'Breda · speedometer')
 const pivot=new T.Group()
 pivot.position.fromArray(panel(u,v,.031))
 pivot.rotation.set(0,-PI/2,-.442,'ZYX')
 root.add(pivot);pivot.add(needle)
 return value=>needle.rotation.z=arc(min(limit,max(0,value)))
}

function screen(root,B){
 const u=-.322,v=.124,w=.346,h=.193
 pad(B,panel,u,v,w+.026,h+.031,.013,black)
 pad(B,panel,u,v,w+.012,h+.016,.017,metal,.013)
 pad(B,panel,u,v,w+.009,h+.011,.02,edge,.017)
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=280
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=batch(T,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 face.poly(corners(panel,u,v,w,h,.021),0xffffff)
 root.add(face.mesh('Breda · train monitor'))
 let shown
 return (t,game)=>{
  const speed=round(t.speed*mph),limit=round(game.limits().limit*mph)
  const {phase,power}=game.state
  const mode=phase==='closing'?'CLOSING':phase==='complete'?'LAST STOP':
   phase==='recovery'?'RETRY':phase==='boarding'&&t.opening<.98?'OPENING':t.stop?
   (t.island?'LEFT':'RIGHT')+' OPEN':power<-.075?'BRAKE':power>.075?'POWER':'COAST'
  const name=(t.station||game.dest().name).toUpperCase()
  const key=[t.path.line,t.destination,speed,limit,mode,name,round(5*t.opening)].join('/')
  if(key===shown)return
  shown=key
  const green='#96e8b9',warm='#ffe494',inkpad='#0a271e'
  const word=(s,x,y,h,w,color=green)=>ink(c,s,x,y,h,w,color,'bold '+h+'px monospace')
  rect(c,0,0,512,280,inkpad)
  rect(c,11,11,56,47,green,3)
  word(t.path.line,39,36,44,49,inkpad)
  word(t.destination.toUpperCase(),284,35,34,396)
  rect(c,12,67,489,2,'#577a5b')
  word(String(speed).padStart(2,'0'),94,138,100,165,speed>limit+1?'#ff765c':warm)
  word('MPH',95,193,28,112)
  word('LIMIT '+limit,337,101,31,264)
  word(mode,335,146,37,282,warm)
  for(let i=0;i<8;i++){
   const x=212+32*i,y=180,d=round(8*t.opening)
   rect(c,x,y,26,22,green,2)
   rect(c,x+3,y+3,20,16,inkpad)
   for(let s=0;s<2;s++)rect(c,x+4+(s?9+d:0),y+4,9-d,14,d?warm:green)
  }
  rect(c,12,214,489,2,'#577a5b')
  word(t.stop?'AT':'NEXT',67,245,26,104)
  word(name,307,245,35,375,'#eff9cc')
  for(let j=1;j<280;j+=4)rect(c,0,j,512,1,'#02170d44')
  map.needsUpdate=true
 }
}

function masterController(root,B,art,material){
 const f=B.frame(0,0),u=-.547
 f.block(3.571,1.374,u,.504,.237,.163,metal)
 f.block(3.559,1.61,u,.421,.014,.14,edge)
 f.block(3.551,1.625,u,.387,.003,.113,0x939690,chrome)
 f.block(3.551,1.628,u,.347,.005,.052,black)
 const mounting=facing(3.517,1.637,PI/2)
 for(let i=-5;i<=5;i++){
  const y=.026*i+.032
  pad(B,mounting,u-.042,y,.015,.002,.001,edge)
  if(i%2===0)tag(art,mounting,i===4?'PWR':i===-4?'BRAKE':i===0?'COAST':String(Math.abs(i)),
   u+.046,y,.036,.012,.003,'#cccabf','#292a27')
 }
 const lever=batch(T,material),arm=lever.frame(0,0)
 arm.lathe(0,0,[[.026,0],[.029,.064],[.022,.084],[.021,.16],[.018,.173]],metal,18,chrome)
 for(let i=0;i<6;i++){
  const y=.063+.013*i,r=.033-.001*i
  arm.lathe(0,0,[[r-.006,y],[r,y+.006],[r-.004,y+.015]],black,16,vinyl)
 }
 arm.lathe(0,0,[[.017,.14],[.024,.164],[.032,.183],[.03,.213],[.009,.232]],edge,18,vinyl)
 rod(lever,[[0,.202,-.076],[0,.209,-.011],[0,.215,.048],[-.012,.204,.082]],.028,black,vinyl,16)
 rod(lever,[[0,.229,-.059],[0,.236,.007],[-.003,.233,.052]],.013,base,vinyl,12)
 for(const s of pair)arm.beam([0,.202,.073*s],[0,.202,.077*s],.022,black,14)
 for(let i=0;i<9;i++){
  const z=-.051+i*.011
  arm.beam([0,.211,z],[0,.211,z+.0025],.0285,edge,14)
 }
 const shaft=lever.mesh('Breda · master controller')
 shaft.position.set(3.565,1.591,u)
 root.add(shaft)
 return power=>shaft.rotation.z=-.487*max(-1.35,min(1,power))
}

function desk(B,art){
 const f=B.frame(0,0)
 f.block(3.897,.838,-.088,.336,.881,1.63,base)
 f.block(3.734,1.476,-.144,.562,.129,1.501,edge)
 pad(B,panel,-.13,.124,1.389,.248,.001,base,-.134)
 pad(B,tray,-.13,.127,1.39,.254,.001,edge,-.115)
 pad(B,panel,-.13,.25,1.403,.014,.021,black,-.148)
 pad(B,tray,-.13,-.003,1.399,.011,.009,black,-.096)
 for(const u of [-.828,-.518,-.129,.124,.424,.565]){
  pad(B,panel,u,.124,.011,.253,.009,metal)
  pad(B,tray,u,.125,.008,.243,.005,base)
 }
 // Louvered defroster and an equipment box to the right of the radio.
 f.block(3.812,1.494,.799,.434,.19,.429,paint)
 for(let j=0;j<12;j++)f.block(3.674+.018*j,1.685,.834,.009,.006,.213,black)
 const card=art.plate('car plate',332,91,c=>{
  rect(c,0,0,332,91,'#e4dfc7')
  rect(c,0,0,12,91,'#136244')
  ink(c,'3843 A',112,44,51,175,'#171c1c','bold 51px monospace')
  ink(c,'GREEN LINE',262,30,18,116,'#255136')
  ink(c,'TYPE 8',262,59,20,112,'#222')
 })
 pad(B,panel,.494,.194,.124,.06,.006,edge)
 card.face(corners(panel,.494,.194,.117,.044,.008))
 // Console rocker switches and labelled door controls.
 for(const [u,group,width,buttons] of [
  [-.718,'CAB',.173,[0xddd5c5,0x1f2122]],
  [-.389,'DOOR CONTROL   LEFT',.202,[0x34a679,0x37b480,0xe9b341]],
  [-.22,'LIGHTS',.123,[0x6ba7b5,0xc0d9cf]],
  [.268,'DOOR CONTROL   RIGHT',.252,[0x37b480,0x37b480,0x5496ab,0xf29c39]],
  [.491,'INTERCOM',.114,[0xe4c784,0x548998]]
 ]){
  pad(B,tray,u,.127,width,.206,.007,base)
  tag(art,tray,group,u,.203,width-.009,.027,.01)
  const count=buttons.length
  for(let j=0;j<count;j++){
   const x=u+(j-(count-1)/2)*.054
   pad(B,tray,x,.125,.048,.077,.016,black,.007)
   const lamp=count>2&&j===0?(u<0?18:19):vinyl
   pad(B,tray,x,.132,.036,.059,.028,buttons[j],.016,lamp)
   for(let k=0;k<3;k++)pad(B,tray,x,.128+k*.006,.031,.002,.03,edge,.026)
   tag(art,tray,count===2?(j?'LOW':'ON'):j===0?'OPEN':j===1?'CLOSE':j===2?'REAR':'ALL',x,.061,.047,.018,.012)
  }
 }
 for(const u of [-.797,-.139,.128,.552])for(const v of [.035,.225])screw(B,tray,u,v,.011)
 // Twist-release emergency mushroom and separate brass key switch.
 const red=.046
 disc(B,tray,red,.129,.018,.067,0xeec231,0,.017,32)
 disc(B,tray,red,.129,.048,.027,black,0,.03,18)
 disc(B,tray,red,.129,.062,.047,0x9e2816,0,.02,24)
 disc(B,tray,red,.129,.076,.043,0xdc4127,vinyl,.018,24)
 tag(art,tray,'EMERGENCY STOP',red,.04,.153,.023,.008)
 disc(B,tray,-.078,.138,.025,.028,metal,chrome,.024)
 disc(B,tray,-.078,.138,.033,.019,black,0,.008)
 pad(B,tray,-.078,.138,.005,.035,.067,metal,.03,chrome)
 tag(art,tray,'ON',-.078,.188,.048,.019,.011)
 // Radio volume, push-to-talk, line selection and amber status LEDs.
 pad(B,panel,.273,.126,.277,.224,.013,edge)
 tag(art,panel,'ICS    PA    PEI    RAD',.27,.209,.242,.027,.015)
 pad(B,panel,.27,.154,.226,.075,.017,black)
 tag(art,panel,'GL   CONT     01',.27,.153,.207,.057,.019,'#344431','#d3dc8a')
 for(let i=0;i<6;i++){
  const u=.169+i*.04
  pad(B,panel,u,.069,.033,.046,.023,i===5?0xc77030:paint,.012)
  tag(art,panel,['A','B','1','2','3','TX'][i],u,.069,.026,.02,.024)
 }
 for(let j=0;j<3;j++){
  disc(B,panel,.465,.037+.046*j,.012,.012,[0x984a34,0xeda637,0x7ddd81][j],j?light:0,.01)
  tag(art,panel,['CALL','RAD','CAB'][j],.516,.037+.046*j,.059,.026,.008)
 }
 for(let j=0;j<6;j++){
  for(const u of [-.491,-.154]){
   const v=.048+j*.03
   pad(B,panel,u,v,.013,.019,.022,j===4?0xdda945:base,.017)
  }
 }
 rod(B,[[3.476,1.53,-.441],[3.399,1.514,-.441],[3.353,1.49,-.369],
  [3.353,1.49,.394],[3.399,1.514,.468],[3.476,1.53,.468]],.017,metal,chrome,14)
 // A curved gooseneck microphone to the left of the pressure gauge.
 const stem=[[3.699,1.696,-.911],[3.688,1.793,-.915],[3.629,1.921,-.902],
  [3.558,1.988,-.857],[3.495,2.012,-.785],[3.463,2.01,-.75]]
 f.lathe(3.699,-.911,[[.027,1.668],[.027,1.705],[.019,1.727],[.008,1.732]],edge,14)
 rod(B,stem,.008,black,vinyl)
 rod(B,[stem.at(-1),[3.428,2,-.72]],.014,edge,vinyl)
 rod(B,[[3.434,2.004,-.724],[3.407,1.994,-.696]],.019,black,vinyl,14)
}

export function operatorCab(){
 const group=new T.Group(),material=trim(),B=batch(T,material,true),art=panelAtlas(1024,{pack:true})
 group.name='Breda · Type 8 operating cab'
 frame(B,art);desk(B,art)
 const speed=gauge(group,B,art,material,-.002,.105)
 const air=gauge(group,B,art,material,-.687,.095,true)
 const display=screen(group,B),lever=masterController(group,B,art,material),wipe=wipers(group,material)
 const print=art.finish(group,'Breda · switch labels and dial faces')
 group.add(B.mesh('Breda · cab shell and instrument pedestal'))
 group.traverse(o=>{o.castShadow=o.receiveShadow=false})
 function update(t,game,g,room){
  const p=carriagePose(t,1)
  group.position.set(p.x,p.y,p.z)
  group.rotation.set(0,-p.angle,p.pitch,'YXZ')
  const dim=room?1:nightMix.value
  material.uniforms.dim.value=dim
  material.uniforms.doors.value=t.opening&&t.opening*(t.island?-1:1)
  for(const sheet of print)sheet.material.color.setScalar(1-.29*dim)
  const power=game.state.phase==='driving'?game.state.power:-.63
  speed(t.speed*mph);air(75*max(0,-power));lever(power)
  display(t,game)
  wipe(room?0:g.weather?.wet||0,g.rail.clock)
 }
 return {group,update}
}
