# Ashuu — Ashutosh Pandey

A single-page portfolio built with React, Vite, plain CSS, Canvas and WebGL. The opening mark responds to the pointer. Scrolling spins the chrome A, opens the project reel, and brings in the draggable ID card.

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Use `npm run build` to create `dist/` and `npm run preview` to check it. The current asset URLs expect the site at the domain root.

## Replace the sample work

Orbital, Forma, Waveform and Bloom are concepts. Each entry in [src/projects.js](src/projects.js) controls one card and its detail view.

1. Save a cover in `public/work/`. An 8:5 image around 1600 × 1000 works well.
2. Change the title, category, image path, tagline and descriptions. Change `type` from `Concept` to an accurate label for the project.
3. Set three colors in `palette`. The middle color tints the project view.
4. Add an optional `url` with a full HTTPS link to show a **Visit project** link.

The count, index, and next-project button follow the array order. Keep at least one entry and give each project a unique name.

## Update your details

- [src/profile.js](src/profile.js) holds the name, role, email, GitHub and LinkedIn links.
- [Hero.jsx](src/components/Hero.jsx), [Identity.jsx](src/components/Identity.jsx) and [Footer.jsx](src/components/Footer.jsx) contain the introduction, bio and FAQ.
- The front and back of the ID are separate 1024 × 1440 PNGs. To change the printed text or QR code, replace `public/card-front.png` and `public/card-back.png`. The strap repeats `public/band.png` horizontally.
- The glass lettering and chrome mark are in `public/word.webp`, `public/mark.webp` and `public/cta.webp`. The water effect runs in [Glass.jsx](src/components/Glass.jsx).

## Interaction and rendering

Click the accessibility icon for a still, normally scrolling layout. The site also respects the system reduced-motion setting on first visit. Use the battery icon to keep scrolling effects with lighter graphics. Both choices are stored locally. On devices without WebGL, a click or tap still flips the ID card.

The [React Bits Lanyard](https://reactbits.dev/components/lanyard) uses the JS + CSS variant from [the registry](https://reactbits.dev/r/Lanyard-JS-CSS.json). Its source and styles are in `src/components/`. The 600px container and custom textures are in `Identity.jsx`. The card loads near the viewport. Software renderers start with the card hanging in place to avoid a long entrance.

## Verify changes

```sh
npx playwright install chromium
npm test
```

The test runner builds the site, serves it on port 4173 and exercises the opening, projects, menu, social links, reduced-motion layouts and lanyard interactions. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable.

## Credits

- Interaction and layout reference — [wowww.art](https://wowww.art/)
- [Inter](https://rsms.me/inter/) served locally via Fontsource
- [React Bits](https://reactbits.dev/) by David Haz and [Three.js](https://threejs.org/)
- Unsplash photography for [Forma](https://images.unsplash.com/photo-1487958449943-2429e8be8625) and [Waveform](https://images.unsplash.com/photo-1505740420928-5e560c06d30e)
- [Third-party notices](public/licenses)
