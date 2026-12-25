import {print,repeat,wheels} from '../posters.js'

export const jobArt={cake,last,pro,coffee,snow,airport,dig,storrow}
function storrow(){
 return print(10,'#d87354','#ffdb82',261,`
 <path d="M0 96H87V61H101V47H129V92H179V63H193V79H223V34L246 40V84H277V63H295V78H320V145H0Z" fill="#864b53"/>
 <path d="M0 106L320 98V182H0Z" fill="#313149"/>
 <path d="M0 162L297 107L39 178ZM201 182L306 108L223 182Z" fill="#eda754"/>
 <path d="M0 42L320 28V53L0 65Z" fill="#344345"/>
 <path d="M0 49L320 34M12 12L320 6M20 39L316 23" stroke="#42655b" stroke-width="5"/>
 ${repeat(33,i=>`<path d="M${i*10} ${11-i*.181}v26" stroke="#39444a" stroke-width="3"/>`)}
 <path d="M13 47V158H43V58L79 51Z" fill="#695352"/>
 <g transform="translate(45 32) rotate(-4 89 57)">
 <path d="M0 94H187V111H0Z" fill="#182233"/>
 <path d="M3 7H116L151 38H205L220 81H1Z" fill="#ffefd4"/>
 <path d="M7 11H116L128 25H7Z" fill="#f75431"/>
 <path fill="#edab54" d="M7 55H141V80H7Z"/>
 <path fill="#b53d2c" d="M140 63H201L215 72V97H140Z"/>
 <path fill="#19384d" d="M147 43H192L202 64H147Z"/>
 <path d="M153 33L166 7L186 23L192 5L199 29L222 21L201 37L163 41Z" fill="#fb4224"/>
 <path fill="#feca58" d="M163 34L169 20L186 32L208 24L194 40Z"/>
 <g transform="translate(0 105) scale(1.16)">${wheels([23,62,155])}</g>
 <rect x="201" y="76" width="15" height="9" fill="#fff"/>
 <text x="70" y="48" font-family="Barlow" text-anchor="middle" font-size="23" font-weight="900" fill="#264056">MOVING</text>
 </g>
 <g transform="translate(274 50) rotate(45)">
 <rect x="-30" y="-30" width="60" height="60" rx="4" fill="#ffbe32" stroke="#272639" stroke-width="3"/>
 <g transform="rotate(-45)" fill="#242238"><path d="M-8 -17L0 -29L8 -17ZM-8 17L0 29L8 17Z"/>
 <text y="7" font-family="Barlow" font-size="21" font-weight="900" text-anchor="middle">11′6″</text></g>
 </g>
 <path d="M237 159L242 129H252L263 159ZM277 173L289 120H303L320 173Z" fill="#e76131"/>
 <path d="M241 143H256M285 141H309M282 155H315" stroke="#ffe5bf" stroke-width="7"/>`)
}
function dig(){
 return print(11,'#201e36','#4b5867',204,`
 <path d="M0 0H320V177H0Z" fill="#182145"/>
 <path d="M0 126L147 94L320 120V181H0Z" fill="#445275"/>
 <path d="M0 14L144 95L0 135ZM320 22L148 95L320 125Z" fill="#b38971"/>
 <path d="M0 47L144 95L0 73ZM320 59L148 95L320 84Z" fill="#3b5e70"/>
 <path d="M19 0L143 94L42 0ZM280 0L154 91L307 0Z" fill="#ffdf97"/>
 <path d="M0 130L144 95L0 153Z" fill="#f1c743"/>
 <path d="M56 182L145 96L73 182ZM230 181L154 98L208 181ZM320 133L158 97L320 148Z" fill="#ffe9b8"/>
 <rect x="78" y="19" width="190" height="55" rx="4" fill="#0f714f" stroke="#ffefd2" stroke-width="3"/>
 <g fill="#fff6e1" font-family="Barlow" font-weight="900">
 <text x="99" y="39" font-size="16" letter-spacing="3">EXIT 18</text>
 <text x="95" y="62" font-size="23">Storrow Dr</text>
 <path d="M219 59L238 38H225V32H251V56H244V43L224 64Z"/>
 </g>
 ${repeat(5,j=>`<g transform="translate(${163+8*j*j} ${105+j*j*3.36}) scale(${.252+j*j*.066})">
 <path fill="#e65429" d="M-9 0L-5 -27H5L9 0Z"/>
 <path d="M-6 -9H6M-5 -18H5" stroke="#fff5c3" stroke-width="4"/>
 <path d="M-11 0H11" stroke="#172641" stroke-width="4"/></g>`)}
 <path d="M10 151L15 120L34 111L91 106L111 114L117 144Z" fill="#bd432f"/>
 <path d="M27 122L37 113L87 110L94 116Z" fill="#1d2743"/>
 <path d="M14 133L37 132M81 128L102 126" stroke="#ffbe56" stroke-width="6"/>
 <path d="M16 151L111 144" stroke="#121935" stroke-width="9"/>`)
}
function airport(){
 return print(12,'#1d5a85','#ef9e76',74,`
 <path fill="#f9d399" d="M0 59H117L91 65H0ZM197 25H238L225 29H211ZM175 79H320V96H128Z"/>
 <path fill="#845f74" d="M0 110H77V97H114V106H154V71H167V103H320V136H0Z"/>
 <path fill="#16354a" d="M0 123L88 119V111H320V180H0Z"/>
 <path fill="#315a70" d="M0 139L320 122V151L0 169Z"/>
 <path d="M0 174L201 145M104 183L242 144" stroke="#ffde9d" stroke-width="3" stroke-dasharray="20 12"/>
 <g transform="translate(31 32) rotate(-12 94 39)">
 <path fill="#fffcf0" d="M0 10H14L36 28L83 30L55 3H70L123 29H166Q185 30 203 43Q189 51 140 48L104 49L32 85H12L67 47L15 42Z"/>
 <path fill="#ef684d" d="M0 10H14L42 34L13 32Z"/>
 <path stroke="#235375" stroke-width="4" stroke-dasharray="4 5" d="M45 37H166"/><path stroke="#235375" stroke-width="4" d="M173 36H187"/>
 </g>
 <path fill="#263753" d="M236 121H260L257 62H239L226 45H270L259 64Z"/>
 <path fill="#fdf2d1" d="M228 51L225 42H271L267 51ZM239 66H257V78H239Z"/>
 <path stroke="#263753" stroke-width="2" d="M238 44V20M244 44V29M257 44V24"/>
 `)
}
function snow(){
 return print(13,'#185278','#6f94b7',236,`
 <path fill="#375776" d="M0 16L92 42V95H128V69H165V91H194V42H256V9L320 14V153H0Z"/>
 ${repeat(12,i=>`<path d="M${7+(i%4)*19} ${39+19*Math.floor(i/4)}h9v12h-9Z" fill="#f7ce80"/>`)}
 <path d="M0 122Q21 116 63 119T141 123T320 102V184H0Z" fill="#e0edf5"/>
 <path d="M0 178L266 113H320V179Z" fill="#98b2c1"/>
 <g transform="translate(110 26)">
 <path d="M0 3H122L115 74H0Z" fill="#ec7423"/>
 <path d="M8 27H124V81H8Z" fill="#e0dcd6"/>
 <path d="M6 34H116V78H6Z" fill="#9a9da7"/>
 ${repeat(5,i=>`<path d="M${12+i*24} 34v46" stroke="#caced0" stroke-width="5"/>`)}
 <path d="M121 19H158L172 52L191 57V95H111Z" fill="#f68919"/>
 <path d="M127 23H153L164 51H127Z" fill="#182035"/>
 <path fill="#ffcb32" d="M121 7H146V15H121ZM160 92L198 74L203 115H154Z"/>
 <g transform="translate(0,95)">${wheels([23,52,119])}</g>
 </g>
 <path stroke-width="6" stroke="#203550" d="M68 165L112 113M110 165L62 111M68 120L42 67"/>
 <path fill="#bf3941" d="M42 67H96L111 108H56Z"/>
 <path d="M56 108H111L129 123H73Z" fill="#191f38"/>
 <path stroke="#eef5fc" stroke-width="5" d="M47 79H99M52 94H106"/>
 ${repeat(83,i=>`<circle cx="${(53*i)%318}" cy="${(i*81+i*i)%171}" r="${1+i%3}" fill="#fffded" opacity=".79"/>`)}
 `)
}
function coffee(){
 return print(14,'#fa7759','#ffd98c',257,`
 <path fill="#a53a53" d="M0 62H18V42L66 41V38H96V99H116V66H160V85H183V53H203V32H218V24H237V45H254V63H285V54H320V149H0Z"/>
 <path d="M0 121L320 92V180H0Z" fill="#323250"/>
 <path d="M0 153L289 107M220 178L301 109" stroke-width="5" stroke="#f89242" stroke-dasharray="26 17"/>
 ${repeat(4,i=>`<g transform="translate(${42+64*i} ${i%2?48:32}) rotate(${i*4-5})">
 <path stroke="#e02376" stroke-width="7" d="M0 38L-14 -12"/>
 <path fill="#f9efe1" d="M-36 16H36V24H32L23 112H-24L-33 24H-36Z"/>
 <path fill="${['#ab683b','#da8e3d','#7a3824','#ce8048'][i]}" d="M-29 31L29 39L21 108H-21Z"/>
 <path d="M-21 46L-10 32L1 48L-10 57ZM0 43L17 38L20 56L5 59Z" fill="#ffe8ae" opacity=".87"/>
 <path d="M-30 61H29L26 91H-26Z" fill="#fcfaf1"/>
 <text y="87" x="-23" fill="#e97c18" font-family="Arial" font-size="30" font-weight="900">D<tspan fill="#eb2276">D</tspan></text></g>`)}
 <path d="M18 130H243L228 161H32Z" fill="#d2a67a"/>
 <path d="M18 130H237L222 142H31Z" fill="#f3c490"/>
 `)
}
function pro(){
 return print(15,'#329799','#ffda76',76,`
 <path d="M0 21H112V128H0Z" fill="#b45841"/><path d="M0 18H116V30H0Z" fill="#7a443c"/>
 <path d="M108 132V52H178V118H221V29H269V65H320V153H0Z" fill="#1a7978"/>
 ${repeat(3,i=>`<g transform="translate(${6+i*35} 39)">
 <path d="M0 0H27V36H0ZM0 51H27V86H0Z" fill="#ffe5a2"/>
 <path d="M4 4H23V32H4ZM4 55H23V82H4Z" fill="#26324b"/>
 <path d="M0 18H24M0 68H24" stroke="#ffe7b6" stroke-width="3"/></g>`)}
 <path d="M0 122L320 107V180H0Z" fill="#42354c"/>
 <path d="M253 169L65 177L0 171V146L234 139Z" fill="#222436"/>
 <g transform="translate(106 12)">
 <path d="M69 20H189V134H69Z" fill="#ffecd2"/><path d="M71 33H189V48H71ZM69 106H189V128H69Z" fill="#f44b2b"/>
 <path d="M171 132L203 161H222L183 126Z" fill="#bbc5bb"/>
 <path d="M91 16V71H52L35 86V95H7V134H94V22Z" fill="#fff8db"/>
 <path d="M58 74H83V94H41Z" fill="#144159"/>
 <path d="M0 130H191V137H0Z" fill="#222233"/>
 <g transform="translate(2 127) scale(1.25)">${wheels([19,90,112])}</g>
 <text x="140" y="88" font-family="Barlow" text-anchor="middle" font-size="29" font-weight="900" fill="#342938">MOVE</text></g>
 <rect x="6" y="112" width="90" height="36" rx="8" fill="#12635e"/>
 <path d="M8 132H95V161H8Z" fill="#438f82"/><path d="M30 113V161M71 113V161" stroke="#f58841" stroke-width="5"/>
 <path d="M63 89H109V129H63Z" fill="#c38948"/><path d="M83 89H93V106H83Z" fill="#fce4a6"/>
 <path d="M2 124H17V162H2ZM86 126H101V162H86Z" fill="#1a6c6b"/>
 `)
}
function last(){
 const colors=['#763639','#121c37','#6e4539','#15191e']
 const coats=['#c94d5a','#f4b229','#53899a','#328460']
 const skin=['#cd8254','#f9bd8b','#eeb585','#c88c68']
 return print(16,'#141b38','#954462',251,`
 <path d="M0 0H65V42H97V26H138V58H211V24H263V13H319V173H0Z" fill="#192038"/>
 ${repeat(34,j=>`<rect x="${j*42%318}" y="${(j*17)%74}" width="6" height="10" fill="#ffc076"/>`)}
 <g transform="translate(140 2) rotate(-5)">
 <rect x="0" y="0" width="154" height="44" rx="8" fill="#3b2746" stroke="#ff927e" stroke-width="3"/>
 <text font-family="Barlow" font-weight="900" font-style="italic" fill="#ffe2b4" font-size="30" x="79" y="32" text-anchor="middle">LAST CALL</text></g>
 <path d="M0 140L320 123V183H0Z" fill="#142032"/>
 ${repeat(4,i=>`<g transform="translate(${47+i*74} ${[92,71,90,83][i]}) rotate(${[-11,16,-12,15][i]})">
 <path d="M-12 22L-31 31L-39 89H34L28 36L18 23Z" fill="${coats[i]}"/>
 <rect x="-24" y="-12" width="48" height="47" rx="20" fill="${skin[i]}"/>
 <path d="M-24 12Q-34 -28 0 -25Q32 -25 25 6L5 -6L-17 -4L-19 13Z" fill="${colors[i]}"/>
 ${i%2?'<path d="M-27 -6H40V-11H-27Z" fill="#e9a649"/>':'<path d="M-24 5Q-18 31 -33 43L-38 28L-31 -1Z" fill="#b7684d"/>'}
 <path d="M-13 6L-4 5M6 6L14 4M-4 18Q5 28 13 14" fill="none" stroke="#3e2b35" stroke-width="3"/>
 <path d="M18 56L41 42L29 6" fill="none" stroke="${coats[i]}" stroke-width="11"/>
 <circle cx="27" cy="6" r="8" fill="${skin[i]}"/>
 </g>`)}
 <path d="M0 168L320 159V180H0Z" fill="#252b40"/>
 `)
}
function cake(){
 return print(17,'#76435a','#fd8b64',60,`
 <path d="M0 88H17V66H34V57H58V75H82V28L90 7L98 28V81H202V48H221V24H249V76H267V55H279V52H294V46H305V61H320V135H0Z" fill="#693647"/>
 <path d="M0 114L320 96V182H0Z" fill="#352c3f"/>
 <path d="M0 144L94 121L2 157M190 123L196 120L306 177H253Z" fill="#ebaa4a"/>
 <g transform="rotate(8 169 134)">
 <path d="M51 148H269L247 163H68Z" fill="#bf7063"/>
 <path d="M40 147L84 117H248L278 147Z" fill="#ffd4a5"/>
 ${repeat(3,i=>`<g transform="translate(162 ${136-i*31})">
 <ellipse rx="${82-i*23}" ry="10" fill="#e5a793"/>
 <rect x="-${82-i*23}" y="-30" width="${164-i*46}" height="31" fill="#ffedd1"/>
 <ellipse cy="-30" rx="${82-i*23}" ry="9" fill="#fff9e7"/>
 <path d="M-66 -26Q-33 4 0 -22Q33 4 66 -26" stroke="#de805f" fill="none" stroke-width="4" transform="scale(${1.176-.337*i} 1)"/>
 <g fill="#b52942"><circle cy="-21" r="6"/><circle cx="-6" cy="-24" r="4"/><circle cx="6" cy="-24" r="4"/></g>
 </g>`)}
 <path d="M161 38C133 21 153 7 161 20C171 4 194 18 161 38" fill="#f3495b"/>
 </g>
 <g transform="rotate(-9 67 147)">
 <ellipse cx="72" cy="154" rx="67" ry="16" fill="#171827" stroke-dasharray="19 8" stroke-width="4" stroke="#ffce32"/>
 <path d="M47 133L42 121L60 123L39 108L24 118Z" fill="#976a69"/>
 </g><path d="M272 108L269 91M280 111L294 95M286 116L308 113" stroke="#ffd181" stroke-width="5"/>`)
}
