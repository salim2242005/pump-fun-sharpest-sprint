// SharpSniper entrypoint for agent-fun/replay/v2 (pump.fun bonding curves).
//
// Run by the grader as `node main.ts`. The strategy lives in strategy.ts; the
// protocol shim is the kit's SDK vendored at vendor/makefun-bot.ts. Every batch
// the harness sends (hello, then one batch per slot with its events, marks,
// fills and account, then done) is answered with at most one reply carrying the
// orders decided on that slot — buys of fresh launches that pass the rug
// filter, sells of positions that hit a take-profit, stop-loss, trailing stop,
// time stop, dev-sell or stale exit. See strategy.ts for the full reasoning.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

const strategy = createStrategy(DEFAULT_PARAMS);

await runBot({
  onBatch: (state, batch) => strategy.onBatch(state, batch),
});
