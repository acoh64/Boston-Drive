import {redPostcard} from './postcard.js'

// Original route cards. A paper-cut skyline and rolling stock give the
// map a readable identity even with the station details scrolled away.
const strip=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function coach(accent,blue){
 const profile=blue?'M1 9Q0 2 4 1h74q3 0 4 4l1 10H1Z':'M0 15V3q0-2 3-2h75l4 4v10Z'
 const doors=blue?3:4,dx=73/doors
 return `<g>
 <rect x="4" y=".5" width="72" height="17" rx="2" fill="#13283c"/>
 <path fill="#ddd6cb" d="${profile}"/>
 <path fill="${accent}" d="M.7 9h81v4h-81ZM2 2h77v1.6H2Z"/>
 ${strip(doors,i=>`<g transform="translate(${3+i*dx},3)">
 <rect width="8" height="12" rx="1" fill="#88989e"/><path stroke="#142e47" d="M4 0v12"/>
 <path fill="#13283a" d="M1 1h2v5H1zM5 1h2v5H5Z"/>
 <rect x="9" y="1" width="${dx-10.4}" height="5" rx=".8" fill="#142d45"/>
 <path d="M10 4v-2h${dx-13}" fill="none" stroke="#ffd390"/>
 </g>`)}
 <path fill="#1d3349" d="M76 4h4l1.2 4.7H76Z"/><circle r="1.2" cx="80.5" cy="11.8" fill="#ffe8a2"/>
 <path stroke="#0e1d2e" stroke-width="2" d="M5 17h12m46 0h13"/>
 </g>`
}
function towers(blue){
 return strip(33,i=>{
  const h=18+Math.round(31*Math.sin(i*7.797)**2),x=14*i-7
  const y=(blue?74:85)-h+(i>13&&i<28?14:0)
  return `<g transform="translate(${x},${y})">
  <path d="M0 0h10l5 3v${h}H0Z" fill="${blue?i%3?'#517d97':'#304e76':i%3?'#745271':'#503856'}"/>
  <path d="M10 0l5 3v${h}h-5Z" fill="#16304b" opacity=".43"/>
  ${strip(Math.floor(h/6),j=>`<path d="M2 ${5+5*j}h7" stroke="#ffdfaa" opacity="${j%2?.28:.68}" stroke-dasharray="1.5 1.2"/>`)}
  </g>`
 })
}
function zakim(){
 const stay=(x,y,span)=>`<g transform="translate(${x},${y})">
  ${strip(12,i=>`<path stroke="#ffdfb4" stroke-width=".64" opacity=".94" fill="none" d="M-${span*(i+1)/12} 60L-2 ${13+.74*i}M${span*(i+1)/12} 60L2 ${13+.74*i}"/>`)}
  <path d="M-2 8L0 0l2 8v16l11 36H8L0 31l-8 29h-5l11-36Z" fill="#fff1c6"/>
  <path d="M0 1l2 7v16l11 36h-3L0 27Z" fill="#9e5c68"/>
 </g>`
 return `<path fill="#302e53" d="M64 63V21h14v42ZM80 61V27h13v34Z"/><path d="M69 34V10m5 24V6M85 37V12" stroke="#403457" stroke-width="1.6"/>
 <path d="M0 72h448v29H0Z" fill="#3a4567"/>
 ${stay(185,12,64)}${stay(318,9,71)}
 <path d="M0 76L448 66v6L0 81Z" fill="#302643"/>
 <path d="M0 75L448 65" stroke="#fff1ce" stroke-width="2"/>
 ${strip(18,i=>`<path d="M${i*26} ${81-i*.55}h4v12h-4Z" fill="#1d293f"/>`)}`
}
function harbor(){
 return `<path d="M0 67h448v39H0Z" fill="#427ea0"/>
 ${strip(72,i=>`<path stroke="${i%3?'#92ddeb':'#ffc89e'}" opacity=".66" stroke-width="${i%2?1.2:.7}" d="M${(i*85)%449} ${68+(i*7)%25}h${6+i%8}"/>`)}
 <g fill="#172f4a"><path d="M90 68V19h6v49ZM88 21l-5-6h20l-5 6ZM88 14v-4h10v4Z"/>
 <path d="M91 15V6h1v9Zm3-2V4h1v9ZM20 67V53l24-9 30 9v14Z"/></g>
 <path fill="#f3c399" d="M86 16h14l-2 2H88ZM21 54h51v3H21Z"/>
 <g transform="translate(325,32) rotate(-11)">
 <path d="M-34 0L-42-13h5l13 10H3l-12-22h5L17-4h13q11 0 15 5L26 4H14L-5 20h-5L1 4h-25Z" fill="#112e4c"/>
 <path d="M-31 0h63l7 1h-62Z" fill="#ffefc8"/></g>
 <path d="M226 80h43l-7 6h-29Z" fill="#1a3e57"/>
 <path d="M244 58v20h-13ZM246 63v15h12Z" fill="#ffe9c2"/>`
}
export function linePoster(key){
 if(key==='red')return redPostcard()
 const blue=key==='blue',accent=blue?'#1764b8':'#f17b1b'
 return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 448 124">
 <defs><linearGradient id="stationSky" x2="0" y2="1"><stop stop-color="${blue?'#2d6181':'#773952'}"/><stop offset=".57" stop-color="${blue?'#82c3cf':'#ff9660'}"/><stop offset=".87" stop-color="#ffe8a3"/></linearGradient></defs>
 <path fill="url(#stationSky)" d="M0 0h448v124H0Z"/>
 <circle cx="${blue?206:248}" cy="46" r="31" fill="#ffe4a5"/>
 <path d="M0 26l149-9-21 5ZM251 46l169-5-34 5Z" fill="#fff3d9" opacity=".32"/>
 ${towers(blue)}${blue?harbor():zakim()}
 <path d="M0 93h448v31H0Z" fill="#17283e"/>
 <g transform="translate(0,5) rotate(-1 224 95)">
 ${strip(4,i=>`<g transform="translate(${27+85*i},74)">${coach(accent,blue)}</g>`)}
 <path d="M-4 91h456v8H-4Z" fill="#152238"/><path d="M-4 91h456" stroke="#9eabac" stroke-width="2"/>
 <path d="M-4 95h456" stroke="${accent}" stroke-width="1.3"/>
 </g>
 ${strip(19,i=>`<path d="M${i*26} 100l-4 24" stroke="#0d2033" stroke-width="7"/>`)}
 <path d="M0 106h448v2H0Z" fill="#415460"/>
 <path stroke="#111f32" stroke-width="2.2" fill="none" d="M4 112h440M385 110V49h13V34h-13v19M392 46v64"/>
 <circle cx="391.5" cy="39" r="3" fill="#8eeac1"/>
 </svg>`
}
