// Stonefang UI play-test (Grok Bot, 2026-12-02): COPY/extension of tools/ui_playtest.js. Does not touch game code.
// Plays one full game as the human through the real UI (clicks) with ?theme=carved, using a fixed "sensible human"
// strategy, and writes a JSON trace + screenshots.
// Usage: node tools/ui_playtest_carved.js <dino|ember|chrono> <seed> <outPrefix> [--level=normal|hard|easy] [--size=1280x800] [--theme=carved]
const {spawn}=require('child_process');const fs=require('fs');const path=require('path');const os=require('os');
const E=require('../game/engine.js');
const args=process.argv.slice(2);const pos=args.filter(a=>!a.startsWith('--'));
const opt=k=>{const a=args.find(x=>x.startsWith('--'+k+'='));return a?a.split('=')[1]:null};
const tribe=pos[0]||'ember', seed=pos[1]||'42', out=pos[2]||os.tmpdir()+'/stonefang-play';
const level=opt('level')||'normal', size=(opt('size')||'1280x800'), theme=opt('theme')||'carved';
const [W,H]=size.split('x').map(Number);
const visible=args.includes('--visible'), PACE=+(opt('pace')||0), WS=opt('ws')||'2', MON=opt('mon')||'HDMI-A-1';
const ud=fs.mkdtempSync(os.tmpdir()+'/sf-cdp.');
const PORT=9300+Math.floor(Math.random()*600);
const flags=visible?['--ozone-platform=wayland','--disable-extensions','--no-first-run','--no-default-browser-check','--password-store=basic','--disable-session-crashed-bubble','--remote-debugging-port='+PORT,'--user-data-dir='+ud,'about:blank']
 :['--headless=new','--no-sandbox','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--remote-debugging-port='+PORT,'--user-data-dir='+ud,'--window-size='+W+','+H,'about:blank'];
let ch;
if(visible){ // launch through Hyprland so the window opens on the chosen workspace (of the MSI monitor)
  process.env.HYPRLAND_INSTANCE_SIGNATURE=process.env.HYPRLAND_INSTANCE_SIGNATURE||require('child_process').execSync("command /usr/bin/ls -t /run/user/$(id -u)/hypr/ | head -1",{shell:'/bin/bash'}).toString().trim();
  process.env.WAYLAND_DISPLAY=process.env.WAYLAND_DISPLAY||'wayland-1';
  ch={kill(){try{require('child_process').spawnSync('pkill',['-f','user-data-dir='+ud])}catch{}}};
  require('child_process').spawnSync('hyprctl',['dispatch',"hl.dsp.exec_cmd('chromium "+flags.join(' ')+"', {workspace='"+(opt('ws')||'2')+"'})"]);
} else ch=spawn('chromium',flags,{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clean=()=>{try{ch.kill()}catch{};try{fs.rmSync(ud,{recursive:true,force:true})}catch{}};
process.on('exit',clean);process.on('SIGTERM',()=>{clean();process.exit(2)});
const C=E.CARDS, nm=k=>C[k].name;

/* ---------------- the human strategy (fixed for every game) ---------------- */
// Card worth in Strike-equivalents (own weights, so it is not just the Rival's brain).
function worth(S,k,me){
  const d=C[k],e=d.e,al=d.al||{},p=S.players[me];
  const lim=E.RULES.tribeLimits[p.tribe];
  let v=(e.fang||0)+(e.hoard?Math.ceil(Math.max(4,p.amber)/2):0)+(e.rally||0)*Math.min(2,lim.atk)*0.9+(e.sharpen||0)*1.0+(e.extra||0)*2.5+(e.more||0)*2+
    (e.gather||0)*1.0+(e.heal||0)*(p.hp<22?0.9:0.4)+(e.draw||0)*1.0+(e.rewind||0)*1.8;
  const a=(al.fang||0)+(al.rally||0)*1.6+(al.sharpen||0)+(al.extra||0)*2.5+(al.gather||0)+(al.heal||0)*0.4+(al.draw||0)+(al.rewind||0)*1.8;
  v+=0.6*a; if(d.swarm)v+=1.2; return v;
}
function deckCounts(p){const o=E.owned(p);return {n:o.length,atk:o.filter(c=>C[c.k].ty==='atk').length,act:o.filter(c=>C[c.k].ty==='act').length,o}}
function chooseBuy(S,me){
  const p=S.players[me],dc=deckCounts(p),lim=E.RULES.tribeLimits[p.tribe];let best=-1,bs=-1e9,topV=-1,topCost=0;
  p.market.forEach((m,i)=>{if(!m)return;const k=m.k,d=C[k];let v=worth(S,k,me);
    // composition: keep roughly 2 Attack cards per Action card, and don't stack Actions beyond what the tribe can play
    if(d.ty==='act'&&dc.act>=lim.act+1&&dc.act*1.6>=dc.atk)v*=0.55;
    if(d.ty==='atk'&&dc.atk>dc.act*3+3)v*=0.9;
    if(dc.o.filter(c=>c.k===k).length>=3)v*=0.7;
    if(v>topV){topV=v;topCost=d.cost}
    if(d.cost>p.amber)return; if(v>bs){bs=v;best=i}});
  // save for a much better card that is affordable next turn
  if(best>=0&&dc.n>=4&&topCost>p.amber&&p.amber+1>=topCost&&topV>bs*1.7)return -1;
  if(best>=0&&dc.n>=7){const avg=dc.o.reduce((a,c)=>a+worth(S,c.k,me),0)/dc.n; if(bs<avg*0.6)return -1}
  return best;
}
function chooseBurn(S,me){
  const p=S.players[me];if(!E.canBurn(S,me))return null;const dc=deckCounts(p);if(dc.n<9||p.amber<4)return null;
  const avg=dc.o.reduce((a,c)=>a+worth(S,c.k,me),0)/dc.n;let w=null,wv=1e9;
  p.hand.forEach(c=>{const v=worth(S,c.k,me);if(v<wv){wv=v;w=c}});
  return w&&wv<avg*0.5?w.id:null;
}
function actScore(S,me,c){const e=C[c.k].e,p=S.players[me],hp=p.hp;
  const atkInHand=p.hand.filter(x=>C[x.k].ty==='atk').length;
  return (e.more||0)*30+(e.draw||0)*12+(e.gather||0)*10+(e.extra||0)*(atkInHand>E.playsLeft(S,p,'atk')?14:3)+(e.rally||0)*(atkInHand?9:1)+(e.sharpen||0)*(atkInHand?8:1)+(e.heal||0)*(hp<24?7:2)+(e.rewind||0)*3;}
function atkScore(S,me,c){const d=C[c.k],e=d.e,p=S.players[me];let s=(e.fang||0)+(e.hoard?Math.ceil(p.amber/2):0);
  if(d.swarm){const first=!p.used['swarm:'+c.k];s=first?1+p.hand.filter(x=>x.k===c.k&&x.id!==c.id).length+0.8:50;}
  if(d.al&&p.play.concat(p.spent).some(m=>C[m.k].tribe===d.tribe))s+=1;return s;}
function decide(S,me){
  const p=S.players[me],ph=S.phase||'buy';
  if(S.pending)return {type:'rewind'};
  if(ph==='buy'){
    const b=chooseBurn(S,me);if(b!==null)return {type:'burn',card:b};
    if(E.canBuy(S,me)){const i=chooseBuy(S,me);if(i>=0)return {type:'buy',slot:i}}
    return {type:'next'};
  }
  let bi=-1,bs=-1e9;
  p.hand.forEach((c,i)=>{if(!E.cardPlayable(S,c))return;const s=ph==='action'?actScore(S,me,c):atkScore(S,me,c);if(s>bs){bs=s;bi=i}});
  if(bi>=0)return {type:'play',idx:bi};
  return {type:ph==='attack'?'end':'next'};
}
function chooseRewindCard(S,me){const opts=E.rewindOptions(S,me);let best=null,bs=-1e9;
  opts.forEach(c=>{const d=C[c.k];const s=(d.ty==='atk'?(d.e.fang||0)*2+(d.e.hoard?4:0):(d.e.draw||0)*3+(d.e.gather||0)*3+(d.e.rally||0)*4+(d.e.sharpen||0)*2+(d.e.more||0)*5)+(d.ty===(S.phase==='action'?'act':'atk')?5:0);if(s>bs){bs=s;best=c}});return best}

/* ---------------- CDP plumbing ---------------- */
(async()=>{
 let tgt;for(let i=0;i<60&&!tgt;i++){await sleep(200);try{tgt=(await (await fetch('http://127.0.0.1:'+PORT+'/json')).json()).find(t=>t.type==='page'&&t.url==='about:blank')}catch{}}
 const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={};const errs=[],netfail=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}
  if(d.method==='Runtime.exceptionThrown')errs.push('EXC '+JSON.stringify(d.params.exceptionDetails).slice(0,300));
  if(d.method==='Runtime.consoleAPICalled'&&['error','warning','assert'].includes(d.params.type))errs.push('CONSOLE '+d.params.type+' '+JSON.stringify(d.params.args.map(a=>a.value||a.description)).slice(0,300));
  if(d.method==='Log.entryAdded'&&['error','warning'].includes(d.params.entry.level))errs.push('LOG '+d.params.entry.level+' '+d.params.entry.text.slice(0,200)+' '+(d.params.entry.url||''));
  if(d.method==='Network.loadingFailed')netfail.push(d.params.errorText+' '+(d.params.requestId));
  if(d.method==='Network.responseReceived'&&d.params.response.status>=400)netfail.push('HTTP '+d.params.response.status+' '+d.params.response.url);};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.result&&r.result.exceptionDetails)errs.push('EVALERR '+e.slice(0,60)+' '+JSON.stringify(r.result.exceptionDetails).slice(0,200));return r.result.result&&r.result.result.value};
 const shots=[];const {spawnSync}=require('child_process');const monShot=name=>{if(!visible)return;const f=out+'-'+name+'-monitor.png';const r=spawnSync('grim',['-o',MON,f]);if(r.status===0)shots.push(f)};
 const pace=async(ms)=>{if(PACE)await sleep(Math.round(ms*PACE))};const shot=async(name)=>{const f=out+'-'+name+'.png';const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'));shots.push(f);monShot(name)};
 await send('Runtime.enable');await send('Log.enable');await send('Page.enable');await send('Network.enable');
 if(!visible)await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:W<700});
 if(visible){try{const w=await send('Browser.getWindowForTarget');await send('Browser.setWindowBounds',{windowId:w.result.windowId,bounds:{windowState:'fullscreen'}})}catch(e){errs.push('fullscreen fail '+e)}await sleep(1500)}
 const url='file://'+path.resolve(__dirname,'../game/index.html')+'?seed='+seed+(theme!=='none'?'&theme='+theme:'');
 await send('Page.navigate',{url});await sleep(2000);
 const info={url,viewport:visible?await ev(`innerWidth+'x'+innerHeight+' dpr'+devicePixelRatio`):size,visible,level,desk:await ev(`document.documentElement.classList.contains('desk')`),themeClass:await ev(`document.documentElement.className`),
   carvedSheet:await ev(`[...document.styleSheets].some(s=>/themes\\/carved\\.css/.test(s.href||''))`),
   pickerTribes:await ev(`[...document.querySelectorAll('#picks [data-act=pick]')].map(e=>e.dataset.f)`),
   neutralInPicker:await ev(`!!document.querySelector('#picks [data-f=neutral]')`)};
 const audit0=await domAudit();
 await shot('start');
 if(level!=='normal'){await ev(`document.querySelector('[data-act=lvl][data-l=${level}]').click()`);await sleep(200)}
 // instrument the engine (test-side only): log every engine call the UI makes, both seats
 await ev(`(()=>{const E=window.__stonefang.engine;window.__log=[];
  for(const fn of ['play','playAll','buy','burnCard','endTurn','nextPhase','chooseRewind','unplay','aiStep']){const o=E[fn];E[fn]=function(){const st=arguments[0];const r=o.apply(this,arguments);
   try{window.__log.push({fn,a:[...arguments].slice(1),turn:st.turn,round:st.round,tc:st.turnCount,ok:r.ok,err:r.error,ev:r.events,act:r.action,hp:st.players.map(p=>p.hp),amber:st.players.map(p=>p.amber)})}catch(e){}return r}}})()`);
 async function domAudit(){return await ev(`(()=>{const out={imgs:[],ovf:[],off:[],bg:[]};const vw=innerWidth,vh=innerHeight;
  document.querySelectorAll('img').forEach(i=>{if(!i.complete||i.naturalWidth===0)out.imgs.push((i.getAttribute('src')||'').slice(-70))});
  document.querySelectorAll('body *').forEach(e=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;
   let hid=false;for(let a=e;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(s.display==='none'||s.visibility==='hidden'||(+s.opacity===0)){hid=true;break}}if(hid)return;
   const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
   const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
   if(own&&e.clientWidth&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)&&cs.overflow!=='visible'){out.ovf.push((e.tagName.toLowerCase()+'.'+(e.className&&e.className.baseVal===undefined?e.className:'')).slice(0,40)+' "'+e.textContent.trim().slice(0,30)+'" '+e.scrollWidth+'/'+e.clientWidth+'x'+e.scrollHeight+'/'+e.clientHeight)}
   if(own&&(r.right>vw+2||r.left<-2||r.bottom>vh+2))out.off.push((e.tagName.toLowerCase()+'.'+(typeof e.className==='string'?e.className:'')).slice(0,40)+' "'+e.textContent.trim().slice(0,30)+'" '+Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.right)+','+Math.round(r.bottom));
   const bi=cs.backgroundImage;if(bi&&bi!=='none'&&/url\\(/.test(bi)){}
  });return out})()`)}
 const audits={};const auditSeen=new Set();const auditAdd=async(label)=>{const a=await domAudit();if(!a)return;for(const k of ['imgs','ovf','off'])for(const s of a[k]){const key=k+'|'+s.replace(/ \d+\/\d+x\d+\/\d+$/,'').replace(/ -?\d+,-?\d+,-?\d+,-?\d+$/,'');if(!auditSeen.has(key)){auditSeen.add(key);(audits[label]=audits[label]||[]).push(k+': '+s)}}};
 await auditAdd('start');
 await ev(`document.querySelector('[data-act=pick][data-f=${tribe}]').click()`);
 await sleep(500);await shot('coin');
 let steps=0,flags={mid:false,sheet:false,rival:false},stall=0,lastKey='',rivalSteps=0,end=null,over=false,notes=[],clicks={fail:0};
 const T0=Date.now();
 while(steps++<6000&&Date.now()-T0<20*60*1000){
  await sleep(220);
  const st=await ev(`(()=>{const w=window.__stonefang,S=w.state;const vis=s=>{const e=document.querySelector(s);return !!e&&e.classList.contains('show')};
   return {S:JSON.parse(JSON.stringify(S)),coin:vis('#coin'),purge:vis('#purge'),sheet:vis('#sheet'),end:vis('#end'),et:!document.querySelector('#poolF').disabled,flash:!!document.querySelector('#play .flashlbl')}})()`);
  if(!st||!st.S){notes.push('no state');continue}
  const S=st.S;
  if(S.over&&!over){over=true;await sleep(350);await shot('final-board');await auditAdd('final-board');}
  if(st.end||(S.over&&over)){await sleep(1500);end=await ev(`({t:document.querySelector('#endT').textContent,s:document.querySelector('#endS').innerText,cls:document.querySelector('#endT').className})`);await shot('end');await auditAdd('end');break}
  if(st.coin){await ev(`document.querySelector('#coin').click()`);continue}
  if(st.purge){const c=chooseRewindCard(S,0);const r=await ev(`(()=>{const el=[...document.querySelectorAll('#purgeOpts [data-act=rewind]')];const ids=${JSON.stringify(E.rewindOptions(S,0).filter(x=>x.k===(chooseRewindCard(S,0)||{}).k).map(x=>x.id))};const t=el.find(e=>ids.includes(+e.dataset.id))||el[0];if(!t)return 'none';t.click();return t.dataset.id})()`);if(r==='none')notes.push('purge shown but no options');continue}
  if(S.turn!==0){
   if(!flags.rival&&st.flash&&S.round>=3){flags.rival=true;await shot('rival-buy')}
   if(++rivalSteps>200){notes.push('STALL rival turn');await shot('stall');break}continue}
  rivalSteps=0;
  const key=JSON.stringify([S.turnCount,S.phase,S.players[0].hand.map(c=>c.id),S.players[0].play.length,S.players[0].amber,S.pending]);
  if(key===lastKey){if(++stall>25){notes.push('STALL human turn '+key);await shot('stall');break}}else{stall=0;lastKey=key}
  if(!st.et||S.pending){continue}
  if(st.sheet){await ev(`document.querySelector('[data-act=close]').click()`);continue}
  if(S.phase==='buy'&&!flags.sheet&&S.round>=3){flags.sheet=true;
    await sleep(1800);const slot=S.players[0].market.findIndex(m=>m);await ev(`document.querySelector('[data-act=mk][data-i="${slot}"]').click()`);await sleep(700);await shot('sheet');await auditAdd('sheet');await ev(`document.querySelector('[data-act=close]').click()`);await sleep(300);continue}
  if(S.phase==='buy'&&!flags.mid&&S.round>=5){flags.mid=true;await sleep(2200);await shot('mid');await auditAdd('mid')}
  else if(S.phase==='buy'&&S.round%2===0&&!auditSeen.has('r'+S.round)){auditSeen.add('r'+S.round);await auditAdd('r'+S.round)}
  const d=decide(S,0);
  let res;
  if(d.type==='buy'){res=await ev(`(()=>{const b=document.querySelector('[data-act=mk][data-i="${d.slot}"]');if(!b)return 'nomk';b.click();const btn=document.querySelector('#sheetBtns [data-act=buy]');if(!btn||btn.disabled){document.querySelector('[data-act=close]').click();return 'nobuybtn'}btn.click();return 'ok'})()`);await sleep(350);await pace(2500)}
  else if(d.type==='burn'){res=await ev(`(()=>{const f=document.querySelector('[data-act=flame]');if(!f)return 'noflame';f.click();const h=document.querySelector('#hand [data-act=hd][data-id="${d.card}"]');if(!h)return 'nohand';h.click();return 'ok'})()`);await sleep(350);await pace(2500)}
  else if(d.type==='play'){const cid=S.players[0].hand[d.idx].id;res=await ev(`(()=>{const h=document.querySelector('#hand [data-act=hd][data-id="${cid}"]');if(!h)return 'nohand';h.click();return 'ok'})()`);await sleep(300);await pace(1800)}
  else {res=await ev(`document.querySelector('#poolF').click()||'ok'`);await sleep(250);await pace(2200)}
  if(res!=='ok'&&res!==undefined&&res!==null){clicks.fail++;notes.push('click '+d.type+' -> '+res+' r'+S.round+' ph '+S.phase)}
 }
 // final collection
 const log=await ev(`JSON.stringify(window.__log)`);const fin=await ev(`JSON.stringify((()=>{const S=window.__stonefang.state;return {seed:S.seed,round:S.round,turnCount:S.turnCount,first:S.first,over:S.over,result:S.result,level:S.level,players:S.players.map(p=>({tribe:p.tribe,hp:p.hp,amber:p.amber,burned:p.burned.map(c=>c.k),owned:p.deck.concat(p.hand,p.discard,p.play).map(c=>c.k),level:p.level}))}})())`);
 const appErrs=await ev('window.__stonefangErrors||[]');
 const result={tribe,seed:+seed,info,end,final:JSON.parse(fin),log:JSON.parse(log||'[]'),errs,netfail,appErrs,notes,audits,shots,clicks,wallSec:Math.round((Date.now()-T0)/1000)};
 fs.writeFileSync(out+'.json',JSON.stringify(result));
 console.log(JSON.stringify({tribe,seed,end:end&&end.t,hp:result.final.players.map(p=>p.hp),round:result.final.round,errs:errs.length,net:netfail.length,notes:notes.length,sec:result.wallSec}));
 ws.close();ch.kill();process.exit(0);
})().catch(e=>{console.error('DRIVER FAIL',e);clean();process.exit(1)});
