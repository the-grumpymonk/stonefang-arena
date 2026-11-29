// Development stats from local Claude Code transcripts.
// Usage: node tools/devstats.js [--write]
//   Prints Claude's token use and active session time for this game.
//   --write also refreshes the auto section of docs/dev-log.md.
// Reads ~/.claude/projects/**/*.jsonl; a transcript counts when it mentions the game.
// Only totals leave this script: no paths, prompts or personal details are written.
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(os.homedir(), '.claude', 'projects');
const MATCH = /primordial|stonefang/i;
const IDLE_MS = 10 * 60 * 1000; // gaps longer than this don't count as active time

function walk(dir, out) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'memory') walk(p, out); }
    else if (e.name.endsWith('.jsonl')) out.push(p);
  }
  return out;
}

const files = walk(ROOT, []).filter(f => MATCH.test(fs.readFileSync(f, 'utf8')));
const seen = new Set(), byModel = {}, days = {};
let sessions = 0, agents = 0, prompts = 0, activeMs = 0, first = null, last = null;

for (const f of files) {
  const isAgent = f.includes(`${path.sep}subagents${path.sep}`);
  isAgent ? agents++ : sessions++;
  const times = [];
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    if (!line) continue;
    let r; try { r = JSON.parse(line); } catch { continue; }
    if (r.timestamp) times.push(Date.parse(r.timestamp));
    if (!isAgent && r.type === 'user' && typeof r.message?.content === 'string' && !r.message.content.startsWith('<')) prompts++;
    const u = r.type === 'assistant' && r.message?.usage;
    if (!u) continue;
    const id = r.requestId || r.message.id; // one request can be logged once per content block
    if (seen.has(id)) continue;
    seen.add(id);
    const m = byModel[r.message.model || 'unknown'] ||= { requests: 0, input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };
    m.requests++;
    m.input += u.input_tokens || 0;
    m.cacheWrite += u.cache_creation_input_tokens || 0;
    m.cacheRead += u.cache_read_input_tokens || 0;
    m.output += u.output_tokens || 0;
  }
  times.sort((a, b) => a - b);
  if (!times.length) continue;
  first = Math.min(first ?? Infinity, times[0]); last = Math.max(last ?? 0, times[times.length - 1]);
  if (isAgent) continue; // subagents run inside a session's time; don't double-count it
  for (let i = 1; i < times.length; i++) {
    const gap = times[i] - times[i - 1];
    if (gap <= IDLE_MS) { activeMs += gap; const d = new Date(times[i]).toLocaleDateString('en-CA'); days[d] = (days[d] || 0) + gap; }
  }
}

const fmt = n => n.toLocaleString('en-US');
const hrs = ms => (ms / 3600000).toFixed(1) + ' h';
const tot = Object.values(byModel).reduce((a, m) => { for (const k in m) a[k] = (a[k] || 0) + m[k]; return a; }, {});
const lines = [
  `_Updated ${new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })} by \`node tools/devstats.js --write\`._`,
  '',
  `- **Claude Code sessions:** ${sessions} (+ ${agents} helper agents), ${fmt(prompts)} prompts from Ric`,
  `- **Active session time:** ${hrs(activeMs)} (time with activity; gaps over ${IDLE_MS / 60000} min are not counted)`,
  `- **Span:** ${first ? new Date(first).toLocaleDateString('en-CA') : '—'} → ${last ? new Date(last).toLocaleDateString('en-CA') : '—'}`,
  `- **Claude requests:** ${fmt(tot.requests || 0)}`,
  '',
  '| Model | Requests | Input | Cache write | Cache read | Output | Total |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...Object.entries(byModel).map(([k, m]) => `| ${k} | ${fmt(m.requests)} | ${fmt(m.input)} | ${fmt(m.cacheWrite)} | ${fmt(m.cacheRead)} | ${fmt(m.output)} | ${fmt(m.input + m.cacheWrite + m.cacheRead + m.output)} |`),
  `| **All** | ${fmt(tot.requests || 0)} | ${fmt(tot.input || 0)} | ${fmt(tot.cacheWrite || 0)} | ${fmt(tot.cacheRead || 0)} | ${fmt(tot.output || 0)} | **${fmt((tot.input || 0) + (tot.cacheWrite || 0) + (tot.cacheRead || 0) + (tot.output || 0))}** |`,
  '',
  '**Active time by day**',
  '',
  '| Day | Active |', '|---|---:|',
  ...Object.keys(days).sort().map(d => `| ${d} | ${hrs(days[d])} |`),
];
const out = lines.join('\n');
console.log(out);

if (process.argv.includes('--write')) {
  const p = path.join(__dirname, '..', 'docs', 'dev-log.md');
  const doc = fs.readFileSync(p, 'utf8');
  const a = '<!-- devstats:start -->', b = '<!-- devstats:end -->';
  fs.writeFileSync(p, doc.slice(0, doc.indexOf(a) + a.length) + '\n' + out + '\n' + doc.slice(doc.indexOf(b)));
  console.error('updated docs/dev-log.md');
}
