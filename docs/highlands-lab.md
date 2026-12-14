# Drift Highlands · Track A lab

14 December 2026, KST. [Runnable project](../README.md) · [Intent and review](highlands-proposition.md) · [Measurements](highlands/metrics.json)

## What is worth carrying from Playce?

Can I come back to the exact spot where I saw something beautiful and hear what another person contributed to it? A photograph usually preserves the view and leaves me outside it. In this experiment I can take a picture in flight, screen it with someone else's composition, see the print on my hill the next day and step into that view again. The photograph freezes the pod in place. The living scene continues to move.

I re-read the [authorized Playce repository](https://github.com/Research2Product/playce) through signed-in Aside. Reviewed the README, architecture, Android and tools documentation and the implementations below on main. [Earlier read-only observations](research.md) include My Room, both home images, the prop acceptance image, the shared trip scene and the ambient asset listing. These are observations of existing product paths. I did not benchmark or run the native app. Private images, source and credentials stay in the original repository.

| Goal | Evidence in the existing product | What the person can test here |
| --- | --- | --- |
| Find an activity from home | The daylight and night views show places joined by light. Android home/BuildingLayout.kt and warp/BridgePlan.kt address placement, selection and continuity between views. The plaza already has 3D navigation, lighting, motion and a reflection pass in plaza/CityRenderer.kt. | Follow the tower across the lake, interrupt the trip, look back at home and photograph the approach. The view can be chosen *between* destinations. |
| Know what the other person contributed | The documented paired experience and room/Duet.kt bring two interests together in a lounge. In the reviewed journey the activity defines where to meet. | The camera supplies one contribution. At the tower or village, listen to the other. A streak of light comes from the chosen location. The score changes the rhythm and palette of the sky lanterns. |
| Experience a memory together and return to it | Android room/Darkroom.kt connects contributors and the timing of a shared reveal. My Room places personal context at meaningful objects. | The chosen frame becomes a real surface on the lake. Three recent prints live on the hill. Tapping one restores the camera, time of day and music. The album can project the original JPEG again. All users and contributions here are fictional. |
| See autonomous work | The tools documentation and server/application/tool-queue.ts describe asynchronous work and isolated room tools. | After confirmation a local sequence moves light, raises the screen, adjusts the sky, projects the photograph and releases lanterns. The person can interrupt the camera or override the time of day. The sequence uses fixed rules. No model, server or tools run at playback. |

The narrow gap in the reviewed flows is the connection between *where I stood*, *what you made* and *what now exists there*. The first Drift prototype let a person inspect linked memories around a fixed focus. Here the camera position is an input to the experience. On a return visit, the path itself holds the record. The experiment does not establish that people will feel closer or that this is the right default for Playce.

## Visual studies and iteration

[Sunwind](https://sunwind-cycling-h7k9.tokengremlin.chatgpt.site/) showed how near vegetation moving past the camera gives distant terrain scale. I used a winding meadow trail, blades, flowers and a fence as foreground, a reflective lake and an elevated rail line in the middle, then ridges and the migrating pod. The walk, glide, overhead and cinema cameras share these coordinates. Clicking a whale gives cinema a moving subject. The entire trip stays interruptible.

[Afterlight](https://afterlight-piscine-des-ormes.openai.chatgpt.site/) stalled at its loader on the first attempts in Aside. A later clean Chrome run rendered both references, including the pool hall, shafts, warm patches, truss shadows and reflections. I used the contrast between warm focal lighting and a cooler environment at an outdoor cinema. I could observe the frames, not the exact rendering algorithms or the models used to make them. Both references informed visual decisions. No reference assets, scenes or source were imported. See the [previous reference log](research.md) for the other studies and access gaps.

| Observe | What changed after inspection |
| --- | --- |
| [First approach](highlands/day.jpg) and [dusk](highlands/dusk.jpg) | A large idle screen hid the lake. The projection now rises only for a show. Thinned the initial controls, varied the tree profiles, added the train, moving sails and birds. Changing time adjusts window light, water, shadows, clouds and lamps in one world. |
| [Pod](highlands/pod.jpg) and [overhead](highlands/aerial.jpg) | A landscape tour made the pod look like scenery. Added picking and a moving camera beside it. Kept a capture button in cinema for touch users. Entering walk mode over water now lands on a nearby dry surface. |
| [Choice](highlands/compose.jpg), [approach](highlands/approach.jpg) and [screening](highlands/screen.jpg) | Connected the music to visible places and gave each route its own origin. Preserve portrait and landscape framing on the screen. Let the user cancel before anything reaches the album. |
| [Return visit](highlands/hill-print.jpg) | The album alone left the world unchanged on reload. A line of prints now appears by the path. Each print carries the contributor's name and song. Selecting it plays the corresponding score and moves the camera back. |
| [Touch layout](highlands/mobile.jpg) and [portrait show](highlands/phone-screen.jpg) | Compact buttons, a touch joystick and a wider vertical field of view preserve access to the scene. Portrait shots fit in the projection with side margins. |

## Reusable parts

- [Terrain](../highlands/land.js) supplies one height function to terrain, trees and the walking controller. A separate floor query accounts for the pier. The [meadow](../highlands/field.js) batches blades and petals and moves their tips in a vertex shader. The village, pier, train and observatory use shared primitive builders. The valley is bounded and authored. It has no continuous terrain streaming or complete building collisions.
- [Lighting](../highlands/light.js) uses a moving directional key with a shadow map, hemisphere fill, local projector light, sky noise, fog, depth samples for shafts, glow and a final composite. A reflected camera clips below the lake and draws to a target at 48% of each main dimension. Ripples distort its projection. The main target uses half float when supported and has an 8-bit fallback. This approximates bounce light. It does not solve global illumination. Some edges alias. Reflection and shadow resolution are finite.
- [Whales](../highlands/whale.js) use sampled body sections, individual flippers, flukes, moving surface vertices and a fine luminous pattern. The [camera](../highlands/pilot.js) follows the lead whale in local coordinates. Tap tests use the undeformed mesh and can miss the tip of a moving fin.
- [Theater](../highlands/theater.js) takes an image and a score selection. A clean frame is read after rendering and compressed locally to a JPEG up to 1440 pixels on its longer edge. A 1280 × 720 canvas fits it into the screen. The projector, score route and 192 instanced lanterns run on the same local timeline. [Music](../highlands/music.js) synthesizes two original note sequences. The animation shares a tempo cue with the song and does not analyze audio.
- [Gallery](../highlands/gallery.js) maintains three reusable textures, invalidates stale image loads and projects hit targets from actual world coordinates. An accepted album entry holds a photo, place, artist selection and camera pose with zoom and daylight. Changing aspect ratio changes the view. The still image preserves what the camera actually saw. No attempt is made to rewind animal movement.
- [Storage and UI](../highlands/ui.js) use `playce.highlands.projections.1` in the current browser origin. Saving can fail due to browser policy or quota. In this case the record stays in memory and the UI reports it. There is no multi-tab merge. Use one tab and synthetic content. Downloaded photos remain separate. A photograph of the gallery can contain previous prints.

## Integration hypothesis

Start with a single opt-in event attached to an existing group photography activity. Keep the native routes available. Load the bundled renderer in a restricted host after checking device support. Give it a versioned snapshot of the terrain, viewer-authorized pictures, contributors, camera poses and licensed score identifiers. The host must filter private and unreleased material **before** it sends the snapshot, including any summary counts or coordinates. The lab's browser storage is disposable and has no authority over membership.

A future assistant could propose a soundtrack from permitted contributions, explain the pairing and wait for the participants' decision. Use the existing job lifecycle for pending, complete, failed and retried work. Keep a stable event identity so retries cannot create a second release. A cancelled or failed job must leave the private frame available. Let an approved event change a route, display and personal print without rebuilding the environment. Recheck rights when entering, projecting and exporting. Clear textures and cached images on revocation or profile switch. Actual AI, group controls, moderation, cross-device sync and publishing remain product work.

For a product trial, compare the current photography flow and this one with the same pair and images. Observe whether each person can identify the other contribution, return to the source viewpoint unaided and tell who can see the result. Measure mistaken publication expectations separately from navigation success. No participant trial was conducted.

## Run conditions

This Track A iteration began around 12:36 KST on 14 December 2026. The proposition was recorded before code in commit 692f9a9. The first complete camera, capture and replay browser pass finished around 13:12, with the physical print path verified around 13:16. Timing includes design, research, coding and rendered inspection. No separate budget or target frame rate was supplied.

Authoring used Codex identified in this session as based on GPT-6. Exact checkpoint, sampling settings, temperature and seed were not exposed. There is no verified Astra 6.3 run. The user provided goals, feedback and references. No manual art, mesh or code edits by a human were observed. The scene layout, colors, symbols, authored paths, character profiles, melodies and shaders live in source. Seeded fields, geometry, light, motion and audio are created locally. No generated concept images, imported models, third-party recordings or network inference are used.

Runtime dependencies are Three.js 0.187.0 (MIT), Fontsource DM Sans Variable and Instrument Serif 5.3.1 (SIL OFL 1.1). Korean uses the host's installed fonts. [Licenses](../public/licenses) travel with the offline file. See the [lockfile](../package-lock.json) for exact versions. Vite 8.4.2 (MIT), Prettier 3.10.3 (MIT) and Playwright Core 1.66.0 (Apache-2.0) support build and verification. The earlier generator retains glTF Transform Core 4.5.1 (MIT) and gltf-validator 2.0.0-dev.3.10 (Apache-2.0). Chrome and FFmpeg were local tools for a walkthrough with the app's synthesized audio. No project-wide license was chosen on the owner's behalf.

## Performance and constraints

Final browser verification completed around 13:20 KST, about 44 minutes from the start of this iteration. Node 24.22.2, Windows, headless Chrome 158.0.8127.108 and ANGLE Direct3D 11 on a GeForce RTX 3050. [Raw results](highlands/metrics.json) come from the production build. Each row covers 120 consecutive animation frame intervals after warmup. FPS divides the interval count by elapsed seconds. The 95th percentile uses nearest rank. The last sampled render includes the reflection and post passes. Renderer counts vary with visibility and shadow refresh.

| Scene | CSS viewport | Drawing buffer | FPS | p95 interval | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- | --- |
| Day, hill | 1440 × 900 | 1584 × 990 | 60.0 | 16.8 ms | 69 | 1,859,890 |
| Night, screening | 1440 × 900 | 1584 × 990 | 60.0 | 16.8 ms | 70 | 1,869,314 |
| Hill, touch emulation | 390 × 844 | 507 × 1097 | 60.0 | 16.8 ms | 66 | 1,023,469 |

These are display-limited browser intervals on a desktop GPU. They do not measure GPU time, startup, first shader compilation, JPEG encoding, transition stalls, sustained power, thermal stability or physical phone speed. The touch profile emulated DPR 3. Compact mode caps render DPR at 1.3 and targets at most 770,000 pixels, drops shadow size from 2048 to 1024 and reduces meadow and forest samples. The code uses WebGL 2. Before shipping, profile on actual Android WebViews and iOS hardware, split the distant landscape into cullable tiles, test lower reflection update rates during slow movement and retain the current product surfaces on unsupported devices.

Vite reported a 609.45 kB minified JS chunk, 162.60 kB gzip, above the default 500 kB advisory threshold. The self-contained HTML file was 761,322 bytes. The offline check disabled the network, blocked local storage and enabled reduced motion at the same time.
