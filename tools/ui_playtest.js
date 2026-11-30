// Headless UI play-test (GrokBot): plays a full human-vs-AI game through the real UI via Chromium DevTools; reports console errors.
// Usage: node tools/ui_playtest.js <dino|ember|chrono> <seed> <outPrefix>   (needs chromium; no npm deps)
const {spawn}=require('child_process');const fs=require('fs');
const tribe=process.argv[2]||'ember', seed=process.argv[3]||'42', out=process.argv[4]||require('os').tmpdir()+'/stonefang-play';
const ud=fs.mkdtempSync(require('os').tmpdir()+'/sf-cdp.');
const PORT=9300+Math.floor(Math.random()*600);
const ch=spawn('chromium',['--headless=new','--no-sandbox','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--remote-debugging-port='+PORT,'--user-data-dir='+ud,'--window-size=430,900','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clean=()=>{try{ch.kill()}catch{};try{fs.rmSync(ud,{recursive:true,force:true})}catch{}};
process.on('exit',clean);
process.on('SIGTERM',()=>{clean();process.exit(2)});
(async()=>{
 let tgt;for(let i=0;i<50&&!tgt;i++){await sleep(200);try{tgt=(await (await fetch('http://127.0.0.1:'+PORT+'/json')).json()).find(t=>t.type==='page')}catch{}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={};const errs=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}
  if(d.method==='Runtime.exceptionThrown')errs.push('EXC '+JSON.stringify(d.params.exceptionDetails).slice(0,300));
  if(d.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(d.params.type))errs.push('CONSOLE '+d.params.type+' '+JSON.stringify(d.params.args.map(a=>a.value||a.description)).slice(0,300));
  if(d.method==='Log.entryAdded'&&d.params.entry.level==='error')errs.push('LOG '+d.params.entry.text.slice(0,300));};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result.result&&r.result.result.value};
 const shot=async f=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'))};
 await send('Runtime.enable');await send('Log.enable');await send('Page.enable');
 await send('Page.navigate',{url:'file://'+require('path').resolve(__dirname,'../game/index.html')+'?seed='+seed});await sleep(1500);
 await ev(`document.querySelector('[data-act=pick][data-f=${tribe}]').click()`);
 let steps=0,shotMid=false,log=[],rivalSteps=0;
 while(steps++<3000){
  await sleep(250);
  const st=await ev(`(()=>{const S=window.__stonefang.state;const vis=s=>document.querySelector(s).classList.contains('show');
   return {over:S.over,turn:S.turn,round:S.round,pending:!!S.pending,coin:vis('#coin'),purge:vis('#purge'),sheet:vis('#sheet'),end:vis('#end'),
    pa:S.turn===0&&!S.pending&&S.players[0].hand.some(c=>window.__stonefang.engine.cardPlayable(S,c)),et:!document.querySelector('#endTurn').disabled,hand:S.players[0].hand.length,amber:S.players[0].amber,hp:S.players.map(p=>p.hp),
    imgs:[...document.querySelectorAll('img')].map(i=>i.complete&&i.naturalWidth>0)}})()`);
  if(st.end||st.over){await sleep(4000);log.push(JSON.stringify(await ev(`({end:document.querySelector("#end").classList.contains("show"),t:document.querySelector("#endT").textContent,s:document.querySelector("#endS").textContent})`)));log.push('END '+JSON.stringify(st));break}
  if(st.coin){await ev(`document.querySelector('#coin').click()`);continue}
  if(st.purge){await ev(`document.querySelector('#purgeOpts [data-act=rewind]').click()`);log.push('purge r'+st.round);continue}
  if(st.turn!==0){if(++rivalSteps>80){log.push('STALL rival turn '+JSON.stringify(st).slice(0,200));log.push('ERRS '+JSON.stringify(await ev('window.__stonefangErrors||[]')));break}continue}
  rivalSteps=0;
  if(!shotMid&&st.round>=4){await shot(out+'-mid.png');shotMid=true;log.push('mid '+JSON.stringify(st))}
  if(st.hand>0&&st.pa){await ev(`(()=>{const S=window.__stonefang.state,E=window.__stonefang.engine;const i=S.players[0].hand.findIndex(c=>E.cardPlayable(S,c));document.querySelector('#hand [data-act=hd][data-i="'+i+'"]').click()})()`);continue}
  // buy: most expensive affordable market card, else the signature card, else end
  const b=await ev(`(()=>{const S=window.__stonefang.state,E=window.__stonefang.engine;if(!E.canBuy(S,0))return false;const a=S.players[0].amber;let best=-2,bc=-1;
    S.players[0].market.forEach((m,i)=>{if(m&&E.CARDS[m.k].cost<=a&&E.CARDS[m.k].cost>bc){bc=E.CARDS[m.k].cost;best=i}});
    if(best<0&&a>=E.RULES.sigCost)best=-1; if(best===-2)return false;
    document.querySelector('[data-act=mk][data-i="'+best+'"]').click();const btn=document.querySelector('#sheetBtns [data-act=buy]');if(!btn||btn.disabled){document.querySelector('[data-act=close]').click();return false}btn.click();return true})()`);
  if(b){continue}
  if(st.et){await ev(`document.querySelector('#endTurn').click()`)}
 }
 await shot(out+'-end.png');
 console.log(log.join('\n'));console.log('steps',steps,'errors',errs.length);errs.slice(0,10).forEach(e=>console.log(e));
 ws.close();ch.kill();process.exit(0);
})().catch(e=>{console.error('DRIVER FAIL',e);ch.kill();process.exit(1)});
