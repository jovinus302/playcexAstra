# Drift · pre-implementation proposition

Recorded 2026-12-14 KST after read-only baseline inspection, before implementation.

**Confirmed.** Let a person experience Playce context in an original, explorable world and turn new context into usable spatial content. Demonstrate both tracks with synthetic examples, actual measurements, a held-out input and a path back to Playce. Keep the baseline read-only and all its assets, code and credentials out of this repository.

**Observation.** The village already communicates room activity and proximity. Suggested My Room props can be accepted in place. The reviewed flows don't show a way for a new note to assume its own spatial form and reveal related notes across people without first choosing a room.

**EXPERIMENT.** What if every memory were a living jellyfish? A person can create one, see how their choices change its anatomy, then follow a pulse to another memory and learn why they are connected. Explore the collection in depth, with a reversible move from one memory to a small connected group. A room reskin would retain the original unit of navigation. An abstract node graph would explain links but give individual entries little visual identity. The ocean is a separable, disposable view of typed records. No inference of private relationships, remote writes, live agent or generative service.

**Hypothesis review — SOUND.** This keeps the preview and acceptance decision, the village's guiding light and the link from objects to context. A deterministic generator and exact link reasons make the visual premise testable. Whether people find it easier to recall experiences or understand the metaphor is open and would require user observation.

## Planned checks

1. Inspect actual pixels for depth, anatomy, readable labels and the pulse reveal at desktop and phone sizes. Exercise orbit, zoom, picking, travel and return. Check reduced motion.
2. Type new synthetic context, preview, cancel, accept, reload, export and replay. Check empty/invalid input and a disconnected memory. Verify local-only behavior and recovery when storage is unavailable.
3. Compare stable seeds, geometry and links under changes of person, feeling and text. Run a previously unused input after the generator is built. Check valid finite output, portability and cost. No target meshes.
4. Check actual frame intervals, renderer counts, device details and production build. Separate mobile emulation from device evidence. Document known limits and integration boundaries.

No numeric budget was supplied. Use one bounded local prototype, no paid APIs or training. Pending decisions include retention, permitted cross-space links and whether a mobile host should use a web view or a native renderer.


## Execution review · 14 December 2026

**EXPERIMENT · PASS.** The following checks apply to the local lab. They do not resolve the product questions above.

1. **Explore and return.** Inspected desktop and portrait captures in [the lab record](lab.md). Browser checks selected a neighboring bell using screen coordinates, followed the Sky branch to Paper Moons, and used arrow and reset controls. With reduced motion, an unchanged crop stayed byte-identical. On the final run, mean absolute channel error relative to the initial crop was 19.50 after orbiting and 0.0034 after reset on a 0–255 scale. A wheel input changed the rendered crop. Steady label anchors fixed a moving click target.
2. **Author and recover.** The browser run cancelled a draft without changing the count, rejected an empty form, released Rooftop Waltz and verified four connections. Reload retained seven entries. Export, delete, invalid import rejection and successful replay were exercised. The storage-denied case surfaced a warning and the Curiosity entry had no links. Offline HTML opened with networking disabled. No off-origin HTTP requests were observed in the test.
3. **Generate and transfer.** [Generator tests](../test/generation.test.js) checked input normalization, link reasons, geometry under isolated changes, bounds and finite data on three tiers. [Held-out results](evidence/held-out.json) cover timing and validation. The live browser imported the unseen recipe. The static GLB was read back and its positions and indices compared against the generated rest pose.
4. **Run and constrain.** Unit tests, production build and [browser verification](../scripts/verify.js) passed. [Frame samples](evidence/metrics.json) cover settled exploration and trace states. The smaller layout used a desktop GPU. The bundle-size warning and real-device gap remain in the lab record.

The implementation preserves a choice before acceptance and a path back to context. The host repository remained untouched. This experiment adds only a local sample collection and explicit recipe downloads. Existing records, credentials and private art were not copied into the lab. Real membership filtering, agent provenance, concurrent writes and product adoption remain outside the tested prototype.
