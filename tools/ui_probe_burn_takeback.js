// Probe (Grok Bot 2026-12-02): exercises Burn (flame -> tap card) and Take back through the real UI, carved theme, desktop layout.
const {spawn}=require('child_process');const fs=require('fs'),os=require('os'),path=require('path');
const out=process.argv[2];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const ud=fs.mkdtempSync(os.tmpdir()+'/sf-probe.');const PORT=9800+Math.floor(Math.random()*90);
 const ch=spawn('chromium',['--headless=new','--no-sandbox','--disable-gpu','--disable-extensions','--remote-debugging-port='+PORT,'--user-data-dir='+ud,'--window-size=1920,1080','about:blank'],{stdio:'ignore'});
 let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(200);try{tgt=(await (await fetch('http://127.0.0.1:'+PORT+'/json')).json()).find(t=>t.type==='page')}catch{}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};const errs=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}if(d.method==='Runtime.exceptionThrown'||(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error'))errs.push(JSON.stringify(d.params).slice(0,200))};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.result.value;
 const shot=async n=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'-'+n+'.png',Buffer.from(r.result.data,'base64'))};
 await send('Runtime.enable');await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'file://'+path.resolve(__dirname,'../game/index.html')+'?seed=2&theme=carved&desk=1'});await sleep(1800);
 await ev(`document.querySelector('[data-act=pick][data-f=ember]').click()`);await sleep(5600);
 const R={};const S=`(()=>{const S=window.__stonefang.state;return {turn:S.turn,phase:S.phase,amber:S.players[0].amber,hand:S.players[0].hand.map(c=>c.k),burned:S.players[0].burned.map(c=>c.k),play:S.players[0].play.map(c=>c.k),fang:S.players[0].fang,coach:document.querySelector('#coachT').innerText.slice(0,120)}})()`;
 R.start=await ev(S);
 const NOBURN=process.argv[3]==='noburn';
 R.flame=await ev(`!!document.querySelector('[data-act=flame]')`);
 if(!NOBURN){await ev(`document.querySelector('[data-act=flame]').click()`);await sleep(400);R.afterFlame=await ev(S);await shot('burn-armed');
 await ev(`document.querySelector('#hand [data-act=hd]').click()`);await sleep(600);R.afterBurn=await ev(S);await shot('burned');}
 await ev(`document.querySelector('#endTurn').click()`);await sleep(500);R.attackPhase=await ev(S);
 // take back: play a card then take it back
 R.hand=await ev(`document.querySelectorAll('#hand [data-act=hd]').length`);
 await ev(`document.querySelectorAll('#hand [data-act=hd]')[0]&&document.querySelectorAll('#hand [data-act=hd]')[0].click()`);await sleep(600);R.played=await ev(S);
 await ev(`document.querySelector('#play [data-act=pl]')&&document.querySelector('#play [data-act=pl]').click()`);await sleep(500);R.sheetBack=await ev(`!![...document.querySelectorAll('#sheetBtns [data-act=back]')].length`);await shot('takeback-sheet');
 await ev(`document.querySelector('#sheetBtns [data-act=back]')&&document.querySelector('#sheetBtns [data-act=back]').click()`);await sleep(500);R.afterBack=await ev(S);
 R.errs=errs;console.log(JSON.stringify(R,null,1));ws.close();ch.kill();fs.rmSync(ud,{recursive:true,force:true});process.exit(0)})();
