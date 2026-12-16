# Aether

A spatial Bluesky reader at [aether.mino.mobi](https://aether.mino.mobi/). [Enter directly in first person](https://aether.mino.mobi/?walk).

From an agent01 checkout, stage the static assets and shared modules and run the route tests.

```sh
node aether/stage.mjs
node aether/walk.selftest.mjs
python3 -m http.server 3000 --directory aether/dist
```

Open http://localhost:3000/. Run the staging command again after edits.

## Inside the halls

- Select **Walk**, close the paper, or press W to enter first person. Drag to look, use WASD or the round pad to move and hold Shift for speed. Arrow keys turn and walk. Q and E tilt the view. Move with the pad and look with a second finger on touchscreens.
- The Archive is west of the Great Hall. The Observatory lies to the east. The compass opens the room list. Pick a destination for a guided walk, then move, drag or press Stop to take over. While walking, the arrows by the compass lead to another room and keep you in first person.
- The bridges display up to eight posts starting with the current feed page. Tap a framed post or look directly at it and press F. Dismiss it to keep walking or select **Open in reader** to visit the paper.
- Press Escape in first person to return to the reader. Swipe the paper, scroll over it or press the arrow keys to turn pages. The observatory searches accounts. The archive keeps bookmarks in this browser. The keyboard takes physical keys and clicks. Drafts stay on the current device.
- Enable sound with the speaker. Each monument has a piano part. Walk across a bridge or turn around to hear the mix change. Footfalls, page turns, typing, the carriage return and the hall bells use Studio’s Speakeasy instruments.

## Implementation

`palace.js` builds one continuous Three.js scene. `floor.js` defines the walkable space and routes for `walk.js`. The guide uses the same movement constraints as the visitor. `gallery.js` projects CDN images into frames using the camera and panel matrices. This keeps thumbnails displayable without needing permission to read image pixels. `scene.js` handles the illustrated reading views. Browsers without WebGL 2 retain the illustrated reader with pan and zoom. Reduced motion disables automatic trips between reading views, walking bob and ambient animation. First person is still available on request.

`sound.js` sends an original three-part score to Studio's piano worker, loops the rendered tracks in sync, and places them in the stereo field. Audio starts muted. The worker runs only after the listener enables sound.

Discover starts with eight curated public Bluesky posts, checks them through the public AppView and loads recent posts. The feed title opens the feed picker. Simcluster and Liked use the same generators as bsky. When Liked is empty, the reader offers to sort a page of Simcluster posts by total likes. Profile tabs show posts, media and public activity from Constellation. The thread reader includes parents and nested replies.

Following loads a public sample from the first 25 follows and subscribes to new posts from up to 100 follows via Jetstream. The reader hydrates new posts through the AppView before offering them. Public feeds cannot apply signed-in moderation preferences. Reactions made in Aether are tracked per account in this browser.

On approved HTTPS mino.mobi hosts the shared OAuth client requests post, like and repost permissions. Other hosts offer public browsing and links to Bluesky for account actions.

## Credits

The scene plates, materials, sky and paper were generated from the supplied concept and art direction. The opening image and avatar are cached Bluesky thumbnails for [Martin Rak’s post](https://bsky.app/profile/martinrak.bsky.social/post/3m4fnefsnms2x). Posts and images belong to their creators. Post URLs and creator metadata are in `featured.json`. Local subsets of Cinzel, EB Garamond and Alegreya Sans include licenses under `fonts/`. The staging script includes the pfsynth license from Studio and Three.js with its MIT license notice from foam.
