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
| 7. The café | Replaces the market: six recipes made by hand with stirring, pouring, decorating and arranging |
| 8. Neighbors | Poppy and Waffles, with wishes, six heart scenes each and presents money can't buy |
| 9. Flower breeding | Eight colors of tulips and roses, a flower album, vases, shorter waits, less watering |

## In progress
Milestone 10: the mailbox, with daily letters and a private writing desk. Later ideas are in the plan.

## Pace, from the simulated player
Five visits a day, cooking and granting wishes: level 3 after 15 minutes, level 5 after a day, level 12 after about 11 days. Poppy's first heart comes in the first session and the last hearts around day 10. All flower colors are found by about day 11. The whole shop takes about 11 days of late-game income.

## Known weak spots
- After the last hearts, neighbors only have wishes and greetings. More scenes, recipes or neighbors come next.
- Cooking the same recipe plays the same way each time.

## Tested
- Rules: `node --test 'tests/*.test.js'`, also run on every push
- A scripted playthrough in a phone-sized browser: `node tests/playthrough.js <screenshot folder>` (needs Playwright)
- **Not yet tested on a real phone**, so animation smoothness there is unknown

## Waiting on a decision
- Whether the scarecrow keeps its face
