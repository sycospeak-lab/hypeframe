# Asal usul ECRL + "ECRL = ISRAEL?"
Video animasi menegak 1080x1920, 2:34. Bahagian sejarah (0:00–1:36) guna 3D Three.js. Bahagian lawak (1:36–2:34) guna kartun SVG 2D.

| Fail | Isi |
|---|---|
| `hist.js` | Teks, angka dan dialog bahagian sejarah |
| `story.js` | Cerita kartun dan dialog (`SAY`) |
| `scene3d.js` | Kereta api 3D: hutan instanced, PBR, pantulan, bloom, volumetrik, grading. Syot dalam `SH` |
| `audio.py` | Muzik, bunyi dan "suara" babble, semua disintesis |
| `vo.py` | VO Bahasa Melayu (`facebook/mms-tts-zlm`, lesen CC-BY-NC 4.0: **bukan komersial**). Hasil `vo.npy`, dicampur oleh `audio.py` |
| `render.js` | Render frame dan MP4. Boleh sambung kalau terhenti |

    npm install && npm run build
    node render.js plan
    pip install torch transformers numpy && python3 vo.py
    python3 audio.py
    node render.js shots 1,5,10 /folder   # semak gambar
    node render.js bg 24 3                # latar 3D, sekali sahaja, lebih kurang setengah jam
    node render.js 24                     # gabung teks + audio -> ecrl.mp4, beberapa minit

Tukar teks atau VO: ulang langkah akhir sahaja. Padam `.bg/` hanya kalau `scene3d.js` berubah.
Reka bentuk kereta api ialah rekaan, bukan model ECRL sebenar.

## Sumber fakta
- 2005 Rancangan Fizikal Negara: [EIA ECRL Fasa 2](https://www.scribd.com/document/512532705/2-ECRL-PHASE-2-EIA-Chapter-1-5-c)
- 2007 cadangan ECERDC: [Malaysiakini](https://www.malaysiakini.com/news/362474)
- Bajet 2017, RM55b: [Malaysiakini](https://www.malaysiakini.com/news/360023); kronologi: [Bernama](https://www.bernama.com/en/news.php?id=1716711)
- Notis berhenti, RM81b, faedah RM500j, Azmin: [Malaysiakini](https://www.malaysiakini.com/news/461776), [FMT](https://www.freemalaysiatoday.com/category/nation/2019/01/26/azmin-govt-has-cancelled-ecrl-contract-wit-cccc); Lim terkejut: [Malay Mail](https://www.malaymail.com/news/malaysia/2019/01/26/guan-eng-shocked-over-ecrl-cancellation-announcement-suggests-azmin-uninfor/1716715)
- RM65.5b → RM44b, kos penamatan RM21.78b, 30% → 40%, tarikh siap baharu: [kenyataan PMO 15 Apr 2019](https://www.pmo.gov.my/wp-content/uploads/2019/04/Press-Statement-by-PM-on-ECRL_15April2019.pdf)
- 2021 kembali ke laluan utara: [The Edge](https://theedgemalaysia.com/article/ecrl-reverts-original-alignment-cost-rm50b-says-transport-ministry), [Malay Mail](https://www.malaymail.com/news/malaysia/2021/12/02/ecrl-project-cost-remains-at-rm50.27b-says-transport-minister/2025496)
- Kos penuh 85.97 / 66.02 / 74.96: [FMT, 22 Dis 2022](https://www.freemalaysiatoday.com/category/nation/2022/12/22/ecrl-total-development-cost-is-rm75bil-says-ministry)
- Hujah Najib dan MRL: [Malay Mail](https://www.malaymail.com/news/malaysia/2019/04/16/ecrl-so-whats-the-deal-with-pakatans-new-deal/1743409), [Malaysiakini](https://www.malaysiakini.com/news/472681)
- Pelancaran 12 Dis 2026: [Bernama](https://www.bernama.com/en/general/news.php?id=2647189)
