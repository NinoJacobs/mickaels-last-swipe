# Mickael’s Last Swipe

A mobile bachelor-party swipe game with an original green, cream and gold casino theme. Plain HTML, CSS and JavaScript. No install, backend, keys or build step.

## Play

Open the published GitHub Pages address on one phone. Tap **Deal the profiles**. Swipe the portrait left to pass or right to match; the labelled buttons and desktop left/right arrow keys work too. Every profile appears once per shuffled round.

Each decision keeps the current portrait on screen. Mickael can defend his choice and guess the guy. Tap **Reveal who it is**, then **Next profile** when everyone is ready. Revealing is optional; unrevealed identities stay hidden in the recap. The recap groups matches and passes; **Play again** starts a new shuffled round.

## Replace the demo cards

The supplied eight cards are **illustrated demos**, not photos of your friends. Their real names are placeholders. To personalize:

1. Put your edited photos in `assets/profiles/` as `01.jpg`, `02.jpg`, …, `08.jpg`. Use portrait-oriented images; roughly 900 × 1200 pixels is ideal. Only put files intended to be public in this repository.
2. Edit **`profiles.js`**. Each entry has `displayName`, `realName`, `job`, `hobbies` (a list), `redFlag`, and `photo`. Replace `Demo player 1`, etc. with each guy’s actual first name. Adjust the fictional profiles as you like.
3. If you use another file name or format, set that entry’s `photo` to, for example, `./assets/profiles/alex.webp`. Keep the `./` prefix and match capitalization exactly. Avoid putting real names in the photo itself if Mickael should guess.
4. Commit and push both the photos and `profiles.js` to the default branch. Wait for the GitHub **pages build and deployment** run, then refresh the site. Missing images automatically fall back to local illustrations labelled **ILLUSTRATED DEMO**. A working photo automatically removes its demo label.

You can add or remove entries; the deal count, shuffle and recap adapt to the deck. Empty or invalid decks show an explanatory message.

`realName` is hidden in the game interface until Reveal. Since this is a public static website, names and images are accessible in the source; this is a party guessing mechanic, not access control. Rounds are held only in memory, so refreshing starts over. There are no analytics, external fonts or third-party image requests.

## Local preview

Open `index.html` directly, or serve the project with any static server. For example, from this folder:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. To check project-URL compatibility, serve the parent folder and open `/mickaels-last-swipe/`.

## GitHub Pages

In repository **Settings → Pages**, choose **Deploy from a branch**, the default branch, and **/ (root)**. All assets use relative paths. `.nojekyll` keeps this a plain static deployment. No build configuration or dependencies are needed.

## Verification

Browser checks cover touch swipes in both directions, ignored short/vertical gestures, duplicate input locking, buttons, arrow keys, reveal, the manual Next pause, all eight unique profiles, recap, all-match/all-pass rounds, replay, fallback images, real-photo replacement, and controls fitting phone viewports from 375 × 667 to 430 × 932 and desktop. Test tools and screenshots are kept outside this public game repository.
