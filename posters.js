// Original travel posters for city challenges, in a shared 320 by 182 frame.
export const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
export const wheels=xs=>xs.map(x=>`<g transform="translate(${x} 0)"><circle r="14" fill="#152135"/><circle r="8" fill="#8895a1"/><circle r="4" fill="#243046"/></g>`).join('')
export function print(id,sky,glow,cx,scene){
 return `<svg aria-hidden="true" class="print" viewBox="0 0 320 182" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="sky${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${glow}"/></linearGradient></defs>
 <path fill="url(#sky${id})" d="M0 0H320V182H0Z"/>
 <circle cx="${cx}" cy="68" r="52" fill="#fff1bf"/>
 <path fill="#fff7df" opacity=".55" d="M0 44l180-8-85 6 32 2-127 6ZM320 19l-148 8 73 2-12 4 87-6ZM219 86l101-11v14z"/>
 ${scene}</svg>`
}
function red(){
 return print(1,'#db6869','#ffca7a',249,`
 <path fill="#925161" d="M0 98H153V56H166V45H184V85H193V62H210V49L225 54V87H241V35H246V28H249V12H251V28H254V35H259V81H264V61H288V91H304V40H320V132H0Z"/>
 <path fill="#533955" d="M0 92H169V75H189V83H206V94H233V66H247V85H279V55L301 46V80H320V182H0Z"/>
 ${repeat(6,i=>`<path fill="#ffb568" d="M281 ${61+i*6}h5v3h-5zm8 0h10v3h-10z"/>`)}
 <path fill="#271f38" d="M0 98L320 118V182H0Z"/>
 <path fill="#cb6a57" d="M0 147L320 116L0 167ZM0 177L320 120L0 182Z"/>
 <g transform="translate(22 5) rotate(-5 80 100)">
 <path fill="#191b2f" d="M68 59L244 97L244 126L69 143L3 136L0 92Z"/>
 <path fill="#8b949e" d="M75 49L237 92Q246 94 246 104V120L80 132Z"/>
 <path fill="#47506a" d="M80 47L241 92L241 95L80 56Z"/>
 <path fill="#212639" d="M88 58L246 97V110L88 95Z"/>
 <path fill="#ca2735" d="M82 90L246 108V118L83 121Z"/>
 ${[97,136,168,194,216,234].map((x,i)=>`<g transform="translate(${x} ${59+i*7.25}) scale(${1-i*.138}) skewY(13)"><rect width="23" height="24" fill="#fcab69"/><path fill="#784a58" d="M0 21L18 0H9L0 9Z"/><path fill="#221f36" d="M11 0h2v25h-2z"/><path fill="#484054" d="M25 -4h6v58h-6z"/></g>`).join('')}
 <rect x="0" y="39" width="90" height="101" rx="14" fill="#f8e8cc"/>
 <rect x="3" y="49" width="84" height="53" rx="9" fill="#23263a"/>
 <path fill="#f34538" d="M0 99H90V125H0Z"/>
 <path fill="#6e8793" d="M8 64H32V93H8ZM58 64H82V93H58Z"/>
 <path fill="#ffbe85" d="M8 64H32L8 82ZM58 64H82L58 82Z"/>
 <rect x="34" y="49" width="22" height="81" rx="4" fill="#121e34"/>
 <rect x="37" y="62" width="16" height="33" rx="2" fill="#667286"/>
 <path stroke="#fd874e" stroke-width="3" d="M10 57H29M61 57H80"/>
 <circle cx="13" cy="112" r="8" fill="#fff699"/><circle cx="77" cy="112" r="8" fill="#fff699"/>
 <path fill="#fff1a3" opacity=".34" d="M13 104L-50 85V149L13 120M77 104L3 139L32 165L77 120"/>
 <path fill="#1c1d32" d="M6 132H84V142H6Z"/>
 </g>
 <path stroke="#ffd29b" stroke-width="2" d="M0 17L161 64M0 8L165 62M132 126L288 118M54 164L176 142"/>`)
}
function park(){
 return print(2,'#609fc3','#ffcf99',76,`
 <g transform="rotate(-10 160 95)">
 ${repeat(6,i=>`<g transform="translate(${-25+i*70} ${[53,29,14,-20,-12,-29][i]})">
 <path fill="${['#a25950','#da795a','#ae5341'][i%3]}" d="M0 0H71V170H0Z"/>
 <path fill="#532f39" d="M0 0H71V5H0ZM8 0V-13H19V0ZM0 5H5V130H0Z"/>
 <path fill="#efaf7c" d="M-1 -4H72V0H-1Z"/>
 ${repeat(9,j=>`<g transform="translate(${9+(j%3)*21} ${13+Math.floor(j/3)*31})">
 <rect fill="#2d3648" width="13" height="23"/><path fill="#ffcf85" d="M1 1H12V5H1ZM1 11H12V12H1ZM6 1H7V23H6Z"/>
 <path fill="#f5cfa0" d="M-2 -2H15V1H-2ZM-2 22H15V24H-2Z"/></g>`)}
 <path fill="#673238" d="M6 95H29V151H6Z"/><path fill="#302c39" d="M9 95V91A9 9 0 0 1 27 91V130H9Z"/>
 </g>`)}
 <path fill="#8e7772" d="M-20 117H350V150H-20Z"/><path fill="#30394a" d="M-20 131H350V220H-20Z"/>
 <path stroke="#ffdfb2" stroke-width="4" d="M-20 127H350M-20 154H350" stroke-dasharray="61 13"/>
 <g transform="translate(40 131)">
 <ellipse cx="74" rx="102" ry="9" fill="#131d31"/>
 <path fill="#203c48" d="M-10 0L-7 -29L8 -39L30 -63H92L123 -36L153 -26L163 -9L158 0Z"/>
 <path fill="#65b7ae" d="M-10 -6L-6 -30L8 -36L32 -62H90L122 -35L154 -26L155 -7Z"/>
 <path fill="#162b3c" d="M18 -35L37 -57H57V-35ZM62 -35V-57H88L112 -35Z"/>
 <path fill="#9fd2cf" d="M62 -57H80L62 -40ZM37 -57H55L22 -39Z"/>
 <path stroke="#dff5cf" stroke-width="3" d="M12 -32H123L151 -25M64 -26H71"/>
 <path fill="#e84a3e" d="M-6 -27H3V-15H-8Z"/><path fill="#ffeda8" d="M140 -23H155V-15H145Z"/>
 ${wheels([21,123])}</g></g>
 <path fill="#243343" d="M244 34H250V131H244Z"/>
 <rect x="217" y="22" width="61" height="61" rx="10" fill="#236583" stroke="#fff6e1" stroke-width="4"/>
 <path fill="none" stroke="#fff6e1" stroke-width="9" d="M238 72V37H251A10 10 0 1 1 251 57H239"/>`)
}
function move(){
 return print(3,'#46a8b6','#ffe4b9',214,`
 <path fill="#567a79" d="M0 72H54V56H67V60H120V93H174V55H200V68H218V85H320V148H0Z"/>
 <path fill="#30475a" d="M0 133V92H190V75H205V97H230V68H285V35H320V179Z"/>
 <circle fill="#486954" cx="260" cy="67" r="33"/><circle fill="#233e3a" cx="292" cy="86" r="47"/>
 <path fill="#3d4350" d="M0 129H320V182H0Z"/><path fill="#ffcc76" d="M0 149L320 130L282 136L0 162Z"/>
 <g transform="translate(28 140) rotate(-3)">
 <ellipse fill="#132336" cx="90" cy="3" rx="110" ry="10"/>
 <path fill="#de5b30" d="M-15 0V-33L4 -39L18 -72H62V0Z"/><path fill="#172a3e" d="M11 -39L23 -65H47V-39Z"/>
 <path fill="#5d9ba6" d="M15 -43L24 -64H41Z"/><path fill="#ffdb85" d="M-15 -27H-3V-18H-15ZM24 -32H41V-29H24Z"/>
 <path fill="#fff6df" d="M54 -97H200V-8H54Z"/><path fill="#d1bc9e" d="M200 -97L224 -89V-11L200 -8Z"/>
 <path fill="#9e5536" d="M204 -88L221 -84V-23L204 -22Z"/>
 <path fill="#ed6539" d="M54 -33H200V-20H54Z"/><path fill="#f8b645" d="M54 -49H200V-35H54Z"/>
 <path fill="#2c4251" d="M95 -65L121 -78V-70H161V-59H121V-52Z"/>
 <path fill="#233347" d="M-19 -9H220V0H-19Z"/>
 ${wheels([17,155,184])}
 </g>
 <g transform="translate(182 111) rotate(7)">
 <rect x="9" y="-14" width="94" height="43" rx="9" fill="#c95125"/>
 <rect x="11" y="-13" width="44" height="30" rx="6" fill="#f29532"/><rect x="57" y="-13" width="44" height="30" rx="6" fill="#f29532"/>
 <path fill="#2b2832" d="M8 30H16V40H8ZM97 30H105V40H97Z"/><rect x="1" y="15" width="110" height="20" rx="5" fill="#ed6a28"/>
 <rect x="13" y="12" width="83" height="10" rx="4" fill="#ffb13e"/>
 <rect y="3" width="17" height="31" rx="5" fill="#ce4925"/><rect x="94" y="3" width="17" height="31" rx="5" fill="#ce4925"/></g>
 <path fill="#cb8b47" d="M119 132H160V169H119Z"/><path fill="#885431" d="M160 132L172 124V160L160 169Z"/>
 <path fill="#ffc26c" d="M119 132L131 124H172L160 132Z"/><path stroke="#ffe5a2" stroke-width="9" d="M139 132V145"/>`)
}
function slide(){
 return print(4,'#132d55','#d69594',238,`
 <path fill="#2b3856" d="M0 56H49V88H100V69H140V90H180V76H190V27H205V84H266V60H320V140H0Z"/>
 <path fill="#ed9168" d="M0 85L164 103L320 142V182H0Z"/>
 <path fill="#a54748" d="M0 90Q115 86 163 121T320 155V182H0Z"/>
 <path fill="#f1b76c" d="M159 84L320 95V102L159 89Z"/><path fill="#193d5b" d="M159 84L320 95V121Z"/>
 <path fill="#bcd2d3" d="M47 27H111V100H47Z"/><path fill="#142842" d="M48 28H110V86H48Z"/>
 ${repeat(10,i=>`<path stroke="#3a91b6" stroke-width="4" d="M${52+i*6} 27v28"/><path stroke="#f98536" stroke-width="4" d="M${52+i*6} 57v28"/>`)}
 <g fill="none" stroke="#182c41"><path stroke-width="6" d="M62 49L82 72M134 65V125M196 110V148"/>
 ${['#182c41','#7191a7','#e6f5ef'].map((c,i)=>`<path transform="translate(0 ${-i*5})" stroke="${c}" stroke-width="${22-7*i}" d="M103 50C140 51 136 80 172 93S212 146 267 146"/>`).join('')}
 <path stroke="#8eb0c7" stroke-width="5" d="M37 162V119H108V155"/>
 ${repeat(6,i=>`<path d="M${42+12*i} 120v39M36 ${122+6*i}h72"/>`)}
 </g><path fill="#ffe6a0" d="M159 35l2 8 8 2-8 2-2 8-2-8-8-2 8-2Z"/>`)
}
export const posters=[red,park,move,slide]

// Two quite different rigs, with Longfellow Bridge and the MIT dome.
export function regatta(tech){
 const c=tech?'#ef5948':'#ffd456',shade=tech?'#9e363c':'#de873b'
 const city=tech?'<path fill="#7d6572" d="M0 112V89H17V80H28V62H38V82H51V90H76V61H115V83H144V90H252V77H281V60H310V94H320V136H0Z"/><path fill="#583f56" d="M94 117H144V80H153V76H167Q171 55 188 53Q205 55 208 76H224V80H229V95H263V133H94Z"/>':
 '<path fill="#477193" d="M0 87H23V70H55V85H91V67H148V58H186V76H230V51H256V86H279V45H301V79H320V151H0Z"/>'
 const boat=(x,y,k,num)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path fill="#eee8d9" d="M-2 -3L5 -121L8 -121L6 -3Z"/>
  <path d="M0 -2L-39 -13H-74Q-66 -4 -43 3L26 6Q63 6 89 -12L70 -10Z" fill="#fff4da"/>
  <path fill="#1e2d45" d="M-74 -13Q-18 -3 89 -12L73 -1Q-13 18 -64 -3Z"/>
  <path fill="#344968" d="M-65 -10Q-11 -2 79 -9L66 -6Q-24 4 -65 -9Z"/>
  <path d="M-71 -20Q-32 -94 1 -118L-2 -18Z" fill="${num?c:'#fff3da'}"/>
  <path d="M-52 -21Q-36 -83 1 -118L-2 -18Z" fill="${num?shade:'#ffffeb'}"/>
  <path d="M-13 -97L0 -100M-42 -65L-2 -70M-62 -37L-3 -42" fill="none" stroke="#fff" opacity=".64"/>
  ${tech?'<path stroke="#fffaca" d="M7 -116L82 -13"/>':'<path fill="#fff7de" d="M9 -90Q39 -74 86 -15L7 -21Z"/><path fill="#f6e0ca" d="M9 -90L7 -21L22 -20Z"/>'}
  ${num?'<text font-family="Arial" font-size="21" font-weight="900" x="-36" y="-48" fill="#fffcdf">17</text>':''}
  <path d="M0 -123L-34 -116L0 -113Z" fill="#ed4235"/>
  <circle cx="-36" cy="-20" r="5" fill="#26314b"/><path fill="#29314c" d="M-32 -17L-29 -6H-47L-41 -18Z"/>
 </g>`
 return print(tech?7:6,tech?'#df7790':'#5797bd',tech?'#ffc570':'#ffde96',tech?74:242,`
 ${city}
 <path fill="#ffe7bd" d="M0 119H320V182H0Z"/>
 <path fill="#357387" d="M0 125L92 118H320V182H0Z"/>
 ${!tech?`<path fill="#213950" d="M0 93L290 103V109L0 104ZM159 99V68L152 64L171 44L187 66H182V105ZM262 102V73L257 69L271 56L285 71H280V108Z"/>
 ${repeat(5,i=>`<path fill="#263e53" d="M${i*72-12} ${98+i}h72v28h-6q-31-32-60 1h-6Z"/>`)}`:
 `<path fill="#2d3a4e" d="M0 91H95V83H150V98H263V90H320V122H0Z"/>`}
 ${repeat(12,i=>`<path d="M${i*37%298} ${132+17*i%50}h${50+i*3}l-22 3h-43Z" fill="#a9d2c8" opacity=".56"/>`)}
 ${boat(tech?62:251,130,.349,false)}${boat(tech?96:213,135,.49,false)}
 ${boat(tech?215:97,149,1.111,true)}
 <path d="M0 166L147 161L22 172L244 168L177 176L320 169V182H0Z" fill="#233d58" opacity=".87"/>`)
}

export function lagoon(){
 return print(8,'#89bfb6','#ffcf85',220,`
 <path fill="#668c78" d="M0 102V60H42V90H67V53H111V81H158V63H165V56H187V88H235V28L266 42V78H320V128H0Z"/>
 <path fill="#cdd971" d="M0 118L16 77Q56 58 95 101Q155 65 185 104Q265 74 320 90V131H0Z"/>
 <path fill="#246e70" d="M0 118H320V182H0Z"/>
 ${repeat(18,i=>`<path fill="#bdd49d" opacity=".68" d="M${16*i-8} ${123+i*7%49}l44 1-36 3Z"/>`)}
 <path stroke="#fbe9be" stroke-width="3" fill="none" d="M17 78Q83 93 147 60Q207 95 263 60Q283 79 323 79"/>
 <path fill="#526858" d="M76 86L320 78V89L76 94Z"/>
 ${[147,263].map(x=>`<g transform="translate(${x} 55)"><path fill="#455c52" d="M-8 0H8V29H14V67H-13V29H-7Z"/><path d="M-9 -1H9M-11 32H12M0 0V-16" stroke="#fff6dc" stroke-width="5"/><circle cy="-18" r="6" fill="#fff6cf"/></g>`).join('')}
 <path fill="#163d45" d="M0 0H65Q44 37 22 42L19 118H0Z"/>
 ${repeat(13,i=>`<path fill="${i%2?'#5e9958':'#477c4e'}" d="M${7*i-17} -3q28 27 1 ${62+27*sinWave(i)}q-9-55-21-69Z"/>`)}
 <path d="M34 127Q63 142 95 140H249L281 130L265 155H54Z" fill="#9ac680" stroke="#18384a" stroke-width="4"/>
 <path d="M43 134L76 141H251L276 132" stroke="#bc3c31" stroke-width="6" fill="none"/>
 ${repeat(6,i=>`<path d="M${82+i*20} 139v-14l9-17" stroke="#d54030" stroke-width="5" fill="none"/><path d="M${72+i*20} 126h19l5-14h-17Z" fill="#f5ad57"/>`)}
 <path d="M199 138C164 108 233 61 201 58Q190 57 187 67L177 63C185 33 232 40 216 79C237 81 265 105 268 134Z" fill="#fffbe4"/>
 <path d="M232 98Q257 109 264 126L224 113L251 119Z" fill="#e3d4ae"/>
 <path fill="#ed5f34" d="M177 61L185 68L162 83Z"/><circle cx="191" cy="55" r="3" fill="#152b3a"/>
 <path d="M11 168L245 164L111 174Z" fill="#bbd4ad"/>`)
}
function sinWave(i){return Math.sin(i*.84)}

export function amphibian(){
 return print(9,'#58a8c2','#ffe4a7',247,`
 <path d="M0 101V65H37V83H67V52H84V77H171V93H224V71H242V51H263V81H283V62H300V83H320V125H0Z" fill="#567381"/>
 <path stroke="#ffedc6" stroke-width="1.4" fill="none" d="${repeat(9,i=>'M'+(123+i*23)+' 85L231 '+(14+Math.abs(4-i)*5))}"/>
 <path d="M212 112L230 28L253 109M231 35V6" fill="none" stroke="#fff1cd" stroke-width="7"/>
 <path d="M0 88L320 80V92L0 102Z" fill="#314868"/>
 <path d="M0 117L320 94V182H0Z" fill="#167383"/>
 ${repeat(16,i=>`<path fill="#94cbc5" opacity=".8" d="M${18*i-4} ${124+i*7%48}l40 -5-26 6Z"/>`)}
 <g transform="translate(11 1) rotate(-5 131 113)">
 <path d="M51 93L207 94L228 113L261 130L246 143H41Z" fill="#19263e"/>
 <g transform="translate(0,137)">${wheels([63,98,213])}</g>
 <path d="M42 93L203 93L215 96L287 100L272 118L237 129L41 120Z" fill="#164580"/>
 <path d="M41 91H200V121L41 114Z" fill="#377bb8"/>
 <path d="M201 93L216 95L237 129L200 121Z" fill="#2561a3"/>
 <path d="M216 95L242 86L287 100L255 112Z" fill="#63a9ca"/>
 <path d="M233 95L242 91L264 97L253 102Z" fill="#164580"/>
 <path d="M41 46H210V92H41Z" fill="#20314e"/>
 ${repeat(8,i=>`<g transform="translate(${55+i*17},0)"><circle cy="${72+4*sinWave(i)}" r="6" fill="#f9b66d"/><path d="M-6 89V81Q0 76 6 82V89Z" fill="${['#b7e1c4','#d24936','#ecbd4e'][i%3]}"/></g>`)}
 <path d="M195 50V93L217 95L210 50Z" fill="#83ced5"/>
 ${repeat(6,i=>`<path d="M${45+30*i} 48V91" stroke="#c1cfc4" stroke-width="3"/>`)}
 <path d="M34 42L195 37L215 45L214 55L36 53Z" fill="#fff0cb"/>
 <path d="M39 54H210" stroke="#d69f64" stroke-width="3"/>
 <text x="119" y="108" font-family="Barlow" font-size="14" font-weight="900" fill="#ffeda9" text-anchor="middle">BOSTON DUCK TOURS</text>
 <circle cx="42" cy="89" r="12" fill="none" stroke="#f66a37" stroke-width="7"/>
 <circle cx="253" cy="116" r="6" fill="#fff5cc"/>
 </g>
 <path fill="#f8efd3" d="M0 118L48 144L25 111L63 149L180 145L89 157L16 147L0 138ZM173 156L251 133L305 112L279 133L315 130L294 139L320 137V144L275 149Z"/>
 <path fill="#b9dcbb" d="M26 171L126 161L253 161L126 165Z"/> `)
}
