// Owned by the activity layer. The venue HUD clears both UI and styles on exit.
const style=`
.aqView{position:absolute;inset:0;pointer-events:auto;touch-action:none;user-select:none;color:#effffb;--surf:#75efe0;--ink:#051a2c;--pad:clamp(12px,2vw,32px);background:linear-gradient(#02132db0,transparent 25%,transparent 63%,#02172fd9)}
.aqView,.aqView *{box-sizing:border-box}
.aqTitle{position:absolute;left:var(--pad);top:var(--pad);text-shadow:0 2px 12px #03182d}
.aqView small{font:bold clamp(10px,1.4vw,13px) Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--surf)}
.aqView h2{font:normal clamp(24px,2.65vw,41px)/1.1 Digits,Arial,sans-serif;margin:.18em 0}
.aqView p{max-width:min(66vw,520px);font-size:clamp(15px,1.74vw,20px);line-height:1.3;margin:8px 0;text-shadow:1px 1px 3px #02152a}
.aqShots,.aqButtons{display:flex;align-items:center;justify-content:center;gap:8px}
.aqShots{position:absolute;bottom:var(--pad);left:var(--pad)}
.aqShots span,.aqHint{display:flex;align-items:center;gap:7px;font-weight:700;background:#061d30de;border:1px solid #a9eaff4f;border-radius:24px;white-space:nowrap;padding:7px 13px 7px 8px}
.aqShots b{width:24px;height:24px;border:1px solid #98cdda;color:#c5e7eb;font:normal 13px Digits,Arial,sans-serif;text-align:center;line-height:22px;border-radius:50%}
.aqShots .aqGot{border-color:var(--surf);color:var(--surf)}
.aqShots .aqGot b{color:var(--ink);background:var(--surf);font-weight:bold}
.aqFocus{position:absolute;left:50%;top:50%;translate:-50% -50%;width:28vmin;height:23.7vmin;filter:drop-shadow(0 0 4px #001226)}
.aqFocus i{position:absolute;top:0;left:0;width:18%;height:22%;border:solid;border-width:3px 0 0 3px;border-radius:8px 0 0 0}
.aqFocus i:nth-child(2){left:auto;right:0;transform:scaleX(-1)}
.aqFocus i:nth-child(3){top:auto;bottom:0;transform:scaleY(-1)}
.aqFocus i:nth-child(4){top:auto;left:auto;right:0;bottom:0;transform:scale(-1)}
.aqFocus b{position:absolute;left:50%;top:50%;translate:-50% -50%;width:7px;height:7px;border-radius:50%;border:1.5px solid}
.aqReady .aqFocus{color:#94ffbd}
.aqControls{position:absolute;bottom:var(--pad);right:var(--pad);display:grid;justify-items:center;gap:9px}
.aqHint{font-size:clamp(14px,1.53vw,17px);padding:7px 16px}
.aqReady .aqHint{color:#94ffbd;border-color:#94ffbd}
.aqTip{font-size:14px;color:#d0e2f3;text-shadow:0 2px 2px #00101e}
.aqButtons button{height:42px;min-width:42px;padding:0 11px;border-radius:22px;background:#0a263c;border:1px solid #d2e9fe88;color:white;font-size:17px;cursor:pointer}
.aqButtons .aqMain{background:var(--surf);color:var(--ink);padding:0 18px;font-weight:bold}
.aqButtons button:hover{background:#f4eccb;color:#091731}
.aqButtons kbd{color:inherit;font-size:12px;padding:2px 5px;border:1px solid #18324855}
.aqButtons span{text-align:center;color:#fff;min-width:42px;font:bold 16px Arial,sans-serif;text-shadow:0 1px 4px #000}
.aqFinish{position:absolute;inset:0;display:grid;place-items:center;background:#041321bf;text-align:center}
.aqFinish[hidden],.aqDone :is(.aqTitle,.aqFocus,.aqShots,.aqControls){display:none}
.aqFinish>div{margin-top:38px;padding:18px;background:#102e42;border-radius:14px;border:1px solid #539bad}
.aqFinish canvas{width:min(82vw,121vh,780px);height:auto;display:block;margin:16px 0}
.aqFinish p{font-size:15px;max-width:min(80vw,115vh,750px);margin:0 auto 12px}
@media(max-width:900px){
 .aqControls{right:auto;left:50%;translate:-50% 0;white-space:nowrap;gap:6px}
 .aqShots{bottom:auto;left:50%;top:calc(var(--pad) + 129px);translate:-50% 0}
 .aqShots span{font-size:13px;padding:5px 9px 5px 5px;gap:5px}
 .aqView p{max-width:92vw}
 .aqTitle h2,.aqTitle small{max-width:calc(100vw - 159px);display:block}
}
@media(max-width:495px),(max-height:565px){
 .aqView h2{font-size:21px;max-width:58vw}
 .aqTitle small,.aqTip,.aqButtons kbd{display:none}
 .aqShots{gap:4px;top:calc(var(--pad) + 123px)}
 .aqShots span{font-size:12px}
 .aqShots b{font-size:11px;width:18px;height:18px;line-height:16px}
 .aqView p{font-size:14px;margin-top:21px}
 .aqFinish h2{margin:0 auto}
 .aqFinish canvas{width:min(84vw,99vh,560px);margin:10px 0}
 .aqFinish>div{padding:10px}
}
@media(max-height:565px){
 .aqTitle{max-width:43vw}
 .aqView p{max-width:44vw;margin-top:5px}
 .aqControls{left:auto;right:var(--pad);translate:0}
 .aqShots{top:auto;bottom:var(--pad);left:var(--pad);translate:0;align-items:start;flex-direction:column}
 .aqHint{padding:4px 9px}
 .aqFinish p{font-size:13px;max-width:min(80vw,86vh)}
 .aqFinish canvas{width:min(80vw,74vh)}
}
`
export function overlay(v,title,sub,content){
 const root=document.createElement('section')
 root.className='aqView'
 root.innerHTML='<style>'+style+'</style><div class="aqTitle"><small>'+sub+'</small><h2>'+title+'</h2><p aria-live="polite"></p></div>'+content
 v.ui.layer.append(root)
 const find=s=>root.querySelector(s),info=find('p')
 return {root,find,message(text){if(text!==info.textContent)info.textContent=text}}
}
