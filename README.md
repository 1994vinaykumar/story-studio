# Story Studio 1.0

Direct an illustrated film one shot at a time. Story Studio is a Codex skill and a local renderer for character stories and animated explainers. It takes an editable shot plan, draws the animation, mixes stereo sound and exports an MP4. You can run the examples from a terminal without Codex or a voice service.

**[Watch the four films](https://1994vinaykumar.github.io/story-studio/)** · **[Search the library](https://1994vinaykumar.github.io/story-studio/Catalogue.html)** · **[Download the skill ZIP](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/story-studio-v1.0.0.zip)** · [All release files](https://github.com/1994vinaykumar/story-studio/releases/tag/v1.0.0)

| [![A teal mechanical bird lands on a girl's hand](demos/Clockwork-Finch.jpg)](https://1994vinaykumar.github.io/story-studio/#finch) | [![The island ferry at a coastal village](demos/Harbor-Departure.jpg)](https://1994vinaykumar.github.io/story-studio/#departure) |
|:---|:---|
| **The Clockwork Finch** · 16 s<br>See a key turn, gears engage and the bird come to life.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#finch) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Clockwork-Finch.mp4) · [Edit the shots](examples/finch.cjs) | **Harbor Departure** · 7.5 s<br>Cut from a ticking watch to the passengers and their destination.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#departure) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Harbor-Departure.mp4) · [Edit the cues](examples/departure.cjs) |
| [![An operator looks through a brass telescope](demos/Hilltop-Relay.jpg)](https://1994vinaykumar.github.io/story-studio/#signal) | [![Two radios exchange a dot, dash and dot](demos/Morse-by-Radio.jpg)](https://1994vinaykumar.github.io/story-studio/#radio) |
| **Hilltop Relay** · 8 s<br>Follow a sightline and count the gaps between five stations.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#signal) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Hilltop-Relay.mp4) · [Edit the diagram](examples/signal.cjs) | **Morse by Radio** · 4 s<br>Follow the letter R from transmitter to receiver in stereo.<br>[Watch](https://1994vinaykumar.github.io/story-studio/#radio) · [MP4](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Morse-by-Radio.mp4) · [Edit the pulses](examples/radio.cjs) |

[Download all four MP4s](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Story-Studio-Demos-v1.0.0.zip) or [save the offline library](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/Story-Studio-Library.html). All demos are 1920 × 1080 at 30 fps with 48 kHz stereo. Harbor Departure and Hilltop Relay have optional English captions. The films use music and effects. Supply your own recording to add narration.

## Story Studio or Story Puppet?

Choose **Story Studio** when the story needs several connected shots, a precise relationship to a voice take, or a diagram that changes with the explanation. Choose **[Story Puppet](https://github.com/1994vinaykumar/story-puppet)** for a compact performance study or to keep working with its existing rigs and scenes. Both support hand-drawn vector artwork, expressive acting, contact checks and local rendering.

| Decision | [Story Puppet 2.0](https://github.com/1994vinaykumar/story-puppet/releases/tag/v2.0.0) | Story Studio 1.0 |
|---|---|---|
| Starting point | Pick a named scene such as Hatchling, then adapt its poses, props and camera. | Write a sequence of shots with end times, focal points, camera moves and sound cues. |
| Character work | Classic, court and modern rigs demonstrate lifts, walks and reactions. | Ten editable character bases share acting controls for expressions, hand contacts and wardrobe. |
| Editing | The published examples are five or ten seconds each. | The last shot sets the film length. Cuts can follow word timestamps and continuous narration. |
| Sound | Generate companion effects for specific scenes or supply a track. | Sequence music and effects alongside the action, lower the bed under speech and add switchable captions. |
| Reuse | Study a working scene and adapt its source. | Search 85 cards, preview 34 movements, audition 15 cues and copy an example into a shot. |

Story Studio is a separate repository and skill. Both can be installed together. Keep existing Story Puppet projects in their original folder. To adapt one, preserve its timing and contact points, then rebuild a representative shot in the [Story Studio plan format](references/production.md). The two render commands and project formats differ.

## Install and render your first film

1. Download the [skill ZIP](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/story-studio-v1.0.0.zip) and unzip it. The resulting `story-studio` directory contains `SKILL.md`, `Catalogue.html`, the examples and source. You can also clone this repository.
2. Install **Node.js 22 or newer** with npm, **FFmpeg and ffprobe** with libx264 and AAC support, and **Python 3.9+** with NumPy. The renderer searches your PATH for Python with NumPy. Set `STUDIO_PYTHON` to choose an interpreter. Rebuilding the catalogue also needs FFmpeg with libmp3lame.
3. To use the skill with Codex, put the entire folder at `~/.agents/skills/story-studio/` for your own use or `.agents/skills/story-studio/` inside a project. See [Codex skill locations](https://developers.openai.com/codex/skills/). For terminal use, keep the folder anywhere.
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

## Make a new film

Try this in Codex with a script and, if available, an aligned recording.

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

A take that contains speech beyond the final frame needs a longer plan. Use the frame count printed by `check` for the audit. For another aspect ratio, recompose the artwork and update both encoding and validation. Only run trusted plans because they execute local JavaScript.

## Release and license

[Skill instructions](SKILL.md) · [Release notes](https://github.com/1994vinaykumar/story-studio/releases/tag/v1.0.0) · [SHA-256 checksums](https://github.com/1994vinaykumar/story-studio/releases/download/v1.0.0/SHA256SUMS.txt) · [MIT license](LICENSE)

Story Studio carries forward motion helpers from Story Puppet and retains the original attribution. This release includes no private voice recordings, accounts or API keys.
