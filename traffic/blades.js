import {styles} from './spec.js'
import {contours} from './fender.js'
import {plastic,seal,mix} from './press.js'

// Cowl coordinates on the curved glass panel. Both the modeled blades and
// the wiped snow on the glass use these pivots, limits and sweep radii.
export const blades=[[-.747,.886],[-.073,.873]]
const rest=.069,travel=1.561,base=.047
export function brushPoint(x,a,b,i,j,sweep=rest){
 const arm=a===0,r=mix(a,b,i),side=(j-.5)*(arm?.017:.024)
 return [x+r*Math.cos(sweep)-side*Math.sin(sweep),base+r*Math.sin(sweep)+side*Math.cos(sweep),arm?.032:.024]
}

export function wipers(B,point){
 for(const [x,reach] of blades){
  // The flexible blade follows the camber of the windshield. It meets
  // the arm at its center, just above the lip of the hood.
  for(const [a,b,n] of [[.128,reach,14],[0,reach*.609,8]]){
   B.joint([x,a,b,-4])
   B.sheet(n,1,(i,j)=>point(-1,...brushPoint(x,a,b,i,j)),a===0?plastic:seal)
  }
 }
 B.joint()
}

// Roof width, glass width at the cowl, sill and header. The larger
// commercial vehicles retain their individual split-screen assemblies.
const dimensions=styles.map(s=>{
 if(s.heavy||s.bus)return 'vec4(0.)'
 const q=contours(s),y=q.line(s.A)
 const row=[s.W-s.inset,q.width(s.A,y),y,s.F]
 return 'vec4('+row.map(v=>v.toFixed(6)).join(',')+')'
})

export const clock=`
 uniform float fleetClock;
 float sweepAngle(float seed,float rain){
  float phase=fract((fleetClock+seed*7.)*(.319+.327*rain));
  float arc=sin(3.141593*min(1.,phase*2.041));
  return ${rest}+${travel}*arc*arc;
 }
`
export const rail=`
 const vec4 fleetGlass[${dimensions.length}]=vec4[${dimensions.length}](
 ${dimensions.join(',\n ')}
 );
`
export const sweep=`
 if(joint.w==-4.&&fleetAir.x+fleetAir.z>.001&&fleetAir.y>.001){
  bool arm=joint.y==0.;
  float radius=mix(joint.y,joint.z,uv.x);
  float side=(uv.y-.5)*(arm?.017:.024);
  float a=mix(${rest},sweepAngle(fract(fleetAir.w),fleetAir.z),fleetAir.y);
  vec2 uvWiper=vec2(joint.x,${base})+axleTurn(a)*vec2(radius,side);
  float u=uvWiper.x,v=uvWiper.y;
  vec4 pane=fleetGlass[style];
  float turn=sin(v*3.141593),bow=1.-u*u;
  fender+=vec3(u*(mix(pane.y,pane.x,v)+.019*turn),
   mix(pane.z,hatch-.071,v)+bow*(.03+.001*v),
   mix(shape.w,pane.w,v)-(arm?.032:.024)-bow*(.117+.024*turn))-position;
 }
`

export const cleared=`
 float sweep=sweepAngle(actor,rain);
 float a,b;
 vec2 p=vec2(u,v-${base});
 float wiped=max(bladePath(p-vec2(${blades[0][0]},0.),${blades[0][1]},sweep,a),
  bladePath(p-vec2(${blades[1][0]},0.),${blades[1][1]},sweep,b));
`
