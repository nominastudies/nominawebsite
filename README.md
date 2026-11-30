# Nomina — Knowledge for all

Website Nomina, dibangun dengan Next.js 15 (App Router), React 19 dan TypeScript. Dwibahasa: English (`/en`) dan Bahasa Indonesia (`/id`).

## Menjalankan

Butuh Node.js 18.18 atau lebih baru.

```bash
npm install
npm run dev      # buka http://localhost:3000 (otomatis diarahkan ke /en)
npm run build    # build produksi
npm start        # menjalankan hasil build
```

Paling mudah dipublikasikan lewat Vercel: hubungkan repositori, tanpa pengaturan tambahan.

## Halaman

| URL                         | Isi                                                        |
|-----------------------------|------------------------------------------------------------|
| `/en`, `/id`                | Beranda: hero, pernyataan misi, cara kerja, enam tema, mitra, kegiatan mendatang, publikasi terbaru |
| `/[lang]/about`             | Tentang Nomina: siapa kami, fokus, nilai                   |
| `/[lang]/themes`            | Daftar enam tema                                           |
| `/[lang]/themes/[slug]`     | Detail tiap tema: pengantar, fokus kajian, pertanyaan, kegiatan dan publikasi terkait |
| `/[lang]/events`            | Semua kegiatan: mendatang dan sebelumnya                   |
| `/[lang]/events/discussions`, `/academy`, `/field-visits` | Diskusi, Nomina Academy, dan kunjungan lapangan |
| `/[lang]/events/[type]/[slug]` | Halaman detail setiap kegiatan editorial                 |
| `/[lang]/publications`      | Semua publikasi                                            |
| `/[lang]/publications/opinion`, `/articles`, `/memos`, `/policy-briefs`, `/working-papers`, `/books-and-monographs` | Publikasi per jenis |
| `/[lang]/publications/[type]/[slug]` | Halaman baca lengkap setiap tulisan editorial          |
| `/[lang]/auth/login`, `/[lang]/auth/register` | Login dan pendaftaran akun                 |
| `/[lang]/dashboard`         | Mengarahkan akun admin/user ke ruang kerja masing-masing |
| `/[lang]/submit`            | Formulir pengajuan tulisan untuk user                      |
| `/[lang]/admin`             | Dasbor admin untuk meninjau pengajuan tulisan               |
| `/[lang]/admin/content`     | Pengelolaan tulisan dan kegiatan editorial                  |
| `/[lang]/admin/content/publications/new` | Formulir tulisan dwibahasa, metadata, SEO, dan status |
| `/[lang]/admin/content/events/new` | Formulir kegiatan dwibahasa, jadwal, lokasi, dan pendaftaran |
| `/[lang]/contact`           | Formulir kontak dan detail kontak                          |
| `/[lang]/credits`           | Sumber dan lisensi foto                                    |

## Portal editorial (Supabase)

Login, pendaftaran, dan pengajuan tulisan menggunakan Supabase Auth dan Postgres. Buat proyek Supabase, lalu:

1. Deployment website ke Vercel tidak menjalankan migrasi database. Jalankan semua file SQL berikut secara berurutan lewat Supabase SQL Editor:
   - `supabase/migrations/20261129000100_editorial_portal.sql` — autentikasi, profil, dan pengajuan.
   - `supabase/migrations/20261129000200_backfill_existing_profiles.sql` — profil untuk akun yang sudah ada (aman dijalankan ulang).
   - `supabase/migrations/20261129000300_editorial_content.sql` — tulisan dan kegiatan editorial, validasi basis data, serta kebijakan akses.
   - `supabase/migrations/20261129000400_event_cover_storage.sql` — penyimpanan foto kegiatan untuk admin.
   - `supabase/migrations/20261129000500_submission_images.sql` — kolom gambar pengajuan dan penyimpanan privat untuk unggahan user.
   - `supabase/migrations/20261129000600_writer_profiles.sql` — profil penulis, penyimpanan foto privat, serta pembatasan agar user hanya dapat mengubah data profilnya (bukan role akses atau email login).
   - `supabase/migrations/20261129000700_submission_editorial_workflow.sql` — bahasa naskah dan tautan pengajuan ke draf publikasi editorial.
   - `supabase/migrations/20261129000800_single_language_publications.sql` — konten publikasi dalam satu bahasa asli dan penyimpanan foto sampul publik.
   - `supabase/migrations/20261129000900_publication_author_profiles.sql` — profil penulis publikasi dan akses data penulis.
   - `supabase/migrations/20261129001000_publication_type_expansion.sql` — jenis pengajuan working paper dan buku/monograf.
   - `supabase/migrations/20261129001100_field_visit_events.sql` — kategori kegiatan kunjungan lapangan.
   - `supabase/migrations/20261129001200_submission_author_revisions.sql` — izin revisi pengajuan tertentu oleh penulis.
   - `supabase/migrations/20261129001300_writer_submission_requirements.sql` — persyaratan dan kebijakan pengajuan tulisan.
   - `supabase/migrations/20261129001500_public_published_author_profile_photos.sql` — akses foto profil penulis untuk publikasi yang sudah terbit.
   - `supabase/migrations/20261130000100_publication_publish_time.sql` — waktu terbit publikasi.
   - `supabase/migrations/20261130000200_publication_likes.sql` — tabel dan kebijakan akses untuk suka publikasi.
   - `supabase/migrations/20261130000300_publication_views.sql` — tabel dan kebijakan akses untuk jumlah tayangan publikasi.
   - `supabase/migrations/20261130000400_event_likes_and_views.sql` — tabel dan fungsi untuk suka serta jumlah tayangan kegiatan.
2. Salin `.env.example` menjadi `.env.local`, lalu isi URL proyek dan anon/publishable key dari Supabase. Jangan pernah menaruh service-role key di variabel `NEXT_PUBLIC_*`.
3. Di Supabase Authentication, atur Site URL ke alamat situs dan tambahkan callback `http://localhost:3000/en/auth/callback`, `http://localhost:3000/id/auth/callback`, serta callback domain produksi.
4. Daftarkan akun admin dengan email yang ditentukan dan konfirmasi alamat emailnya. Setelah profil dibuat, promosikan akun tersebut lewat SQL Editor:

   ```sql
   update public.profiles
   set role = 'admin'
   where lower(email) = lower('alamat-admin-anda@example.com');
   ```

5. Mulai ulang aplikasi. Pendaftaran publik selalu memperoleh peran `user`; user dapat mengedit profil penulis privat, mengirim tulisan berformat dan gambar, lalu hanya membaca pengajuan miliknya. Email kontak dapat diubah terpisah dari email login; user tidak dapat mengubah role akses. Admin dapat meninjau semua pengajuan, serta membuat dan menyunting tulisan/kegiatan di `/[lang]/admin/content`. Draf publikasi baru mempertahankan satu bahasa naskah dan tidak memerlukan terjemahan; konten lama yang sudah bilingual tetap dapat disunting seperti sebelumnya. Konten berstatus draf/arsip tidak tampil untuk publik. Kebijakan RLS di database menjadi lapisan otorisasi utama.

Pengajuan berstatus `Accepted` tetap melalui proses editorial. Admin dapat membuka **Prepare for publication** dari kartu pengajuan; judul, ringkasan, format naskah, jenis tulisan, penulis, dan foto sampul akan dibawa ke editor. Tinjau konten dan metadata, lalu klik **Publish** (atau **Terbitkan**) untuk menayangkannya. Foto dari pengajuan dipindahkan ke penyimpanan publik khusus saat publikasi; naskah tetap dalam bahasa aslinya dan tidak memerlukan terjemahan. Konten hanya tampil jika tanggal terbitnya hari ini atau sebelumnya. Dashboard penulis menampilkan tautan baca setelah publikasi benar-benar terbit.

Jika Supabase belum dikonfigurasi, halaman portal menampilkan instruksi konfigurasi dan halaman publik tetap dapat digunakan.

## Mengubah konten

Semua teks ada di `src/`, tidak perlu menyentuh komponen:

- `src/i18n/dictionaries.ts` — teks antarmuka dan halaman (EN & ID).
- `src/content/themes.ts` — enam tema: judul, ringkasan, pengantar, pertanyaan kunci, fokus kajian.
- `src/content/publications.ts` — jenis publikasi (Opini, Artikel, Memo, Policy brief, Makalah kerja, Buku & monograf). Tidak ada entri contoh; buat publikasi melalui `/[lang]/admin/content`.
- `src/content/events.ts` — jenis kegiatan (Diskusi, Academy), label format, dan pengelompokan tanggal. Tidak ada entri contoh; buat kegiatan melalui `/[lang]/admin/content`. Kegiatan yang tanggalnya sudah lewat otomatis pindah ke "Kegiatan sebelumnya".
- `src/content/site.ts` — domain, email, kota, dan tautan media sosial (Facebook, TikTok, Instagram, Threads, YouTube, Email) yang tampil sebagai ikon di header. **Semua masih placeholder**, wajib diganti sebelum rilis. Hapus baris yang tidak dipakai; ikonnya ikut hilang.
- `src/content/photos.ts` — foto hero, halaman Tentang, dan enam tema. Diambil dari Wikimedia Commons (lisensi terbuka) dan dimuat langsung dari Commons. Untuk memakai foto sendiri, taruh file di `public/images/` lalu ganti `src` menjadi `"/images/nama-file.jpg"`. Jika foto gagal dimuat, otomatis tampil panel navy dengan ornamen Nomina.

Daftar sumber foto tampil di halaman `/[lang]/credits` (tautan "Photo credits" di footer). Sebelum rilis, buka setiap tautan sumber dan lengkapi nama pembuat serta lisensinya di `credit`. Lisensi CC BY dan CC BY-SA mewajibkan atribusi.

Ringkasan, pengantar, dan pertanyaan di setiap tema adalah draf awal berdasarkan judul tema — mohon ditinjau tim.

## Formulir kontak

Saat ini formulir membuka aplikasi email pengunjung dengan pesan yang sudah terisi (tanpa server). Untuk menerima pesan langsung, ganti `handleSubmit` di `src/components/ContactForm.tsx` dengan layanan seperti Formspree atau Resend.

## Desain

- Warna: navy `#03263a`, brass `#86744f`, putih, hitam.
- Huruf: Helvetica Neue / Helvetica (Arial sebagai cadangan di Windows).
- Logo: `src/components/Mark.tsx` adalah versi vektor dari `nomina-logo.png`, warnanya mengikuti CSS. File asli ada di `public/brand/`.

Penjelasan lengkap token dan prinsip desain ada di `DESIGN.md`.
