# Research notes · 14 December 2026

This log covers the earlier ocean prototype. A [follow-up study](highlands-lab.md) records the second Playce inspection and the successful Afterlight render.

## Baseline and question

I used the signed-in Aside browser for a read-only inspection of the authorized Playce repository on its main branch. The evidence below is a description so that the original images and source stay in their repository. Access to that repository is required to inspect the originals. I did not build or instrument the Android app. These observations concern the documented flows. They do not imply that Playce lacks 3D, generated tools or contextual behavior.

| User goal | Evidence from Playce | What to try in Drift |
| --- | --- | --- |
| Recognize personal context | The README and the My Room render show a studio with an avatar and distinct places for personal records. A window, lights and the view outside carry time of day. | Select **Midnight Swim**. The note, date, feeling and people travel with a moving form. Drag to see the bell from underneath. |
| Decide what belongs | The acceptance image shows a translucent fan becoming solid in the same place. The ambient directory includes eight named WebP props. This path relies on authored imagery and known placement. | **Add memory** gives a cancellable 3D preview. Try a song, then a garden. The geometry changes before the note is accepted. |
| Find a related experience | The day and night home images show a personal center surrounded by illuminated paths to named rooms. The README describes room-level activity cues and records behind objects. The architecture describes transitions that compose two room images. | **Trace connections** starts at the selected experience. The Ocean path reaches Salt on Film even though the companion and feeling differ. The Sky path reaches Paper Moons. Follow either without choosing a destination room first. |
| Recall who was there | The shared Hawaii scene shows two people in a place specific to their trip. The documented design also supports asynchronous gestures and local-time cues. | Follow **With Mina** to Blue Hour. The same companion yields a recognizable arm count across two different feelings. Companion labels are explicit, fictional annotations. There is no simulated live presence. |

The opportunity is narrower than replacing the village. In these reference flows the authored surrounding space is the destination. For an unexpected new note, I wanted to test making the note itself the destination and using overlap to choose the next one. The prototype demonstrates that interaction. It supplies no evidence yet about recall rates or preference.

Reviewed paths under the authorized repository were `README.md`, `docs/architecture.md`, `docs/images/{myroom-blender,home-day,home-night,myroom-prop-acceptance,yuna-hawaii-room}.webp` and the listing of `public/rooms/my-ambient/`. No private screenshots, account data or source snippets are distributed.

## Technique references

These are observation and design notes, with no borrowed source, world geometry, media or gameplay. Authorship and model attribution were not independently verified.

| Reference | What was accessible and what informed this work |
| --- | --- |
| [Sunwind](https://sunwind-cycling-h7k9.tokengremlin.chatgpt.site/) | Rendered the cycling view. Dense small foreground details frame a large distant landmark. Used that scale contrast for spores, tentacles and distant organisms. |
| [Afterlight](https://afterlight-piscine-des-ormes.openai.chatgpt.site/) | Reached the loading view twice. No conclusion about its actual light transport. Drift uses stylized shader light and diffusion. |
| [Black Rain](https://blackrain-last-district-7gz.tokengremlin.chatgpt.site/) and [Halation Junction](https://beyond-the-spiderverse.vercel.app) | Saw the street scenes. A small warm light source stays legible in surrounding cool haze. Used a warm initial focus and a cooler depth field. No claim about their shader implementations. |
| [Koharu Village](https://koharu-village.pages.dev) | Redirected to playkoharu.online. The scene remained visible around edge controls. Tested compact touch targets around a central subject. No physical mobile test. |
| [Starfall Vale](https://patch.gg/rehan/starfall-vale) | Read the published module and controls description. Its separable rendering and input lifecycle informed the split between world and host. Did not run the portal example. |
| [OpenShanshui source](https://github.com/flowith-ai/OpenShanshui) and [viewer](https://flowith-ai.github.io/OpenShanshui/examples/web/) | Read the layout and spatial progression description. Saw the browser opening and controls. A portable description plus a renderer and a propagating change seemed more useful than baked frames. Mixed-model technique reference only. |
| [ProcThreeTree](https://github.com/samg-coder/ProcThreeTree) | README discusses seed controls, levels of detail and wind. Held the generating input constant across three mesh densities. Attribution unverified. |
| [BAY](https://bay.openai.chatgpt.site/) | Read live dimensions, finish and configuration controls. Screenshots timed out. The editor shows a live shape and parameter counts together. |
| [Iron Harbor City](https://iron-harbor-city.notf0208.chatgpt.site/) | Saw the sandbox start state and reset control. A one-action camera reset lets people recover after orbiting. No physics code reused. |
| [Sutro Baths post](https://x.com/sharifshameem/status/2131470229683548483) | Read the creator's description of reconstruction from plans and photos. No independent access to its inputs, project file or accuracy evidence. No reconstruction attempted. |

## From experiment to Playce

1. Offer a read-only lens within one existing profile or shared space. Keep its ordinary view and navigation available. A Kotlin host could package the web renderer locally in a restricted WebView after a capability check. Allow only bundled content. On unsupported devices, keep the existing experience.
2. The host selects a **viewer-authorized** snapshot first. Exclude unreleased film, hidden items, inaccessible groups and private agent activity before generating any shapes, counts or links. Use ephemeral IDs and explicitly shared tags. A client cannot fix access leakage after layout. Do not expose local notes to a group by default.
3. Separate text displayed by the host from rendering parameters. Map approved context to a versioned recipe. For agent-proposed items, show the source and reason before acceptance, allow decline, and persist only through existing profile or group state. A tap resolves the ID back to the existing detail surface after another access check. The demo's local storage is disposable.
4. Dispose scene resources and invalidate caches on a profile switch or revoked membership. In production, disable recipe export unless the viewer has explicit export rights. A portable visual seed is not an anonymization mechanism.
5. Start with a small opt-in cohort and compare time and errors finding another note by the same person versus by the same interest. Ask people to explain a highlighted link before following it. Profile memory, thermal throttling, WebGL context restoration, backgrounding and touch input on several real Android devices before deciding whether to port the shaders.

The reusable boundary is a normalized record, a procedural description, a stateless mesh builder and a transient scene. The live browser implementation takes liberties that a collaborative product cannot. It has no server, access controls, concurrent editing, identity resolution, agent backend or synchronization. Real permissions and cross-room policy remain product decisions.
