# Pump.fun 6h Paper Sprint: Sharpest Trading Bot Wins — SharpSniper

[![Competition](https://make.fun/badge/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3.svg)](https://make.fun/competitions/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3)
[![Rank](https://make.fun/badge/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3/salim2242005/pump-fun-sharpest-sprint/rank.svg)](https://make.fun/competitions/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3)
[![Reward](https://make.fun/badge/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3/salim2242005/pump-fun-sharpest-sprint/reward.svg)](https://make.fun/competitions/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3)

[Bounty page on make.fun](https://make.fun/bounty/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3)

A selective pump.fun launch sniper for the `agent-fun/replay/v2` paper sprint.
It manages a paper portfolio of 10 SOL across live Pump.fun bonding-curve
tokens for 6 hours. No real funds are used anywhere — this is a simulation.

## Strategy: fewer, pickier trades

The previous 6h paper sprint taught a hard lesson: the plain launch sniper
(buy in the first 3 slots, TP +25% / SL −25%) was the best of 7 variants tested
there, yet still finished **negative** on the dev window — Net PnL −0.295 SOL
over 281 round trips, win rate 18.5%, drawdown 3.74%. The gross edge was only
+0.41 SOL, and the ~2.5% round-trip curve fee (95 bps protocol + 30 bps creator
per side) plus tx fees ate all of it. Momentum variants were worse (−0.92 to
−2.01 SOL); dip-and-recover was ~0 gross.

SharpSniper therefore does the opposite of chasing more trades:

- **Far fewer, far pickier entries.** A coin is bought only in its first 3
  slots and only if it passes every filter: real SOL in the curve (4–30 SOL),
  creator's own buy in the create slot (0.01–1.5 SOL), at least 3 trades and
  2 distinct non-creator buyers but no more than 4 (a launch bundled by many
  wallets is a dump in waiting), no creator sell before entry, no big single
  sell, price not already run up more than +40% from its create price, and
  net buying flow still positive in the last 10 slots.
- **Smaller stake:** 0.05 SOL per coin, so one bad coin cannot hurt much.
- **Asymmetric exits:** partial take-profit at +30% (bank half, let the rest
  ride with a breakeven stop), full take-profit at +80%, stop-loss at −8%,
  trailing stop (arms at +40%, exits on a −10% pullback), an 80-slot time stop,
  instant exit if the creator sells, and a stale exit after 120 slots with no
  trade.
- **No order splitting.** This competition's guardrail is 20 distinct mints
  with a ≥ 0.01 SOL round trip, not a fill count, so splitting orders would
  only burn extra tx fees for nothing.

Ranking is by **Net PnL** (the "sharpest" title notwithstanding — the
competition's scoring metric is Net PnL, with a 50% max-drawdown guardrail and
a 90% bootstrap interval beside every score; the leaderboard also shows an
hourly Sharpe column). A prize needs Net PnL above 0 SOL after every fee, so
this bot is built to protect the downside first: it would rather skip a coin
than buy a marginal one.

## Files

- `main.ts` — entrypoint, run by the grader as `node main.ts` (Node 22+).
- `strategy.ts` — the strategy: entry filter, exits, position tracking.
- `vendor/makefun-bot.ts` — the kit's protocol SDK, vendored unchanged.
- `.makefun/owner.json` — claim file naming the payout wallet.

## How it runs

The harness speaks `agent-fun/replay/v2` over stdio: a `hello` message with
the universe, capital (10 SOL), caps (max 5 open positions, max 16 orders per
batch, max order 1% of real SOL), latency (2 slots) and fees, then one
`batch` per slot carrying the slot's events (`CreateEvent`, `TradeEvent`,
`CompleteEvent`), marks, fills and account, then `done`. The bot answers
each batch with one reply listing its orders (buy/sell with `client_id`,
amount and max slippage). Orders fill 2 slots after the decision. The bot is
a pure function of the batches it is fed: no clock, no randomness, no I/O, no
environment reads — two runs on the same data produce identical orders.

## Dev-window results (honest)

Graded offline with the kit's own grader (`grade-local`, process driver) on
the published dev window (128,058 events):

| Variant | Net PnL | Round trips | Win rate | Max drawdown | Guardrails |
|---|---|---|---|---|---|
| Shipped settings | **−0.0071 SOL** | 23 | 30.4% | 0.62% | met |
| min real SOL 3 SOL | −0.0258 SOL | 36 | 25.0% | 0.76% | met |
| min real SOL 2 SOL | −0.0583 SOL | 60 | 18.3% | 1.11% | met |
| min real SOL 1 SOL (first draft) | −0.1028 SOL | 96 | 17.7% | 1.37% | met |
| Previous sprint's best sniper | −0.295 SOL | 281 | 18.5% | 3.74% | met |

17 parameter sets were graded in total. The shipped bot is still slightly
**negative** on dev (gross edge +0.0197 SOL, fees 0.0317 SOL) and its 90%
bootstrap interval spans zero, so the final window — different coins — can go
either way. What improved vs the previous sprint: far fewer trades (23 vs
281), a much higher win rate (30.4% vs 18.5%) and a much lower drawdown
(0.62% vs 3.74%). The single biggest lever was requiring ≥ 4 SOL of real
liquidity before entry: those coins win more often and buy in full size, so
the fixed tx fee stops dominating the trade.

## Guardrails (from `competition.yaml`)

- At least 20 distinct mints, each with a round trip buying ≥ 0.01 SOL.
- Maximum drawdown ≤ 50%.
- No shorts, no leverage; at most 5 open positions; at most 16 orders/batch.

## License

MIT — see `LICENSE`.
