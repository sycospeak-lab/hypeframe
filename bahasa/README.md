# Lupa Bahasa? (satira + Bahasa Jiwa Bangsa)
Video animasi menegak 1080x1920, 24 fps, 2:31. Sejarah dan Perlembagaan guna 3D Three.js, satira guna kartun SVG 2D.
Jo dan Abang Laju ialah watak rekaan. Nama dan rupa lelaki dalam klip sebenar sengaja tidak digunakan.

| Fail | Isi |
|---|---|
| `skrip.json` | Dialog: suara, ejaan VO, teks skrin, jeda |
| `vo.py` | VO (`facebook/mms-tts-zlm`, CC-BY-NC 4.0: **bukan komersial**) -> `vo.npy` + `masa.js` |
| `story.js` | Kartun 2D, kad dan sari kata |
| `scene3d.js` | Latar 3D: meja buku, padang 1957, bandar subuh |
| `audio.py` | Muzik dan bunyi, semua disintesis |
| `render.js` | Render |

    npm install && npm run build
    pip install torch transformers numpy && python3 vo.py && python3 audio.py
    node render.js shots 5,60,118 /folder   # semak gambar
    node render.js bg                       # latar 3D
    node render.js                          # -> bahasa.mp4

Kalau `skrip.json` berubah, masa berubah: padam `.bg/` dan ulang semua langkah.

## Sumber
- Klip, penjelasan gugup dan permohonan maaf: [World of Buzz](https://worldofbuzz.com/im-still-proud-to-be-msian-man-faces-backlash-after-telling-ishowspeed-he-doesnt-speak-malay-says-he-panicked-during-encounter/), [WeirdKaya](https://weirdkaya.com/msian-tells-ishowspeed-he-cant-speak-bm/), [Sinar Harian](https://www.sinarharian.com.my/article/810451/berita/hiburan/quotawak-tidak-boleh-bertutur-dalam-bahasa-malaysiaquot--ishowspeed)
- Slogan 1952: [Dewan Bahasa](https://dewanbahasa.jendeladbp.my/2022/03/01/generasi-keliru-mengenal-bahasanya-sendiri). Tempat (Kuala Kangsar) daripada [eCentral](https://ecentral.my/bahasa-jiwa-bangsa/) dan blog sahaja, sebab itu skrip sebut "dikatakan".
- Balai Pustaka / DBP 1956: [Wikipedia](https://en.wikipedia.org/wiki/Dewan_Bahasa_dan_Pustaka)
- Perkara 19 dan 152: [Perlembagaan Persekutuan, teks BM (salinan ICJ)](https://www.icj.org/wp-content/uploads/1957/08/Malaysia-Constitution-1957-2007-zlm.pdf). Cetakan lama: semak pindaan terkini sebelum guna sebagai rujukan undang-undang.
- Kata pinjaman Inggeris daripada bahasa Melayu (orangutan, amok, sarong, rattan, pangolin): [senarai Wikipedia](https://en.wikipedia.org/wiki/List_of_English_words_of_Malay_origin)
