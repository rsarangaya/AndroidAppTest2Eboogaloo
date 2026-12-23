# Plan

What we're building next and why. What is already done lives in [STATUS.md](STATUS.md).

## How we work
The planner writes the milestone here, the builder builds it, and the planner reviews it and updates STATUS.md. Builders follow the numbers and rules below and note anything they had to change.

## What the game should feel like
- Cute, soft and pastel, mostly pink and beige. No faces on plants.
- Simple: tap or swipe, no energy bar, nothing ever dies, no ads or purchases.
- Neglect has a gentle cost: dry plants droop, grow slower and sell for less.
- She always has something small she can afford and something bigger to save for.
- A tap works at once. Animation decorates an action and never delays or blocks it.

## Milestone 4: progression (done)

**Aim:** start with enough for one or two small treats, then earn the rest. Small things take minutes, nice things a day, and the best things several days.

### Money
New games start with **150 coins**. Radish seeds stay free so nobody gets stuck.

| Crop | Time | Seed | Sells | XP | Level |
| --- | --- | --- | --- | --- | --- |
| Radish | 1 min | 0 | 2 | 1 | 1 |
| Strawberry | 5 min | 4 | 10 | 2 | 1 |
| Tulip | 15 min | 8 | 22 | 4 | 2 |
| Carrot | 30 min | 12 | 34 | 6 | 3 |
| Blueberry | 1 h | 20 | 58 | 9 | 4 |
| Lavender | 2 h | 30 | 94 | 13 | 5 |
| Rose | 4 h | 45 | 150 | 18 | 7 |
| Pumpkin | 8 h | 70 | 250 | 26 | 9 |

| Animal | Price | Level | Gift every | Gift sells |
| --- | --- | --- | --- | --- |
| Bunny | free | 1 | 1 h | 14 |
| Chicken | 150 | 2 | 30 min | 12 |
| Cat | 300 | 4 | 2 h | 26 |
| Cow | 600 | 6 | 3 h | 45 |
| Sheep | 1000 | 8 | 4 h | 70 |

Feeding costs 4. Extra beds cost 120, 200, 320, 480, 700 and 1000.

### Levels
Twelve levels at 0, 20, 70, 160, 320, 600, 1100, 1900, 3000, 4500, 6500 and 9000 XP. Reaching level N pays 25 x N coins and opens a small "Level N" panel that shows the reward and pictures of what just unlocked.

### Shop
Every decoration, outfit, shoe, hat, wallpaper and floor gets a level and a new price:

| Tier | Level | Price | Examples |
| --- | --- | --- | --- |
| Small treats | 1-2 | 15-80 | flowers, fence, hay, picture, plant, rain boots, straw hat |
| Nice things | 3-5 | 90-300 | sofa, vanity, pond, scarecrow, cardigan set, flower crown |
| Big things | 6-8 | 320-750 | rose arch, peach tree, strawberry dress, sailor dress |
| Dream things | 9-12 | 900-2500 | fountain, tractor, ribbon dress, tiara, tulle gown |

- Every level from 2 to 12 unlocks at least two things.
- Locked things stay visible, faded, with "Level N", so there is something to look forward to.
- Colors for clothes, the barn and the house stay free, and so do hair and glasses.
- Anything already owned or placed stays usable, whatever its level.

### Orders
Three requests sit at the top of the Market, such as "4 tulips and 1 egg".
- They only ask for crops she has unlocked and gifts from animals she owns.
- They pay about 1.6 times the normal full price, plus XP.
- Delivering takes the items from the basket. A new order appears 20 minutes later.
- Any order can be swapped for free, which also takes 20 minutes. Orders never expire.
- The Market icon shows a dot when an order can be delivered.

### Balance check
`tests/economy.test.js` simulates a relaxed player (five visits of about 10 minutes a day, watering on each visit, planting the best crop that suits the gap, no orders) and checks:
- 60 to 200 coins earned in the first 15 minutes
- level 2 within the first 15 minutes, level 4 to 6 after day 1, and level 12 between days 7 and 21
- the whole catalog costs at least 14 days of late-game income

If the numbers miss, adjust XP thresholds and shop prices first, crop prices last, and update the tables here.

## Milestone 5: animation (done)

**Rules:** the game state changes the moment she taps; motion plays on top. Swiping across many beds must stay smooth. Animate only `transform` and `opacity`. Respect reduced motion. Clean up every temporary element.

### The character
- Arms and legs become separate groups that swing from the shoulder and hip. Sleeves move with their arm, in every outfit.
- She walks (legs swing, body bobs, faces the way she's going) to the bed being tended and stands just behind it, at the right depth. After about 3 seconds idle she walks back to the lane.
- During a swipe she heads for the latest bed, while every bed still plays its own effect.

### Actions
| Action | What happens |
| --- | --- |
| Plant | she crouches and sprinkles, seeds fall, soil puffs, sprouts pop up |
| Water | she tilts a pink watering can, drops arc onto the bed, plants perk up |
| Harvest | arms go up, crops hop out and fly to the Market icon, which wiggles |
| Sell, deliver | coins fly to the coin counter, which counts up |
| Feed | food lands by the animal and it munches |
| Pet | the animal squishes happily, with hearts |
| Collect a gift | the gift bounces out and flies to the Market icon |
| Adopt | the new animal hops out of the barn |
| Place decor | it drops in with a small bounce and puff |
| Try on or buy clothes | a little twirl and sparkles |
| Level up | the panel pops in with falling petals |

### Quiet background life
Falling petals near blossom trees, one or two butterflies by day, fireflies at night, chimney smoke, animals blinking, and the chicken pecking now and then. Keep it sparse.

## Milestone 6: new starting character (done)

**Aim:** a more distinctive starting character in the same cute chibi style. Everything new is free and can be changed in the closet.

- **Hair, "Curtain waves":** long, layered and wavy, parted near the middle. Two curtain bangs sweep down and outward from the part, framing the face past the glasses. The forehead shows as a soft upside-down V. Loose waves widen toward the ends, which finish in a few separate curls at waist height, with thin highlight strands. Listed first.
- **Glasses:** round frames get larger and thinner. A dark plum frame color joins the end of the palette.
- **Face:** soft, defined brows in a darker shade of the hair color, visible above the glasses, on every look. Dark hair gets near-black brown brows.
- **Jewelry, a new closet tab:** none, nose ring, necklace, or both. The nose ring is a tiny hoop on the viewer's right of where the nose would be. The necklace is a fine chain with a tiny pendant that sits on the skin above any neckline. Colors: gold, silver, rose gold.
- **Outfit, "Blush blazer":** an open, soft lapelled jacket with long sleeves over a black top, with a pleated skirt. The jacket takes the chosen color and the skirt a lighter tint of it. A dusty blush-beige joins the end of the clothes palette.
- **New games start with:** curtain waves in black, skin tone 3, large round plum glasses, both pieces of gold jewelry, the blazer in dusty blush, Mary Janes and the pink bow. The sundress and overalls are still owned.
- **Existing saves:** everyone receives the blazer. Only a character still wearing the exact old starting look changes to the new one.

## Later
- Reminder when crops are ready
- Homes for the cat, cow and sheep
- More outfits, furniture and seasonal decor
- A private signing key, if it ever goes to a store
