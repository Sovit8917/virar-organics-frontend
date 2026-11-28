# Virar Organics – UI notes

Direction: clean and minimal. Soft paper background, white rounded panels, one deep forest green, a single lime accent,
pill buttons, light type, generous space. Inspired by the Milko / beauty-store / grocery references.

- **Tokens** live in `src/app/globals.css` (`@theme`). Names unchanged (`leaf-*`, `turmeric` = lime, `ink`), so every page inherits the look.
- **Type**: Outfit via `next/font/google` in `layout.tsx` (one family, weights 400-600). To work offline, remove that import
  and the `variable` class; CSS falls back to the system sans stack.
- **Hero photo**: put an image at `public/hero.jpg` (wide, ~2000px). It shows behind the headline; without it the hero is plain deep green.
- **Product photos**: until real `imageUrl`s exist, tiles use calm tinted placeholders (`ProductVisual.tsx`).
- **Buttons** (`ui/Button.tsx`): `primary` green, `accent` lime, `soft`, `outline`, `ghost`, `danger`. All pills.
- **Header**: white, pill nav (Shop / Categories / Bulk orders), pill search, green cart pill. Categories appear in the mobile menu.
