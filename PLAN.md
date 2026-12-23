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
| Strawberry | 3 min | 4 | 10 | 2 | 1 |
| Tulip | 10 min | 8 | 22 | 4 | 2 |
| Carrot | 20 min | 12 | 34 | 6 | 3 |
| Blueberry | 40 min | 20 | 58 | 9 | 4 |
| Lavender | 90 min | 30 | 94 | 13 | 5 |
| Rose | 3 h | 45 | 150 | 18 | 7 |
| Pumpkin | 8 h | 70 | 250 | 26 | 9 |

| Animal | Price | Level | Gift every | Gift sells |
| --- | --- | --- | --- | --- |
| Bunny | free | 1 | 1 h | 14 |
| Chicken | 150 | 2 | 30 min | 12 |
| Cat | 300 | 4 | 2 h | 26 |
| Cow | 450 | 5 | 3 h | 45 |
| Sheep | 1000 | 8 | 4 h | 70 |

Feeding costs 4. Extra beds cost 120, 200, 320, 480, 700 and 1000.

### Levels
Twelve levels at 0, 20, 70, 170, 400, 850, 1700, 3000, 5000, 8000, 12000 and 17000 XP. Reaching level N pays 25 x N coins and opens a small "Level N" panel that shows the reward and pictures of what just unlocked.

### Shop
Every decoration, outfit, shoe, hat, wallpaper and floor gets a level and a new price:

| Tier | Level | Price | Examples |
| --- | --- | --- | --- |
| Small treats | 1-2 | 15-80 | flowers, fence, hay, picture, plant, rain boots, straw hat |
| Nice things | 3-5 | 90-300 | sofa, vanity, pond, scarecrow, cardigan set, flower crown |
| Big things | 6-8 | 850-1400 | rose arch, peach tree, strawberry dress, sailor dress |
| Dream things | 9-12 | 2800-5000 | fountain, tractor, ribbon dress, tiara, tulle gown |

- Every level from 2 to 12 unlocks at least two things.
- Locked things stay visible, faded, with "Level N", so there is something to look forward to.
- Colors for clothes, the barn and the house stay free, and so do hair and glasses.
- Anything already owned or placed stays usable, whatever its level.

### Orders (replaced by the neighbors in Milestone 8)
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
- the whole catalog costs at least 10 days of late-game income (with cooking and neighbors, see Across all three)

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

## A better loop (done)

**Problem:** plant, wait, sell, repeat. Every crop is the same choice, coins are the only goal, waiting is empty, and nothing surprises her.

**New loop:** a neighbor wants something -> she picks what to grow -> she makes it in the café -> the neighbor grows closer and gives her something special -> meanwhile two flowers side by side may bloom in a new color.

At any moment she should have one thing to do now, one thing ripening soon, and one thing she is curious about.

### Milestone 7: the café (done)

**Navigation:** the Market tab becomes **Café**, a full screen like the farm and house: Farm, Café, House, Closet, Animals. Harvests fly to the Café icon. Orders go away; neighbors replace them.

**The room:** pink and cream, striped awning, wood counter, a shelf that shows what she has made, a mixer and a small oven, a chalk menu board, and her basket on the counter. She stands behind the counter. Neighbors stand in front of it with a bubble showing what they want.
- Tap the menu board, mixer or oven: recipes.
- Tap the basket: sell crops, gifts and treats, as before.
- Tap a neighbor: talk and give.

**Recipes**

| Recipe | Needs | How she gets it | Steps |
| --- | --- | --- | --- |
| Strawberry jam | 3 strawberries | from the start | stir, fill |
| Tulip posy | 3 tulips, any color | level 2 | arrange, ribbon |
| Carrot cake | 2 carrots, 1 egg | Waffles, 1 heart | stir, decorate |
| Blueberry muffins | 3 blueberries, 1 egg | Waffles, 3 hearts | fill, decorate |
| Strawberry shake | 3 strawberries, 1 milk | Waffles, 4 hearts | fill, stir |
| Rose bouquet | 2 roses, 1 lavender, any rose color | Poppy, 3 hearts | arrange, ribbon |

Treats sell for about 1.8 times their ingredients, rounded to friendly numbers, and give XP.

**Making something** takes 10 to 20 seconds, on one full-height panel with big, juicy art:
- **Stir:** drag round the bowl. The mix swirls and changes color as a ring fills.
- **Fill:** hold to pour, let go near the dotted line. Close is good, exact is perfect.
- **Decorate:** tap to place cream, berries, hearts and sprinkles wherever she likes, then Done. The finished treat keeps her design on the result panel.
- **Arrange:** drag stems into the wrap or vase. They stay where she puts them, in the real colors she used.
- **Ribbon:** pick a color and it ties itself.

She can't fail. One to three stars add 0, 15 or 30 percent to the price. Only filling is about skill; the others give full marks for finishing. After making a recipe three times, **Make quickly** skips the steps for two stars. Leaving halfway gives the ingredients back.

**Less waiting and watering**

| Crop | Old | New |
| --- | --- | --- |
| Strawberry | 5 min | 3 min |
| Tulip | 15 min | 10 min |
| Carrot | 30 min | 20 min |
| Blueberry | 1 h | 40 min |
| Lavender | 2 h | 90 min |
| Rose | 4 h | 3 h |

Radish and pumpkin stay. Soil stays damp for 70 percent of the grow time instead of 40, so one watering nearly covers it and two always do. The cow moves to level 5 and 450 coins, so the shake is within reach.

### Milestone 8: neighbors (done)

Two to start, drawn like the farm animals but standing upright, dressed, and a bit smaller than her.

- **Poppy, a fox** with a flower behind her ear and a green apron. Runs a tiny flower cart. Quick, warm, a bit dramatic about flowers. Loves posies and bouquets.
- **Waffles, a bear** in a cream sweater. A sleepy baker who forgets things. Gentle and funny. Loves anything sweet.

**Visits:** each neighbor asks for one thing at a time: one or two treats, or two to four crops or gifts. Only ask for what she can make, grow or collect now. The first request in a new game is always Poppy asking for one strawberry jam, and it walks her through planting, making and giving. After a gift the neighbor thanks her and leaves, and comes back with a new wish after 8 minutes. "Something else?" swaps the wish, also after 8 minutes. Requests never expire.

**Reward for each request:** coins worth 1.5 times the normal price, XP, and 10 friendship, or 15 for a favorite. A chat once a day adds 5.

**Hearts** come at 10, 40, 100, 200, 340 and 520 friendship. Each one plays a short scene (three to five lines, tap to continue, portrait and expression) and gives something money can't buy:

| Heart | Poppy | Waffles |
| --- | --- | --- |
| 1 | Daisy hair clips | Carrot cake recipe |
| 2 | Flower cart decor | Honey pot decor |
| 3 | Rose bouquet recipe | Blueberry muffins recipe |
| 4 | Florist dress | Strawberry shake recipe |
| 5 | Butterfly garden decor | Cozy bear sweater |
| 6 | Fox ears and a framed picture of the two of them | Bear ears and a framed picture of the two of them |

**Their stories, told through the scenes**
- Poppy dreams of a real flower shop but fears her flowers aren't special enough. The player's new colors give her courage, and at heart 6 she paints her sign.
- Waffles lost his grandmother's recipe book and remembers it one treat at a time with the player's help. At heart 6 he writes a new book and the first page is hers.

Each neighbor also has at least 12 one-line greetings that react to things: time of day, a new flower color, her outfit or hat, an animal by name, a treat they loved. Never the same line twice in a row. Lines are short, warm and a little funny, never sugary filler.

The Café icon shows a dot when a neighbor's wish can be granted or a heart scene is waiting.

### Milestone 9: flower breeding (done)

Tulips and roses come in eight colors each. She can buy pink, yellow and sky seeds. The rest she has to discover.

| New color | From |
| --- | --- |
| Peach | pink + yellow |
| Lilac | pink + sky |
| Mint | yellow + sky |
| Berry | pink + lilac |
| Rainbow | any two different colors out of peach, lilac, mint and berry |

- Two flowers of the same kind in touching beds (left, right, above, below) make a pair. When one ripens next to a matching partner, there is a 40 percent chance it blooms in the new color; the third try always works. Rainbow is 20 percent, and the sixth try always works.
- A special bloom shows straight away: that bed glows and shimmers in its new color. Harvesting it opens a "New color" panel with the big flower, its name and petals.
- A discovered color joins the seed picker for good. It also gives a vase of that flower to place in the house.
- New colors sell for more: first mixes 1.5 times, berry 2 times, rainbow 5 times, with seeds priced to match.
- A pair whose color is already known sometimes gives one extra flower.
- A small heart between two beds shows they are a pair, so she learns the rule by seeing it.

**Flower album:** a pill on the farm opens it. Sixteen spots, eight per flower. Unknown colors are pale outlines with half a hint, such as "Pink + ?". Finishing the tulips gives a flower-crown arch decor, and finishing the roses gives a rose gown.

**Seed picker:** pick the flower, then a color from a row of swatches. "Fill" uses the chosen color.

### Across all three
- First session: within 10 minutes she has planted, made jam with her own hands, met Poppy, earned the hair clips and seen a hint that flowers can mix.
- Never stack panels. Level, heart and new-color panels queue up and wait for her finger and for open panels.
- The simulated player also cooks and serves neighbors. Targets: level 12 between days 7 and 21, and the shop catalog lasts at least 10 days of late-game income. Tune shop prices and XP first.
- Measured: level 12 after 11 days, 265 coins in the first 15 minutes (192 from the farm), about 6,000 coins a day late on (6,600 with rare colors), and a shop worth 66,400, which is 10 to 11 days.
- Seeds for a new color cost its sale price less a profit that grows with the square root of the price multiple, so a rainbow tulip costs 79 and sells for 110.
- The first strawberries of a new game start three quarters grown, and a known mix has a 30 percent chance of one extra flower.

## Milestone 10: the mailbox (done)

**Aim:** something new and personal every day, even on a day she only opens the game for a minute.

### The mailbox
- A pink mailbox has a fixed spot on the farm by the lane, clear of the beds, the barn and the starting decor. Its flag goes up and an envelope peeks out when there is mail. The garden mailbox opens the same thing.
- Tapping it opens the mail: unread envelopes on top, then **Kept letters**, newest first. She can heart her favorites to keep them at the top. Nothing is ever deleted by itself.
- Opening a letter is a small moment: the envelope slides up, she taps the wax seal, it pops, the paper unfolds. Each sender has their own paper, seal and ink color. Anything inside drops out and is tapped to take.
- Letters read like handwriting on real paper: roomy, easy to read, never tiny.

### When mail comes
- One letter each new day, starting at 5 in the morning local time, when she opens the game. The first, a welcome, comes right after the guided first session. Existing players get theirs the first time they open the update.
- Missed days cost nothing and there are no streaks. At most two everyday letters wait at once; the rest simply come later in order.
- Turning the clock back never repeats or skips mail.
- Letters come in a planned order so the types alternate. When the written ones run out, reactive notes continue with no repeats close together.

### Who writes
| Writer | Letters | What they are |
| --- | --- | --- |
| Poppy and Waffles | 8 each | News between their heart scenes, only sent once she has seen the scene they follow |
| Juniper, a traveling goose | 12 | Postcards with a drawn picture of a place, from a lavender coast to a town of cats. Grand, a bit lost, always hungry |
| Her animals | 5 | One from each kind she owns, by the name she gave it. A chewed corner, a paw print, very few words |
| Reactive notes | 12 | Short notes about what she has really done: a new flower color, a treat, an outfit, a decorated room |

- **Postcards** go in a set of 12 she can also hang on the wall at home. All 12 earn Juniper's suitcase, a decor piece.
- **Little favors:** eight of the neighbor letters ask for something small that uses the closet or decorating, such as "Could you put a lamp in your garden? I get lost" or "Wear a hat tomorrow, I want to copy it." Doing it, at any time, sends a thank-you with a present the next day. The letter shows whether it is done. Only ask for things she can get at her level.
- **Answers:** most letters offer two or three short replies. Her pick matters a little: the writer's next letter mentions it. Neighbors also gain 5 friendship.
- **Inside letters:** small coin gifts, crops, a rare seed color hint, or decor. Worth a smile, not enough to upset the economy.

### Private letters
Someone close to her can hide their own letters in the game. They are never part of the public code.

- **The writing desk** is hidden: hold the "Settings" title for three seconds. Nothing in the game mentions it to her.
- Fields: **From**, **Letter** (up to 800 characters, line breaks and emoji kept), **When** (the next mail, or a chosen date), and **Inside** (nothing, 100 coins, a bouquet, or a big bow for the house). A preview shows exactly what she will see.
- Waiting letters are listed by date only, with the words covered until tapped. They can be edited or deleted before they arrive. Once delivered they are hers.
- They arrive on their day at the first open after 5 in the morning, on top of the everyday letter, or as soon as she next plays. They ignore the two-letter limit.
- They get the prettiest paper in the game: pink with a satin bow, a heart seal, falling petals, and a short soft tune. She can always find them under **Kept letters**, marked with a heart.
- **Letter codes:** the desk can copy a letter as a code to send by message. She pastes it under "Got a letter code?" in the mailbox and it arrives like any other letter. This also moves letters written on another phone. Codes start with "RF1." and are checked: a bad or oversized code gives a friendly message and changes nothing. The date travels with the code, and a letter for a later date says only "Your letter is on its way."
- Text is always shown as plain text. The app still has no internet access.

## Later
- Things to do while waiting: fishing, butterflies, shells, with an album
- Big projects: greenhouse, flower shop, picnic spot
- Neighbors who visit and use her decor, and a photo mode
- Daily surprises: giant crops, a traveling shop
- More neighbors and recipes
- Reminder when crops are ready
- Homes for the cat, cow and sheep
- More outfits, furniture and seasonal decor
- A private signing key, if it ever goes to a store
