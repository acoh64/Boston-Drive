export const style=`
#tabletop.west{--paper:#f7eacf;--brown:#482923;--red:#953c2c;display:grid;align-items:center;justify-items:end;overflow:hidden;padding:0 max(3.6vw,22px);background:linear-gradient(100deg,transparent 20%,#07132212 39%,#020b16b9 89%)}
.west .counter{position:relative;display:flex;flex-direction:column;align-items:center;gap:1.55vh;width:min(53vw,83vh,875px);pointer-events:auto;line-height:1.15;color:white;margin-top:3.2vh}
.west .aisle{display:flex;gap:.74em;align-items:center;justify-content:center;text-shadow:0 1px 4px #000;font:bold clamp(15px,2vh,25px) Barlow,sans-serif;line-height:1.1}
.west .aisle i{width:.76em;height:.76em;border-radius:50%;box-shadow:0 0 0 1px #fff6}
.west .stand{--width:min(24.7vw,36.2vh,367px);width:var(--width);aspect-ratio: .68;perspective:2300px;position:relative;margin-bottom:.95vh}
.west .binding{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateZ(1.3deg) rotateY(-6deg);filter:drop-shadow(3px 12px 19px #02091582)}
.west .board,.west .flyleaf,.west .leaf{position:absolute;inset:0;transform-origin:left center;border-radius:2px 6px 6px 2px;backface-visibility:hidden;box-shadow:.22em .17em 0 #b6a581,.28em .25em 0 var(--cloth),.39em .4em 0 #251611a6;overflow:hidden}
.west .board{z-index:3;cursor:pointer;width:100%;height:100%}
.west .board:focus-visible{outline:4px solid var(--gold)}
.west .leaf,.west .flyleaf{display:flex;flex-direction:column;color:var(--brown);font-family:Georgia,serif;background:linear-gradient(95deg,#c1a77d,#fff5db 10%,#f9edcf 73%,#eaddbc);border:3px solid var(--cloth);padding:9% 8.8%;justify-content:center;gap:min(1.6vh,1vw);font-size:min(1.43vw,2.08vh,22px)}
.west .leaf{transform:translateZ(-1px)}
.west .leaf p{margin:0;line-height:1.48;text-indent:.96em;font-weight:400;letter-spacing:-.019em}
.west .leaf p:first-letter{font-size:1.87em;color:var(--red);line-height:.8}
.west .leaf small,.west .flyleaf small{font:700 .73em Barlow;letter-spacing:.16em;text-transform:uppercase;text-align:center}
.west .flyleaf{background:linear-gradient(90deg,#ebd8b5,#fff5db 32%,#faedd0 90%,#baa177);transform:rotateY(0deg) translateZ(-.45px);visibility:hidden}
.west .flyleaf canvas{width:100%;height:auto;margin-bottom:.73em}
.west .flyleaf strong{font:normal 1.52em/1.04 Georgia,serif;text-align:center;text-wrap:balance}
.west .ticket{display:flex;justify-content:space-between;align-items:center;width:90%;margin:.4em auto 0;padding:.47em .84em .47em .7em;rotate:-3deg;box-shadow:0 .17em .24em #44200e3d;gap:6%;background:#f4bd61;border-radius:.13em;color:#512a1c;line-height:1.16}
.west .ticket b{font:normal .86em Digits;text-transform:uppercase}
.west .ticket small{font-size:.57em;display:block;text-align:left;letter-spacing:.06em}
.west .ticket i{font:normal 1em Digits;border-left:.12em dashed #794c2d;padding-left:.5em}
.west .spread .binding{transform:translateX(50%) rotateZ(-1deg)}
.west .spread .board{transform:rotateY(-180deg);pointer-events:none;visibility:hidden}
.west .spread .flyleaf{visibility:visible;transform:translateX(-100%);border-radius:6px 1px 1px 6px;box-shadow:-.2em .15em 0 #b8a582,-.29em .27em 0 var(--cloth)}
@media(prefers-reduced-motion:no-preference){
 .west .binding{transition:transform .36s ease-out}
 .west .board{transition:transform .4s ease,visibility .4s}
 .west .flyleaf{transition:visibility .11s,transform .26s ease-out}
 .west .spread .flyleaf{transition-delay:.164s}
 .west .ticket{animation:bdStub .43s ease-out backwards .32s}
 @keyframes bdStub{from{opacity:0;translate:0 -7px}}
}
.west .controls,.west .bins{display:flex;justify-content:center;align-items:center;gap:.45em;border-radius:3em;padding:5px;background:#07172aea;box-shadow:0 5px 26px #09121c6e,0 0 0 1px #fff3}
.west button{display:flex;align-items:center;justify-content:center;font-weight:700;font-size:clamp(15px,1.86vh,20px);box-shadow:none;border:0;min-height:2.4em;padding:0 1em;gap:.5em;background:transparent;color:inherit;border-radius:2em;cursor:pointer;white-space:nowrap}
.west button:hover{background:#ffffff24}
.west button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.west button.act{background:var(--gold);color:var(--ink)}
.west button.act:hover{background:var(--paper)}
.west .controls b{font-size:clamp(14px,1.73vh,19px);font-variant-numeric:tabular-nums;min-width:2.34em;text-align:center}
.west .arrow{width:2.4em;padding:0;background:#ffffff0d}
.west .arrow svg{width:1.24em;height:1.24em}
.west button kbd{padding:.21em .42em;font-size:.78em;background:#08172824;border:0;color:inherit}
.west .tray{position:absolute;bottom:var(--gap);left:var(--gap);display:flex;flex-direction:column;align-items:start;gap:.7em;pointer-events:auto}
.west .bins button{min-height:2.26em}
.west button.inspect{background:#172b3be8;border:1px solid #ffebcc66;color:#fff2ce;gap:.7em}
.west button.inspect:hover{background:#264463}
.west .counter[inert],.west .tray[inert]{visibility:hidden}
.west .folio{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;pointer-events:auto;z-index:3;background:#071423de}
.west .folio canvas{width:min(95vw,105vh);height:auto;filter:drop-shadow(1px 10px 18px #0008)}
.west .folio .controls{color:white}
.west .bins button[aria-pressed=true]{background:var(--chip);color:#251912}
.west .trail{border:1px solid #f9dab556;background:linear-gradient(120deg,#18293bef,#091623ee);display:flex;align-items:center;gap:.84em;border-radius:1.05em;padding:.64em 1.07em .66em .68em;box-shadow:0 4px 21px #07142248}
.west .trail svg{width:2em;height:2em;rotate:-12deg;color:var(--gold)}
.west .trail>span{display:flex;flex-direction:column;text-align:left}
.west .trail small{font-size:.79em;color:#e2e6e9;font-weight:500}
.west .trail b{font:700 1em/1.2 Barlow}
.west .pocket{width:min(421px,36vw);box-shadow:0 15px 45px #050d1b8f;color:var(--brown);border-radius:2px;background:linear-gradient(103deg,#f4dfb9,#fff1d5 58%,#f9e7bc);padding:clamp(14px,2.8vh,30px);border:6px double #682a25}
.west .pocket>small,.west .pocket>b{font:bold .88em Barlow;text-transform:uppercase;letter-spacing:.11em;color:var(--red)}
.west .pocket h2{font:normal clamp(25px,3.7vh,42px)/1.06 Georgia,serif;margin:.2em 0}
.west .pocket p{font:500 clamp(15px,2.12vh,20px)/1.34 Barlow;margin:.65em 0}
.west .pocket .strip{display:grid;grid-template-columns:repeat(3,1fr);gap:.32em;margin:1.17em 0}
.west .strip span{padding:.61em .1em;border:1px dashed #79362999;text-align:center;font:normal clamp(12px,1.6vh,18px) Digits;color:#8a6b58;border-radius:2px}
.west .strip .found{color:#fff3c8;background:var(--red);outline:1px solid #8d4022;outline-offset:-2px;rotate:-2deg}
.west .pocket>canvas{width:100%;margin:.6em 0 .25em;box-shadow:1px 2px 9px #4c281777}
.west .pocket button{color:#fff;background:#243444;width:100%;margin-top:1em}
.west .pocket button:hover{background:var(--red)}
.west .pocket [data-sub]{background:none;color:var(--brown);font-size:.9em;margin:.3em 0 0}
.west .pocket [data-sub]:hover{color:var(--red);background:#933c2b1b}
.west .note{min-height:1.5em;font:600 clamp(15px,1.9vh,20px) Barlow;text-shadow:0 2px 6px #000;margin:0;text-align:center;max-width:90%}
.west .note:empty{display:none}
@media(max-aspect-ratio:1/1),(max-width:740px){
 #tabletop.west{justify-items:center;align-items:center;background:#09142177;padding:0}
 .west .counter{width:98vw;margin-top:-4vh}
 .west .stand{--width:min(45vw,32vh)}
 .west .leaf,.west .flyleaf{font-size:min(2.64vw,1.88vh)}
 .west .tray{left:50%;translate:-50% 0;bottom:max(10px,2vh);flex-direction:row;align-items:end}
 .west .trail{font-size:14px;padding:.61em}
 .west .trail svg,.west .trail small,.west kbd{display:none}
 .west .pocket{position:fixed;bottom:0;left:50%;translate:-50% 0;width:min(88vw,390px);max-height:72vh;overflow:auto;z-index:2}
 .west .bins button{font-size:14px;padding:0 .62em}
}
@media(max-height:580px) and (min-aspect-ratio:1/1){
 .west .counter{margin:4vh 0 0 auto;width:52vw;gap:1vh}
 .west .tray{left:2vw;translate:0;flex-direction:column;bottom:3vh;align-items:flex-start}
 .west .pocket{position:static;translate:0 0;max-height:85vh;overflow:auto;width:39vw;padding:10px}
 .west .stand{--width:min(23vw,31vh)}
 .west .leaf,.west .flyleaf{font-size:min(1.35vw,1.8vh)}
 .west button{font-size:13px;min-height:2rem;padding:0 .72em}
 .west .note{font-size:13px}
 .west .trail small,.west kbd{display:none}
}
`
