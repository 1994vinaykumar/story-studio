# Acting with a shared cast

Use the illustrated cards in Catalogue.html and the four-second [companion example](../examples/companion.cjs) as starting points. The stage and director own the canvas, clock, camera, cue list and output. Everything here runs in Studio. The existing actor, walk, grip and perch API still works.

## Plan the performance

1. Start with the change in the relationship. Choose one action for each speaker and a separate listening reaction. Direct an animal toward the person it is watching.
2. Make a phone-size cast sheet before the full sequence. Inspect front, three-quarter and profile, neutral through relieved, both tilt extremes and a grayscale silhouette. Preserve a band of skin between the moustache and mouth. Check the same head in a two-shot and a close-up.
3. At 30 fps let pupils find the target first. Start the head about four frames later. Give the partner a separate response and blink clock. Pose hands to support the emotion. Keep the hand out of the face.
4. Use a wide shot for a decision involving two people. Use an insert when a prop changes the meaning. On a transformation line, match the centers of interest, keep the horizon stable and check the last old frame and first new frame against the spoken word.
5. For a walking shot, translate the ground and performers together. Watch the planted shoe against a stone or shadow in ground coordinates. Leave enough space between a muzzle and the closest ankle even on passing poses.

## Cast and poses

Store visual identity in plan.cast. Position and perform the same key in every shot. One drawing call can override its appearance with style. Assign different blink phases when two actors share a base. For an unrelated setting design an appropriate outfit in the project.

```js
const cast = {
  host: {base:'sovereign', robe:'#097276', shade:'#09445b', headScale:.98,
         beard:'trim', browColor:'#412a2c', eyeSpacing:32, phase:38},
  guest: {base:'sage', hat:'bun', beard:'cloud', phase:91},
  pup: {base:'companion', fur:'#d67b33', bib:'#fff1ce'}
}
// Inside draw(a,q) on a portrait stage
const react = q.react(.21,-.1,.94,1,.25)
a.perform(468,881,1.1,'host',{dir:-1,...react,mood:'concerned'})
a.hound(172,877,1,{key:'pup',look:.9,dy:-q.ease(.48,.61),tilt:-.42*q.ease(.64,1.08)})
```

* `a.perform(x,groundY,scale,key,options)` starts at floor level. A unit figure is about 470 units tall. It returns the head center, wrist or contact point in hand, and the gait data. `a.head(key,options)` draws just the face at the current origin. Place it with `a.at(x,y,z,0,draw)`.
* Human bases are sovereign, guardian and sage. Style fields include skin, hair, sheen, browColor, eyeSpacing, headScale, robe, shade, gem and mark. Hat choices are petal, spire, bun or none. Beard choices are trim, round, cloud or none. Set moustache explicitly for a different combination. Keep headScale close to 1 and check the neck at extreme tilts.
* Use dir 1 or −1. Positive look faces local right before mirroring. Positive dy looks down. Use −1 to 1 for pupils. Turn from 0 through .5 to 1 for front, three-quarter or profile. Tilt is in local radians. A profile is a drawn key pose. Cut into it instead of slowly interpolating a visible eye away.
* Choose a mood from neutral, concerned, firm, surprised or relieved. Override slope, brow, asym, eyes, smile or open independently. Use blink from 0 to 1 or blinks as absolute frame numbers. For a timed head turn use q.react and author the responding gesture on its own clock.
* Ease palm, offer or heart from 0 to 1 for a vertical stop, a palm-up request or a pledge. Use lean and drop in local drawing units to move the shoulders and head. The sleeve and forearm follow two portions of one curve. Avoid mixing incompatible hand poses. For contact pass the actual dog.crown as touch and animate reach. Plan the approach distance and elbow arc in a proof. This is a drawn arm with a target, without automatic collision or reach limits.
* `a.hound(x,groundY,scale,options)` uses the companion preset, or an alias set by key. Set sit, ear, optional ears as a left and right pair, wag, tongue, turn, tilt, look, dy, blink and settle. Use `a.dogPose` with the same arguments to measure before drawing. The return value includes cx, cy and a rotated crown point with x, y and angle. Keep both actors under the same transform.
* Both full-body calls accept `walk:{distance:260,steps:8,progress:q.u}`. Distance is in stage units along the local facing direction. Pick at least two steps, typically 30–45 stage units per human step or 18–28 per paw step at scale 1. Ground support x and positive lift are available in contact. Compare support points in the moving ground's coordinates, before the camera transform. Paws alternate in diagonal pairs.
* `a.horse(x,y,z,{harness:true})` draws the reins and omits the rider. The normal three-argument call keeps the mounted rider.

Search `node scripts/library.cjs dog` or `node scripts/library.cjs --code comfort`. Other useful cards include angles, moods, halt, request, listen, return-look and trot.

## Portrait and approved audio

Set `format:'portrait'` for a 720 × 1280 logical stage and a 1080 × 1920 master. The default remains 1280 × 720 logical and 1920 × 1080 encoded. The frame API exposes a.width and a.height in drawing units. Recompose the scene, choose new camera centers and check the UI clearance at the right and bottom. Existing landscape sets may need extra foreground.

For English SubRip data use `parseSrt` from scripts/subtitles.cjs on the UTF-8 text. Put its rows in captions. To burn readable captions into the picture also set `subtitleStyle:{}`. Options include x, y for the center, size, maxWidth, fill, color and accent. The painter balances a long single line into two and keeps the outgoing caption visible across a gap shorter than half a frame to prevent a flash. The source times remain in the subtitle track. For a normal export the render command writes a switchable track. The picture command writes video alone, even if a plan contains sound cues.

```sh
node scripts/studio.cjs edges examples/companion.cjs cast-edges.jpg
node scripts/studio.cjs picture examples/companion.cjs picture.mp4
node scripts/studio.cjs audit picture.mp4 120 --portrait --silent
```

For an approved 48 kHz stereo AAC mix of matching duration, keep it out of the voice mixer. Use the corresponding picture, original mix and matching captions in a private project. Use fresh names.

```sh
ffmpeg -n -i picture.mp4 -i mix.m4a -i English.srt -map 0:v:0 -map 1:a:0 -map 2:s:0 -c:v copy -c:a copy -c:s mov_text -metadata:s:s:0 language=eng -disposition:s:0 0 -movflags +faststart film.mp4
node scripts/studio.cjs audit film.mp4 120 --portrait
```

Replace 120 with the actual frame count. Verify encoded packet hashes and presentation times against the source if exact preservation is required. Check the subtitle round trip, action contacts and the ending in the actual export. Retain the MIT notice when redistributing the code.
