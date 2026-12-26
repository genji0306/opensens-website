# opensens.world

Static landing page for OpenSens Darklab, in English and Vietnamese.

This branch is separate from `main`, which holds the opensens.io application. Do not merge one into the other.

## Layout
- `docs/` is the whole website: plain HTML, CSS, JavaScript, images and video. There is no build step.
- `docs/index.html` is English, `docs/vi/index.html` is Vietnamese.

## Preview
Serve `docs/` with any static web server. Very basic ones, such as `python3 -m http.server`, can drop images under load.

## Hosting
The pages are ready for https://opensens.world/: canonical links and share cards use that address, and search engines are allowed. Host `docs/` as it is. Relative paths also work under a subfolder.

## Rights
All lab scenes are original OpenSens renders. They are concept simulations, not experimental results. The BioLab scene is inspired by public work from Di Hu / di-omics; none of their media or code is included. Typeface: Hanken Grotesk, SIL OFL 1.1 (`docs/assets/HankenGrotesk-OFL.txt`).
