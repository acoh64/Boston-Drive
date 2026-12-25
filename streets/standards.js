// Street-light castings. Every local bulb position is shared by the
// far and near meshes, the irradiance field and its depth-tested glow.
// The street is at +Z, along the pole's yaw. Dimensions in metres.
export const warm=0xffd19a,opal=0xffebc2,daylight=0xfff1d2,white=0xe2eeff,gaslight=0xffb465
const flame=[0,4.135,0,gaslight,.665]
const globe=[0,4.674,0,warm,.916]
const pair=([x,y,z,c,p])=>[[x,y,z,c,p],[-x,y,-z,c,p]]
const drop=[0,7.377,2.217,opal,1.293]
const cobra=[0,8.667,2.761,daylight,1.413]
const blade=[0,7.854,.664,white,1.26]
const box=[0,7.933,.693,daylight,1.223]
const castings=[
 ['acorn',.191,1,globe],
 ['double',.19,1,...pair([0,4.531,.634,opal,.726])],
 ['gas',.151,1,flame],
 ['pendant',.189,1,drop],
 ['boulevard',.193,1,...pair([0,7.377,2.217,opal,1.132])],
 ['hook',.154,1,[0,4.959,.772,opal,.93]],
 ['disk',.145,1,[0,4.537,0,daylight,.754]],
 ['black',.164,1,blade],
 ['selux',.161,1,blade,[0,4.617,-.516,daylight,.591]],
 ['box',.166,1,box],
 ['boxes',.181,1,box,[0,4.451,-.66,daylight,.74]],
 ['cobra',.171,1,cobra],
 ['median',.184,1,...pair(cobra)],
 ['timber',.17,1],
 ['pole',.17,1,cobra],
 ['transformer',.17,1],
 ['transformerLamp',.17,1,cobra],
 ['avenue',.174,1,[0,7.209,1.369,daylight,1.317]],
 ['torch',.17,1,[0,3.734,0,0xffd199,.762]],
 ['gardens',.179,1,[0,4.082,0,opal,.812]],
 ['pearls',.162,1,...pair([.733,4.641,0,daylight,.693])],
 ['street',.178,1,[0,7.938,2.471,0xffddb0,1.296]]
]
export const standards=castings.map(([name,r,scale,...lamps],id)=>({
 id,name,r,scale,lamps,timber:['timber','pole','transformer','transformerLamp'].includes(name)
}))
export const standard=Object.fromEntries(standards.map(s=>[s.name,s]))

export function readPoles(buf){
 const d=new DataView(buf)
 const count=d.getUint32(0,true),n=d.getUint32(4,true)
 if(buf.byteLength!==8+12*count+8*n)throw Error('Street lamp inventory is incomplete')
 const rows=[]
 for(let j=0,k=8;j<count;j++,k+=12){
  const item=standards[d.getUint8(k+10)]
  if(!item)throw Error('Unknown type of street lamp')
  rows.push({x:d.getInt32(k,true)*.01,z:d.getInt32(k+4,true)*.01,
   a:d.getInt16(k+8,true)*.0001,item,source:d.getUint8(k+11),r:item.r})
 }
 const spans=[]
 for(let i=0,k=8+count*12;i<n;i++,k+=8){
  const a=d.getUint32(k,true),b=d.getUint32(k+4,true)
  if(!rows[a]?.item.timber||!rows[b]?.item.timber)throw Error('Overhead line terminates off a timber pole')
  spans.push([a,b])
 }
 return {rows,spans}
}
export function socket(light,x,z,a,h){
 const [u,y,v,color,power]=light
 return {x:x+Math.cos(a)*u+Math.sin(a)*v,y:h+y,z:z-Math.sin(a)*u+Math.cos(a)*v,color,power,ground:h}
}
