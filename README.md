# Story Studio 1.4

Direct an illustrated film from an editable shot plan. Stage characters, synchronize gestures to narration and render a landscape or portrait MP4 locally. Story Studio is an MIT-licensed animation skill for Codex and Claude Code.

**[Download the 1.4 skill ZIP](https://github.com/1994vinaykumar/story-studio/releases/download/v1.4.0/story-studio-v1.4.0.zip)** · **[Watch the comparison](https://1994vinaykumar.github.io/story-studio/#fetch-comparison)** · **[Search the library](https://1994vinaykumar.github.io/story-studio/Catalogue.html)** · [Install](#install-and-render-your-first-film) · [Release notes](https://github.com/1994vinaykumar/story-studio/releases/tag/v1.4.0)

## What changed from 1.3

[![Fetch before and after. Story Studio 1.3 on the left and 1.4 on the right. Compare the raised hand and the space around the face.](demos/Fetch-Before-After.jpg)](https://1994vinaykumar.github.io/story-studio/#fetch-comparison)

[Watch both versions](https://1994vinaykumar.github.io/story-studio/#fetch-comparison) or [save the comparison MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.4.0/Fetch-Before-After.mp4). Both play the same 11 seconds at 30 fps with the same cuts and stereo soundtrack. **1.3 is on the left and 1.4 is on the right.**

| Moment in *Fetch* | What to look for |
| --- | --- |
| 3.6 s · Throw | The chest turns, the shoulder leads and the elbow unfolds. The free arm balances the throw. The ball leaves the moving palm on frame 140. |
| 5.2 s · Catch | The wider view leaves space for the leap. The ball reaches the dog’s mouth on frame 172. |
| 7.5 s · Wave | The original close-up stays in place. The elbow and wrist move at different times and the hand clears the face. |
| 8.5 s · Return | The dog enters with its tail in view. At the end, the palm follows the tilt of the dog’s head. |

The updated motion is available in the main actor and walking rigs, costumed performances and presenter gestures. Use the director’s `action` and `focus` fields to frame movement in landscape or portrait. Draw captions and fixed labels in the overlay.

In *Fetch*, the walk, throw, catch and return show 8.5% to 12.7% more width. All three expressive close-ups retain their original framing. The director uses the action labels and focus points you provide. It chooses one adjustment for the whole shot, so a passing hand cannot trigger a zoom. Supply set limits to check that the wider view has enough background.

## Try the new controls

The [searchable library](https://1994vinaykumar.github.io/story-studio/Catalogue.html) contains **110 cards** with **52 motion previews** and 15 playable sound cues. Open [shoulder](https://1994vinaykumar.github.io/story-studio/Catalogue.html?q=shoulder), [elbow](https://1994vinaykumar.github.io/story-studio/Catalogue.html?q=elbow) and [framing](https://1994vinaykumar.github.io/story-studio/Catalogue.html?q=framing) for working examples. [Download the self-contained HTML](https://github.com/1994vinaykumar/story-studio/releases/download/v1.4.0/Catalogue.html) to search and preview offline. It is also included in the ZIP.

Read the [shoulder, elbow and framing guide](references/arms-and-framing.md) for a runnable shot. Use `guide` and `flex` to shape the elbow while the grip stays on its mark. Mark a wide action with `action: 'throw'`. Set `framing: 'reaction'` for an expressive close-up or `locked: true` to preserve an existing camera.

[![The throw on a sunny seaside path](demos/Fetch.jpg)](https://1994vinaykumar.github.io/story-studio/#fetch)

[Watch the 1.4 film](https://1994vinaykumar.github.io/story-studio/#fetch) · [Save the 1080p MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.4.0/Fetch.mp4) · [Edit the scene](examples/fetch.cjs) · [Study the motion](references/movement.md) · [See the tests](scripts/arm-motion.test.cjs)

After [setup](#install-and-render-your-first-film), use `node scripts/studio.cjs render examples/fetch.cjs fetch.mp4` to render *Fetch*. Keep custom projects separate when upgrading. Rerendering with the new rigs changes poses, so keep [1.3 available](https://github.com/1994vinaykumar/story-studio/releases/tag/v1.3.0) for an exact match to an earlier project.

## Movement in 1.3

[![Earlier movement comparison](demos/Motion-Comparison.jpg)](https://github.com/1994vinaykumar/story-studio/releases/download/v1.3.0/Motion-Comparison.mp4)

[Watch the 1.2 and 1.3 comparison](https://1994vinaykumar.github.io/story-studio/#movement) or [download the original film](https://github.com/1994vinaykumar/story-studio/releases/download/v1.3.0/Fetch.mp4). Study how weight shifts between feet, how the free arm counters the step and how the dog’s diagonal footfalls work together.

## Hands and feet in 1.2

[![Original, rounded sleeve and joined wrist](demos/Joint-Study.jpg)](https://1994vinaykumar.github.io/story-studio/#joints)

Watch a wave, open palm, key grip, stride, landing and trot in [18 seconds](https://github.com/1994vinaykumar/story-studio/releases/download/v1.2.0/Joint-Study.mp4). Joined hands follow the forearm and open as the character gestures. Free arms swing with the stride. Knees and paws bend above planted contacts. Choose rounded sleeves for simple silhouettes or classic drawing to match older footage. The 1.2 library contained 102 cards.

[Posing guide](references/joints.md) · [Editable comparison](examples/joints.cjs) · [Tests](scripts/joints.test.cjs)

## Earlier comparison

[![Heaven or His Dog? Side by side, the king asks to bring his companion. Studio 1.0 is on the left, Puppet 2.1 in the middle and Studio 1.1 on the right.](demos/Heaven-or-His-Dog-Comparison.jpg)](https://1994vinaykumar.github.io/story-studio/#comparison)

**Heaven or His Dog?** Watch the same 60.4-second story with one soundtrack. At 0:19 the dog returns the king’s gaze. At 0:36 the hand follows the forehead as the ears relax. At 0:47 the elder appears in the same place as the dog. [Download the comparison MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.1.0/Heaven-or-His-Dog-Comparison.mp4).

## What changed in 1.1

| Area | Studio 1.0 | Studio 1.1 |
| --- | --- | --- |
| Cast | Ten actor bases with wardrobe and pose controls | Keeps all ten and adds three full-body human presets plus a dog. Define named variants and reuse them across cuts. |
| Acting | Waves, reaches, prop grips and eye direction | Direct brows, lids, mouth, gaze and tilt separately from a refusal, an appeal or a hand to the heart. |
| Motion | Planted walks, hand anchors and prop contacts | Add a diagonal trot, sitting, ear reactions and a moving forehead target for a hand. |
| Framing | 1920 × 1080 landscape | Also supports 1080 × 1920 portrait across the camera, proofs, encoder and audit at 30 fps. |
| Sound and text | Voice mixing, stereo cues and switchable captions | Read SRT cues, optionally paint captions and export silent picture for use with a finished soundtrack. |
| Catalogue | 85 cards, 34 motion previews and 15 sound cues | 98 cards, 40 motion previews and 15 sound cues. [Save the offline HTML](https://github.com/1994vinaykumar/story-studio/releases/download/v1.1.0/Story-Studio-Library.html). |

**Upgrading from 1.0** — Keep custom plans in their own project folder and extract the new skill separately. Existing actor calls and landscape defaults still work. To try the new performers, start with the [four-second portrait example](examples/companion.cjs) and the [acting guide](references/acting.md). The [1.0 release](https://github.com/1994vinaykumar/story-studio/releases/tag/v1.0.0) remains available.

## Four editable landscape films

| [![A teal mechanical bird lands on a girl's hand](demos/Clockwork-Finch.jpg)](https://1994vinaykumar.github.io/story-studio/#finch) | [![The island ferry at a coastal village](demos/Harbor-Departure.jpg)](https://1994vinaykumar.github.io/story-studio/#departure) |
|:---|:---|
| **The Clockwork Finch** · 16 s<br>See a key turn, gears engage and the bird come to life.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#finch) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Clockwork-Finch.mp4) · [Edit the shots](examples/finch.cjs) | **Harbor Departure** · 7.5 s<br>Cut from a ticking watch to the passengers and their destination.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#departure) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Harbor-Departure.mp4) · [Edit the cues](examples/departure.cjs) |
| [![An operator looks through a brass telescope](demos/Hilltop-Relay.jpg)](https://1994vinaykumar.github.io/story-studio/#signal) | [![Two radios exchange a dot, dash and dot](demos/Morse-by-Radio.jpg)](https://1994vinaykumar.github.io/story-studio/#radio) |
| **Hilltop Relay** · 8 s<br>Follow a sightline and count the gaps between five stations.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#signal) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Hilltop-Relay.mp4) · [Edit the diagram](examples/signal.cjs) | **Morse by Radio** · 4 s<br>Follow the letter R from transmitter to receiver in stereo.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#radio) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Morse-by-Radio.mp4) · [Edit the pulses](examples/radio.cjs) |

[Download the four original MP4s](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Story-Studio-Demos-v1.0.0.zip). These four films are 1920 × 1080 at 30 fps with 48 kHz stereo effects and music. Harbor Departure and Hilltop Relay have optional English captions. Supply your own recording to add narration.

## Story Studio or Story Puppet?

Choose **Story Studio** when the story needs several connected shots, a precise relationship to a voice take, or a diagram that changes with the explanation. Choose **[Story Puppet](https://github.com/1994vinaykumar/story-puppet)** for a compact performance study or to keep working with its existing rigs and scenes. Both support hand-drawn vector artwork, expressive acting, contact checks and local rendering.

| Decision | [Story Puppet 2.3](https://github.com/1994vinaykumar/story-puppet/releases/tag/v2.3.0) | Story Studio 1.4 |
|---|---|---|
| Starting point | Pick a named scene such as Hatchling, then adapt its poses, props and camera. | Write a sequence of shots with end times, focal points, camera moves and sound cues. |
| Character work | Classic, court and modern rigs demonstrate lifts, walks and reactions. | Use the original ten actors or the new full-body performers and companion. Direct each character’s gaze, gestures and contacts. |
| Editing | Edit a named scene or assemble timed layouts as in Pixel Post. | The last shot sets the film length. Cuts can follow word timestamps and continuous narration. |
| Sound | Generate companion effects for specific scenes or supply a track. | Sequence music and effects alongside the action, lower the bed under speech and add switchable captions. |
| Reuse | Search 164 entries, preview 11 movements and adapt a scene. | Search 110 cards, preview 52 movements, audition 15 cues and copy an example into a shot. |

The earlier three-way comparison uses the Story Puppet 2.1 development build. Story Studio is a separate repository and skill. Both can be installed together. Keep existing Story Puppet projects in their original folder. To adapt one, preserve its timing and contact points, then rebuild a representative shot in the [Story Studio plan format](references/production.md). The two render commands and project formats differ.

## Claude Code and Codex

Both tools read the same [SKILL.md](SKILL.md). Place the **entire** `story-studio` folder in one of these locations. Keep the scripts, examples and references together.

| Tool | In one project | For your user account | Start a request with |
| --- | --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/story-studio/` | `~/.claude/skills/story-studio/` | `/story-studio` |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/story-studio/` | `~/.agents/skills/story-studio/` | `$story-studio` |

Install the dependencies below, then open your project in a new session. For example, in Claude Code try this scene.

> /story-studio Make a six-second animation of a brass bird waking up. Start with a close-up of the key turning. Let the bird blink, flutter and land on a hand. Save an editable plan and a landscape MP4 in my project.

Alternatively, run `git clone https://github.com/1994vinaykumar/story-studio.git` and start Claude Code inside the cloned directory. [CLAUDE.md](CLAUDE.md) imports the same instructions there. The skill ZIP also contains the project instructions.

**Access and testing.** The local renderer and skill are free. Your AI assistant may require a separate plan. We rendered a film with Codex. From a local `.claude/skills/story-studio/` installation, the original 14 tests passed and the 480-frame Finch example rendered successfully. We have yet to verify a full generation inside Claude Code.

## Install and render your first film

1. Extract the [1.4 skill ZIP](https://github.com/1994vinaykumar/story-studio/releases/download/v1.4.0/story-studio-v1.4.0.zip) and open the `story-studio` folder. It includes `SKILL.md`, `Catalogue.html`, examples and editable source.
2. Install **Node.js 22 or newer** with npm, **FFmpeg and ffprobe** with libx264 and AAC support, and **Python 3.9+** with NumPy. The renderer searches your PATH for Python with NumPy. Set `STUDIO_PYTHON` to choose an interpreter. Rebuilding the catalogue also needs FFmpeg with libmp3lame.
3. Choose a [skill folder](#claude-code-and-codex) for your assistant. For terminal use, keep the folder anywhere.
4. Open the `story-studio` directory in a terminal. Run these commands there. The examples write to fresh paths and refuse to overwrite a previous export.

```sh
npm install
npm test
mkdir renders
node scripts/studio.cjs check examples/finch.cjs
node scripts/studio.cjs edges examples/finch.cjs renders/edges.jpg
node scripts/studio.cjs render examples/finch.cjs renders/finch.mp4
node scripts/studio.cjs audit renders/finch.mp4 480
```

The edge sheet shows the first, middle and last frame of every shot. Open it before rendering. The audit checks the 480 expected frames and the audio clock, then flags large image changes, low-detail frames and long holds for review. Look at the flagged frames and listen to the final mix.

### Try a portrait performance

The companion example uses an eye movement, head tilt and a hand that follows the dog as it settles. Run these commands in the skill directory after the installation steps above.

```sh
node scripts/library.cjs dog
node scripts/library.cjs --code comfort
node scripts/studio.cjs edges examples/companion.cjs renders/portrait-edges.jpg
node scripts/studio.cjs picture examples/companion.cjs renders/companion.mp4
node scripts/studio.cjs audit renders/companion.mp4 120 --portrait --silent
```

The `picture` command writes video alone. See [portrait and approved audio](references/acting.md#portrait-and-approved-audio) for the FFmpeg command to copy a finished AAC soundtrack and add an English subtitle track.

## Make a new film

Try this in Codex, or replace `$story-studio` with `/story-studio` in Claude Code. You can also supply a script and an aligned recording.

> Use $story-studio to explain how a bicycle bell works in 20 seconds. Start with a rider's thumb, cut inside the bell, then show the pedestrian's reaction. Keep the bike and rider recognizable across shots. Show me the shot sheet before the final render.

For direct editing, copy an example to a new `.cjs` file. The [production guide](references/production.md) includes a complete four-second plan. Search for reusable parts from the terminal or open `Catalogue.html` in a browser.

```sh
node scripts/library.cjs telescope
node scripts/library.cjs --code grip
node scripts/library.cjs --code fx-chime
```

A visual example goes inside `draw(a,q)`. A sound example goes on the shot. Use the [direction guide](references/direction.md) to check pose, camera, composition and continuity. For new subjects, draw the details that make the story specific.

### Use a recording

[Harbor Departure](examples/departure.cjs) shows how to store word starts and cut on a spoken phrase. Record or supply the lines, update the word times, caption intervals and final shot end to match your take, then pass the recording as the final argument. The renderer uses the timing you supply. It does not transcribe or automatically align audio.

```sh
node scripts/studio.cjs check examples/departure.cjs
node scripts/studio.cjs render examples/departure.cjs renders/narrated.mp4 voice.wav
```

A take that contains speech beyond the final frame needs a longer plan. Use the frame count printed by `check` for the audit. For vertical output, set `format:'portrait'` in the plan, recompose on a 720 × 1280 logical stage and pass `--portrait` to the audit. Only run trusted plans because they execute local JavaScript.

## Release and license

[Skill instructions](SKILL.md) · [Release notes](https://github.com/1994vinaykumar/story-studio/releases/tag/v1.4.0) · [SHA-256 checksums](https://github.com/1994vinaykumar/story-studio/releases/download/v1.4.0/SHA256SUMS.txt) · [MIT license](LICENSE)

Story Studio carries forward motion helpers from Story Puppet and retains the original attribution. The earlier Heaven or His Dog? comparison includes narration. The skill ZIP contains the reusable code, catalogue and example plans. The earlier comparison project and source recordings are separate.
