# Déjà View

A layout memory game for UX teams. A screen design appears for five seconds, then you have 30 seconds to drag its components back into place. Each rebuild is scored out of 1000 on placement, layout, alignment and spacing. A game is 3, 5 or 8 screens, and the highest total wins.

Play alone, or share a room code and play together. No accounts are needed.

## Files

| File | What it holds |
|---|---|
| `index.html` | Page and styles |
| `screens.js` | The 35 screens, how they are drawn, and the scoring |
| `app.js` | The game, results and rooms |
| `avatars.js` | The characters people get in the lobby |
| `how-it-plays.gif` | The preview in the lobby, with a still `.png` for people who turn motion off |
| `xmas.js` | The Christmas theme, on from 1 December to 6 January. The switch is `XMAS` in the head of `index.html` |
| `net.js` | Firebase connection, plus a local stand-in with pretend teammates |
| `config.js` | Firebase config. Set it to `null` to run rooms as a local try-out |
| `database.rules.json` | Rules to paste into the Firebase Realtime Database |
| `tests/screens.js` | Checks that every screen sits on the grid and scores sensibly: `node tests/screens.js` |

There is no build step. When you change a script, raise the `?v=` number on the script tags in `index.html`, so browsers fetch the new one. To run it locally, serve the folder, for example with `npx http-server`.

## Add a screen

Add an entry to `SCREENS` in `screens.js`. The canvas is 960 × 600, every position and size is a multiple of 8, and piece ids are at most four characters. Then run the check above.
