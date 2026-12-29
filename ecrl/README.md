# ECRL: asal usul + "ECRL = ISRAEL?"
Video animasi menegak 1080x1920. Sejarah projek guna 3D (Three.js), lawak budak thread guna kartun SVG 2D.

- `scene3d.js`: kereta api 3D (hutan instanced, PBR, pantulan, bloom, cahaya volumetrik, grading). Jadual syot dalam `SH`.
- `story.js`: cerita kartun 2D dan dialog (`SAY`).
- `render.js`: ambil setiap frame dan gabung jadi MP4.

    npm install && npm run build
    node render.js shots 1,5,10 /folder/output   # semak gambar sahaja
