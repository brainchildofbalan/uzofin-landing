# UzOFin landing page

Responsive, animated implementation of the UzoFin Figma design.

**Stack:** React 19, Vite, SCSS, GSAP + ScrollTrigger, Lenis, Three.js, Web Audio API

## Setup

Requires Node.js 22 or newer.

```bash
npm install
npm run dev       # development server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build locally
```

## Deploy

- **Vercel / Netlify:** import the repository. Build command `npm run build`, output folder `dist`.
- **GitHub Pages:** set Settings > Pages > Source to "GitHub Actions", then push to `main`. The workflow is in `.github/workflows/deploy.yml`.

## Structure

```
src/
  assets/      artwork and logos
  components/  reusable UI: Button, Header, Logo, Counter, Preloader, ParticleField...
  sections/    one component + stylesheet per page section
  context/     SoundContext: synthesised UI sounds and the mute preference
  hooks/       useReveal: shared scroll-in animation, useRingFlight: preloader rings to hero,
               useSmoothScroll: Lenis, in step with ScrollTrigger
  data/        content.js: most of the page copy
  styles/      design tokens, fluid sizing function, mixins, global styles
  utils/       GSAP setup, water surface simulation
```

Sizes come from Figma through one SCSS function, `f(px, min)`. It returns the exact design
pixels at the 1732px frame width, scales down on narrower screens and stops at a readable minimum.

## Features

- Preloader whose ring opens into two that fly into place as the hero artwork, scroll reveals, combination-lock number rolls, scroll-linked spiral
- Three.js star field in the hero, floating on simulated water (2D wave equation): the pointer sends
  ripples through it. Lazy loaded and paused off screen
- API lines drawn in WebGL: pulses run in from both sides and blur into the button
- Endless feature rows that pause on hover
- Staggered support carousel: continuous drift that pauses on hover, drag or swipe, arrow keys
- Sound effects with a mute button (bottom right)
- Keyboard accessible, and honours "reduce motion"

## Assumptions

- The design has one 1732px desktop frame. Tablet and mobile layouts are my interpretation.
- Copy follows the design as written, including "PromptVerse" and the Lorem ipsum cards. In the
  scrolling rows, obvious typos and leftover template items were corrected or removed.
- Layers hidden in Figma (newsletter form, contact column, alternate Section 6) are not built.
- The Payments and Payouts menus have no contents in the design, so their items are placeholders.
- Links go to sections of this page, because no other pages exist.

## Known issues

- Most partner logos are still exported at 1x, so they can look slightly soft on high-density screens.
- Browsers block audio before the first interaction, so the welcome chime plays on the first click.
- Tested in Chromium. Not yet tested in Firefox or Safari.
