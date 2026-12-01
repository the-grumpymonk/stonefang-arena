# Development log

How much it took to make Stonefang Arena: people's time and AI usage.

## Claude Code (automatic)

Refresh with `node tools/devstats.js --write`. It totals Claude Code's local session logs on Ric's machine. Claude runs it before each push.

- **Tokens:** "Cache read" is Claude re-reading the conversation so far. It's most of the total but costs about a tenth of fresh input. "Output" is what Claude wrote: code, docs and replies.
- **Active time:** time with activity in a Claude session, where any gap over 10 minutes counts as a break. It doesn't include play-testing between messages.
- **Not included:** the first build in Claude on the web (branch `claude/web-game-v1`), which isn't logged locally.

<!-- devstats:start -->
_Updated Dec 1, 2026, 9:25 AM by `node tools/devstats.js --write`._

- **Claude Code sessions:** 8 (+ 0 helper agents), 87 prompts from Ric
- **Active session time:** 6.7 h (time with activity; gaps over 10 min are not counted)
- **Span:** 2026-11-22 → 2026-12-01
- **Claude requests:** 710

| Model | Requests | Input | Cache write | Cache read | Output | Total |
|---|---:|---:|---:|---:|---:|---:|
| claude-opus-5-5 | 709 | 1,600 | 2,006,204 | 131,890,664 | 694,006 | 134,592,474 |
| <synthetic> | 1 | 0 | 0 | 0 | 0 | 0 |
| **All** | 710 | 1,600 | 2,006,204 | 131,890,664 | 694,006 | **134,592,474** |

**Active time by day**

| Day | Active |
|---|---:|
| 2026-11-22 | 0.2 h |
| 2026-11-28 | 1.3 h |
| 2026-11-29 | 3.4 h |
| 2026-11-30 | 0.6 h |
| 2026-12-01 | 1.2 h |
<!-- devstats:end -->

## Manual log

Ric's time outside Claude sessions (play-testing, art, planning) and other AIs' usage. Add a row per sitting.

| Date | Who | What | Time | AI usage (tokens / messages) |
|---|---|---|---:|---|
| 2026-11-22 | ChatGPT, GrokBot | Planning roundtable and team rounds 1–5 | | |
| 2026-11-28 | Ric | Play-testing, rule feedback | | |

**Totals:** add up the Time column, plus the active time above.
