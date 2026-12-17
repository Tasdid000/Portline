# Portline

A Next.js 16 and TypeScript freight website. The one-page design follows a container through terminal handling, road transport and ocean freight. All images, fonts and motion data load from your own domain.

## Run locally

Use Node.js 24 and npm. In a terminal in the project folder, run the following.

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js. You can choose a port with `npm run dev -- --port 3001`. The application runs without Blender, API keys or a database.

## Customize

- Change the company name, email, text and service descriptions in `app/company.ts`. The three service slots correspond to the three chapters in order.
- Review the wording in `app/page.tsx` against the services you offer before a public release. Portline is a sample name. The artwork illustrates a freight operation.
- Change the header and footer mark in the Brand component, the browser icon in `public/mark.svg`, and the palette in `app/globals.css`. The printed name on the moving container and truck is part of the rendered sequence.
- The placeholder address ends in `.example`. Requests can be reviewed, edited, copied or saved as text. Using your company email enables a mailto link and a prefilled request for the visitor to send in their own email app. The site does not store submissions or send mail in the background.

## Build

```sh
npm run typecheck
npm run build
```

Publish the contents of `out/` at the root of your domain with a static server. Keep the `_next`, `images`, `licenses` and `motion` directories intact. Serve files over HTTP or HTTPS. The dev server and static export use the same local assets.

## Animation

`app/journey.ts` maps native scroll position to chapter progress. `app/motion.ts` loads a sparse set of frames first and limits the number of full-size images held in memory. Short landscape viewports and visitors with reduced motion enabled get a compact layout with the same service information. The header, chapter buttons and keyboard skip link allow direct navigation.

To edit the vehicle sequence, open `motion-source/Portline.blend` in Blender 4.3 or a compatible version. The keyframed camera and objects span frames 0–120. The terminal and ocean photographs are separate generated illustrations in `public/images`.

To regenerate the scene with a new name, change BRAND in `motion-source/rig.py` and run the first command below from `motion-source/`. This recreates Portline.blend, so back up manual edits or skip that command if you made the edits in Blender. Use a short name that fits on the container. The last two commands render the scene and update the web assets.

```sh
blender -b -P rig.py
blender -b Portline.blend -a
node pack.mjs
```

If Blender is not on your path, substitute its executable path. On Windows, you can also open the provided file, edit the text objects, choose Render Animation and then run the pack command. Keep the four-digit frame names, original output location, resolution and WebP format. Rebuild the site after repacking. The included font and web asset licenses are in `motion-source` and `public/licenses`.
