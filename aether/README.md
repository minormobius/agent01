# Aether

A spatial Bluesky reader at [aether.mino.mobi](https://aether.mino.mobi/). [Enter directly in first person](https://aether.mino.mobi/?walk).

From an agent01 checkout, stage the static assets and shared modules and run the route tests.

```sh
npm ci --prefix aether --ignore-scripts
node aether/stage.mjs
node aether/records.selftest.mjs
node aether/walk.selftest.mjs
node aether/tuning.selftest.mjs
python3 -m http.server 3000 --directory aether/dist
```

Open http://localhost:3000/. Run the staging command again after edits.

## Inside the halls

- Select **Walk**, close the paper, or press W to enter first person. Drag to look, use WASD or the round pad to move and hold Shift for speed. Arrow keys turn and walk. Q and E tilt the view. Move with the pad and look with a second finger on touchscreens.
- The Archive is west of the Great Hall. The Observatory lies to the east. Take either aisle around the typewriter and cross the north bridge to the Alchemical Annex. The compass opens the room list. Pick a destination for a guided walk, then move, drag or press Stop to take over. While walking, the arrows by the compass lead to another room and keep you in first person.
- The bridges display up to eight posts starting with the current feed page. Tap a framed post or look directly at it and press F. Dismiss it to keep walking or select **Open in reader** to visit the paper.
- Press Escape in first person to return to the reader. Swipe the paper, scroll over it or press the arrow keys to turn pages. The observatory searches accounts. Saved keeps bookmarks in this browser. The keyboard takes physical keys and clicks. Drafts stay on the current device.
- Tap the speaker on a post to hear Duende Radio. The dial shows the station and the post’s average AFINN score. Turn the page to retune the live piano and guitar. Tone shifts immediately and the musicians pick up the new settings at the next bar they compose. The music quiets during videos and Webtiles.
- Walking brings back the music of the halls. Each monument has a piano part. Walk across a bridge or turn around to hear the mix change. Footfalls, page turns, typing, the carriage return and the hall bells use Studio’s Speakeasy instruments.

## Reading modes

- [The Archive](https://aether.mino.mobi/?archive) opens the current feed as an illuminated manuscript. Select **Auto-turn** once to scroll and turn pages. Reading time increases with post length. Swipe, use the arrows, or pause to interact.
- [The Alchemical Annex](https://aether.mino.mobi/?walk=annex) displays orbiting posts. [Visions](https://aether.mino.mobi/?annex) plays recent posts and replies from up to twelve verified mutuals in the first hundred follows. With an account, Aether looks up that profile's mutuals automatically. Visitors see a labeled feed preview and can select its title to enter any public handle. Select a moving portrait to jump to another contributor. Tap **Exit** in the upper right to leave Visions or the Archive. On phones you can pinch to zoom while reading. Double taps leave the scale alone.
- Select an author's portrait on an open post to browse their profile. The post controls open conversations, like, repost, quote, bookmark and share. Comments and quotes open editable drafts. Only Publish writes a post.

## Media and location

Closing the reader in first person restores the position and direction where you opened it. Use Back inside a conversation, profile or reply to revisit the original frame or manuscript page. Selecting a destination still travels to it.

- A frame marks video and quoted authors. Open it to play the clip. Quotes include their own media, even on a post that also has a picture or video. Select a quote heading to open its thread.
- Video starts on demand. Playback pauses the automatic reader. Aether stages the shared Bluesky player and pinned light build of hls.js locally. Native HLS is available on supported WebKit devices. The library loads only when needed.
- Open an HTTPS link or website card to visit it in a Webtile. A sandboxed iframe allows scripts and forms and is removed on close. Sites can decline framing or require capabilities the sandbox restricts. The new tab control opens the original address. HTTP links open externally.

## Implementation

`palace.js` builds one continuous Three.js scene. `floor.js` defines the walkable space and routes for `walk.js`. The guide uses the same movement constraints as the visitor. `gallery.js` projects CDN images into frames using the camera and panel matrices. This keeps thumbnails displayable without needing permission to read image pixels. `scene.js` handles the illustrated reading views. Browsers without WebGL 2 retain the illustrated reader with pan and zoom. Reduced motion disables automatic trips between reading views, walking bob and ambient animation. First person is still available on request.

`sound.js` sends an original four-part score to Studio's piano worker, loops the rendered tracks in sync, and places them in the stereo field. Audio starts muted. After the listener enables sound on a post, `duende.js` loads the English AFINN lexicon and Studio’s Duende Radio. `tuning.js` scores the author’s text locally, skipping handles and URLs and matching phrases before individual words. Mean valence, strength and the balance of opposing words steer the eight station presets. Posts without a match tune to Rain on Glass. The score is a musical cue and can miss context or sarcasm. The radio worker receives only dial values and playback settings.

Simcluster is the default. If unavailable, Discover starts with eight curated public Bluesky posts, checks them through the public AppView and loads recent posts. The feed title opens the feed picker. Simcluster and Liked use the same generators as bsky. When Liked is empty, the reader offers to sort a page of Simcluster posts by total likes. Profile tabs show posts, media and public activity from Constellation. The thread reader includes parents and nested replies.

Following loads a public sample from the first 25 follows and subscribes to new posts from up to 100 follows via Jetstream. The reader hydrates new posts through the AppView before offering them. Public feeds cannot apply signed-in moderation preferences. Reactions made in Aether are tracked per account in this browser.

[For You](https://aether.mino.mobi/?feed=for-you) uses the same @spacecowboy17 feed as /bsky. A signed-in reader can grant the additional getFeedSkeleton scope on demand. The browser requests a short-lived token from the account's PDS for that specific generator and method, sends it to the shared bsky.mino.mobi relay and fetches the visible posts in generator order from the public AppView. No feed tokens are persisted.

On approved HTTPS mino.mobi hosts the shared OAuth client requests post, like and repost permissions. Other hosts offer public browsing and links to Bluesky for account actions.

## Credits

[AFINN-en-165](https://github.com/fnielsen/afinn) by Finn Årup Nielsen is staged from Rite’s [English lexicon](../rite/lexicon/data/afinn.json). Studio uses the unmodified measured response of a Manuel Contreras classical guitar (Madrid, 1971) from [Robert Mores, measured guitars](https://zenodo.org/records/4604577), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Studio Cycle supplies the stellar positions, colors and constellation figures for the rotating sky in `heavens.js`. The staged `studio/cycle/stars.js` contains the d3-celestial license and attribution. The scene plates, materials and paper were generated from the supplied concept and art direction. The opening image and avatar are cached Bluesky thumbnails for [Martin Rak’s post](https://bsky.app/profile/martinrak.bsky.social/post/3m4fnefsnms2x). Posts and images belong to their creators. Post URLs and creator metadata are in `featured.json`. Local subsets of Cinzel, EB Garamond and Alegreya Sans include licenses under `fonts/`. The staging script includes the pfsynth license from Studio and Three.js with its MIT license notice from foam.
