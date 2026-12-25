import {print,repeat} from '../../posters.js'

// Original North End dusk print for the challenge picker.
export function valetPrint(){
 const bricks=(color,trim,n)=>`
  <path fill="${color}" d="M0 0H57V156H0Z"/>
  <path fill="${trim}" d="M0 0H57V7H0ZM0 87H57V92H0Z"/>
  ${repeat(n,j=>`<g transform="translate(${6+j%3*17} ${14+Math.floor(j/3)*34})">
   <rect fill="#442441" width="11" height="23" rx="4"/>
   <path fill="${j%3?'#f59054':'#ffdd83'}" d="M1 5a4.5 4.5 0 0 1 9 0v15H1Z"/>
   <path d="M0 10H11M5.5 0V21" stroke="#693042" stroke-width="1.5"/>
   <path fill="${trim}" d="M-2 22H13V25H-2Z"/>
  </g>`)}
  <path fill="#331e3d" d="M1 95H55V142H1Z"/>
  <path fill="#ef864f" d="M6 106H46V126H6Z"/>`
 const wheel=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${.89*r} ${r})">
  <circle r="18" fill="#151128"/><ellipse rx="11" ry="12" fill="#998291"/>
  <circle r="7" fill="#423650"/>
  ${repeat(5,i=>`<path transform="rotate(${72*i})" d="M-1 -9H2L1 0H-1Z" fill="#ffc77c"/>`)}
  <circle r="3" fill="#efd5a9"/>
 </g>`
 return print(21,'#88385b','#ffae64',133,`
 <path fill="#9b4248" d="M0 101V61H95V68H111V83H126V51H130V43H143V51H147V81H160V71H169V52H215V120H0Z"/>
 <path fill="#572a45" d="M114 88V66L126 56L148 57L161 67V88ZM126 60V45H129V35H132L136 7L140 35H143V45H146V60Z"/>
 <path fill="#ffdc83" d="M133 45V39A3 3 0 0 1 139 39V45ZM130 59V52H133V59ZM139 59V52H142V59Z"/>
 <circle cx="136" cy="9" r="2" fill="#ffe89a"/>
 ${repeat(3,i=>`<g transform="translate(${85-i*43} ${46-i*26}) skewY(13) scale(${.57+i*.255})">${bricks(i%2?'#c05a4b':'#973849','#ff9363',6)}</g>`)}
 ${repeat(4,i=>`<g transform="translate(${161+i*39} ${50-i*25}) skewY(-11) scale(${.69+i*.217})">${bricks(i%2?'#923042':'#bc483b','#f58d53',6)}</g>`)}
 <path fill="#3a243e" d="M0 109L144 97L320 105V182H0Z"/>
 <path fill="#b35750" d="M0 134L154 99L0 150ZM0 177L154 104L40 179ZM135 182L164 106L161 182ZM205 182L182 106L293 182Z"/>
 <path fill="#ffb65e" d="M0 152L122 121L0 160ZM94 176L142 139L121 161L122 158Z"/>
 <path d="M-10 5Q125 84 279 1" stroke="#431d35" stroke-width="2" fill="none"/>
 ${repeat(17,i=>{
  const t=i/17,q=1-t,x=-10*q*q+250*q*t+279*t*t,y=5*q*q+168*q*t+t*t
  return `<path transform="translate(${x} ${y}) rotate(${29-3.44*i})" fill="${['#2b7864','#fff4c9','#d74032'][i%3]}" d="M1 1H14L7 14Z"/>`
 })}
 <path d="M0 48L90 70V83L0 68Z" fill="#362337"/>
 ${repeat(6,i=>`<path fill="${i%2?'#ffdeb0':'#d63238'}" d="M${i*15} ${47+i*3.8}l15 3.7-5 12-15-3Z"/>`)}
 <g transform="rotate(-5 94 126)">
  <ellipse cx="105" cy="148" rx="94" ry="11" fill="#19162c"/>
  <path fill="#182138" d="M12 114L26 103L54 99L72 78L90 73L158 83L172 91L180 118L187 126L183 149L135 156L19 133Z"/>
  <path fill="#3d425d" d="M17 113L31 104L58 101L74 80L130 87L135 119L179 111L182 117L139 129Z"/>
  <path fill="#131b35" d="M56 105L75 80L120 88L126 116ZM135 93L168 90L177 113L137 117Z"/>
  <path fill="#926077" d="M63 102L77 83L86 84L85 106ZM90 85L107 88L109 110L90 107ZM112 88L120 90L124 113L114 111ZM139 96L165 93L173 111L141 114Z"/>
  <path fill="#ffad6d" d="M63 103L76 83L84 85ZM91 105V86L105 88ZM142 112L140 96L160 94Z"/>
  <path fill="none" d="M15 111L136 126M79 74L84 68L154 77L161 83" stroke="#988695" stroke-width="2.5"/>
  <path fill="#e93936" d="M124 119L137 119L139 135L124 134ZM174 114L181 113L183 126L176 127Z"/>
  <path stroke="#ffe695" d="M125 126H137M176 119H181" stroke-width="4"/>
  <path d="M10 115L26 113L22 121H12ZM147 129L163 127V133L147 135Z" fill="#ffefb3"/>
  <path stroke="#786879" d="M128 143L144 146L186 138M100 119H106M78 113H84" fill="none" stroke-width="2"/>
  ${wheel(39,129,.86)}${wheel(113,146,1.11)}
 </g>
 <g transform="translate(254 102) rotate(10)">
  <path fill="#241932" d="M-50 -53H53V61H-50Z"/>
  <path fill="#fff0c1" d="M-53 -58H51V19A6 6 0 0 0 51 31V57H-53V31A6 6 0 0 0 -53 19Z"/>
  <rect x="-47" y="-52" width="92" height="24" rx="3" fill="#a92d3f"/>
  <text x="-1" y="-34" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="18" fill="#fff1cb">VALET</text>
  <text x="-2" y="12" text-anchor="middle" font-family="Barlow, Arial" font-weight="bold" font-size="45" fill="#99293c">617</text>
  <path d="M-44 25H42" stroke-dasharray="4 3" stroke="#ad754f" stroke-width="1.6"/>
  ${repeat(18,i=>`<path d="M${i*4-36} 34V48" stroke="#703743" stroke-width="${1+((i*i+1)%3)}"/>`)}
 </g>
 <g transform="translate(196 68) rotate(22)">
  <circle r="19" fill="none" stroke="#49243b" stroke-width="9"/>
  <circle r="19" fill="none" stroke="#ffe498" stroke-width="5"/>
  <g transform="rotate(17)">
   <path d="M-6 42H8V53H12V61H7V66H13V75H7V81H-6Z" fill="#e49341"/>
   <path d="M-7 41V79" stroke="#ffde7f" stroke-width="4"/>
   <rect x="-14" y="15" width="33" height="36" rx="9" fill="#171933" stroke="#f5c682" stroke-width="2"/>
   <circle cx="2" cy="29" r="5" fill="#ef4c3c"/><rect x="-4" y="39" width="12" height="4" rx="2" fill="#989299"/>
  </g>
  <path d="M5 21L25 55L34 49L29 44L32 39L26 37L27 33L22 32L14 17Z" fill="#ffb152"/>
 </g>
 <path d="M175 45L176 30L180 44L193 47L180 51L177 65L173 51L160 48Z" fill="#fff5c4"/>`)
}
