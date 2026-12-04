// Analyze JSON traces from tools/ui_playtest_carved.js. Usage: node tools/playtest_analyze.js <dir> [--md]
const fs=require('fs'),path=require('path');const E=require('../game/engine.js');const C=E.CARDS,N=k=>C[k].name,TN={dino:'Thunderclaw',ember:'Emberkin',chrono:'Chrononauts'};
const dir=process.argv[2];const files=fs.readdirSync(dir).filter(f=>/^(dino|ember|chrono)-\d+\.json$/.test(f)).sort();
const inc=(o,k,n=1)=>{o[k]=(o[k]||0)+n};
const games=files.map(f=>{const r=JSON.parse(fs.readFileSync(path.join(dir,f)));const L=r.log,fin=r.final;
 const g={file:f,tribe:r.tribe,seed:r.seed,opp:fin.players[1].tribe,first:fin.first===0?'me':'rival',winner:fin.result.draw?'draw':fin.result.winner===0?'win':'loss',hp:fin.players.map(p=>p.hp),round:fin.round,turns:fin.turnCount,
  buys:[[],[]],plays:[{},{}],strike:[{},{}],amber:[{gather:0,income:0,lost:0,spent:0,burn:0},{gather:0,income:0,lost:0,spent:0,burn:0}],ally:[0,0],rewinds:[0,0],dmgDealt:[[],[]],zero:[0,0],meteor:[0,0],shortDraw:[0,0],burns:[0,0],heal:[0,0],
  errs:r.errs.length,net:r.netfail.length,appErrs:r.appErrs.length,notes:r.notes,wall:r.wallSec,owned:fin.players.map(p=>p.owned),trace:[]};
 const src=[null,null];let curTurn=null;
 L.forEach(l=>{(l.ev||[]).forEach(e=>{const w=e.who;
  if(e.t==='play'){inc(g.plays[w],e.card.k);src[w]=e.card.k}
  if(e.t==='ally'){g.ally[w]++;src[w]='ally:'+e.card.k}
  if(e.t==='fang'){const key=e.buff?'buff:'+e.buff:e.hoard?'hoard':(e.ally?'ally:'+src[w].replace('ally:',''):src[w]);inc(g.strike[w],key,e.n)}
  if(e.t==='buy'){g.buys[w].push([l.round,e.card.k]);g.amber[w].spent+=C[e.card.k].cost}
  if(e.t==='burnCard'){g.burns[w]++;g.amber[w].burn++;g.amber[w].spent++}
  if(e.t==='gems'){g.amber[w].income+=e.n;g.amber[w].lost+=e.lost||0}
  if(e.t==='gather'){g.amber[w].gather+=e.n;g.amber[w].lost+=e.lost||0}
  if(e.t==='rewind')g.rewinds[w]++;
  if(e.t==='draw'&&e.n<e.want)g.shortDraw[w]++;
  if(e.t==='heal')g.heal[w]+=e.n;
  if(e.t==='damage'&&e.src==='meteor')g.meteor[w]+=e.n;
 });
 const attacker=l.fn==='endTurn'?l.a[0]:(l.fn==='aiStep'&&l.act&&l.act.type==='end'?l.act.who:null);
 if(attacker!==null){const d=(l.ev||[]).filter(e=>e.t==='damage'&&e.src==='fang').reduce((a,e)=>a+e.n,0);g.dmgDealt[attacker].push(d);if(!d)g.zero[attacker]++;
   g.trace.push(`R${l.round} ${attacker===0?'YOU':'RIV'} dealt ${d}  hp ${l.hp.join('/')} amber ${l.amber.join('/')}`)}
 if(l.fn==='buy'||(l.fn==='aiStep'&&l.act&&l.act.type==='buy')){const e=l.ev.find(e=>e.t==='buy');g.trace.push(`R${l.round} ${e.who===0?'YOU':'RIV'} buy ${N(e.card.k)} (${C[e.card.k].cost})`)}
 if(l.fn==='play'||(l.fn==='aiStep'&&l.act&&l.act.type==='play')){const e=l.ev.find(e=>e.t==='play');if(e)g.trace.push(`R${l.round} ${e.who===0?'YOU':'RIV'} play ${N(e.card.k)}${l.ev.some(x=>x.t==='ally')?' [ally]':''}`)}
 if(l.fn==='burnCard'||(l.fn==='aiStep'&&l.act&&l.act.type==='burn'))g.trace.push(`R${l.round} burn`);
 });
 g.minHp=Math.min(...L.map(l=>l.hp[0]));g.total=g.dmgDealt.map(a=>a.reduce((x,y)=>x+y,0));return g});
fs.mkdirSync(path.join(dir,'traces'),{recursive:true});games.forEach(g=>fs.writeFileSync(path.join(dir,'traces',g.file.replace('.json','.txt')),`${TN[g.tribe]} seed ${g.seed} vs ${TN[g.opp]} (${g.first} first): ${g.winner} hp ${g.hp.join('/')} round ${g.round}\nyou own: ${g.owned[0].map(N).join(', ')}\nrival own: ${g.owned[1].map(N).join(', ')}\n`+g.trace.join('\n')+'\n'));
fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(games,null,1));
// console tables
console.log('tribe seed vs first result hp rounds | dealt you/riv | zeroStrike you/riv | meteor you/riv | wall s | errs');
games.forEach(g=>console.log(TN[g.tribe].padEnd(11),String(g.seed).padStart(2),TN[g.opp].padEnd(11),g.first.padEnd(5),g.winner.padEnd(4),g.hp.join('/').padEnd(7),String(g.round).padStart(2),'|',g.total.join('/').padEnd(7),'|',g.zero.join('/'),'|',g.meteor.join('/'),'|',g.wall,'|',g.errs+g.net+g.appErrs,g.notes.length?JSON.stringify(g.notes):''));
for(const t of ['dino','ember','chrono']){const gs=games.filter(g=>g.tribe===t);if(!gs.length)continue;const w=gs.filter(g=>g.winner==='win').length;
 const agg=(f)=>{const o={};gs.forEach(g=>f(g,o));return o};
 const buys=agg((g,o)=>g.buys[0].forEach(b=>inc(o,N(b[1])))),plays=agg((g,o)=>Object.entries(g.plays[0]).forEach(([k,n])=>inc(o,N(k),n))),st=agg((g,o)=>Object.entries(g.strike[0]).forEach(([k,n])=>inc(o,k.replace(/^(ally:|buff:)?(.*)$/,(m,p,k2)=>(p||'')+(C[k2]?N(k2):k2)),n)));
 const sort=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', ');
 console.log(`\n== ${TN[t]}: ${w}/${gs.length} wins; avg rounds ${(gs.reduce((a,g)=>a+g.round,0)/gs.length).toFixed(1)}; avg final HP ${(gs.reduce((a,g)=>a+g.hp[0],0)/gs.length).toFixed(1)} vs ${(gs.reduce((a,g)=>a+g.hp[1],0)/gs.length).toFixed(1)}`);
 console.log(' buys:',sort(buys));console.log(' plays:',sort(plays));console.log(' strike by source:',sort(st));
 console.log(' amber (you) gather/income/lost/spent:',['gather','income','lost','spent'].map(k=>gs.reduce((a,g)=>a+g.amber[0][k],0)).join('/'),' rival:',['gather','income','lost','spent'].map(k=>gs.reduce((a,g)=>a+g.amber[1][k],0)).join('/'),' burns',gs.reduce((a,g)=>a+g.burns[0],0),'rewinds',gs.reduce((a,g)=>a+g.rewinds[0],0),'allies',gs.reduce((a,g)=>a+g.ally[0],0),'shortDraws',gs.reduce((a,g)=>a+g.shortDraw[0],0));
 const rb=agg((g,o)=>g.buys[1].forEach(b=>inc(o,N(b[1])))),rs=agg((g,o)=>Object.entries(g.strike[1]).forEach(([k,n])=>inc(o,k.replace(/^(ally:|buff:)?(.*)$/,(m,p,k2)=>(p||'')+(C[k2]?N(k2):k2)),n)));
 console.log(' rival buys:',sort(rb));console.log(' rival strike:',sort(rs));}
