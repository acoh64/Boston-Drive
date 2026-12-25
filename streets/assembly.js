import * as T from 'three'
import {nearby} from '../nearby.js'
import {axis,pedestrian} from './controls.js'
import {displays} from './indicators.js'
import {signs} from './blades.js'
import * as part from './hardware.js'

const {cos,sin,abs}=Math

export function cornerKit(scene,g,controller,staticPool){
 const poles=[],heads=[],mast=[],short=[],bridge=[],walk=[],button=[],stubs=[],legs=[],boards=[],borders=[]
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 for(const row of g.corners.nodes){
  const [X,Z,signal,city,,points]=row,q=g.signalControls.get(row)
  const central=abs(X+23865)<3&&abs(Z+12878)<3
  for(const [cmX,cmZ,bearing,style,faces,span,cross,blades] of points){
   const x=cmX*.01,z=cmZ*.01,a=bearing*.001
   const c=city===0?0x393d42:city===1?0xb9b39f:0x373b3e
   const post={x,z,a,c},tall=style===2&&faces>1
   poles.push(post)
   if(style===3)legs.push(post)
   if(style<2)stubs.push({x,z,a})
   const len=span*.1
   if(style===2){
    if(!q||!signal)throw Error('Missing phase for corner at '+x+', '+z)
    if(tall){mast.push(post);bridge.push({...post,sx:len})}
    else short.push(post)
    const Y=tall?part.hanging:part.standard
    for(let j=0;j<faces;j++){
     const d=tall?len*(1-j*(faces===3?.307:.481)):0
     const f=tall?0:.159
     const entry={
      x:x-cos(a)*d+sin(a)*f,z:z+sin(a)*d+cos(a)*f,a,
      y:Y+(tall?d*.073/(len*1.027):0)
     }
     const arrow=central&&faces===3&&j===2&&a< -2?1:0
     controller.fit({...entry,arrow,y:g.height(x,z)+entry.y,q,axis:axis(q,sin(a),cos(a))})
     // The model sits at the mast's height even where the road is crowned.
     entry.y+=g.height(x,z)-g.height(entry.x,entry.z)
     heads.push(entry)
     if(city!==0)borders.push(entry)
    }
   }
   for(const bearing of cross){
    const a=bearing*.001
    const mount={x,z,a,q,axis:pedestrian(q,cos(a),-sin(a))}
    walk.push(mount)
    const d=tall?.084:0
    button.push({x:x+d*sin(a),z:z+d*cos(a),a})
   }
   if(blades.length||style===1||central&&tall){
    const labels=blades.map(([i,b,side,arrow])=>({text:g.corners.names[i],id:i*3+city,angle:b*.001,side,arrow}))
    boards.push({x,z,a,labels,stop:style===1,small:!tall,style,city,central,len})
   }
  }
 }
 const pools=[]
 function layer(draw,items,tag,range=223,shadow=true){
  const geo=draw()
  geo.name=tag
  pools.push(staticPool(scene,geo,mat,items,range,shadow))
 }
 layer(part.upright,mast,'Traffic masts',246)
 layer(part.boom,bridge,'Signal arms',246)
 layer(part.standardPole,short,'Post-mounted signals',246)
 layer(part.face,heads,'Signal housings',246)
 layer(part.reflective,borders,'Reflective borders',220,false)
 layer(part.walkPole,legs,'Crossing columns',152)
 layer(part.walkCase,walk,'Countdown signal cases',152)
 layer(part.pushButton,button,'Crossing buttons',87,false)
 layer(part.bladePost,stubs,'Street name posts',154)
 const indicators=displays(scene,g,walk)
 controller.synchronize(indicators)
 pools.push(indicators.move,signs(scene,g,boards))
 return {pools,poles,heads,index:nearby(poles,19)}
}
