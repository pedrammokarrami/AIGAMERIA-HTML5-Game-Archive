# INXANITY expansion — probe-verified games in the Archive catalog

- Generated at: 2026-12-22T16:05:11.079Z
- Status: **PASS** (0 error(s))
- Evidence: `incoming/inxanity-expansion/` (the two real Chromium probe evidence files, copied from the INXANITY mission at commit `00bb289`)
- Reports: `validation/inxanity-expansion.json` and `validation/inxanity-recovery.json`

## What was registered

- Games before: 332; registered: **35** (25 PLAYABLE, 10 PARTIALLY_PLAYABLE); games after: **367**
- New sources: `channingbreeze-games` (MIT, CLEAR), `ganlvtech-phaser-catch-the-cat` (MIT, CLEAR)
- Each game keeps its own web port with the exact measured status, its MIT repository licence and its real probe evidence as `test_report`; no existing game is replaced and no game is authored.

## Registered games

| game id | title | status | repository | genre |
|---|---|---|---|---|
| catch-the-cat | Catch The Cat | PLAYABLE | https://github.com/ganlvtech/phaser-catch-the-cat | puzzle |
| channingbreeze-plane | 打飞机 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | shoot-em-up |
| channingbreeze-flappybird | Flappybird | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | endless-runner |
| channingbreeze-2048 | 2048 (channingbreeze/games) | PLAYABLE | https://github.com/channingbreeze/games | puzzle |
| channingbreeze-puzzle | 拼图 | PLAYABLE | https://github.com/channingbreeze/games | puzzle |
| channingbreeze-quitsmoke | 别抽烟 | PLAYABLE | https://github.com/channingbreeze/games | casual |
| channingbreeze-circlepath | 往上走 | PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-nail | 别碰钉子 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-bike | 骑单车 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-tank | 坦克大战 | PLAYABLE | https://github.com/channingbreeze/games | action |
| channingbreeze-donottapwhitetile | 别踩白块儿 | PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-findpath | 自动寻路示例 | PLAYABLE | https://github.com/channingbreeze/games | other |
| channingbreeze-shoot | 射击大战 | PLAYABLE | https://github.com/channingbreeze/games | shoot-em-up |
| channingbreeze-tacit | 默契 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | party |
| channingbreeze-blindmoon | 盲月AVG | PLAYABLE | https://github.com/channingbreeze/games | adventure |
| channingbreeze-russianblock | 俄罗斯方块 | PLAYABLE | https://github.com/channingbreeze/games | puzzle |
| channingbreeze-shenjingmao | 围住神经猫 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | puzzle |
| channingbreeze-jump | 往上跳 | PLAYABLE | https://github.com/channingbreeze/games | platformer |
| channingbreeze-prize | 抽奖 | PLAYABLE | https://github.com/channingbreeze/games | casual |
| channingbreeze-eliminate | 英雄消消乐 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | puzzle |
| channingbreeze-rhythm | 赝品节奏大师 | PLAYABLE | https://github.com/channingbreeze/games | music |
| channingbreeze-allalive | 一个都不能死 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-skeletonguard | 骷髅防塔 | PLAYABLE | https://github.com/channingbreeze/games | strategy |
| channingbreeze-rocket | 火箭飞升 | PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-jumpone | 跳一跳 | PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-eatball | 大球吃小球 | PLAYABLE | https://github.com/channingbreeze/games | action |
| channingbreeze-fruitwar | 水果大战 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-flappybird3 | Flappybird (Phaser 3) | PLAYABLE | https://github.com/channingbreeze/games | endless-runner |
| channingbreeze-breakout3 | 打砖块 | PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-bottle3 | 掉瓶子 | PLAYABLE | https://github.com/channingbreeze/games | casual |
| channingbreeze-p2ball | p2物理弹球 | PLAYABLE | https://github.com/channingbreeze/games | arcade |
| channingbreeze-40963 | 4096 | PLAYABLE | https://github.com/channingbreeze/games | puzzle |
| channingbreeze-quickrush3 | 快跑RUSH | PLAYABLE | https://github.com/channingbreeze/games | endless-runner |
| channingbreeze-getthestarforyou | 为你摘星星 | PARTIALLY_PLAYABLE | https://github.com/channingbreeze/games | platformer |
| channingbreeze-attackonball | Attack On Ball | PLAYABLE | https://github.com/channingbreeze/games | arcade |

## Notes on the evidence

- Catch The Cat was probed at its official GitHub Pages build on desktop 1440x900 (mouse) and phone 390x844 (touch): the game loaded and rendered, real input changed its picture above the idle motion twice, and no JS error or failed request was seen.
- The channingbreeze/games collection was enumerated from its own master tarball (README game list and every folder with an index.html/index.htm). Each game was served from the repository's own extracted files at its repository path by a local static HTTP server and opened in real Chromium on the same two profiles; the README official host `http://game.webxinxin.com` did not answer (fetch failed).
- The collection's launch URL is the README official URL recorded by the source; the probe measured the same repository file served locally. A PARTIALLY_PLAYABLE game keeps its measured limitation in `known_issues`.

## Recovery of the non-playable INXANITY titles

- Non-playable INXANITY titles: **237** {"PARTIALLY_PLAYABLE":145,"EXTERNAL_ONLY":74,"UNAVAILABLE":16,"BROKEN":2}
- An alternative port already in the Archive: **0**
- URL answers over HTTP, runtime Playwright probe still pending: **17**
- Unresolved: **220** — listed one by one in `validation/inxanity-recovery.json` and `docs/INXANITY-RECOVERY.md`

