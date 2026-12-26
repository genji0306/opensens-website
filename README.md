# opensens.world

Static landing page for OpenSens Darklab, in English and Vietnamese.

This branch is separate from `main`, which holds the opensens.io application. Do not merge one into the other.

## Layout
- `docs/` is the whole website: plain HTML, CSS, JavaScript, images and video. There is no build step.
- `docs/index.html` is English, `docs/vi/index.html` is Vietnamese.

## Preview
Run `python3 -m http.server --directory docs`, then open http://localhost:8000/.

## Before launch
The pages carry `noindex` and `robots.txt` blocks crawlers. Both must be changed in the final release commit.

## Rights
All lab scenes are original OpenSens renders. They are concept simulations, not experimental results. The BioLab scene is inspired by public work from Di Hu / di-omics; none of their media or code is included. Typeface: Hanken Grotesk, SIL OFL 1.1 (`docs/assets/HankenGrotesk-OFL.txt`).
