// Engine-only sim of the play-test "sensible human" strategy (same code as tools/ui_playtest_carved.js) vs the built-in Rival.
// Usage: node tools/playtest_strategy_sim.js [gamesPerTribe=300] [level=normal]
const fs=require('fs'),path=require('path');const E=require('../game/engine.js');const C=E.CARDS;
const src=fs.readFileSync(path.join(__dirname,'ui_playtest_carved.js'),'utf8');
const body=src.slice(src.indexOf('/* ---------------- the human strategy'),src.indexOf('/* ---------------- CDP plumbing'));
const {decide,chooseRewindCard}=new Function('E','C',body+';return {decide,chooseRewindCard}')(E,C);
const N=+process.argv[2]||300,level=process.argv[3]||'normal';const T=E.PLAYABLE_TRIBES;const out={};
for(const t of T){const o=out[t]={w:0,l:0,d:0,rounds:[],byOpp:{},byFirst:{me:[0,0],riv:[0,0]},hp:[]};
 for(let seed=1;seed<=N;seed++){const s=E.newGame({seed,tribe:t,level});let g=0;
  while(!s.over){if(++g>5000)throw new Error('loop');
   if(s.turn===0){let r;if(s.pending){const c=chooseRewindCard(s,0);r=E.chooseRewind(s,0,c.id)}else{const d=decide(s,0);
     r=d.type==='buy'?E.buy(s,0,d.slot):d.type==='burn'?E.burnCard(s,0,d.card):d.type==='play'?E.play(s,0,d.idx):d.type==='next'?E.nextPhase(s,0):d.type==='end'?E.endTurn(s,0):null}
     if(!r||!r.ok)throw new Error('illegal '+JSON.stringify(r)+' seed '+seed)}
   else E.aiStep(s)}
  const w=s.result.draw?'d':s.result.winner===0?'w':'l';o[w==='w'?'w':w==='l'?'l':'d']++;o.rounds.push(s.round);o.hp.push(s.players[0].hp);
  const opp=s.players[1].tribe;(o.byOpp[opp]=o.byOpp[opp]||[0,0])[1]++;if(w==='w')o.byOpp[opp][0]++;
  const f=s.first===0?'me':'riv';o.byFirst[f][1]++;if(w==='w')o.byFirst[f][0]++;}
 o.rounds.sort((a,b)=>a-b);
 const pc=(a)=>(100*a[0]/a[1]).toFixed(0)+'% ('+a[0]+'/'+a[1]+')';
 console.log(t.padEnd(7),`level=${level} W${o.w} L${o.l} D${o.d} win ${(100*o.w/N).toFixed(1)}%  rounds median ${o.rounds[N>>1]} (min ${o.rounds[0]} max ${o.rounds[N-1]})`,' vs',Object.entries(o.byOpp).map(([k,v])=>k+' '+pc(v)).join(', '),' going first',pc(o.byFirst.me),'second',pc(o.byFirst.riv));}
