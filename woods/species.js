// Street-tree scale models, not growth predictions. Crown architecture,
// seasonal palette and bark pattern are separate so the birch can share
// an airy scaffold with locusts without sharing their trunk or leaf color.
// shape, spring/summer/early fall, late fall, bark, scale x / y, blossom
const table=[
 ['Maple',0,0xadd355,0x6a973b,0xeda82b,0xc04222,0x695b4b,1,1],
 ['Red maple',0,0x93c45c,0x557b32,0xf28022,0xb32219,0x705e51,.91,.923],
 ['Oak',1,0xa8be5e,0x53742d,0xad8533,0x8e3921,0x584e42,1.103,1.084],
 ['Honeylocust',2,0xc0d568,0x7b9c3d,0xf2c636,0xbd7621,0x635446,1.033,.961],
 ['Linden',3,0xb1c958,0x6b9339,0xd6a82f,0xa9892e,0x716654,.885,1.026],
 ['Elm',4,0xb7cb71,0x71923f,0xd3b344,0xb5973b,0x635444,1.041,1.147],
 ['Ash',2,0x9ac957,0x65873e,0xe0b525,0x9b5835,0x716957,.943,1.022],
 ['London plane',5,0xbac95e,0x7e9e4a,0xd99844,0xbc7141,0x988970,1.063,1.068],
 ['Ginkgo',6,0xaacf62,0x759d3d,0xf5df48,0xeba926,0x706252,.786,.954],
 ['Zelkova',4,0xa6c257,0x598137,0xe99221,0x9e3630,0x816e59,1,.906],
 ['Cherry',7,0xb1d679,0x618337,0xed821d,0xca3b1e,0x5c4845,.859,.766,0xffcbd6],
 ['Crabapple',7,0xb4d361,0x668539,0xe8961b,0xc96b28,0x634d43,.777,.707,0xf6b6c6],
 ['Callery pear',3,0xb6ce6a,0x567d32,0xd97128,0x8c2730,0x6a5543,.79,.831,0xfff6e7],
 ['Sweetgum',3,0x97c54f,0x68943d,0xfaaa17,0x8f1c34,0x6e5c4d,.893,1.038],
 ['Birch',2,0xb3d86b,0x84a43f,0xf5d657,0xdb992f,0xcdc6ae,.871,.994],
 ['Tree lilac',7,0x9ed46b,0x6a8532,0xce9c2b,0x936d36,0x766a5a,.76,.73,0xf4e9db],
 ['Pine',8,0x447746,0x356338,0x466e43,0x466e43,0x664c3f,.829,1.105],
 ['Spruce',8,0x568362,0x3d6650,0x416453,0x416453,0x5b4737,.86,1.075],
 ['Hackberry',4,0xaacc85,0x72923f,0xe5c038,0xa48136,0x867465,1.015,.977],
 ['Magnolia',7,0x95bb76,0x52753a,0xb68842,0xa45721,0x8a7e66,.886,.852,0xffdbec]
]
export const species=table.map(([name,shape,spring,summer,gold,late,bark,w,h,blossom],id)=>({
 id,name,shape,spring,summer,gold,late,bark,w,h,blossom,conifer:shape===8
}))
export const native=[0,0,1,2,2,3,3,3,4,4,5,6,7,8,9,11,12,18]
export const mix=(x,z)=>Math.abs((Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663))%65536)/65536
export function streetKind(name,x,z,park){
 const first=(name||'').split(' ')[0].toLowerCase()
 if(first==='acer')return /rubrum|red/i.test(name)?1:0
 if(first==='pinus'||first==='needleleaved')return 16
 const i=genera[first]
 if(i!==undefined)return i
 const seed=mix(x,z)
 return park&&seed<.093?17:native[Math.floor(seed*native.length)]
}
const genera={
 quercus:2,gleditsia:3,gymnocladus:3,sophora:3,robinia:3,tilia:4,ulmus:5,
 fraxinus:6,platanus:7,planatus:7,ginkgo:8,zelkova:9,prunus:10,amelanchier:10,
 malus:11,crataegus:11,pyrus:12,liquidambar:13,nyssa:13,betula:14,syringa:15,
 pinus:16,cedrus:16,picea:17,tsuga:17,abies:17,thuja:17,juniperus:17,
 celtis:18,magnolia:19,cercis:19,cornus:19
}

export function stock(buf){
 const view=new DataView(buf)
 const n=view.getUint32(0,true)
 if(buf.byteLength!==4+16*n)throw Error('Incomplete tree inventory')
 const rows=[]
 for(let i=0,k=4;i<n;i++,k+=16){
  const x=.01*view.getInt32(k,true),z=.01*view.getInt32(k+4,true)
  const a=.0001*view.getInt16(k+8,true),w=view.getUint8(k+10)
  const kind=view.getUint8(k+11)
  const flags=view.getUint8(k+12)
  const radius=view.getUint8(k+13)*.033,h=view.getUint8(k+14)*.105,r=view.getUint8(k+15)*.0026
  const at=species[kind]
  if(!at||!h||!r)throw Error('Invalid tree '+i)
  rows.push({x,z,a,well:w*.01,kind,r,h,radius,park:!!(flags&8),source:flags&7,
   s:h/9.82,c:at.gold})
 }
 return rows
}
