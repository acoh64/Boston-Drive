import * as T from 'three'
import {nightMix} from '../nightState.js'
import {ink,rect} from '../panels.js'
import {staticTexture} from '../staticBuffers.js'

const green='#12653c',white='#f5f4ea',red='#bd232d',blue='#12447b',black='#121a1f',pale='#b0b6a7'
// Numbers in this atlas identify original artwork, not source photographs.
export function labels(){
 const sheet=document.createElement('canvas')
 const cell=256,c=sheet.getContext('2d')
 sheet.width=sheet.height=cell*6
 const box=(...a)=>rect(c,...a),text=(...a)=>ink(c,...a)
 const put=(n,col=white)=>{
  c.setTransform(1,0,0,1,n%6*cell,Math.floor(n/6)*cell)
  box(0,0,256,256,col)
 }
 const line=(label,y,size,col=black,w=216,font='900')=>text(label,128,y,size,w,col,font)
 function rule(x,y,w,h,m){box(x,y,w,h,m)}
 function disk(x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill()
 }
 function stripes(x,y,w,h,colors){
  for(const [i,v] of colors.entries())box(x,y+i*h/colors.length,w,h/colors.length+.52,v)
 }
 function arrow(y,m,s=1){
  box(69,y-3,117,6,m)
  for(const x of s===2?[69,187]:[s===1?187:69]){
   const tv=x===69?-1:1
   c.fillStyle=m;c.beginPath();c.moveTo(x,y-11);c.lineTo(x,y+11);c.lineTo(x+tv*32,y);c.fill()
  }
 }
 const signs=[
  [green,'2','HR PARKING','METERED','8 AM – 8 PM','EXCEPT SUNDAY'],
  [red,'NO','PARKING','TOW ZONE','ANY TIME',''],
  [red,'','RESIDENT','PARKING','PERMIT ONLY','EXCEPT SUNDAY'],
  [red,'','RESIDENT','PARKING','BY PERMIT','CAMBRIDGE'],
  [red,'','PERMIT','PARKING','ONLY','SOMERVILLE'],
  [red,'NO','PARKING','DURING SNOW','EMERGENCY','TOW ZONE'],
  [red,'','LOADING','ZONE','15 MINUTES','COMMERCIAL ONLY']
 ]
 for(let i=0;i<signs.length;i++){
  const [m,first,a,b,d,e]=signs[i]
  put(i)
  box(7,6,242,244,m,13);box(10,9,236,238,white,11)
  box(15,14,226,72,m,6)
  if(i===0){
   text(first,64,53,67,45,white,'900')
   text('HR',142,35,24,74,white,'900')
   text('PARKING',150,63,34,146,white,'900')
  }else if(first){
   line(first,31,28,white)
   line(a,64,38,white)
  }else line(a,51,39,white,207)
  line(b,114,i===1?39:34,m,207)
  line(d,157,32,m,208);line(e,190,20,m,207)
  arrow(224,m,i===1||i===6?-1:2)
 }
 for(let i=0;i<3;i++){
  put(i+7,black)
  box(9,10,238,235,'#33383a',17)
  box(21,22,214,89,'#151b1c',5)
  box(27,30,202,70,pale)
  text('0:00',119,61,58,139,'#283632','bold 55px monospace')
  box(198,39,15,51,'#38403d')
  for(let j=0;j<4;j++)box(198,41+12*j,15,6,pale)
  for(const [j,col]of [red,'#b3b7aa','#bbbcb0','#36ae64'].entries()){
   disk(53+j*50,137,17,'#161b1d')
   disk(53+j*50,137,14,col)
   text(['×','−','+','✓'][j],53+j*50,137,19,23,black)
  }
  line('COINS  •  CREDIT CARD',176,16,white)
  box(24,191,208,38,[blue,'#098470','#324a51'][i])
  line(['BOSTON','CAMBRIDGE','SOMERVILLE'][i],212,26,white,165)
 }
 for(let j=0;j<3;j++){
  put(10+j,white)
  const col=[blue,'#177557','#17477a'][j]
  box(8,8,240,236,col,11);box(12,12,232,192,white,4)
  line('2 HOUR',51,62,col);line('MAXIMUM',103,44,col)
  line('8 AM – 8 PM',148,33,col)
  line('PAY BY PHONE',182,24,col);line(['BOSTON','CAMBRIDGE','SOMERVILLE'][j],224,25,white)
 }
 put(13,white)
 line('COLLECTION TIMES',25,21,blue)
 for(let i=0;i<3;i++){
  rule(14,43+i*48,228,1,blue)
  text(['MON – FRI','SATURDAY','SUNDAY'][i],73,67+i*48,17,111,blue)
  text(['5:00 PM','1:00 PM','NONE'][i],191,67+i*48,18,91,black)
 }
 stripes(0,202,256,54,[red,blue,blue,blue])
 line('BOSTON  •  MA',230,20,white)

 // Blue collection boxes carry an envelope graphic and diagonal stripes.
 put(14,'#103f72')
 for(let i=0;i<4;i++)box(13,72+24*i,119-i*14,12,white)
 c.save();c.transform(1,0,-.23,1,31,0);box(89,57,145,124,white,6)
 c.strokeStyle=blue;c.lineWidth=9;c.beginPath();c.moveTo(90,67);c.lineTo(160,132);c.lineTo(236,67);c.stroke()
 c.restore();line('U. S.    M A I L',217,21,white)
 put(15,white);line('PULL',64,83,red);line('FOR FIRE',165,55,red);arrow(216,red)
 put(16,'#a6251e');line('F I R E',75,74,white);line('A L A R M',171,53,white)
 for(let i=0;i<2;i++){
  const m=i?'#166db6':'#243e34'
  put(17+i,m);disk(128,87,65,white)
  if(i){
   for(let j=0;j<3;j++){
    c.save();c.translate(128,87);c.rotate(j*2*Math.PI/3)
    box(-27,23,50,14,m);c.beginPath();c.moveTo(23,13);c.lineTo(23,47);c.lineTo(48,30);c.fillStyle=m;c.fill()
    c.restore()
   }
  }else{
   box(104,64,49,58,m,4)
   for(const x of [117,130,143])box(x,74,3,39,white)
   box(98,53,61,7,m);box(118,45,22,7,m)
  }
  line(i?'RECYCLE':'TRASH',185,36,white)
  line(i?'PAPER • CANS • BOTTLES':'KEEP OUR CITY CLEAN',225,17,white)
 }
 put(19,'#223453')
 for(let j=0;j<9;j++){
  box(0,j*32,256,3,'#607390')
  box(j*32,0,2,256,'#607390')
 }
 line('SOLAR',217,18,'#c4d1e0')

 for(let j=0;j<3;j++){
  put(20+j,'#e9e4d8')
  const m=[blue,red,'#184636'][j]
  box(6,5,244,46,m)
  line(['THE BACK BAY','THE HERALD','THE SQUARE'][j],30,36,white,228,'bold 36px Georgia')
  line(['SOX WALK IT OFF','A WICKED TURN','FIRST SERVE'][j],78,28,black)
  box(22,102,115,77,['#a2b385','#b9b7b1','#7ba0aa'][j])
  disk(88,123,18,'#f4de9b')
  for(let k=0;k<7;k++)box(23+k*16,137+(k*23)%29,15,42-(k*23)%29,m)
  for(let k=0;k<3;k++)for(let h=0;h<22;h++){
   if(k<2&&h<15)continue
   box(19+k*75,103+h*6,(h%5?62:48),2,'#65655f')
  }
 }
 put(23,'#15364c');line('BIKE',53,63,white);line('REPAIR',124,47,'#ffcf5b');line('AIR  +  TOOLS',204,24,white)
 put(24,'#f5eac7');line('HIGH',43,54,black);line('VOLTAGE',108,42,black);box(16,151,224,88,'#eb7724');line('DANGER',197,42,black)
 put(25,'#e3e9df')
 line('B O S T O N',63,43,blue);rule(11,124,234,7,blue);line('PUBLIC WORKS',188,30,blue)
 put(26,'#113e79')
 line('CITY OF',41,31,white)
 line('CAMBRIDGE',92,42,white)
 box(14,126,228,67,white,7)
 line('RECYCLE',161,37,blue)
 line('PAPER  •  CANS  •  GLASS',224,16,white)
 const texture=new T.CanvasTexture(sheet)
 texture.anisotropy=8;texture.colorSpace=T.SRGBColorSpace
 staticTexture(texture)
 return texture
}

const vertex=`
 #include <color_vertex>
 float code=color.a;
 vec3 base=code==1.?finishTint.rgb:color.rgb;
 if(code==4.&&finishTint.a>=5.5)base=finishTint.rgb;
 // The zone, city and newspaper variations share identical geometry.
 float label=code>=64.?code-64.+finishTint.a:code-10.;
 inkUV=vec3((vec2(mod(label,6.),5.-floor(label/6.))+clamp(uv,.019,.981))/6.,label);
 profile=vec4(position,code);
 float lower=mix(.579,1.,smoothstep(0.,.289,position.y));
 vColor=vec4(base*lower,1.);
`
const shared='varying vec3 inkUV; varying vec4 profile;\n'
export function enamel(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
  roughness:.41,metalness:.24,envMapIntensity:1.17})
 const sheet=labels()
 mat.customProgramCacheKey=()=> 'curb-print'
 mat.onBeforeCompile=s=>{
  s.uniforms.printSheet={value:sheet}
  s.uniforms.duskMode=nightMix
  s.vertexShader=shared+'attribute vec4 finishTint;\n'+s.vertexShader.replace('#include <color_vertex>',vertex)
  s.fragmentShader=shared+'uniform float duskMode; uniform sampler2D printSheet;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    float coating=profile.w;
    if(coating>9.5)diffuseColor.rgb*=texture2D(printSheet,inkUV.xy).rgb;
    else{
     vec3 g=profile.xyz;
     vec2 grain=g.xy+g.zy*.613;
     float p=fract(sin(dot(floor(grain*229.),vec2(28.27,76.81)))*31561.17);
     float edge=smoothstep(.085,.648,g.y);
     float t=1.-smoothstep(.009,.035,fwidth(grain.x)+fwidth(grain.y));
     float wear=(1.-edge)*smoothstep(.942,.992,p)*t;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.184,.109),wear*.64);
     diffuseColor.rgb*=1.+(p-.5)*.116*t;
     if(coating==3.)diffuseColor.rgb*=.917+.155*sin(g.y*737.+sin(g.x*7.82+g.z*113.)*2.37)*t;
    }
   `)
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    if(coating==2.){metalnessFactor=.68;roughnessFactor=.245;}
    if(coating==3.||coating>9.5){metalnessFactor=.049;roughnessFactor=.71;}
   `)
   .replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    if(coating==5.)totalEmissiveRadiance+=diffuseColor.rgb*(.815+1.541*duskMode);
    if(coating>=10.)totalEmissiveRadiance+=diffuseColor.rgb*(.095*duskMode);
   `)
 }
 return mat
}
