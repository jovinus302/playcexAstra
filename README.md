# Playce · Drift

A spatial rendering and generation lab. Give a moment a name, a feeling and a companion. It becomes a swimming, light-emitting organism. When you trace a connection, the surrounding water fills with threads leading to other memories. Each thread tells you what you share.

![Midnight Swim and its three connections](docs/evidence/desktop-trace.jpg)

## Try it

Use a WebGL 2 browser with hardware acceleration. Tested with Node 24 and npm on Windows.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a self-contained edition, run `npm run build` and open **dist/Drift.html** in Chrome. No server, API key or external asset host is needed for that file. For repeat visits use the same URL and browser profile. File URL storage policies vary across browsers.

1. Start at **Midnight Swim**. Drag to look under the bell and scroll or pinch to approach it. Select a nearby bell or use the arrows to travel.
2. Tap the main bell or **Trace connections**. One strand reaches **Blue Hour** through Mina. Another reaches **Salt on Film** through the ocean, despite a different companion and feeling. Follow a label. Use Escape or **Back to memory** to leave a trace.
3. Choose **Add memory**. Try “Rooftop Waltz” and “We danced to the last song under the stars.” Switch the feeling to Joy and choose June. Watch the live preview, then **Release into ocean**. The accepted entry grows into view. Trace its links to the original collection.
4. Open **Collection** to revisit, export or remove a new memory. Import [the held-out recipe](examples/held-out/drift.json) to replay it. Exported JSON contains the note in plain text. Use synthetic data.

The arrow keys travel between entries. A and D orbit, + and − zoom, R resets. The sound control enables a local synthesized chord. About Drift offers pause. The app respects reduced motion.

## Reuse the generator

```sh
npm run generate -- examples/letterpress.json artifacts/fox
```

Accepts a [record](examples/letterpress.json) or a previously exported v1 recipe. With no arguments the CLI uses the first example and writes to `artifacts/generated`. Reusing an output directory replaces its two generated files. It reports timings, counts, a geometry digest and validator results.

- **drift.json** is the live format. The viewer re-derives all mesh controls from validated fields. A small recipe retains animation, color rules and link semantics. The text is needed for this demo's replay.
- **drift.glb** is an indexed rest mesh with translucent vertex colors. Open it in a glTF viewer or Blender. It contains no journal text. The shader motion, fine surface patterns, water, light diffusion and links belong to the running renderer. [Sample GLB](examples/held-out/drift.glb)

## Inspect the experiment

| Question | Artifact |
| --- | --- |
| What changes from the current room experience? | [Baseline, references and integration](docs/research.md) |
| Why try this and what would count as success? | [Proposition and review](docs/proposition.md) |
| What was generated, measured and tested? | [Lab record and limitations](docs/lab.md) |
| How do I reuse the renderer? | [Record and relationships](src/memory.js) · [mesh builder](src/anatomy.js) · [material](src/jelly.js) · [currents](src/current.js) · [water and post-processing](src/ocean.js) · [scene and input](src/world.js) |

![Ocean view](docs/evidence/desktop.jpg)

## Verify

```sh
npm test
npm run build
npm run verify
```

Verification launches local Chrome via Playwright Core. Set `CHROME_PATH` to a compatible Chromium executable when needed. It runs its own loopback preview of the production build, writes screenshots and measurements to `artifacts/qa`, and also exercises the offline edition with network access disabled. All sample people and memories are fictional. No Playce service or authenticated account is involved.
