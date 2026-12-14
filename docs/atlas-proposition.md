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
