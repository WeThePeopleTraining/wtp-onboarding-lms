const {chromium}=require('playwright');const fs=require('fs');
const out='/mnt/project-files/brand-kit/logos/monogram/png/';
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const f of fs.readdirSync('svg')){const n=f.replace('.svg','');
 for(const W of [4000,1200]){
  const s=fs.readFileSync('svg/'+f,'utf8');const vb=s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);const H=Math.round(W*vb[3]/vb[2]);
  await p.setViewportSize({width:W,height:H});
  await p.setContent(`<style>body{margin:0;background:transparent}svg{width:${W}px;height:${H}px;display:block}</style>${s}`);
  await p.screenshot({path:`${out}${n}-${W}px.png`,omitBackground:true});}}
// square icons + lockups
const gold=fs.readFileSync('svg/wtp-monogram-gold.svg','utf8').replace(/<\?xml[^>]*>/,'');
const navy=fs.readFileSync('svg/wtp-monogram-navy.svg','utf8').replace(/<\?xml[^>]*>/,'');
const font=`@font-face{font-family:G;src:url(data:font/ttf;base64,${fs.readFileSync('gelasio3.ttf').toString('base64')})}`;
const sq=(bg,m)=>`<div id=t style="width:1000px;height:1000px;background:${bg};display:flex;align-items:center;justify-content:center">${m.replace('<svg','<svg style="width:760px"')}</div>`;
const lock=(m,nc,sc)=>`<div id=t style="display:inline-flex;flex-direction:column;align-items:center;padding:40px">${m.replace('<svg','<svg style="width:900px"')}<div style="font-family:G;font-size:120px;color:${nc};margin-top:50px;letter-spacing:-1px">We The People</div><div style="font-family:Inter;font-weight:600;font-size:34px;letter-spacing:14px;color:${sc};margin-top:18px">ADVISOR GROUP</div></div>`;
const extra={'wtp-monogram-icon-square-navy':sq('#13243A',gold),'wtp-monogram-icon-square-cream':sq('#F7F5F0',navy),'wtp-lockup-stacked-gold-white':lock(gold,'#FFFFFF','#C6A15B'),'wtp-lockup-stacked-navy':lock(navy,'#13243A','#92713B')};
await p.setViewportSize({width:1200,height:1200});
for(const [n,h] of Object.entries(extra)){await p.setContent(`<style>${font}body{margin:0;background:transparent}</style>${h}`);await p.evaluate(()=>document.fonts.ready);await (await p.$('#t')).screenshot({path:out+n+'.png',omitBackground:true});}
await b.close();})();
