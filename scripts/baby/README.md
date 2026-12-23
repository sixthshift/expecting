# The baby's models

What Home's baby is drawn from: `src/pillars/home/features/baby/models/week-06.glb` to `week-42.glb`, made here from formulas.

```bash
cd scripts/baby
bun install          # its own dependencies; the app needs none of them
bun make.ts 30 31    # these weeks
bun make.ts          # every week, about five minutes; a few at once in separate terminals is quicker
```

It uses the app's Playwright for a browser with a graphics chip, so `bun install` at the top of the repo first. It **overwrites** the weeks it makes, any changed by hand included.

- `pose.js`: how the baby is each week. Every feature, when it comes, and the week note or entry that says so (`TRACKS`, `MOMENTS`), then the pose made from them. Change this when a note changes.
- `shape.glsl`, `marks.glsl`: the body, and what's drawn on the skin.
- `make.ts`, `gpu.js`: turns them into a mesh. It's made with arms and legs spread, so nothing that touches is joined, then folded into its week and into the next one, which is how it grows between them. So **a week's file holds the way to the next week**: after changing week 30, make 29 as well.

## Replacing a model by hand

Save the new one over the week's file, as `.glb`. The ink lines and the shading are the app's (`model/viewer.ts`, `model/ink.ts`); a model brings its shape, what's painted on it, and its movement. Only the mesh is needed.

| In the file | What it's for | Without it |
|---|---|---|
| A mesh, y up, the baby facing −x, about 2.5 units tall | The baby | |
| Meshes named `cord`, `yolk-sac`, `yolk-stalk` | Drawn in their own colours | Drawn as skin |
| A base colour texture | Amounts, not colours. Red: ink lines (face, hair, nails). Green: over half is rosy, under half is vernix, 128 is neither. Blue: seams between limbs | Bare skin |
| An animation named `idle`, looping | The movement | It holds still |
| `_NEXT` and `_NEXT_NORMAL` on each mesh, and an emissive texture | Growing into next week: where each point goes, and next week's marks | It fades out, and next week fades in |
| Custom properties on the scene: `yaw`, `roll`, `zoom`, `middle`, `placenta`, `seeThrough`, `red` | How it's turned and framed, and its skin | `DEFAULTS` in `model/viewer.ts` |
