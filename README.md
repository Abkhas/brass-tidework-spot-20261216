# The Brass Tidework — spot the difference on the canal market

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/brass-tidework-spot-20261216/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/brass-tidework-spot-20261216/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**Spend 48 brass to lens the last 6 — or Captain Silt steals the plate.**

The canal market binds **1,440 plates** — 12 reaches × 12 market days × 10
lock gates — every plate painted twice, the second painting re-painted by
**Captain Silt, the Toll Thief**, in **13 places**: **18,720 differences**
across **84 kinds** of re-painting (14 market objects × 6 ways Silt changes
them: re-dyed, miscounted, mirrored, spirited away, grown or shrunk, set
adrift). The cover counter is computed from the generator data at runtime
and reads **18,720 / 18,720 DIFFERENCES PROVEN**.

Every hunt is a priced decision. Finds pay 50 brass × streak (×1..×5) plus
the plate's risk bonus; the **sluice lens** circles one region, **Porter
Nia** names a kind for brass and 30 seconds, **dropping the lock gate**
freezes Silt for 45 seconds, and guessing is free — but a wrong click costs
40 brass, 10 seconds and the streak. Silt steals an unclaimed difference on
a timer (vanished kinds first); stolen kinds are struck through in Porter
Nia's log. You choose the next plate from the board: Calm Reach (Silt every
26s, +10% brass), Busy Lock (18s, +25%) or Floodgate Rush (12s, drift kinds
creep, +60%), and tool prices escalate with the risk. Kinds bite back:
mirrored kinds pay half without the lens, re-dyed kinds punish cold guesses,
drift kinds move their click target. Proving all 84 kinds in the ledger
pays 500 brass and the Grand Gate key back into the economy.

Every count is derived and audited in code — `node tools/verify.mjs`
regenerates all 1,440 plates and proves 18,720 differences, 84 kinds, each
with a plate id, a kind, a distinct drawn object and in-plate coordinates:
`plates=1440 differences=18720 kinds=84 perPlate=13` — VERIFY OK.

Play: serve the folder and open `game/index.html` in desktop Chrome. Click
either plate to mark a re-painting · 1 sluice lens · 2 ask Porter Nia ·
3 drop lock gate · 4 guess free · B plate board · L ledger · H hunt ·
N next plate.

MIT licensed. Original art, names and code; no assets, no network.
