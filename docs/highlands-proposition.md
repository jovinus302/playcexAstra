# Drift Highlands · Track A proposition

Recorded on 14 December 2026 KST before implementation. This continues the first Drift experiment. Its earlier proposition and results remain under docs/proposition.md. The user explicitly redirected the new iteration to exploration on land and prioritized spatial rendering, interaction and Playce's potential.

**Confirmed intent.** Give a person a continuous, visually ambitious outdoor Playce environment. The camera, lighting, places and activities must help a person see why their own perspective, another person and a shared experience matter. Demonstrate potential before product development. Review the existing product again, protect the read-only source, use fictional context and record actual limitations.

**EXPERIMENT.** Capture a real view during exploration. Combine it with a fictional friend's music at a lakeside projection. Let the user see the world change as a local projectionist prepares and opens the show. Make the result revisitable from another perspective. This tests whether a shared activity can become a destination in a landscape people recognize, rather than a label pointing to an unrelated detail screen.

I considered another collection of moving objects and a landscape tour with no lasting consequence. Neither would let the user's exact framing reappear in a shared place. Keep a separate branch, independent storage and synthetic local state. No new production authority, real sharing, upload, generated service, multiplayer or real AI call. The previous lab stays available on its original branch.

**Hypothesis review — SOUND.** The baseline already pairs interests and uses movement, contextual lighting, room activities and member-scoped artifacts. A continuous terrain and a rendered memento expose both the spatial transition and its result. Open questions include what should be discoverable to a nonparticipant, musical rights, mobile feasibility and whether people feel a greater connection. No claim of user preference or production readiness.

## Planned verification

1. Inspect real daytime, dusk, movement, approach and screening views. Check near and far landmarks, environmental motion, light and reflection. Refine using observed frames.
2. Compare distinct travel and camera modes, free controls and interrupted journeys. Check mobile emulation, keyboard actions and reduced motion.
3. Verify the local capture is the image used by the destination, cancellation has no unintended state change, different choices lead to different results, local recovery works and no network publication happens.
4. Check production build, offline edition, actual frame intervals and renderer counts. Document what the prototype leaves open and tie nearby product decisions to concrete evidence.


## Implementation evidence · 14 December 2026

The [lab record](highlands-lab.md) includes the baseline, reference access, rendered frames, measured constraints and the integration proposal. During review I extended the return path with a physical line of prints. This lets the personal hill show that something happened upon reopening the app. No prior outcome was removed.

| Planned observation | Evidence |
| --- | --- |
| 1. Scene evolution | Inspected the first view, dusk, flight beside the pod, elevated overview, arrival, projection and return visit in Chrome. Raised the screen only when needed, gave moving subjects foreground and distance cues and checked the reflection and both score palettes. [Before](highlands/day.jpg) · [During](highlands/approach.jpg) · [After](highlands/screen.jpg) · [Return](highlands/hill-print.jpg) |
| 2. Control | [Unit tests](../test/highlands.test.js) checked the path to the pier, safe landing over water and short yaw interpolation. The [browser test](../scripts/verify.js) moved on foot, changed four modes, selected the moving pod, interrupted travel with a drag, changed time with the keyboard, landed from the lake, zoomed and moved through a touch joystick. Reduced motion stopped the local animation clock. |
| 3. Differentiation, persistence and safety | Cancel left storage empty. A chosen local melody carried into the next shot. Compared the preview JPEG with the album and current projection input. Inspected the projected image in the rendered scene. Desktop and touch chose different contributors. After reload, selecting an actual print restored zoom and audio. Album recall restored position, direction, zoom and daylight. Replaying did not duplicate the record. Deletion removed the print. Two rows with the same JPEG and different music were also tested, deleting one while the other was showing. No off-origin HTTP requests or browser errors were observed. |
| 4. Build and limits | npm test passed the three new checks and six inherited generator checks. npm run build and npm run verify passed. The offline file still projected a frame when persistence was denied and reported the session-only fallback. See the [120-interval samples](highlands/metrics.json). The Vite size advisory remains. |

## Implementation review

- **Intent fulfilled.** A user can compose a scene through exploration, hear a contribution, watch it change a distant destination and revisit the image where the journey began. The local changes and contributor-specific results were observed. The images and running build support visual review. They do not establish preference or retention.
- **Intent omitted.** Partial physical collisions, finite terrain, browser quota, one-tab persistence, static fictional contributors and desktop-only hardware measurements bound the result. No multi-user or real agent behavior was tested. Device behavior, group consent and audience understanding remain open.
- **Intent exceeded.** The whale flight, three most recent prints, score routes and return gesture are reversible design choices inside the experiment. The album keeps older entries until deletion or quota. No production service, sharing rule, authentication change or migration was introduced.
- **Project alignment.** The earlier Playce review documents personal objects, paired activities, collective photography and an explorable plaza. A common landscape and revisitable photograph test their relationship without prescribing new native navigation. The original Playce repository was read-only. The earlier Drift implementation remains on its own branch.

**EXPERIMENT · PASS.** This verdict covers the stated technical observations. Whether people can infer ownership, consent and the relationship from the scene itself still needs observation with participants.
