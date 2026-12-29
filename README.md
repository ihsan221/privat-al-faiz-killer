# Privat Al Faiz Killer

Latihan soal dan simulasi CAT SKD CPNS. Progres disimpan di Supabase, atau di `localStorage` jika Supabase belum diatur.

## Menjalankan

```
npm install
npm run dev
```

Buka http://localhost:5180. Butuh Node 18 ke atas. `npm run build` menjalankan pengecekan tipe lalu build.

## Struktur

- `src/data/` soal contoh, katalog try out, dan riwayat awal (`mockTryouts.ts`)
- `src/services/` kontrak akses data (`tryoutRepository.ts`) dengan implementasi Supabase dan `localStorage`
- `supabase/` skema database dan data soal
- `src/lib/` skor, analitik, filter, dan format; fungsi murni tanpa React
- `src/hooks/` pemuatan data dan state sesi CAT
- `src/components/`, `src/pages/` tampilan

## Rute

| Rute | Isi |
| --- | --- |
| `/` | Beranda publik: peragaan, contoh soal, dan pilihan try out |
| `/masuk` | Masuk: cukup nama tanpa Supabase, email dan kata sandi dengan Supabase |
| `/progres` | Dashboard pribadi: skor terakhir, tren, dan penguasaan topik |
| `/packages` | Try out: SKD lengkap atau per subtes |
| `/soal` | Bank soal: `?subtes=`, `?topik=`, `?status=`, `?ditandai=1`, `?q=` |
| `/tryout/:id` | Simulasi CAT |
| `/drill` | Drill dari `?paket=`, `?hasil=`, atau filter bank soal yang sama |
| `/results` | Semua hasil try out |
| `/results/:id` | Skor, diagnosis, dan pembahasan |

Selain `/` dan `/masuk`, semua rute butuh masuk dan akan kembali ke tujuan semula lewat `?ke=`.

## Supabase

Tanpa kunci Supabase, aplikasi memakai `localStorage` dan data contoh. Untuk memakai database:

1. Di SQL Editor proyek Supabase, jalankan `supabase/migrations/20261226000000_init.sql`, lalu `supabase/seed.sql`.
2. Salin `.env.example` menjadi `.env.local`, isi URL dan kunci publishable, lalu jalankan ulang `npm run dev`.
3. Di Authentication > URL Configuration, isi Site URL dengan alamat aplikasi (lokal: `http://localhost:5180`).
4. Buat akun di aplikasi. Setelah itu pendaftaran bisa ditutup di pengaturan Authentication jika hanya dipakai sendiri.

Jangan pernah menaruh kunci secret atau `service_role` di `.env.local`; semua variabel `VITE_` ikut terkirim ke browser.

| Tabel | Isi | Akses |
| --- | --- | --- |
| `questions`, `tryouts`, `tryout_questions`, `packages`, `package_tryouts` | Katalog | Dibaca pengguna yang login |
| `cat_sessions`, `attempts`, `drill_logs`, `bookmarks` | Progres | Hanya pemiliknya |

Setelah mengubah soal di `src/data/`, jalankan `npm run seed:generate`, lalu jalankan lagi `supabase/seed.sql`. Progres tidak terhapus.
Kunci jawaban ikut terkirim ke browser pengguna yang login karena mode drill dan pembahasan membutuhkannya.

## XP, level, dan misi

`src/lib/game.ts` menghitung XP, level (Pemula sampai Puh Sepuh), misi harian, dan lencana dari riwayat jawaban.
Level naik kalau XP dan rata-rata nilai 330 jawaban terakhir sama-sama cukup, dan bisa turun kalau nilainya turun. Syaratnya ada di `RANKS`.
Tidak ada data tambahan yang disimpan, dan skor SKD tidak terpengaruh. Tampilannya ada di `src/components/game/`.
Sebelum try out ada aturan bergaya santai (`StartGate.tsx`); waktu baru berjalan setelah pengguna memilih Ya atau Mulai.
Ruang try out memakai kelas `.ruang-ujian` di `src/index.css`: huruf dan bentuk polos, tanpa unsur permainan.

## Aturan skor

Mengikuti Kepmenpanrb 674/2026, kebutuhan umum: ambang batas TWK 65, TIU 80, TKP 166. Full Try Out SKD berisi
110 soal. Try out per subtes dinilai terhadap ambang batas subtesnya. Hasil lama yang lebih pendek disetarakan ke skala resmi (150, 175, 225).

Bank soal berisi 110 soal buatan sendiri (30 TWK, 35 TIU, 45 TKP) di berkas `src/data/questions/*Terbaru.ts` dan `tiuOrnamen.ts`.
Materi mengikuti Kepmenpanrb 674/2026, dan bentuk soalnya mengikuti model try out terbaru. Berkas `twk.ts`, `tiu.ts`, dan `tkp.ts`
adalah arsip: tidak lagi muncul di bank soal, hanya dipakai untuk membaca hasil lama (`src/lib/bank.ts`).
