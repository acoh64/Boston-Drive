// A small original travel poster for the route selector, in the same
// proportions as the westbound Longfellow view across the Charles.
export function redPostcard(){
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const tower=(x,y,w,h,rows=8,fill='#59638a')=>`<g transform="translate(${x},${y})"><path fill="${fill}" d="M0 0L${w} -4v${h+4}H0Z"/><path fill="#182e50" opacity=".6" d="M${w} -4l6 5v${h}h-6Z"/>${repeat(rows,i=>`<path stroke="${i%4?'#ffdeab':'#fb8864'}" opacity=".6" stroke-width=".85" stroke-dasharray="1.5 3 5 1" d="M1 ${i*(h-5)/rows+2}h${w-2}"/>`)}</g>`
 const arch=`<path d="M0 1v12q3-10 52-10t52 10V1Z" fill="#172b43"/><path d="M0 13q3-10 52-10t52 10" stroke="#728594" fill="none"/><path fill="#112338" d="M-5 5H5v10H-5Z"/>`
 const salt=`<g fill="#1a2e49"><path d="M-8 0v-7l3-4v-26h10v26l3 4v7z"/><path d="M-6-37v-2l6-8 6 8v2Z"/><path fill="#993b45" d="M-6-38l6-9v9Z"/><path fill="#ffe5b0" d="M-4-36h1v5h-1zm3 0h1v5h-1zm3 0h1v5H2Z"/><path fill="#a07979" d="M-5-29h3v17l-2 5h-3l2-5Z"/></g>`
 const coach=`<rect x=".4" y="1" height="14" width="82" rx="2.2" fill="#0d1f34"/><rect x=".4" y="0" height="12" width="82" rx="2.2" fill="#f4edde"/><path d="M.5 8h81.6v3.4H.5Z" fill="#f03839"/><rect x="1" y="3" width="3.4" height="4.4" rx=".8" fill="#0f283f"/><rect x="78" y="3" width="3.2" height="4.4" rx=".8" fill="#0f283f"/>${repeat(4,i=>`<g transform="translate(${7+20*i})"><rect y="2" width="8" height="10" rx=".4" fill="#a3a6ac"/><path d="M4 2v10" stroke="#303954"/><path d="M.8 3h2.3v4H.8zm4 0h2.3v4H4.8Z" fill="#1b3353"/>${i===3?'':'<rect x="9" y="3" width="10" height="4.4" rx=".65" fill="#132943"/><path d="M10 6V4h8" stroke="#ffa053" opacity=".62" fill="none"/>'}</g>`)}</g>`.replace(/<\/g>$/,'')
 return `<svg aria-hidden="true" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 448 124" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="rDusk" x2="0" y2="1"><stop stop-color="#374474"/><stop stop-color="#d8797c" offset=".528"/><stop stop-color="#ffb370" offset=".785"/></linearGradient></defs>
 <path fill="url(#rDusk)" d="M0 0h448v124H0Z"/>
 <circle cx="325" cy="55" r="31" fill="#ffd691"/>
 <path d="M269 27l156-14-14 5-68 4ZM43 31l93-17-10 6Z" fill="#fff2ca" opacity=".25"/>
 ${repeat(28,i=>tower(17*i,64-18*Math.sin(i*4.62)**2,17,41,6,'#8c6981'))}
 ${tower(37,31,24,56)}${tower(69,13,15,79,19,'#2e436b')}${tower(87,44,24,43,9,'#3c4965')}${tower(174,34,24,57,11,'#474e72')}${tower(221,27,22,60,16,'#343c61')}${tower(258,40,23,49)}${tower(362,32,38,52,14,'#404b6b')}
 <path d="M76 10V-6m5 20V-2m148 45V19m6 18V11" stroke="#253c5a" stroke-width="1.4"/>
 <path fill="#326688" d="M0 92h448v32H0Z"/>
 ${repeat(67,i=>`<path d="M${(i*93)%449} ${92+i*17%33}h${5+i*7%24}" stroke="${i%5?'#142e4d':'#ffba86'}" opacity=".61"/>`)}
 <path fill="#f8ab6e" d="M293 110h64l-46 3h37l-41 2h29l-38 5 7-3-23 1 36-6Z"/>
 <g transform="translate(0,89)"><path d="M0 -5h448V3H0Z" fill="#16304c"/>${repeat(6,i=>`<g transform="translate(${i*104-70})">${arch}</g>`)}
 <path d="M0 -3h448" stroke="#c98b72" stroke-width="1.8" stroke-dasharray="7 1"/>
 <g transform="translate(143,-5) scale(.93)">${salt}</g><g transform="translate(224,-5) scale(.93)">${salt}</g>
 ${repeat(6,i=>`<g transform="translate(${i*83-29},-19)">${coach}</g>`)}
 <g transform="translate(131) scale(1.14)">${salt}</g><g transform="translate(211) scale(1.14)">${salt}</g>
 <path d="M0 -4H448" stroke="#071e34" stroke-width="2.6"/></g>
 <path d="M261 21q6 0 9 4 3-4 9-4m4-7q4 0 6 3 2-3 6-3" stroke="#233856" fill="none" stroke-width="1.4"/></svg>`
}
