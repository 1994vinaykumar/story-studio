# Build a Story Studio film

Search for `shoulder`, `elbow` or `framing` to try the new movement controls. The [framing guide](arms-and-framing.md) covers busy shots, fixed close-ups and hand contacts.

Open `Catalogue.html` locally for illustrated cards, short motion previews and playable sound cues. A copied visual example goes inside a shot's draw function. A sound example goes on the shot as a property. Search works without loading the artwork.

```sh
node scripts/library.cjs map
node scripts/library.cjs --show perch
node scripts/library.cjs --code grip
```

## A minimal project file

Save this as a new .cjs file in the project. It has no imports. The renderer injects the drawing tools and timing.

```js
module.exports = {
  cast: { june: { base:'maker', coat:'#237ba9', shade:'#155274', trim:'#ffc238' } },
  shots: [
    { name:'Notice the cog', to:2.4, scale:'medium', focus:[421,307,162],
      sound:[[.36,'tick',.18]],
      draw(a,q){
        a.workshop()
        const move=q.react(.36,-.28,1,.7,.09)
        a.actor(421,307,1.63,'june',{...move,point:q.s>.91})
        a.bench()
        a.gear(849,507,89,2*q.u)
      } },
    { name:'Where it fits', to:4, scale:'insert', focus:[640,355,248],
      sound:[[.1,'gear']],
      draw(a,q){a.plank();a.gear(640,355,233,q.ease(.1,1.28)*1.57)} }
  ]
}
```

Use only trusted plans. They run as local JavaScript. The skill contains no voice credentials, cloud requests or hidden model dependencies.

## Timing contract

The module exports the plan or a function receiving `{words,frame}` and returning the plan. Shots use absolute, exclusive ends in seconds. Only the absolute boundaries round to 30 fps. For a take with a timed transcript, use `const at=words([{line:'A light. A bell.',time:[.1,.4,1.2,1.4]}])` and `at('a',2)`. Supply exactly one start per whitespace-delimited token. The helper matches case-insensitively and drops surrounding punctuation. Verify uncertain times against the actual waveform. Audio-only files do not contain word alignment by default.

* `draw(a,q)` draws a frame. `a.t` is continuous episode time in seconds. `q.s` is shot time in seconds. `q.n` and `q.global` are zero-based frame indices. `q.u` runs 0 to 1. Pose every frame deterministically. Avoid advancing state on a draw.
* `q.ease(start,end)`, `q.pulse(inStart,inEnd,outStart,outEnd)` and `q.react(at,fromX,toX,down,tilt)` use shot seconds. Spread a reaction into actor options and use its delayed gesture value for a reach.
* `camera:q=>[worldX,worldY,zoom]` centers that point. `focus:[x,y,radius]` or a callback returning one or more circles measures world-space clearance. Use `margin` to set the safe edge padding in stage units. Follow the moving subject. Clearances only cover declared circles. Check the rest visually. Use `overlay(a,q)` for screen-locked cues.
* `scale` describes framing. Review holds and accidental repeated compositions flagged by check. For long shots use `beats` to record internal changes. Split long projects into scene modules with absolute timing, keep one cast definition, and supply one continuous voice. Proof individual chapters before creating large sheets.
* `captions` is an optional list of [absoluteStart,absoluteEnd,EnglishText]. Use nonoverlapping intervals. Give each clause time to read. The encoder writes switchable English captions. Set the correct language in the encoder for other languages.

## Drawing contract

The default stage is 1280 × 720. Set `format:'portrait'` for 720 × 1280. See [acting and portrait production](acting.md) for full-body performers, animal partners, burned captions and lossless reuse of an approved mix. Positive y points down. Rotations use radians. `a.at(x,y,scale,rotation,draw)`, `a.flip(direction,draw)`, `a.clip(x,y,w,h,r,draw)`, `a.cam(x,y,zoom,draw)` and `a.fade(opacity,draw)` keep changes local. For new artwork combine `a.path(svg,fill,stroke,width)`, `a.pen(svg,stroke,width)`, `a.ell(x,y,rx,ry,fill,stroke,width)`, `a.rect(x,y,w,h,fill,corner,stroke,width)` and `a.title(text,x,y,height,color,maxWidth)`. Set STUDIO_FONT and STUDIO_CONDENSED to local font files for consistent typography across computers.

`a.actor(x,y,scale,key,options)` uses the bridge of the nose as its origin. The cut ends at the lower torso, so frame close, use a desk or use `a.walk(key,fromX,toX,groundY,scale,progress,steps,options)` for the full body. Set fromX and toX equal for a stationary full-length pose at progress 0. Use a cast key, built-in preset or object with base, skin, shadow, hair, highlight, coat, shade and trim. A costume callback receives (a,options) in actor space, after the torso and before the head. Change the silhouette when necessary.

* `dir` is 1 or −1, and `look` and `dy` are local normalized pupil directions. Use tilt, smile, wow, brow, wink, blink and talk for the face. Avoid setting talk during offscreen narration.
* Choose one foreground action. Use wave, point, reach, or hand:[x,y] and an optional elbow. A hold callback draws in the moving grip, behind the fingers. Actor returns the world-space wrist [x,y] in the current parent coordinates. Use perch for a supporting palm. Use instrument:true with scope moving 0 to 1 and len for a telescope.
* The route, relay, travel, through, divide, carry and wipe cards take callbacks. Replace the sample landmarks, prop, panels and camera targets with the actual subject. The gallop and hooves cue share the global stride phase.
* For fresh art use a project-local CommonJS helper accepting (a,...args). To add reviewed cards, register an ID, title, tags and self-contained draw(a,q) function in scripts/library.cjs. Include an explicit snippet when a callback closes over external values. The copied snippet and live card must draw identical pixels. Run `npm test` and `npm run catalogue`. This rebuild uses FFmpeg with libmp3lame and Python with NumPy.

## Voice and sound

A top-level `sound` array uses absolute seconds. A shot's sound array uses local seconds from the cut. Entries are [offset,kind,...arguments]. The score and effects continue across cuts. Use short intentional cues, check the instantaneous contact and pan to the prop. The catalogue has a playable example of every cue. Find sounds using the fx- prefix, for example `node scripts/library.cjs --code fx-chime`. Use the shorter name `chime` within the plan. `[0,'score',6,'GeCD','waltz',1]` fills six seconds with four chord measures. Chords are G C D e a b A F. Modes are quiet, sneak, run and waltz. Instruments for note or tune are pl, pizz, vibe, key, reed and pad. Compose for the action and leave room for speech.

The optional final input is the aligned take, decoded to 48 kHz mono. The mixer controls gain, reduces the stereo bed under speech and pads a short take with silence. It rejects speech beyond the last frame. Never cut a word simply to meet a target. Check the start and end manually. Use fresh paths in an existing output folder.

```sh
node scripts/studio.cjs check movie.cjs
node scripts/studio.cjs proof movie.cjs shots.jpg
node scripts/studio.cjs edges movie.cjs edges.jpg
node scripts/studio.cjs score movie.cjs cues.json
node scripts/studio.cjs render movie.cjs film.mp4 voice.wav
node scripts/studio.cjs audit film.mp4 120
```

The example above assumes a four-second plan. Use the actual printed frame count. Without a take, omit the voice argument. A plan without any cues or voice produces a silent MP4, audited with `--silent`. The checker decodes every frame to a small luma image, lists static ranges, low-detail frames and large changes, checks timing, stereo channels and sample peaks. Inspect the indicated frames and evaluate the mix at normal playback speed. For a large project budget working room for the audio stems, the encoder's temporary output and final copy.
