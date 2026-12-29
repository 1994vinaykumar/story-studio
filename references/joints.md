# Directing connected limbs

For new shots, start with [whole-body movement](movement.md). Version 1.3 uses the new timing by default. Set `motion:'1.2'` on an actor, performer or hound to match this earlier study.

Use the joined silhouette for speaking characters. Block the shoulder and the target first. Let the elbow carry the hand between them. Open the fingers over the approach, then hold long enough to read the result. For a background figure, try a rounded sleeve. Use one style consistently within a shot.

```js
// Inside draw(a, q) in a three-second shot. Times are local seconds.
const wave = q.ease(.2, 1) - q.ease(2, 2.8)
a.actor(320, 280, 1.25, 'guide', {wave})
a.walk('runner', 550, 980, 660, 1, q.u, 5, {hands:'none'})
```

| Choice | Effect |
| --- | --- |
| `hands:'joined'` | Default. A continuous wrist passes under the cuff. Fingers extend progressively as the wave or raised palm opens. |
| `hands:'none'` | Rounded end for a simple silhouette. A point, grip, perch, telescope, offer, raised palm or touch restores visible hands for the pose. Use joined throughout an interaction to avoid switching styles. |
| `hands:'classic'` | Use 1.1 limb drawing for this call, including the original gait styling. On a hound this selects the old legs. |

Pass the option to `actor`, `walk` or `perform`. On an actor, set `open` from 0 to 1 to direct finger extension separately. Give a held prop a local origin at its handle. The returned hand position stays at the grip. Explicit hand targets take priority over automatic arm swing. A performer can still follow `dog.crown` with `touch`. Use the [acting guide](acting.md) for poses and contacts.

## Shot checks

- Scrub the lift, reversal and release. Look for wrist flips, exposed sleeve ends, fingers through props or a shoulder hiding the mouth.
- Track the planted sole against a fixed mark. Give each step enough frames to see the knee bend and the lifted shoe roll. Shorten excessive strides or add steps. Check a dog's diagonal supports and chest at the extremes.
- Check both facing directions and the final crop. Custom drawings and extreme targets still need staging by hand. This is a stylized 2D rig without collision detection or anatomical limits.

Run `node scripts/studio.cjs render examples/joints.cjs joints.mp4` for the 18-second study. At 0, 3, 6, 9, 12 and 15 seconds inspect the wave, palm, grip, stride, landing and trot respectively. Search the library for `joined`, `rounded`, `footfall` or `paws`.
