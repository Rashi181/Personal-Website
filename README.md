# Rashi Jain | Portfolio

Personal portfolio built on the Ink Bleed theme-switch project (Vite + TypeScript + GSAP + html2canvas + WebGL), with React 19 components for the hero, project gallery and aquarium background.

- **Hero:** `InkRidges` (WebGL sumi-e mountains, sun by day, moon by night)
- **Projects:** `ArcGallery` (WebGL arc carousel, finite, drag/swipe/sideways scroll, native GitHub links) with original animated project concept previews
- **Background:** `AsciiAquarium` (clipped to Projects through the footer, never behind the hero)
- **Theme:** click the sun/moon button (or press `T`) for the ink-bleed light/dark transition. The page switches to dark 2s after load as a demo (`src/main.ts`).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Deploy on GitHub Pages

1. Push this folder to a GitHub repo (branch `main`).
2. Repo **Settings → Pages → Source: GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) builds and publishes on every push.

## Edit content

- Text, timeline, footer contact: `src/page/page.html`
- Projects (text, stack, GitHub links): `src/page/gallery.tsx`
- Animated project illustrations: `src/page/project-art.ts`
- Colours and spacing: `src/page/page.css`
