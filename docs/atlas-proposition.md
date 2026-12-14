# Drift · a world from a shared memory

14 December 2026 KST. Recorded before implementing the combined Track A and B iteration. The [earlier baseline](highlands-lab.md) covers the read-only repository review and the rendering lab. Its terrain and destination geometry are shared by every visitor. A photo persists, but a new memory cannot determine the world where it will be shown.

## Confirmed intent

Combine the explorable, visually ambitious outdoor experience with an executable generation workflow in Drift. Let a person create something from personal context and relationships, interact with it inside the world and use the result again. Keep the original Playce repository read-only. Work with fictional inputs in this separate branch. Preserve controls, time, the pod, photography, music and screening, mobile access, local privacy and offline use.

## EXPERIMENT

Try a short travel memory and a fictional musical collaborator as the input. Generate terrain, vegetation, weather, a kinetic landmark with a playable score and a group of satellite islands. Show the draft in the actual landscape. Save or dismiss the result. A photo should belong to its source world. Include portable inputs and an independently readable generated landmark. The same canonical input should reproduce geometry. An unseen input should produce a valid distinct result without an authored target mesh.

Considered a gallery of ready-made worlds or an external model for each mesh. The gallery would make an unfamiliar memory hard to test. The remote path would introduce account, cost and data requirements. This branch uses bounded deterministic rules. It is reversible and self-contained. Questions left open include whether people recognize their own memories, the right amount of control over inference, how shared ownership works and real phone budgets.

**Hypothesis review — SOUND.** The prior product review found personal context, joint interests, paired experiences and activities with a reveal. Building a playable place out of an input connects those ideas in one journey. Holding the text or collaborator constant while varying the other can expose a purely cosmetic change. An offline export can be tested without the renderer.

## Verification plan

1. Inspect rendered examples, generated close-ups, travel, activation, photography, screening and return on desktop and touch emulation. Check that the world and audio actually respond to input.
2. Check deterministic reruns, isolated field changes, a held-out note, bounded settings and valid portable geometry with a second reader. Record timing, inputs, dependencies and authorship.
3. Check draft cancellation, rapid edits, world restoration, album separation, import and export, invalid data, storage denial, reduced motion and offline use. Observe requests.
4. Run unit tests, the production build and browser checks, collect actual frame intervals and note mobile constraints. Review the implementation against this proposition and the existing product.

## Change of direction · 13:44 KST

The user explicitly corrected the framing during implementation. The first interpretation used a separate world and separate album for each memory. That hid yesterday's places when a new one arrived. They requested a single extensible environment, personal modes of movement including a sports car and horseback riding, external and in-world context combined, Track C and D and visually distinct agents whose behavior reflects their own context. This supersedes the separate-world observation above. Keep previously made places, remove the need to switch worlds and keep a common photographic history.

**EXPERIMENT.** Give each memory a site in one landscape. Bring in an external note or calendar extract by file or paste with explicit preview and retain its source. Use actual in-scene photography for an internal contribution. Let a person bring a photo to a specific site through direct manipulation, with a tap alternative. Let a music-focused flying companion and a lens-bearing companion make complementary artifacts and build on each other's work. Model the handoff, provenance, feedback, undo and replay explicitly. Preserve the distinction between user statements, imported material, agent results and feedback. Make transport an independent preference in the same world.

**Hypothesis review — SOUND.** The authorized design review in sections 3.4 and 3.5 calls for continuity with separate evidence and explicit feedback. The existing Android object details, composer and toolbox provide object-bound records, status and scoped tools. Combining two sources directly at a place tests a different task. A gallery alone would hide coexistence and a vehicle skin would not show a journey. Keep changes reversible. A local, accelerated simulation is sufficient to test the handoff. No live account ingestion, background service or generative model authority is assumed.

5. Verify that adding external material preserves coordinates and earlier places, while different preferences visibly drive a vehicle or animate a mounted horse along a traversable route.
6. Drag and tap photos to real projected places. Check cancellation, repeated use, undo, replay and reloading. Verify real image, music and scene consequences.
7. Compare both companions' goals, embodiments and artifacts. Confirm that the next step consumes an earlier result, that feedback changes the outcome and that persistent history is independent from the user memory. Measure the combined implementation and document limitations.

## Execution evidence · 14:16 KST

The staged goal evolved once with the user's correction recorded above. The combined experiment retains the first hill, adds memories to that valley, and lets ambiguous inputs use an explicit activity override. The user also asked about variation beyond songs. Five families were exercised with the same synthetic photograph. The complete [lab log](atlas-lab.md) describes the results and limits.

| Verification | Observation |
| --- | --- |
| 1 · Rendering and exploration | [Opening](atlas/day.jpg), [screening](atlas/screen.jpg), walking, glide, aerial view, cinema, whale following, an interrupted flight, score switching, a real JPEG projected and the print's restored view passed the production browser exercise. |
| 2 · Generator | Six distinct GLBs including all five families and the held-out glass note decoded in a second reader with zero validator errors or warnings. Replaying the held-out recipe produced identical bytes. Text, season, collaborator, scale and manual category controls changed the expected outputs. The unknown input's accepted music fallback does not capture glassblowing. |
| 3 · Acceptance and recovery | Switching example and activity before cancel retained the three sites. A malformed JSON was rejected. A valid external note produced a fourth site and reimporting its downloaded recipe kept four. The downloaded GLB validated. Album recovery, replay, two identical photos with separate deletion, offline use, blocked storage and reduced motion were exercised. Separate album ownership was superseded by the shared album decision. |
| 4 · Build and interaction budget | Node tests passed, production build and full Chrome run exited successfully. No page errors or external HTTP requests in the checked scenarios. [Raw samples](atlas/metrics.json) include both desktop and touch emulation. No claim about mobile hardware. |
| 5 · Addition and mobility | The first three coordinates stayed equal after import. Removing the addition preserved the original three. The car and mounted horse advanced, held their positions while paused and allowed camera changes. A reload retained the horse preference for the next destination. |
| 6 · Spatial task | An actual mouse drag associated a captured frame with slot 2. Cancellation made no job. On a touch viewport, tapping the garden made an artifact. Replay reproduced the earlier data and undo removed the link. The fifth location was addressable on the next page. |
| 7 · Continuity | Reload after the first action retained it. The second used its ID and pattern, with a different actor. A revised palette changed the derived seed. Calmer feedback retained the first action and halved density. The [journal](atlas/atlas-journal.jpg) and [revision](atlas/atlas-calm.jpg) expose the result. Restoring fabricated output recomputed it from checked inputs. Deleting the gallery removed its activities. |

The earlier pause check failed when inertia advanced the vehicle after the pause control was pressed. Clearing its speed at that boundary fixed the observed failure. The [browser test](../scripts/verify-atlas.js) checks distance before and after a camera change while paused.

A further clean Chrome walkthrough joined the [travel site](atlas/route-markers.jpg) and the [music site](atlas/duet-activity.jpg) to two captures, drove past the resulting markers, played key 5 and checked playback and one strike. Both completed jobs were present after reloading.

## Implementation review

- **Intent fulfilled.** A local picture, external record, personal travel preference and two companion roles now affect one explorable environment. The scene visibly changes, survives a reload and supports replay and removal.
- **Intent omitted.** The tests cover interruption between stages, cancellation, invalid inputs, repeated import and recovery. They do not establish real background execution, multiparty synchronization, concurrent browser writes, unrestricted text understanding or phone budgets. A bounded single-browser demonstration was the experiment.
- **Intent exceeded.** No remote ingestion, transmission or changes to the baseline repository. The five authored categories, permanent hill, generated position order and loop travel are reversible design choices. The user can override classification before accepting. No policy about shared ownership is implied.
- **Project alignment.** The reviewed architecture, object details, composer, toolbox and continuity design support scoped evidence, tools and retryable results. The renderer accepts data only. Integrating into a real account would require the host controls in the [integration section](atlas-lab.md#integration-boundary).

**Implementation verdict · PASS · EXPERIMENT.** The observations establish a repeatable mechanism. Whether people recognize themselves in the place, how many categories they want and how to obtain joint approval are unresolved product questions.
