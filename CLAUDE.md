@AGENTS.md
Use useGSAP() from @gsap/react (or proper gsap.context() cleanup) for any scroll/entrance animations in React 19.

Only animate GPU-composited properties (transform, opacity, clip-path)—never width, height, top, or left.

Stick strictly to your palette: Mocha Brown #5B4632, Deep Espresso #1E1711, Champagne Gold #F4D9A0, Burnt Amber #C8792C, Warm Off-White #F5EDE0