# Mickael’s Last Swipe

A mobile bachelor-party swipe game with a Tinder-inspired dark interface, full-portrait cards, coral gradients and circular Pass/Match controls. Plain HTML, CSS and JavaScript. No install, backend, keys or build step.

## Play

Open the published GitHub Pages address on one phone. Tap **Deal the profiles**. Swipe the portrait left to pass or right to match; the labelled buttons and desktop left/right arrow keys work too. Every profile appears once per shuffled round.

Cards follow your finger with rotation and LIKE/NOPE stamps. Short or cancelled drags spring back. A completed swipe flies out and returns the **same** profile for guessing; button and keyboard decisions use the same animation. Inputs lock immediately so each decision counts once. Reduced-motion preferences skip the animations.

Each card starts with just the portrait and fictional name. Tap **View bio** or the portrait to slide up the job, hobbies, backstory and red flag. Close with the X button or Escape. On smaller phones, scroll inside the panel to read everything. Opening or scrolling the panel never records a swipe. Each decision pauses on the current portrait. **Reveal who it is** shows the real first name and original photo; **Show edited photo** lets you compare the two. The clean 4:5 original portraits, with screenshot interfaces and borders removed, live in `assets/originals/`, use numbered `01-4x5.webp` style filenames, and are not requested before Reveal. Mickael can defend his choice and guess the guy. Tap **Reveal who it is**, then **Next profile** when everyone is ready. Revealing is optional; unrevealed identities stay hidden in the recap. The recap groups matches and passes; **Play again** starts a new shuffled round.

## Add your edited photos

The seven profiles use your supplied edited portraits, mapped to the names below. The unnamed #2 entry is omitted.

| Reveal name | Photo file | Fictional profile |
| --- | --- | --- |
| Nino | `assets/profiles/01.webp` | Nina |
| Clint | `assets/profiles/03.webp` | Clintina |
| Tristan | `assets/profiles/04.webp` | Tristina |
| Haytham | `assets/profiles/05.webp` | Hayley |
| Heinrich | `assets/profiles/06.webp` | Henrietta |
| Leo | `assets/profiles/07.webp` | Leona |
| Adriaan | `assets/profiles/08.webp` | Adriana |

1. Put the edited photos at the paths above. Portrait-oriented images around 900 × 1200 pixels are ideal. Only include files intended to be public.
2. Edit **`profiles.js`** to change `displayName`, `realName`, `job`, `hobbies` (a list), `bio`, `redFlag`, `photo`, or optional `originalPhoto`. An original photo is requested only after Reveal; the reveal then offers a toggle between the original and edited portraits.
3. For different filenames or formats, change `photo`, for example to `./assets/profiles/01.webp`. Keep the `./` prefix and match capitalization exactly. Avoid embedding real names in the photo if Mickael should guess.
4. Commit and push the photos and any data edits to `main`. Wait for the GitHub **pages build and deployment** run, then refresh. Missing images fall back to illustrations labelled **ILLUSTRATED DEMO**; a working photo removes its demo label.

You can add or remove entries; the deal count, shuffle and recap adapt. Empty or invalid decks show an explanatory message.

`realName` is hidden in the game interface until Reveal. Since this is a public static website, names and images are accessible in the source; this is a party guessing mechanic, not access control. Rounds are held only in memory, so refreshing starts over. No analytics, external fonts or third-party image requests.

## Local preview

Open `index.html` directly, or serve the project with any static server. For example, from this folder:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. To check project-URL compatibility, serve the parent folder and open `/mickaels-last-swipe/`.

## GitHub Pages

In repository **Settings → Pages**, choose **Deploy from a branch**, `main`, and **/ (root)**. All assets use relative paths. `.nojekyll` keeps this a plain static deployment. No build configuration or dependencies are needed.

## Verification

Browser checks cover touch swipes, short/vertical/cancelled gestures, drag tracking, spring-back and exit/return animations, duplicate input locking, buttons, arrow keys, reveal, manual Next, unique profiles, recap, all-match/all-pass rounds, replay, reduced motion, fallback images, real-photo replacement, and phone and desktop layouts. Test tools and screenshots remain outside this public game repository.
