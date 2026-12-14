> This is the earlier manual experiment. See [the current Drift lab](drift-autonomy.md) for the autonomous journey, animals, generated landscape materials and current evidence.

# Drift · One valley, many contributions

14 December 2026, KST. [Run the lab](../README.md) · [Proposition and review](atlas-proposition.md) · [Frame samples](atlas/metrics.json)

Can a person see what they brought in, what they did here and what another participant did with both? Try taking a photo of the valley after adding a film gallery. Carry that picture to the winter lens. The new building is still visible in the photograph when the two companions finish a constellation at the older site. Now make the result calmer. The rhythm survives the edit.

## What the current product already offers

I inspected the [authorized repository](https://github.com/Research2Product/playce) read-only in signed-in Aside. The [first study](research.md) covers My Room, the day and night homes, ambient prop listing and acceptance view. The [second review](highlands-lab.md) covers Android navigation, the 3D plaza, photographs, duet and activity paths. For this iteration I revisited the architecture, tools, Android references and the room implementations below. These comparisons describe documented paths. I did not run the native client, compare latency, copy private code or distribute the original images.

| Goal | Existing evidence | Observable experiment |
| --- | --- | --- |
| Keep personal context legible as it changes | README, docs/architecture.md §§1–2 and the Android avatar and ambient descriptions connect people, local conditions, objects, rooms and activities. A person can accept or hide a proposed ambient prop. | Every accepted note owns a coordinate, trees, palette and moving structure. A later acceptance preserves the earlier sites and the common album. A preference can change how I reach them. |
| Use a record at another location | room/ObjectDetail.kt presents a selected object, scoped records and search. The object gives those records a place. | The visible valley is itself a camera input. Dropping the photograph at a different site's projected position joins two specific records and leaves a result there. The same view can supply a concert, gallery, route, constellation or flower bed. |
| Decide whether to keep a generated result | room/PlayceComposer.kt maintains request identity, scope, progress and retry. room/Toolbox.kt and docs/tools.md connect members and built-in or generated tools to an activity. | The preview is disposable. Change the activity without rewriting the memory, inspect geometry before accepting and revisit or undo a particular link. The second stage consumes the first stage's artifact. |
| Understand a companion's reason for acting | The [design review §§3.4–3.5](https://github.com/jovinus302/Playce_experiment/blob/main/docs/design-review-2026-12-07.md) separates evidence from derived activity and feedback, and connects a later decision to its predecessor. | The journal exposes source, photograph, samples and author of each result. The explicit trigger is a user's link. Nothing inferred is written back to the user's interests. This implements one deliberately small handoff. Independent context seeking and autonomous scheduling remain open. |

This makes a new action directly testable. The person can point to the source view, another memory, the change in the scene and the effect of revising it. A comparison with participants would still need to measure whether people understand authorship and visibility, can identify an incorrect interpretation and can undo it unaided.

## Walkthrough and reusable parts

### A · Traverse a persistent setting

[The opening view](atlas/day.jpg) uses the original Highlands lighting and reflection passes, animated grass, layered terrain, sky, migrating pod and distant train. Spring is the anchor landscape. The global time and lighting can change as a person travels. Each additional memory changes a local island and its vegetation. The eight near positions give way to elevated rings. The system never rerolls every shore when the user accepts one memory. [The cinema](atlas/screen.jpg) and the common album preserve another way to combine a photo and a fictional friend's music.

[Car](atlas/atlas-car.jpg) · [Mounted horse](atlas/atlas-horse-side.jpg). In `atlas/rides.js` local keywords and explicit choices select an original coupé, a jointed horse and rider, or walking. The first two follow a lake circuit whose tangent drives heading and whose traveled distance drives wheels and gait. Destination journeys finish with a camera approach. The vehicle has no manufacturer model or asset. There is speed and view control, with no free steering or vehicle physics. Reduced motion skips destination travel. Deliberately starting a leisure ride still moves the camera and exposes pause and exit. During inspection a new island and boats overlapped the road. I adjusted their placements. A pause test then caught extra travel from deceleration, which now stops immediately.

### B · Generate a place

[Garden draft](atlas/atlas-garden.jpg) · [Imported film note](atlas/atlas-note.jpg) · [Finished gallery](atlas/atlas-exhibit.jpg). `atlas/recipe.js` checks bounds and canonicalizes text. Keyword rules select a climate and activity. Explicit choices take priority. A text seed varies dimensions, sides, layers and local foliage. The collaborator affects color, moving parts and notes. `atlas/landmark.js` makes indexed geometry from primitives and custom surfaces, grouped into static and moving batches. `atlas/places.js` keeps the site's address independent of the order of later edits. `atlas/studio.js` previews a draft and only admits validated inputs into the catalog. Each page of the linking view presents up to four targets.

The [held-out input](../examples/atlas/held-out.json) describes drawing patterns on cooling hand-blown glass. It matches none of the supplied cues. The fallback makes a spring music pavilion. This is evidence of robust geometry generation on new text and **a semantic miss** for glassblowing. The generator has five designed families. It cannot infer a new craft or invent a working glass studio. Use the activity override to correct a category. No target mesh, reconstruction data, imported illustration, matching asset lookup or mesh cleanup was used.

The following example files were refreshed after updating the roof and trim colors. The [original sample](https://github.com/jovinus302/playcexAstra/tree/25d44a6/examples/atlas/held-out) remains available. The [versioned input](../examples/atlas/held-out/world.drift.json) reproduces [the GLB](../examples/atlas/held-out/landmark.glb) with the pinned implementation. The historical format name `playce.drift.world/1` represents one place. Recipe exports omit photos, history and location assignments. The GLB contains vertex colors and geometry in a rest pose. Replaying motion, landscaping and activities requires the recipe and runtime. [Recorded run](../examples/atlas/held-out/metrics.json) on Node 24.22.2 took 77.73 ms for the recipe and geometry and 23.18 ms to encode. It produced 47,452 triangles, 4 meshes and 3,366,972 bytes. A separate reader and glTF validator found all four meshes and zero warnings or errors. Timings exclude process startup, validation, disk writes and GPU upload. No minimum, average or cross-device timing is inferred.

### C · Compose with a camera and two places

[Drag](atlas/atlas-drag.jpg) · [Touch alternative](atlas/atlas-touch-link.jpg). A real WebGL frame is copied immediately after rendering. The activity retains a JPEG up to 448 pixels on its long side and five horizontal RGB samples. These are downsampled pixels, without object recognition or a model. The overhead view uses the same scene and camera projection. Pointer capture, target hit testing and a tap or keyboard path all call the same link function. Escape or cancel before release leaves no activity. A five-color strip and source note remain visible in the journal.

`atlas/continuity.js` binds these inputs, and `atlas/activity.js` implements the value transitions without Three.js. The activity key depends on place, frame and palette. Looking at an earlier result puts that job back on display at its site. Replay runs the same inputs again. Undo removes both stages and exposes the previous surviving job there. Deleting a place removes its dependent jobs while separately screened photographs survive. Local IDs support repeatability only. They are unsuitable for authorization.

### D · See why the next action happened

[First handoff](atlas/atlas-first.jpg) · [Bright result](atlas/atlas-stars.jpg) · [Calmer revision](atlas/atlas-calm.jpg) · [Journal](atlas/atlas-journal.jpg). The gold bird draws on Yuna's piano and jazz context to mark timing. The blue lens draws on Eden's travel photography to sweep the samples. Their geometry, wings or rotors, approach and marks live in `atlas/spirits.js`. For observation or music, the bird starts. For photos, gardens and routes, the lens goes first. The first output combines the five color values and the site's seeded notes into a pattern. The second actor reads this pattern, records the first output ID and produces placement data, pitch and tempo. Feedback preserves the first artifact, reduces the number of marks from 14 to 7, lowers pitch and changes the tempo and layout. The garden grows clusters of flowers with the photograph's colors. The exhibition actually textures the frame with the JPEG.

Two foreground steps of about 3.9 simulated seconds each are accelerated and rule-based. A new task can finish the current sequence immediately before switching. The browser persists stage boundaries and rebuilds outputs from checked inputs. A suspended step resumes from its start. Closing the tab does no work. Camera paths, example biographies and task families are authored. Rendered artifacts are procedural. There are no runtime model calls, independent agents, live people or network-backed activities.

## Integration boundary

Keep the native app in charge of membership, object visibility, contributor rights, tool execution, approval and revocation. A host can provide a versioned, viewer-filtered snapshot of permitted context and thumbnails, with opaque local IDs. Filter even labels, counts and coordinates before delivery. A link should propose a scoped activity containing record IDs, a user-selected operation and an idempotency token. Recheck membership, permissions and source revisions at execution, display, export and retry. Preserve the existing isolated tool surface and restrictive network and content policies. Render untrusted input as bounded data. Never evaluate imported code or grant the renderer access to the tool host or account credentials.

Keep user evidence, derived outputs and explicit feedback distinct. A revoked source should invalidate dependent views, textures and pending work under the same scope. In production use atomic storage, retries, cancellation and user-visible failures. This local lab has separate browser keys and no cross-tab merge, session isolation, encryption or publication. Use synthetic inputs. The disk quota can limit JPEG history. The initial site is permanent. Slots are bounded at 256 and resident geometry grows with the collection. Five sites were exercised interactively. Larger populations require paging geometry and measured level-of-detail budgets. The lab does not guarantee collision-free travel or readable framing at every combination of size and elevation.

## Technique observations

The [earlier reference log](research.md) and [Highlands light and scale inspection](highlands-lab.md) cover Sunwind, Afterlight and the A/B benchmarks. For C/D the following additional observations informed the experiment. They do not establish underlying source techniques or model attribution.

- [Hand Study](https://hand-lyart.vercel.app/) and [BAY](https://bay.openai.chatgpt.site/) connect controls with visible pose or shape. I retained a single editable state for geometry and its preview.
- [Paris Métro Simulator](https://metro-paris-simulator.openai.chatgpt.site/) exposed network and riding choices. [Strata](https://developers.openai.com/showcase/strata) described movement between scales. The same site can be a near subject and a distant link target.
- [Starfall Vale](https://patch.gg/rehan/starfall-vale) and [Duck Simulator](https://ducksphere.com/game/duck-simulator) provided control descriptions for movement and contextual action. No portal or communication implementation was reused.
- [Mossmere](https://mossmere.netlify.app) exposed schedules, a chronicle, relationships and controls for timing. That made an inspectable history especially useful. [Whisker Bay](https://play.blcnyy.dev/whisker-bay) exposed controls with loading or offline state. I could not independently evaluate the full simulation.
- The [Ocean Simulator archive](https://www.hunteralphahub.com/gpt-6.3-astra/demos) supplied no verified individual replay here. I could not verify the [GT Agents post](https://x.com/JonBurg88715724/status/2131520995341005118). Neither is evidence for actual model-driven activity in Drift.

## Measured run and limits

Authoring of this combined iteration started around 13:25 KST. The corrected cumulative direction was recorded at 13:44. The full production browser run finished at 14:16 KST, about 51 minutes after the start, including research, changes in scope and visual inspection. Documentation and recording checks followed. No separate time or cost budget was specified. Codex identified itself as based on GPT-6. The specific checkpoint, sampling settings and model seed were not exposed. No run or model attribution to Astra 6.3 was verified. The user supplied direction and reference links. No manual human edits to geometry, reference images or code were observed. All world artwork, colors, profiles and paths are expressed in source. Animation, surfaces and synthesis run locally. There is no image-generation or downloaded model dependency.

Runtime uses Three.js 0.187.0 (MIT) and DM Sans Variable and Instrument Serif 5.3.1 (SIL OFL 1.1). Korean falls back to system fonts. See [included notices](../public/licenses) and [package lock](../package-lock.json). Vite 8.4.2 and Prettier 3.10.3 use MIT licenses. Playwright Core 1.66.0 and gltf-validator 2.0.0-dev.3.10 use Apache-2.0. glTF Transform Core 4.5.1 uses MIT. Chrome and FFmpeg were local verification and recording tools. No project-wide license was selected for the owner.

[Raw report](atlas/metrics.json) from the production build, Chrome 158.0.8127.108 on Windows, ANGLE Direct3D 11, RTX 3050. Each row samples 120 consecutive browser frame intervals after warmup. FPS divides the frame count by elapsed seconds. p95 uses nearest rank. Calls and triangles describe the last sampled render including additional passes, and depend on visibility and shadow refresh.

| Scene | Buffer | FPS | p95 | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- |
| Hill | 1584 × 990 | 60 | 16.8 ms | 144 | 2,752,621 |
| Screening | 1584 × 990 | 60 | 16.8 ms | 110 | 2,087,749 |
| Touch emulation | 507 × 1097 | 60 | 16.8 ms | 116 | 1,443,766 |
| Four places, finished exhibition | 1584 × 990 | 60 | 16.8 ms | 71 | 1,745,324 |

Desktop CSS viewport was 1440 × 900. The 390 × 844 portrait profile still uses the desktop GPU. It shows interaction and layout under emulation, with a compact 1.3 DPR cap, a 770,000-pixel budget and fewer terrain details. The [touch result](atlas/atlas-touch-result.jpg) shows a vertical photograph fitted into a wide frame. These display-limited samples do not measure real phones, startup, GPU time, thermal stability, memory pressure, editing stalls or large collections. Test WebViews and physical devices before adoption. The single minified JS bundle was 666.69 kB, 186.78 kB gzip. Vite flagged the default 500 kB advisory threshold. The complete offline HTML measured 835,607 bytes.
