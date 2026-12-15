# Aether

A spatial Bluesky reader for the existing `b` site at `/aether/`. No build step.

From the agent01 checkout, stage the shared OAuth client the same way as the b deployment workflow, then serve the b directory.

```sh
mkdir -p b/packages/oauth-client
cp packages/oauth-client/auth.js b/packages/oauth-client/
python3 -m http.server 3000 --directory b
```

Open http://localhost:3000/aether/. The downloadable copy has the two imports already staged. From its root use `python3 -m http.server 3000` and open the same route.

## Inside the hall

- Drag to look around. Use a wheel or double tap the scenery to zoom. The glints are interactive. Close the paper or press Escape to see the full room. The compass opens a room list.
- Swipe the paper, scroll over it or press the arrow keys to turn pages. In exploration mode the arrows move between rooms.
- The observatory searches accounts. The archive stores bookmarks in this browser. The keyboard accepts both physical keys and clicks. Drafts stay in local storage on the current device.
- Sound starts muted. Reduced motion preferences suppress the floating dust and transition effects.

## Implementation

`scene.js` projects the hall, machine and foreground onto separate meshes in WebGL 2. An empty hall plate fills exposed areas as the camera moves. This is a limited range of camera movement with transitions to related views. Browsers without WebGL use the original flat plates with pan and zoom.

Discover starts with eight curated public Bluesky posts, checks their URIs against the public AppView, and loads recent posts from the selected accounts. Refresh replaces the selection with recent posts. Following is a public approximation built from up to 25 followed accounts. It cannot apply signed-in moderation preferences. Reactions created here are tracked per account in local storage. Bookmarks are device-local.

On approved HTTPS mino.mobi hosts the shared OAuth client handles authentication and requests post, like and repost permissions. Other hosts offer public browsing and links to Bluesky for account actions. A draft can be handed to the Bluesky composer. The preview never asks for a password.

## Credits

The scene plates and paper were generated from the supplied concept and art direction for this project. The opening image and avatar are cached Bluesky thumbnails for [Martin Rak’s post](https://bsky.app/profile/martinrak.bsky.social/post/3m4fnefsnms2x). Posts and images belong to their respective creators. Post URLs and creator metadata are in `featured.json`. Local Latin subsets of Cinzel, EB Garamond and Alegreya Sans are distributed with their licenses under `fonts/`.
