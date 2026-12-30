# Prompt: video "sejarah + lawak"

Salin teks di bawah, tukar bahagian dalam [kurungan], dan hantar dalam sesi baharu pada repo ini.

---

Buatkan video animasi menegak (1080x1920, 24 fps, 2 hingga 3 minit) tentang **[TOPIK]**.
Guna semula kod dalam folder `ecrl/` sebagai asas. Buat folder baharu `[nama-folder]/`, jangan ubah `ecrl/`.

**Dakwaan pelik yang nak dijawab:** [contoh: ada orang di Threads kata ECRL sama dengan ISRAEL]

**Susunan cerita**
1. Kaji dulu secara terperinci: siapa cadang, siapa luluskan, siapa hentikan, siapa sambung, kenapa, berapa kos, dan adakah berbaloi. [ubah soalan ikut topik]
2. Separuh pertama: sejarah sebenar, ikut tahun, dengan kad fakta dan carta.
3. Separuh kedua: cerita lawak tentang dakwaan pelik itu. Guna logik orang itu sendiri pada benda lain sampai jadi mengarut, dan tutup dengan punchline.

**Gaya**
- Sejarah: 3D realistik Three.js (hutan instanced, bahan PBR, pantulan jalan basah, bloom, cahaya volumetrik, color grading). Objek utama: [kereta api].
- Lawak: kartun 2D garis tebal. Watak: [objek utama yang boleh bercakap] dan Mat si budak thread bertopi aluminium.
- Bahasa: Melayu standard, gaya sembang bersahaja. Tiada loghat negeri.
- VO Bahasa Melayu tiga suara (pencerita, watak utama, Mat), muzik dan kesan bunyi. Eja nombor dan singkatan ikut bunyi.

**Fakta**
- Setiap nama, tarikh dan angka mesti ada sumber. Senaraikan pautan dalam README.
- Isu politik: tunjuk hujah semua pihak. Banding kos yang sama jenis sahaja (kos bina dengan kos bina, kos penuh dengan kos penuh).
- Beritahu saya apa yang tak dapat disahkan.

**Cara kerja**
- Tunjuk skrip dan beberapa gambar contoh dulu sebelum render penuh.
- Render latar 3D berasingan daripada teks, supaya ayat boleh ditukar dengan cepat.
- Hantar video penuh di sini bila siap.

---

## Nota
- Suara `facebook/mms-tts-zlm` berlesen bukan komersial. Untuk video yang dimonetize, rakam suara sendiri atau guna perkhidmatan berbayar.
- Render latar 3D untuk 96 saat ambil lebih kurang 35 minit tanpa GPU. Gabung teks dan audio ambil beberapa minit.
