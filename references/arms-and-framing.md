# Shoulders, elbows and framing

Give the audience a clear view of what the character is trying to do. In *Fetch*, the hand winds up, the far arm balances the body, the grip opens and the ball travels ahead of the palm. The return needs enough room for both the waiting character and the dog's tail. The facial reactions can stay close.

## Direct a gesture

- Choose the point of attention and the foot carrying the weight. The chest starts the turn. The upper arm moves first and the elbow unfolds. The hand follows and settles.
- At rest, use a relaxed bend. Allow the shoulder to rise during a greeting. Keep a gap between the fingertips and the face. Preserve stillness between gestures.
- Start with a moving wrist target for a prop. Keep the palm and prop on the same mark until the release frame. For a pat, sample the other character's crown each frame and align the hand with that surface.
- Check the silhouettes on both sides of the body. A cuff that slides away from the wrist or a hand that passes through the face needs a pose change.
- A camera change can show the gesture more clearly. It cannot repair a missed grip.

### Controls for a walking or stationary character

The walk rig takes these options in local character coordinates before mirroring. A stationary walk has matching start and end marks. Use the same scale, direction and timing as the rest of the scene.

| Option | Meaning |
| --- | --- |
| `wave` | Ease from 0 to 1 and back to 0 for the shoulder, elbow, wrist and fingers to follow in order. |
| `chestTurn`, `shoulderLift` | Override the automatic turn and lift. Try a turn between −1 and 1 and a lift between 0 and 1. |
| `hand: [x, y]` | Set the grip centre. The target stays fixed in character space while the shoulder turns. Convert a world target to local coordinates each frame when the character moves. |
| `guide: [x, y]`, `flex` | An elbow guide suggests an arc. At 0 the elbow follows the guide, at 1 it uses the two-segment solution. Try 0.45 to 0.75. |
| `pole` | Use 1 or −1 to keep the bend on the intended side. Check the whole arc before changing the sign. |
| `shoulder`, `elbow` | Supply exact local points for an authored pose. A fixed elbow takes priority over its guide. |
| `contact: {amount, angle}` | Ease the palm onto a surface. Give the tangent in local radians. The sleeve follows the forearm. |

For a custom rig, `scripts/arms.cjs` exports `elbowTo(root, end, upper, lower, pole)`, `reach(root, end, options)` and `guided(root, guide, end, options)`. Each point is an [x, y] pair. The last two helpers return the shoulder in `root`, the `elbow`, the target in `end` and a forearm `angle`. They preserve the target even beyond the normal reach. Reposition the actor if a target would stretch the arm. An exactly authored pose can use `lock: true` for the shoulder and `pin` for the elbow.

## Choose a lens once per shot

Give the director an `action` such as `walk`, `run`, `throw`, `catch`, `return`, `lift`, `handoff`, `chase` or `jump`. The same treatment applies to `busy: true`, `transfer: true` or `subjects: 2, moving: true`. Keep expressions close with `framing: 'reaction'`, `'close'`, `'portrait'` or `'insert'`. Use `locked: true` or `framing: false` to preserve a composed shot. A quiet unmarked shot keeps its existing lens. These decisions use shot metadata and supplied positions. The renderer cannot infer the action from the pixels.

1. Set the camera to `[centreX, centreY, zoom]`. Supply `focus` points as `[x, y, radius]` or an array of those points. Both may be pure functions of the shot clock. Include space for fingers, shoes, the prop and the far edge of a moving subject.
2. Extend the art beyond the original frame. Give the set limits in `bounds: [left, top, right, bottom]`. If a camera would reveal a bare edge or the action is too wide for the allowed range, the director asks for a larger set or new blocking. Check the edges manually when set limits are absent.
3. The director samples the action and reuses one multiplier throughout the shot, including during an authored pan or push. The starting width gain is 10%, the safe margin is 6% per side and the maximum gain is 18%. Tune these fractions with `framing: {kind: 'throw', room: .115, safe: .06, maxRoom: .18}`.
4. Put captions and fixed labels in the overlay. Check the entry, the widest pose, contact and the exit. A new cut can change the framing without a distracting mid-gesture zoom.

### A working example

Run the following from the skill root with Node after setup. Frame 15 shows the action. Use `lens(n)` to inspect any frame.

```js
const { direct } = require('./scripts/director.cjs')
const film = direct({shots: [{
  name: 'Entrance', to: 2, action: 'walk',
  bounds: [-180, -100, 1460, 820],
  focus: q => [[200 + 670 * q.u, 128, 90], [200 + 670 * q.u, 607, 46]],
  draw(a, q) {
    a.rect(-180, -100, 1640, 920, '#caedf3')
    a.rect(-180, 542, 1640, 278, '#ffe2a8')
    a.walk('guide', 200, 870, 635, 1.06, q.u, 7, {look: .9})
  }
}]})
console.log(film.lens(15))
film.draw(15)
```

For an existing custom camera, call `require('./scripts/framing.cjs').framing(samples, spec, [width, height])` once before drawing. Each sample contains `camera` and `focus`. Use the returned `cameras[n]` with your own drawing transform. Choose one place to apply the framing. *Fetch* takes this route in `scripts/fetch.cjs`.

## Review the seven shots

| Frame range at 30 fps | Direction | Visible width gained |
| --- | --- | --- |
| 0–71 | Keep both walkers and the ground in view. | 10% |
| 72–107 | Hold the dog's invitation. | 0% |
| 108–155 | Follow the wind-up and release. | 11.5% |
| 156–200 | Show takeoff and landing around the catch. | 8.5% |
| 201–225 | Keep the proud reaction close. | 0% |
| 226–254 | Read the eyes and the wave. | 0% |
| 255–329 | Pan from the full returning dog to the pat. | About 12.7% |

The grip releases at frame 140. The catch lands at frame 172. The shot changes and sound cues stay on their original frames. Run `node --test scripts/arm-motion.test.cjs` for the motion and framing checks, then `npm test` for the complete suite. Search `shoulder`, `elbow` or `framing` in [the offline catalogue](../Catalogue.html) to see the examples.
