# Anhelina Buftiak — portfolio

Live: https://angelbuf.github.io/

Vite + React, GSAP (ScrollTrigger, SplitText), Lenis, React Three Fiber (bubbles background), React Bits components.

- `npm run dev` — local server
- `npm run deploy` — build and publish to the `gh-pages` branch
- Projects and their text live in `src/data/projects.js`; images in `public/work/<slug>/`.
- `python3 tools/assets.py` rebuilds the images from `_source/` (not in git: Illustrator renders and the original kit).
- Add `?motion=on` to the URL to force animations when the OS has "reduce motion" on.
