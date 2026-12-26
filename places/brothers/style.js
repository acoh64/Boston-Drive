export const style=`
#tabletop.marketStop{display:flex;align-items:center;padding:3vw;background:linear-gradient(90deg,#0d130f4d,transparent 50%)}
.marketStop .slip{pointer-events:auto;width:min(323px,35vw);max-height:calc(100dvh - 60px);overflow:auto;background:#fff9ed;color:#1b2823;padding:0;border-radius:7px;box-shadow:0 14px 36px #17221d47;font-size:16px;text-align:left;font-weight:500;text-shadow:none}
.marketStop .slip .cap{background:#1e3028;padding:19px 19px 16px;color:#fff9ed;border-bottom:5px solid #c1d864}
.marketStop .slip small{font-size:11px;color:#cfe57c;letter-spacing:1.5px;font-weight:800;display:block}
.marketStop .slip h2{font-family:Georgia,serif;color:inherit;margin:5px 0 0;font-size:clamp(22px,2.8vw,30px);line-height:1.12;letter-spacing:-.7px}
.marketStop .slip p{margin:12px 17px 9px;font-size:14px;line-height:1.32;color:#45504b}
.marketStop .slip button{width:100%;font:inherit;background:transparent;display:flex;gap:9px;align-items:center;text-align:left;justify-content:flex-start;padding:12px 16px;border:0;border-radius:0;color:#24312b;line-height:1.15;min-height:45px}
.marketStop .slip button:hover,.marketStop .slip button:focus-visible{background:#eceddc}
.marketStop .slip button[aria-pressed=true]{background:#deebbd}
.marketStop .slip kbd{background:#fff9ed;color:#354131;border:1px solid #cccaba;border-radius:5px;min-width:23px;margin:0;text-align:center;font-size:12px;padding:4px}
.marketStop .slip b{font-size:15px}
.marketStop .slip i{margin-left:auto;white-space:nowrap;font:600 13px ui-monospace,monospace}
.marketStop .slip .sum{display:flex;padding:14px 16px;margin-top:5px;gap:5px;border-top:1px dashed #938e7c;align-items:center}
.marketStop .slip .sum i{font-size:18px}
.marketStop .slip .primary{margin:0 12px 8px;width:calc(100% - 24px);background:#c7de6d;border-radius:5px}
.marketStop .slip .primary:hover,.marketStop .slip .primary:focus-visible{background:#aac35d}
.marketStop .slip footer{padding:6px 16px 13px;font-size:12px;color:#646554}
.marketStop .slip .lines{overflow:auto;max-height:clamp(84px,100dvh - 332px,36dvh);font-size:14px;padding:7px 0;list-style:none;margin:0}
.marketStop .slip .lines li{display:flex;gap:8px;padding:4px 16px}
.marketStop .slip .lines [aria-current]{background:#ecefda;font-weight:700}
.marketStop .slip .lines .scanned{color:#405d26}
@media(max-width:840px){.marketStop .slip{width:min(301px,48vw)}.marketStop .slip button{padding:8px 10px}}
@media(max-height:540px){.marketStop .slip .cap{padding:8px 15px}.marketStop .slip button{min-height:34px;padding:6px 11px}.marketStop .slip p{margin:7px 13px}}
`
