import {allstonRows} from './allston.js'
import {broadwayRows} from './broadway.js'
import {cornerRows} from './harvard.js'
import {westRows} from './comm.js'

// Each row follows an existing survey wall in left-to-right order. Locations
// along the wall are measured in metres, independent of the curvature of
// the street or the curb. A chamfer can use two explicit endpoint pairs.
export function greenFronts(data,catalog,run,blocks){
 // Keep the original footprints in the physics index but replace both
 // the close and the distant meshes of the rebuilt buildings.
 const replaced=new Set([58925,59615])
 for(const b of blocks){
  if(!b.rows.some(r=>replaced.has(r.id)))continue
  b.rows=b.rows.filter(r=>{
   if(!replaced.has(r.id))return true
   b.nv-=r.nv;b.facets-=r.nf
   return false
  })
 }
 const names=new Map(),faces=[]
 function row(id,i,j,street,from,units,defaults={}){
  const parcel=data.buildings[id]
  const [x,z]=Array.isArray(i)?i:parcel.p[i]
  const [X,Z]=Array.isArray(j)?j:parcel.p[j]
  const length=Math.hypot(X-x,Z-z),u=(X-x)/length,v=(Z-z)/length
  const slots=[]
  for(const [end,number,name,kind,colors,opt] of units){
   const options={...defaults,...opt,railStreet:true}
   const l=from+(options.margin??.081),r=(end||length)-(options.margin??.081)
   if(r-l<1.6||r>length+.09)throw Error('Bad measured bay '+id+' / '+name)
   const d=options.forward||0
   const edge=[x+u*l-v*d,z+v*l+u*d,x+u*r-v*d,z+v*r+u*d]
   slots.push([id,l,r,1,number,name,kind,colors,{...options,edge}])
   const known=names.get(id)||new Set()
   known.add(name)
   names.set(id,known)
   from=end
  }
  faces.push({id,x,z,u,v,start:slots[0][1]-.45,end:slots.at(-1)[2]+.45})
  run([0,0,0],slots,street)
 }
 cornerRows(row)
 westRows(row)
 broadwayRows(row,data)
 allstonRows(row)
 // The south end of the Sears warehouse faces the green and Park Drive.
 // The opaque survey stays in place above the cut-glass storefront bays.
 Object.assign(data.buildings[8177],{handBuilt:true,h:5.39})
 row(54589,17,18,'Park Drive',0,[
  [0,401,'Time Out Market Boston','restaurant','252325 171819 eee8dc',{hiddenSign:true,height:4.496,signY:4.084,transom:3.154,room:6.756,entry:.5,door:2.482,sill:.18,trim:0xcba368,pitch:2.022,noNumber:true}]
 ])
 row(54589,24,25,'Park Drive',3.064,[
  [26.455,401,'Blick Art Materials','art','2f3030 192020 fcf7eb',{sign:'BLICK',small:'A R T   M A T E R I A L S',height:4.847,signY:3.537,entry:.493,door:2.653,transom:2.916,trim:0xcba368,room:6.167,blade:true,bladeText:'BLICK',pitch:2.295,lamp:true}]
 ])
 row(8177,0,1,'Park Drive',0,[
  [0,401,'Trillium Brewing Company','bar','252321 242627 feeadc',{fixedSite:true,flat:true}]
 ])
 // Kenmore Row. The street-level lobby spans the full depth of the
 // recessed middle tower. The T exit occupies a bay next to the sushi bar.
 const lobby={height:5.776,cut:5.453,signY:5.502,hiddenSign:true,transom:2.87,
  room:6.31,sill:.362,trim:0xc9bead,pitch:1.56,door:2.253,noNumber:true}
 row(58366,16,17,'Commonwealth Avenue',0,[
  [10.22,498,'Row 34','restaurant','292522 161f20 fcfff6',{entry:.307}],
  [19.64,500,'Hotel Commonwealth','lobby','453a31 802125 e3c598',{metal:0xb49651,door:3.482}],
  [0,500,'','lobby','45413a 181920 e8d8b0',{unlisted:true,metal:0xb49651}]
 ],lobby)
 row(58366,0,1,'Commonwealth Avenue',0,[
  [8.61,'500A','Blue Ribbon Sushi','restaurant','262626 221f1e cfb28f',{entry:.308,door:1.42}],
  [14.45,500,'','lobby','303531 223232 fef9ec',{unlisted:true,door:3.64}],
  [22.42,500,'','lobby','272829 30201f e6d2b0',{unlisted:true}],
  [29.41,500,'','shop','202020 252322 eceadf',{unlisted:true}],
  [40.42,514,"Hunt's Photo & Video",'photo','272628 232222 ffe8b0',{entry:.495,door:2.057}],
  [48.66,518,'','shop','34312b 44372e f8efdf',{unlisted:true}],
  [55.23,520,'','lobby','34312b 44372e f8efdf',{unlisted:true}],
  [0,528,'','lobby','252427 211e1b fdfcea',{unlisted:true,door:2.763}]
 ],lobby)
 catalog.rows=catalog.rows.filter(([name,,,id,x,z,X,Z])=>{
  const known=names.get(id)
  if(!known)return true
  if(known.has(name))return false
  const a=(x+X)*.5,b=(z+Z)*.5
  return !faces.some(f=>{
   if(f.id!==id)return false
   const dx=a-f.x,dz=b-f.z,t=dx*f.u+dz*f.v
   return t>f.start&&t<f.end&&Math.abs(dx*f.v-dz*f.u)<2.4
  })
 })
}
