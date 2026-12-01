# Development log

How much it took to make Stonefang Arena: people's time and AI usage.

## Claude Code (automatic)

Refresh with `node tools/devstats.js --write`. It totals Claude Code's local session logs on Ric's machine. Claude runs it before each push.

- **Tokens:** "Cache read" is Claude re-reading the conversation so far. It's most of the total but costs about a tenth of fresh input. "Output" is what Claude wrote: code, docs and replies.
- **Active time:** time with activity in a Claude session, where any gap over 10 minutes counts as a break. It doesn't include play-testing between messages.
- **Not included:** the first build in Claude on the web (branch `claude/web-game-v1`), which isn't logged locally.

<!-- devstats:start -->
_Updated Dec 1, 2026, 8:05 AM by `node tools/devstats.js --write`._

- **Claude Code sessions:** 8 (+ 0 helper agents), 67 prompts from Ric
- **Active session time:** 5.7 h (time with activity; gaps over 10 min are not counted)
- **Span:** 2026-11-22 → 2026-12-01
- **Claude requests:** 622

| Model | Requests | Input | Cache write | Cache read | Output | Total |
|---|---:|---:|---:|---:|---:|---:|
| claude-opus-5-5 | 621 | 1,390 | 1,847,425 | 108,661,153 | 613,741 | 111,123,709 |
| <synthetic> | 1 | 0 | 0 | 0 | 0 | 0 |
| **All** | 622 | 1,390 | 1,847,425 | 108,661,153 | 613,741 | **111,123,709** |

**Active time by day**

| Day | Active |
|---|---:|
| 2026-11-22 | 0.2 h |
| 2026-11-28 | 1.3 h |
| 2026-11-29 | 3.4 h |
| 2026-11-30 | 0.6 h |
| 2026-12-01 | 0.2 h |
<!-- devstats:end -->

## Manual log

Ric's time outside Claude sessions (play-testing, art, planning) and other AIs' usage. Add a row per sitting.

| Date | Who | What | Time | AI usage (tokens / messages) |
|---|---|---|---:|---|
| 2026-11-22 | ChatGPT, GrokBot | Planning roundtable and team rounds 1–5 | | |
| 2026-11-28 | Ric | Play-testing, rule feedback | | |

**Totals:** add up the Time column, plus the active time above.
