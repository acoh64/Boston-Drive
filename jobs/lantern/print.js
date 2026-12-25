import {print,repeat} from '../../posters.js'

function mast(x,top,breadth){
 const span=128-top
 return `<g transform="translate(${x} ${top}) scale(${breadth} ${span/70})">
 <path fill="none" stroke="#151e39" stroke-width="1.05" d="M-14 70L0 9L14 70M-7 70L0 36L7 70M-17 34L0 14L17 34M-11 19L0 5L11 19"/>
 <path fill="#151b37" d="M-1.5 70L-.6 0H.6L1.5 70ZM-21 38L22 37L21 39H-21ZM-16 24L16 23V25H-16ZM-9 12H10V13H-9ZM-5 33H5L3 36H-3Z"/>
 <path stroke="#d29a69" stroke-width=".7" d="M-1 33V68M-21 38H-4M-15 24H-6"/>
 </g>`
}
function lamp(x){
 return `<g transform="translate(${x} 94)">
 <circle r="23" fill="url(#oil22)"/>
 <path d="M0 -10V-26" stroke="#efae68" stroke-width=".95"/>
 <path fill="#ffc062" d="M-8-7L-4-11H4L8-7H6L5 8H7V10H-7V8H-5L-6-7Z"/>
 <path fill="#fff3ae" d="M-4-6H4L3 7H-3Z"/>
 <path fill="#884937" d="M-4-10L-1-12V-7H-5ZM4-10L1-12V-7H5Z"/>
 <path d="M-6-7H6M-5 8H5" stroke="#ffd79a" stroke-width="1.5"/>
 </g>`
}
export function lanternPrint(){
 return print(22,'#101b43','#b06480',225,`
 <defs>
  <radialGradient id="oil22"><stop stop-color="#ff9f33"/><stop offset=".39" stop-color="#ff8f2c" stop-opacity=".61"/><stop offset="1" stop-color="#ff8731" stop-opacity="0"/></radialGradient>
 </defs>
 ${[[38,24],[136,12],[164,35],[114,29],[263,16],[302,42],[150,57],[21,59],[301,74]].map(([x,y])=>`<path transform="translate(${x} ${y})" fill="#fff0c4" d="M0-3L.8-.7L3 0L.8.7L0 3L-.7.7L-3 0L-.7-.7Z"/>`).join('')}
 <path fill="#e5a08a" opacity=".38" d="M170 82L229 71L209 80L299 66L277 79L319 74V91H158Z"/>
 <path fill="#8f5d77" d="M85 108L124 80L156 105L180 95L202 99L258 89L278 92L316 78H325V116H89Z"/>
 <path fill="#554569" d="M119 101H137V94H150V99H166V90H186V101H196V86H204V98H231V92H241V100H256V97H272V92H287V100H309V85H320V120H103Z"/>
 <path fill="#263059" d="M288 101L290 54L293 47L297 54L299 101Z"/>
 <path fill="#d28a73" d="M287 101L290 54L293 47L292 54V101Z"/>
 <path fill="#192445" d="M132 119V108H148V102H163V108H192V102H212V109H249V111H269V104H276V100H282V107H300V101L311 96L320 101V119Z"/>
 ${repeat(20,k=>`<path fill="#f8b875" d="M${139+k*9} ${111+k%2}h${2+k%4}v2h-${2+k%4}Z"/>`)}
 <path fill="#234368" d="M0 118H320V182H0Z"/>
 <path fill="#efb771" d="M166 119H292L247 121L270 123H181L196 121ZM155 127L214 124L278 127L204 128ZM174 143H267L252 145L193 146ZM198 149H244L210 152ZM205 155H251L227 157H196ZM223 171H258L188 173Z"/>
 <path fill="#6a7990" d="M136 149H177L145 152ZM277 146H320V149ZM143 158L214 162H148ZM252 159H320L288 163ZM154 175L228 177L123 179ZM307 131H320L291 134Z"/>
 <path fill="#16233f" d="M163 141L225 139L297 141L270 143H161ZM259 150H301L247 152ZM214 153H169L195 155H225ZM279 164H299L302 166H263ZM274 171L320 166V171Z"/>
 <path d="M128 102L182 67L219 46L261 58L296 127M140 106L181 89L220 70L262 78L287 106L281 124M155 125L182 83M185 125L219 71M222 125L261 77M244 125L220 77L198 128M179 128L219 44L265 129" stroke="#231f38" stroke-width="1.1" fill="none"/>
 ${mast(181,60,.78)}${mast(219,40,1)}${mast(261,55,.85)}
 <path fill="#c74545" d="M219 40L237 41L221 44L219 43ZM261 55L280 55L263 59L261 58Z"/>
 <path fill="#16203b" d="M123 102L168 121L272 121L301 119L301 128L292 139H174L157 127L151 119ZM267 95L307 109L267 99Z"/>
 <path fill="#fbe3a0" d="M151 119L184 123L300 121V123L178 125ZM163 127L184 130L295 127V131L182 134Z"/>
 ${repeat(14,i=>`<path fill="#141d36" d="M${172+i*9} ${129.1+Math.sin(i*.4)}h4v4h-4Z"/>`)}
 <path fill="#aa4454" d="M295 106L315 107L313 119L293 117Z"/><path stroke="#ffdaac" stroke-width="1.2" d="M295 110L314 111M294 114L313 115"/>
 <path fill="#344468" d="M295 106H303V113H294Z"/>
 <path fill="#21203f" d="M0 96L48 61L97 113L150 154L182 172L184 182H0Z"/>
 <path fill="#e98759" d="M0 98L42 67L51 80L0 106ZM121 129L156 154L113 129Z"/>
 <path fill="#512c42" d="M0 122L40 101L120 122L158 159V182H0Z"/>
 <path fill="#9f4650" d="M29 124H127V182H29Z"/>
 <path fill="#632d43" d="M26 132H127L119 146H26ZM27 159H127V161H27Z"/>
 <path fill="#cf6454" d="M29 157H127V159H29ZM29 176H127V178H29Z"/>
 ${repeat(5,i=>`<path fill="#d3725e" d="M34 ${151+i*7}h10v1H34ZM97 ${147+i*8}h8v1H97ZM114 ${158+i*5}h10v1h-10Z"/>`)}
 <path fill="#291e3a" d="M55 182V165A22 22 0 1 1 99 165V182Z"/>
 ${repeat(6,i=>`<path fill="#9c554d" d="M59 ${155+i*5}h36v2H59Z"/>`)}
 <path fill="#d08d72" d="M51 182V164A26 26 0 0 1 103 164V182H99V164A22 22 0 0 0 55 164V182Z" fill-rule="evenodd"/>
 <path fill="#e8a667" d="M76 2H78V16H76ZM78 3H96L90 6L96 9H78Z"/>
 <path fill="#ecd5b1" d="M61 43L76 13L79 12L97 43Z"/>
 <path fill="#a66c76" d="M76 13L78 41H59Z"/>
 <path fill="#392d48" d="M45 44L78 36L108 44V126H45Z"/>
 <path fill="#c58a79" d="M32 43H50V122H32Z"/>
 <path fill="#ffdfb2" d="M40 48H115V126H98V80A21 21 0 0 0 56 80V126H40Z"/>
 <path fill="#1a1835" d="M55 115V80A22 22 0 0 1 99 80V115Z"/>
 <path fill="none" stroke="#ab6e69" stroke-width="3" d="M51 113V80A26 26 0 0 1 103 80V113"/>
 <path fill="#8a5261" d="M31 45H118V49H31ZM29 116H126V127H29ZM29 132H126V136H29Z"/>
 <path fill="#ffefcc" d="M27 41H120V45H27ZM26 114H128V119H26ZM23 127H132V133H23Z"/>
 ${repeat(6,i=>`<path fill="#e79e78" d="M41 ${54+i*10}h7v8h-7ZM106 ${54+i*10}h8v8h-8Z"/>`)}
 ${lamp(66)}${lamp(88)}
 <path d="M22 108H132M24 125H130" stroke="#f1c49d" stroke-width="3"/>
 ${repeat(15,k=>`<path fill="#f6d8ae" d="M${23+7.5*k} 109h2v14h-2Z"/>`)}
 <path fill="#ffefc3" d="M20 126V103L24 97L28 103V126ZM126 126V103L130 97L134 103V126Z"/>
 <path fill="#171b37" d="M0 151L57 182H0ZM105 182L158 160L223 182Z"/>
 <path fill="#a24b54" d="M122 182L162 167L207 182Z"/>
 `)
}
