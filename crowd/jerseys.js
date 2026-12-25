// The hundreds digit of a print chooses a pattern, the last two are
// the number. Campus and running club prints keep their IDs below 100.
// Colorways share the artwork. Each row is cloth, type, trim, edge, cap.
export const teams=[
 {name:'Patriots',numbers:[12,87,11,54,24,80,10,4,32,22,21,9],colors:[
  [0x102b4c,0xf9f8f1,0xdd243f,0xc3ced6,0x102c4b],
  [0xf4f5f1,0x122c4d,0xd62139,0xb5c2cd,0x102b4c],
  [0xc41932,0xfffaf0,0x182c4c,0xf7f6ee,0x20365a]
 ]},
 {name:'Bruins',numbers:[4,37,88,63,33,8,77,40,73,30,46,1],colors:[
  [0x1b1b20,0xffba24,0xfff8e6,0x151518,0x1c1b1e],
  [0xf7f4ec,0x19191c,0xffb91d,0xfff8e8,0x232326],
  [0xffb622,0x19191c,0xfff8ea,0xffbd26,0x1d1d21]
 ]},
 {name:'Celtics',numbers:[0,7,33,5,34,6,9,42,11,18,20,44],colors:[
  [0x00854b,0xfffbed,0x006939,0xe6b654,0x006938],
  [0xf8f7ed,0x007640,0xe4f2e4,0xd7a34c,0x00753d],
  [0x1b2024,0x20b577,0xf5e2b7,0xe6c16a,0x17191e]
 ]},
 {name:'Red Sox',numbers:[34,9,45,26,8,14,6,4,42,27,1,15],colors:[
  [0xf7f5ed,0xc51d36,0x132949,0xe1ded4,0x142746],
  [0x182f55,0xcf213c,0xfff9eb,0xd4d7dd,0x142443],
  [0xc02338,0xfff5eb,0x182848,0xdbd9d4,0x112343],
  [0xffd052,0x15549b,0xf8f3de,0x65b9e3,0x419acf]
 ]},
 {name:'Revolution',numbers:[10,9,20,15,11,24,22,7,8,2,6,17],colors:[
  [0x182954,0xfaf9ea,0xef2249,0x4278b4,0x1a2852],
  [0xf3f5ee,0x162553,0xe82043,0x7296c6,0x122552],
  [0xd61e40,0xfff6f0,0x162a55,0xefa4a8,0x142550]
 ]}
]

export function jersey(p,index,color,number){
 const team=teams[index],palette=team.colors[color]
 p.team=team.name;p.number=String(number)
 p.print=(index+1)*100+number
 p.shirt=palette
 p.jacket=palette[0];p.accent=palette[1]
 // A backpack and the loose scarf would cover both prints.
 p.bag=p.scarf=false
}

// Keep the random stream separate from routes, held objects and pauses.
// Adjacent curb samples have sequential seeds, so mix before choosing a team.
export function supporter(p,seed,x,z,club){
 if(p.print||p.uniform!=null||p.role==='tourist'||p.role==='work'||p.role==='cyclist'||p.helmet)return
 let bits=Math.imul(seed^0x64b191,0x6c8e9cf5)
 function roll(){
  bits=Math.imul(bits^(bits>>>16),0x45d9f3b)
  return (bits>>>0)/4294967296
 }
 // Walks toward the gates at Fenway and the Causeway Street plaza.
 // Fall off gradually through Kenmore and the West End.
 const park=Math.max(0,Math.min(1,(620-Math.hypot(x+1880,z-835))/365))
 const garden=Math.max(0,Math.min(1,(527-Math.hypot(x-1126,z+1285))/329))
 const stadium=Math.max(park,garden)
 const chance=p.role==='runner'?.34:p.role==='student'?.56:p.role==='dog'?.3:p.role==='local'||p.role==='shopper'?.374:.278
 // Simpler phone crowds have no reserved work, tourist or campus groups.
 if(club==null&&roll()>=chance+stadium*(p.role==null?.222:.328))return
 let index=club??Math.floor(roll()*5)
 if(club==null){
  if(park&&roll()<.82*park)index=3
  if(garden&&roll()<.79*garden)index=roll()<.5?1:2
  // A lighter training shirt on the river paths.
  if(p.role==='runner'&&index===1)index=4
 }
 const {numbers}=teams[index],color=roll()
 jersey(p,index,color<.581?0:color<.846?1:index===3&&color>.962?3:2,numbers[Math.floor(roll()*numbers.length)])
 if(roll()<(index===3?.61:.32))p.hat=.16
}

// Platform dwellers have a fixed starting phase. Use it once at creation,
// before walking updates begin, without advancing the transit random stream.
export function commuter(p){
 supporter(p,Math.floor(p.phase*1e8),p.x??0,p.z??0)
 return p
}
