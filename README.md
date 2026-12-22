# ADDA

**Live: [mikhael-belikov.github.io/campus-meta-safe-space](https://mikhael-belikov.github.io/campus-meta-safe-space/)**

A digital common room for the JSID cohort. You sculpt a blob, get a Home page you can take apart and put back together, and meet everyone else in a 3D Art Nouveau lounge where the day's best piece of work wins the good sofa.

UCD/UX final project.

## Two-minute tour

1. Open the live link and press **Demo Student**, then **Sign up and enter**. Click to skip the splash.
2. In the studio, press and drag on the blob to sculpt it. Try **Randomize**, then **Save & Enter Home**.
3. On Home, slide open the Mystery Box, then press **Customise** and pick another theme. Every widget can be hidden or moved. The HUB door can be restyled but never removed.
4. Press **Enter HUB**. Drag to orbit, tap the floor to hop, tap a blob to squish it. Arrow keys and the space bar work too.
5. Tap the glass table, post an entry, cast a vote, then **Reveal winner**. In a hurry? **Quick preview of the reveal** plays the whole thing straight away.
6. Tap the velvet sofa and **Browse past winning works** to see them as a searchable list or a scrapbook.

Your own account needs an address ending in `@js-instituteofdesign.com`. Nothing is sent anywhere: accounts, posts and votes live in your browser's local storage, and the other blobs are a mock cohort.

Best on a laptop or desktop. It needs a browser with WebGL 2, has been tested in Chrome, and has a phone layout.

## Upgrade room with a Photoshop 360° painting or Blender .glb

The lounge is drawn entirely in code, but your own artwork can replace it. Put **one** file in `public/assets/`, commit and push. The site rebuilds itself and picks the file up. Remove it to go back. If the file cannot be loaded, visitors get the code-drawn room.

The blobs, two poufs, CCTV camera, lights, shadows, hotspots and pop-up cards stay live on top of your art in every case.

| File | What it does |
| --- | --- |
| `lounge.glb` | Your modelled room replaces the walls, floor and furniture. Wins if both files are there. |
| `lounge-360.jpg` | Your painting wraps round the scene, with a floor that still catches real shadows. |

### `lounge-360.jpg`

- Equirectangular, exactly 2:1. 4096 × 2048 is a good size, 8192 × 4096 the most to try. sRGB JPG, ideally under 4 MB.
- In Photoshop, **3D > Spherical Panorama > New Panorama Layer** lets you paint it in the round, in versions that still have the 3D menu. Otherwise paint flat and use **Filter > Other > Offset** to check the seam.
- The middle of the picture is what people see first. Colours are kept as painted, apart from the very brightest whites.
- Paint these at the given pixel (4096 × 2048) so seated blobs and hotspots line up in the opening view. Alignment drifts as people orbit away, because a painting has no depth.

| Paint this | x | y |
| --- | --- | --- |
| Velvet sofa, middle seat | 1721 | 1172 |
| Velvet sofa, left and right ends | 1544, 1926 | 1204, 1160 |
| Velvet sofa, top of the back | 1700 | 1055 |
| Torn settee, middle of the seat | 2383 | 1192 |
| Torn settee, left and right arms | 2238, 2520 | 1193, 1200 |
| Glass table, top and foot | 2048 | 1261, 1324 |
| Where the far wall meets the floor | 2048 | 1155 |

### `lounge.glb`

- Metres, origin on the floor under the coffee table. In Blender, build so the opening camera looks along **+Y**, then export glTF 2.0 (`.glb`) with **+Y Up** ticked.
- The room is 6.6 m in radius with walls about 4.35 m high. Keep it under roughly 10 MB and 300k triangles. Draco compression works, but needs a decoder from Google's servers.
- Blobs sit at these Blender coordinates, so put your seats under them:

| Seat | x | y | seat height |
| --- | --- | --- | --- |
| Velvet sofa, middle seat (the winner) | −2.95 | 2.06 | 0.50 |
| Torn settee, centre, turned to face the table | 2.75 | 1.35 | 0.47 |
| Glass table, centre | 0 | 0 | 0.45 |

All of these come from [`src/scene/layout.ts`](src/scene/layout.ts). Move something there and the blobs follow.

## Run it locally

```bash
npm install
npm run dev
```

Then open <http://localhost:5173/campus-meta-safe-space/>. `npm run typecheck` checks types and `npm run build` makes the production site. Every push to `master` deploys through GitHub Actions.

## Where things are

```
src/
  avatar/        The 667-vertex blob: sculpting, plush, jelly and clay finishes, faces, props
  scene/         Procedural textures, room, furniture, light, and the art slot (ArtPlate)
  scene/hub/     Blobs living in the room: hopping, camera, hotspots, the reveal
  components/    Screens, Home widgets, Hub menus and cards, the archive and scrapbook
  store/         Zustand stores, saved to local storage
  styles/        Design tokens and one stylesheet per area
  data/          The mock cohort and past winners
```

| Course | Where to look |
| --- | --- |
| Game Art | Avatar Studio, blob character and its sculpting tools |
| DPD / Visual Communication | Type and colour system, Home customiser, scrapbook |
| Interior Design | The lounge, its two moods, and the art slot |
| Animation | Blob squash and stretch, the reveal sequence, the splash |
| Advertising | Poster of the Day, campus events, the lounge posters |

Built with React 19, TypeScript, Vite, Three.js (WebGL 2), React Three Fiber, Zustand and Tailwind CSS. There are no image or model files: every texture is generated in the browser.
