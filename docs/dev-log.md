# Development log

How much it took to make Stonefang Arena: people's time and AI usage.

## Claude Code (automatic)

Refresh with `node tools/devstats.js --write`. It totals Claude Code's local session logs on Ric's machine. Claude runs it before each push.

- **Tokens:** "Cache read" is Claude re-reading the conversation so far. It's most of the total but costs about a tenth of fresh input. "Output" is what Claude wrote: code, docs and replies.
- **Active time:** time with activity in a Claude session, where any gap over 10 minutes counts as a break. It doesn't include play-testing between messages.
- **Not included:** the first build in Claude on the web (branch `claude/web-game-v1`), which isn't logged locally.

<!-- devstats:start -->
_Updated Nov 29, 2026, 10:41 PM by `node tools/devstats.js --write`._

- **Claude Code sessions:** 8 (+ 0 helper agents), 52 prompts from Ric
- **Active session time:** 4.6 h (time with activity; gaps over 10 min are not counted)
- **Span:** 2026-11-22 → 2026-11-29
- **Claude requests:** 501

| Model | Requests | Input | Cache write | Cache read | Output | Total |
|---|---:|---:|---:|---:|---:|---:|
| claude-opus-5-5 | 501 | 1,128 | 1,289,480 | 83,679,118 | 498,968 | 85,468,694 |
| **All** | 501 | 1,128 | 1,289,480 | 83,679,118 | 498,968 | **85,468,694** |

**Active time by day**

| Day | Active |
|---|---:|
| 2026-11-22 | 0.2 h |
| 2026-11-28 | 1.3 h |
| 2026-11-29 | 3.1 h |
<!-- devstats:end -->

## Manual log

Ric's time outside Claude sessions (play-testing, art, planning) and other AIs' usage. Add a row per sitting.

| Date | Who | What | Time | AI usage (tokens / messages) |
|---|---|---|---:|---|
| 2026-11-22 | ChatGPT, GrokBot | Planning roundtable and team rounds 1–5 | | |
| 2026-11-28 | Ric | Play-testing, rule feedback | | |

**Totals:** add up the Time column, plus the active time above.
