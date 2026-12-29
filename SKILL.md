---
name: story-studio
description: Direct and render original illustrated 2D films, animated explainers and short stories from scripts, recorded narration or word cues. Use for Story Studio, cinematic vector animation, character acting, animal companions, portrait reels, cutaways, diagrams, sound cues or building reusable illustrations. Keep existing Story Puppet jobs in their requested workflow unless the user asks to switch.
---

# Story Studio 1.4

Deliver the requested cut with deliberate acting, editable artwork, synchronized sound and checks against the take. This skill runs independently. It does not require the original production, a particular reasoning setting, a paid voice service or a channel account.

## Choose the frame for the action

Read [Shoulders, elbows and framing](references/arms-and-framing.md) when staging movement. Leave room for hands, feet, ears, tails and the full path of each prop. Mark busy shots with their action and frame the whole movement once. Start with 10% more visible width and adjust for the actual choreography. Keep the original lens for reactions, inserts, portraits and other expressive close-ups. Recompose at the cut or use a motivated pan. Avoid automatic zooms that follow each gesture.

## Direct the whole body

Use the [movement guide](references/movement.md) whenever a character enters, explains, reacts, reaches or makes contact. Mark what the character notices, which foot carries the weight and the exact frame of the action. Let the gaze lead, the chest turn, the elbow travel and the wrist settle last. Vary the range and timing for the character. Allow quiet holds. Avoid constant bobbing and identical loops on every line.

Let the shoulder move on the chest. Let a free forearm follow the upper arm on a separate arc. Use a soft elbow guide for a reach and pin the elbow only for physical support or an authored joint path. When the hand touches something, match the exact point and angle of contact. Preserve the simple silhouette of a single sleeve.

Use the walking rig even for a stationary presentation so the feet stay on their marks. Try `node scripts/library.cjs --code answer` for a complete gesture. Keep a carried object in the grip until release. At each transfer, match the outgoing and incoming positions on the same frame. Review the opposite arm swing, lifted heel, landing, wrist, fingers and gaze in motion and on adjacent frames. Apply the same checks to custom drawings.

After setup, run `node scripts/studio.cjs render examples/fetch.cjs fetch.mp4` to study the seven-shot *Fetch* example with stereo sound. It lasts 11 seconds at 30 fps. Build new performances around their own story and timing.

## Keep gestures connected

Use [joined limbs](references/joints.md) by default. Give each gesture a target, an approach and a readable hold. Use rounded sleeves for small background characters. Check shoulder, wrist, grip, knees, soles and paw contacts on the actual frames, including direction changes. Compare the [six motion examples](examples/joints.cjs) before changing a rig.

## Start from the story

1. Respect the requested format, duration and approval stage. If a take exists, listen to it, verify the last sentence and use its actual word and pause times. Preserve the voice unless asked to change it. If only a script exists, build an editable timing pass or generate the requested voice with an authorized service. Keep voice files, keys, private notes and channel-specific rules in the project folder.
2. Decide what changes for the audience at each beat. Sketch the object or action that proves it. Map the location, screen direction, eye targets, continuity colors and recurring props. For explanations, check the mechanism with a concrete example. For cultural stories, preserve the relevant appearance, dress, symbolism and context. Avoid imposing an island, a narrator, a mascot or modern clothing on another story.
3. Search the [offline catalogue](Catalogue.html) visually or run `node scripts/library.cjs telescope` and `node scripts/library.cjs --code optical`. Read targeted snippets instead of ingesting the HTML. Pick existing parts, variations and original drawings. New actors may share motion while differing in silhouette, hair, proportions, wardrobe and mannerisms. Store the cast once. Add story-specific shapes when a stock card would mislead.
4. Use [the direction guide](references/direction.md) for visual decisions. Assign a visible action, focus and result to each shot. Prefer a clear daylight palette when appropriate, restrained shadows, strong readable silhouettes, detailed faces and convincing physical contacts. A lyrical hold, dark scene or fast insert should serve a specific beat. Do not let decorative motion substitute for a change in meaning.
5. Write a trusted local CommonJS plan in the project folder. The [production guide](references/production.md) covers the API, audio, caption clock, output and reuse. Use [the workshop](examples/finch.cjs) for a complete acted scene, [departure](examples/departure.cjs) for a voice-led hook, [the relay](examples/signal.cjs) for a worked explanation or [the radio](examples/radio.cjs) for timed diagrams. Reuse the staging logic with new art and matching timing. Keep custom libraries local to the project until reviewed.

## Direct the cast

Read [acting and portrait production](references/acting.md) for shared actors, animal companions, gestures, supported steps, portrait framing or locked soundtracks. Try [the portrait example](examples/companion.cjs). Design a small sheet with face alternatives and silhouettes at phone size before committing to a cast. Check gaze, mouth visibility, delayed responses, foot and paw support and the precise frame of each touch. Keep the wardrobe and identity in the plan. Use built-in performers where appropriate and preserve existing actor calls in older projects.

For an already mixed soundtrack, render with `picture` and stream-copy the audio after checking the clocks. Keep both the approved take and the source captions in the private project.

## Build and inspect

Run commands from this skill folder. Use Node 22+, FFmpeg and ffprobe with H.264 support, Python 3.9+ and NumPy. Run `npm install` if the Canvas dependency is missing. The audio and audit commands detect Python with NumPy on PATH. To select one explicitly, set `STUDIO_PYTHON`. For a new machine, run `npm test`. Check space on the chosen working drive before rendering.

```sh
node scripts/studio.cjs check examples/finch.cjs
node scripts/studio.cjs edges examples/finch.cjs /path/to/edges.jpg
node scripts/studio.cjs render examples/finch.cjs /path/to/film.mp4
node scripts/studio.cjs audit /path/to/film.mp4 480
```

Review the edge sheet before export. It shows first, middle and last frames of every shot. Inspect contacts and fast transitions separately. For narrated films, append the aligned voice filename after the new MP4 path. The standard master is 1920 × 1080 at 30 fps. Set `format:'portrait'` for 1080 × 1920, recompose for the tall stage and pass `--portrait` to audit.

After rendering, decode the entire file, inspect the flagged intervals and listen for misaligned effects, clipping and truncated words. Verify actual text, timing and mechanism against the source. Automated checks cannot judge emotional clarity. Repair visible issues and recheck. Deliver a playable file, editable source when useful and concise verification notes. Respect a request for a short sample or a local-only version. Publishing is separate.
