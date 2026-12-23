# Ribbon Farm

A small, cozy farming game for Android. Grow plants in real time, cook treats in the café, befriend the neighbors, breed new flower colors, look after animals, dress up, and decorate a cottage and garden. It works offline and has no ads or purchases.

## Play it
On an Android phone, download [RibbonFarm.apk](https://github.com/rsarangaya/AndroidAppTest2Eboogaloo/releases/download/play/RibbonFarm.apk) and open it to install. The link always has the newest build. You can also open `app/src/main/assets/index.html` in a browser.

See [STATUS.md](STATUS.md) for what works and [PLAN.md](PLAN.md) for what is next.

## Where things are
The game is in `app/src/main/assets`:

| File | What it holds |
| --- | --- |
| `game.js` | Rules, prices, grow times, saves |
| `art.js` | Plants, animals, furniture, garden decor, wallpapers |
| `avatar.js` | The character and all clothes |
| `friends.js`, `story.js` | The neighbors and what they say |
| `treats.js` | Treats and the café room |
| `ui.js`, `style.css` | Screens and touch controls |
| `cafe.js`, `neighbors.js`, `flowers.js` | Cooking, conversations and breeding screens |
| `letters.js`, `mailbox.js`, `mailart.js` | The mailbox: the letters and their rules, the screens, and the pictures |
| `boot.js` | Starts the game |

`MainActivity.java` shows the game full screen, stores the save and copies letter codes.

The handwriting on the letters is Patrick Hand, under the SIL Open Font License (`hand-LICENSE.txt`).

- Test the rules: `node --test 'tests/*.test.js'`
- Play it through in a browser (needs Playwright): `node tests/playthrough.js`
- Build: `gradle assembleRelease` (JDK 17, Android SDK 35)

`app/sideload.keystore` is a public key for installing the app directly. Create a private one before releasing on a store.
