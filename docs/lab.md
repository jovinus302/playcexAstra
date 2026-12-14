# Drift lab record

## Attribution and scope

One local experiment on 14 December 2026, starting around 11:41 KST. The first rendered frame was inspected around 11:54. The first complete automated browser pass finished around 12:07. The session included authoring, visual refinement and verification. No separate compute budget, human editing time sheet or target frame rate was supplied.

| Stage | Actual inputs and mechanisms |
| --- | --- |
| Authoring | Codex, identified in this session as based on GPT-6. Exact checkpoint, sampling controls, temperature, token settings and seed were not exposed. No claim that this was run by Astra 6.3. No other generation model, external image or mesh generator was used. The user provided the brief and references. No human code, art or mesh edits were observed during this run. |
| Authored content | Six synthetic example records, one held-out record, six palettes, a small English and Korean topic dictionary, example placement coordinates, custom vector symbols, GLSL and procedural equations. DM Sans and Instrument Serif are packaged fonts. No imported target geometry or room textures. |
| Runtime procedural work | Seeded geometry, water field, background particles, motion, rule-based links and Web Audio oscillators run locally. No external inference, prompt, embeddings, live AI, connected users or agent execution. |
| Data | The sample catalog is fixed. Only accepted additions are saved under `playce.drift.v1` in local storage. A storage error leaves a session copy and an export path. One tab is assumed. Concurrent writes do not merge. Exports include the text. Use fictional notes. |

## How to interpret the shapes

The editor buffers input for 170 ms. NFC-normalized title and note feed a 32-bit hash. The hash seeds a small linear congruential generator. A seed controls the 8–16 radial lobes, height and variation of individual folded arms and tentacles. Longer notes add fine tentacles up to a cap. Solo records have four folded arms. The four companion choices add two, four, six or eight. The palette comes from the stated feeling.

A topic has two roles. It can explain a connection, and it affects the body. Ocean increases lateral sway, Music flares the bell and accelerates the pulse, Sky adds luminous speckles, Garden makes a flatter petal rim, and Photography deepens the veil. Multiple effects can coexist. Unknown words still contribute to the seed. The dictionary cannot interpret negation, arbitrary synonyms or unseen concepts. A match is a clue, never a claim about two people's actual relationship.

A trace uses the same named companion first, then the first common topic in dictionary order, then the same feeling. It excludes self and empty companions. Four paths fit in a group. Additional matches have a next-group control. Without a match, the note remains selectable and the interface explains how to make a link.

## How it renders

- The CPU tessellates one indexed surface per animal. The bell, skirt, inner core, folded bands and fine strips carry local UVs and a tissue identifier. Mesh density changes between the hero, close neighbors and distant organisms. The rest shape can be generated in Node without a browser.
- The vertex shader delays contraction down the body. A view-dependent fragment shader combines branching lines, edge light, specks and translucent layers. The water is a screen-space noise field with projected shafts, supported by world-space particles and distant geometry. The surface is an illusion and does not simulate fluid transport.
- A camera orbits the selected body. A projection offset leaves room for the story. Trace rearranges the neighbors around it. Each current uses 19 GPU-deformed strands, a moving front and a bright point. Labels project from stable anchors so a swimming target is still easy to choose.
- A four-pass frame draws the scene, two quarter-resolution blur passes and a final composite. Alpha layering is approximate. Looking through the bell from certain angles can expose sorting artifacts. The open ocean has a fixed set of framing positions and a focus-relative orbit. It does not provide unrestricted locomotion.
- The first render cropped the lower body and washed out the shell. Correcting the projection offset, reducing light intensity and adding desktop multisampling improved visibility. A later inspection caught a label colliding with the title. Separating anchors and steadying hit targets fixed the initial arrangement. Heavy zoom or an oblique orbit can still move labels off screen. Reset restores the view.

## Controlled transfer

The generator was built against the six English examples. After its topic and geometry rules were in place, I introduced [잉크 여우](../examples/letterpress.json), a Korean printmaking note about drawing a fox with leftover ink. No printmaking asset, topic rule or per-example shape was added. The input deliberately tests out-of-vocabulary text. The result is a representation of the memory, with no claim of generating a literal fox.

| Observation | Measured result |
| --- | --- |
| Controlled run | Node 24.22.2, full resolution, one invocation. 28.76 ms for record and mesh generation, 29.15 ms for JSON and GLB encoding. Excludes process startup, input read, file writes and validation. [Raw counts and SHA-256](evidence/held-out.json) |
| Shape | Seed 3659501245, 16 lobes, 8 folded arms, 55 filaments. 60,854 vertices and 105,406 triangles. |
| Links against six samples | No keyword match. Theo connects to Radio Garden, Tenderness to Salt on Film. |
| Transfer | [624-byte recipe](../examples/held-out/drift.json) and [2,337,428-byte GLB](../examples/held-out/drift.glb). Khronos validator reported zero errors and warnings. The NodeIO reader recovered matching positions and indices. Browser replay verified the title and two matches. No independent DCC import test. |
| Quality boundary | The shape is seed-stable in this runtime. The tests establish variation and replay for these inputs. They cannot establish that people reliably identify a person by counting arms, or that a shape evokes an intended feeling. |

![Korean held-out example rendered in the viewer](evidence/held-out.jpg)

## Performance

Chrome 158.0.8127.108 · final production run

| Profile | Drawing buffer | FPS | p50 / p95 ms | Draw calls | Triangles | Points | Line segments |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| desktop | 1440 × 900 | 60 | 16.7 / 16.8 | 44 | 194690 | 4460 | 0 |
| desktop-trace | 1440 × 900 | 60 | 16.7 / 16.8 | 54 | 198588 | 4460 | 8550 |
| phone | 526 × 1139 | 60 | 16.7 / 16.8 | 27 | 85824 | 2060 | 0 |
| phone-trace | 526 × 1139 | 60 | 16.7 / 16.8 | 30 | 80940 | 2060 | 8550 |

Each sample uses 180 consecutive requestAnimationFrame intervals after the scene has settled in headless Chrome. FPS is the number of intervals divided by their summed duration. Percentiles use nearest rank. Counts are the last sampled scene plus post passes. These are browser pacing observations under the display limit. They do not measure GPU time, input latency, startup, first shader compilation, continuous editing or thermal stability.

Chrome on Windows used ANGLE D3D11 on a GeForce RTX 3050 for both profiles. The phone profile emulates a 390 × 844 touch viewport at DPR 3. It caps rendering at DPR 1.35, disables multisampling, uses a medium foreground mesh, and reduces particle and distant animal counts. Desktop DPR is capped at 1.6. Both cap the drawing buffer near 2.4 million pixels. Physical phone performance, iOS Safari, WebView driver compatibility, keyboard occlusion, sustained memory use and battery cost remain unmeasured. The sender must choose a fallback for devices without WebGL 2.

The production JS chunk is about 568 kB minified and 147 kB gzip. Vite emitted its 500 kB warning. The offline HTML contains the runtime, fonts, icon and notices. It is about 777 kB uncompressed. All static resources are local.

## Evidence and dependencies

[Before release](evidence/compose.jpg) · [After release](evidence/released.jpg) · [Flared garden form](evidence/garden.jpg) · [Phone](evidence/phone.jpg) · [Phone trace](evidence/phone-trace.jpg) · [Machine-readable measurements](evidence/metrics.json)

Exact direct and transitive versions are pinned in [package-lock.json](../package-lock.json). The browser uses Three.js 0.187.0 (MIT), DM Sans Variable and Instrument Serif (Fontsource 5.3.1, SIL OFL 1.1). [Distributed notices](../public/licenses) accompany the build. Tooling uses Vite 8.4.2 (MIT), Playwright Core 1.66.0 (Apache-2.0), glTF Transform Core 4.5.1 (MIT), gltf-validator 2.0.0-dev.3.10 (Apache-2.0) and Prettier 3.10.3 (MIT). Chrome and FFmpeg were local tools for the optional walkthrough. No benchmark assets or third-party video are bundled. No project-wide license was selected for the owner.
