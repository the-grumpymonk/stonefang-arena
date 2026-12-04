// Layout probe (Grok Bot 2026-12-02): loads game/index.html?theme=carved at several viewport sizes in headless Chromium, screenshots start/board/card-sheet, reports scroll + overflow.
// Usage: node tools/ui_probe_sizes.js <outDir> [WxH ...]
const {spawn}=require('child_process');const fs=require('fs');const os=require('os');const path=require('path');
const outDir=process.argv[2];const sizes=process.argv.slice(3).length?process.argv.slice(3):['1920x1080','1896x960','1366x768','1024x560','430x900'];
fs.mkdirSync(outDir,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{for(const sz of sizes){const [W,H]=sz.split('x').map(Number);const ud=fs.mkdtempSync(os.tmpdir()+'/sf-probe.');const PORT=9900+Math.floor(Math.random()*90);
 const ch=spawn('chromium',['--headless=new','--no-sandbox','--disable-gpu','--disable-extensions','--password-store=basic','--remote-debugging-port='+PORT,'--user-data-dir='+ud,'--window-size='+W+','+H,'about:blank'],{stdio:'ignore'});
 let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(200);try{tgt=(await (await fetch('http://127.0.0.1:'+PORT+'/json')).json()).find(t=>t.type==='page')}catch{}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.result.value;
 const shot=async n=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(outDir,sz+'-'+n+'.png'),Buffer.from(r.data||r.result.data,'base64'))};
 await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:W<700});
 await send('Page.navigate',{url:'file://'+path.resolve(__dirname,'../game/index.html')+'?seed=2&theme=carved'+(W>=700?'&desk=1':'')});await sleep(1800);
 const rep={size:sz};
 rep.start=await ev(`(()=>{const s=document.querySelector('#start');const cs=getComputedStyle(s);const r=document.querySelector('#rules').getBoundingClientRect();return {desk:document.documentElement.classList.contains('desk'),startScroll:s.scrollHeight+'/'+s.clientHeight,overflowY:cs.overflowY,docScroll:document.documentElement.scrollHeight+'/'+innerHeight,rulesBottom:Math.round(r.bottom),vh:innerHeight}})()`);
 await shot('start');
 // scroll start screen to the bottom and shoot
 await ev(`(()=>{const s=document.querySelector('#start');s.scrollTop=s.scrollHeight;window.scrollTo(0,document.body.scrollHeight)})()`);await sleep(300);await shot('start-scrolled');
 await ev(`window.scrollTo(0,0);document.querySelector('#start').scrollTop=0;document.querySelector('[data-act=pick][data-f=dino]').click()`);await sleep(5600);await shot('board');
 rep.board=await ev(`(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};return {vh:innerHeight,vw:innerWidth,docScroll:document.documentElement.scrollHeight+'/'+innerHeight,endTurn:q('#endTurn'),hand:q('#hand'),opp:q('#opp'),me:q('#me'),field:q('#field'),coach:q('#coach'),rootZ:getComputedStyle(document.documentElement).getPropertyValue('--z')}})()`);
 await sleep(1500);
 await ev(`document.querySelector('[data-act=mk]')&&document.querySelector('[data-act=mk]').click()`);await sleep(800);await shot('sheet');
 rep.sheet=await ev(`(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};return {sheet:q('#sheetCard'),btns:q('#sheetBtns'),vh:innerHeight}})()`);
 console.log(JSON.stringify(rep));ws.close();ch.kill();fs.rmSync(ud,{recursive:true,force:true});}
process.exit(0)})();
