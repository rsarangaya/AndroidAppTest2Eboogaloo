# Status

What works today. What comes next is in [PLAN.md](PLAN.md).

## Done
| Milestone | What it added |
| --- | --- |
| 1. First playable | Real-time crops that wilt when dry, market, animals, closet, house decorating, saves, Android app |
| 2. A real farm | Barn, silo, windmill, fenced pasture, plowed field; the cottage got its own garden |
| 3. Farm decorating | Movable farm decor, barn colors, bunny hutch, chicken coop, fix for lost taps |
| 4. Progression | 150 starting coins, 12 levels with rewards, new prices, locked shop items, market orders |
| 5. Animation | Walking, planting, watering, harvesting, animals, flying coins and crops, background life |
| 6. New starting character | Curtain waves, brows, plum round glasses, jewelry, blush blazer |

## In progress
Milestones 7 to 9: the café, neighbors and flower breeding. They fix the main complaint so far, that the loop is only plant, wait, sell.

## Pace, from the simulated player
About 108 coins in the first 15 minutes, level 2 after 10 minutes, level 5 after a day, level 12 after about 9 days. Buying the whole shop takes about 14 days of late-game income. Orders are not simulated, so real play is somewhat faster.

## Tested
- Rules: `node --test 'tests/*.test.js'`, also run on every push
- A scripted playthrough in a phone-sized browser: `node tests/playthrough.js <screenshot folder>` (needs Playwright)
- **Not yet tested on a real phone**, so animation smoothness there is unknown

## Waiting on a decision
- Whether the scarecrow keeps its face
- Hidden notes or a special date
