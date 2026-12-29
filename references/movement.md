# Directing movement in Story Studio 1.4

Use the [shoulder, elbow and framing guide](arms-and-framing.md) to stage the full action and keep the close-ups expressive.

Start with a decision the audience can see. In *Fetch*, the dog looks up at the ball. The thrower takes the weight back. The dog runs before the ball leaves the hand. That order makes the leap feel intentional.

Run these commands from the installed skill folder with Node 22 or later and FFmpeg. Choose a new file for each export.

```sh
npm install
npm test
node scripts/studio.cjs render examples/fetch.cjs fetch.mp4
node scripts/library.cjs --code answer
```

The short has seven shots, 330 frames, 11 seconds of original stereo sound and no dialogue. Use `node scripts/studio.cjs picture examples/fetch.cjs silent.mp4` for picture alone. Supplying a separate voice track replaces the example mix. Run `node scripts/fetch-sound.cjs fetch.wav` to save the stereo effects and score separately. The included render uses a finished 48 kHz stereo mix with 1,600 sample pairs per frame. Keep an approved production soundtrack separate and check its duration before muxing.

## A gesture for an explanation

Use a fixed floor mark while the upper body turns. At 30 fps, this example starts the glance on frame 8 and starts the return on frame 54. Give it 90 frames so the weight can settle.

```js
// Inside the plan for a three-second shot.
function draw(a, q) {
  const gesture = a.present(q.n, 8, 54)
  a.walk('guide', 402, 402, 642, 1.06, 0, 2, gesture)
}
```

`present(frame, cue, release)` uses local frame numbers. Leave at least 19 frames between cue and release and allow 31 frames for the full return. Set the cue so the extended palm lands on the important word about 17 frames later. Compose the graphic in the indicated space. Mirror with `dir:-1` and move the actor to the other side. Vary the beats with a glance, a pause or a close-up of the mechanism.

For a custom performance, use `a.accent(frame, cue, strength)` to separate the eyes, weight, arm and follow-through. Keep shoulder, elbow and hand in the same local coordinates. Explicit targets take priority over swing. Turn the wrist with `wrist` in radians. A small `wave` from 0 to 1 and back moves the chest, elbow, palm and fingers on slightly different timing. The `hands:'none'` option simplifies a distant free arm. Keep the visible grip for an interaction.

## Walk to a mark

```js
function draw(a, q) {
  const actor = a.walk('runner', 218, 756, 643, 1.03, q.u, 6, {look: .92})
  const dog = a.hound(461, 643, 1.12, {dir: 1, walk: {distance: 560, progress: q.u, steps: 8}})
  return {actor, dog}
}
```

- A step count is an integer of at least two. Choose it for the distance, scale and temperament. If the knees stretch, shorten the stride by adding steps or move the start nearer.
- Check the supporting foot against a mark on the ground. The leading heel arrives, both soles share the weight briefly and the other toe lifts. Let the near arm counter the near leg. Ease one progress value for the entire walk.
- The walking actor returns `supports` and `hand` in stage coordinates. The costumed performers use `a.perform` with a `walk` object, like the companion. Give each actor its own step count.
- For a dog, the first argument is the starting mark. Distance is along `dir`. Use `jump` from 0 to 1 and a local `height` for the crouch, flight, landing and recovery. Read the moving `crown`, `mouth` and `contact` values when attaching a hand or prop.

## Rehearse a throw

Use [the scene timing](../scripts/fetch.cjs), [the pose functions](../scripts/balance.cjs) and [the sound cues](../scripts/fetch-sound.cjs) together. The drawing entry is [examples/fetch.cjs](../examples/fetch.cjs).

| Film frames | What to inspect |
| --- | --- |
| 0–71 | The free arm swings. The other hand carries the ball. The pair finish on their marks. |
| 72–107 | The dog turns toward the raised ball. Check eye direction and the ear response. |
| 108–155 | The body loads before the arm moves. The hand owns the ball through frame 140. |
| 156–200 | A single arc arrives at the mouth on frame 172. The dog reaches forward, then absorbs the landing. |
| 201–225 | The ball stays attached while the dog's head moves. |
| 226–254 | Watch the elbow lead the wave and the wrist follow. |
| 255–329 | The free hand drops, reaches again and follows the returning dog's crown. |

`a.throwPose(n)` takes the local frame of the throw. Keep the prop inside `hold` until `attached` becomes false. Sample the actual hand position on local frame 32. Start `flight(from, to, age, duration, height)` there, with both endpoints in the same stage coordinates. At the catch, switch ownership to the moving mouth. Check for a duplicate prop, a one-frame gap, hidden eyes and a floating contact shadow. The shipped pose suits this underarm throw. Adjust the poses for a heavier object or an overhead throw.

## Review and compatibility

Run `node scripts/studio.cjs audit fetch.mp4 330`. Check cut boundaries with `node scripts/studio.cjs edges examples/fetch.cjs edges.jpg`. Use `motion:'1.2'` for the earlier joint study or `hands:'classic'` for the 1.1 drawing. The original [joint study](../examples/joints.cjs) selects its motion explicitly. Previously exported movies stay unchanged. A custom character drawn outside these rigs needs its own pose and contact connections.

To reproduce the split screen, install the [1.2 reference source](https://github.com/1994vinaykumar/story-studio/tree/v1.2.0) in its own folder, then run `node scripts/compare.cjs /path/to/previous-skill comparison.mp4` from this version. Only this optional comparison needs the previous source. The earlier version is on the left. The comparison calls the earlier and current walking, waving, costumed and animal rigs with matching cues. The comparison has a musical backing. The story adds its own synchronized effects.

Watch at real speed and once at half speed. Check phone-size silhouettes, especially the gap between wrist and chin. A numeric test can detect a moving contact point. A person watching the sequence should still be able to tell what the character wants.
