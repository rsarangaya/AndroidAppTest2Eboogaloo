# Ribbon Farm

A small, cozy farming game for Android. Grow plants in real time, look after animals, dress up, and decorate a cottage and garden. It works offline and has no ads or purchases.

## Play it
Each push builds an APK: open the **Actions** tab, pick the latest run, and download **RibbonFarm**. Unzip it and open the APK on the phone. You can also open `app/src/main/assets/index.html` in a browser.

See [STATUS.md](STATUS.md) for what works and [PLAN.md](PLAN.md) for what is next.

## Where things are
The game is in `app/src/main/assets`:

| File | What it holds |
| --- | --- |
| `game.js` | Rules, prices, grow times, saves |
| `art.js` | Plants, animals, furniture, garden decor, wallpapers |
| `avatar.js` | The character and all clothes |
| `ui.js`, `style.css` | Screens and touch controls |

`MainActivity.java` shows the game full screen and stores the save.

- Test the rules: `node --test 'tests/*.test.js'`
- Build: `gradle assembleRelease` (JDK 17, Android SDK 35)

`app/sideload.keystore` is a public key for installing the app directly. Create a private one before releasing on a store.
