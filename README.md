# TROPIS — Dinas Lingkungan Hidup Kota Samarinda

Platform resmi pelaporan sampah warga, pemetaan Tempat Pembuangan Sampah (TPS), pemantauan pembersihan TPS oleh pengawas lapangan, serta dashboard analitik dan operasional armada **Dinas Lingkungan Hidup (DLH) Kota Samarinda**.

---

## Fitur Utama

### 1. Portal Warga & Publik
- **Beranda Operasional (`/`)**: Menampilkan statistik real-time (laporan aktif, laporan ditangani, dan jumlah titik TPS), pencari **5 TPS terdekat** berbasis GPS (kalkulasi jarak Haversine), serta daftar laporan terverifikasi dengan paginasi.
- **Pelaporan Sampah & Permohonan Gotong Royong (`/lapor`)**:
  - **Pengaduan Sampah**: Laporkan tumpukan sampah liar langsung dengan deteksi koordinat GPS otomatis, penentuan kecamatan terdekat, tingkat urgensi (`Normal`, `Sedang`, `Kritis`), dan foto bukti (JPG/PNG/WEBP, maks. 3 MB) — dapat dikirim tanpa harus login.
  - **Gotong Royong**: Pengajuan dukungan armada/kerja bakti dengan informasi tanggal rencana, jumlah peserta, nama pemohon, institusi, serta unggah surat permohonan berformat PDF.
- **Peta TPS Interaktif (`/peta`)**: Visualisasi sebaran titik TPS se-Kota Samarinda menggunakan Leaflet, filter per kecamatan, penanda status pembersihan harian, serta daftar 5 TPS terdekat dari lokasi pengguna.
- **Pelacakan Riwayat & Survei Kepuasan (`/riwayat`, `/laporan/[id]`)**: Pantau status laporan (`Menunggu Persetujuan` → `Belum Ditangani` → `Proses` → `Ditangani` / `Ditolak`), lihat catatan dan foto bukti penanganan petugas, serta berikan penilaian survei kepuasan (rating 1–5 dan komentar).
- **Notifikasi, Profil & Kontak (`/notifikasi`, `/profil`, `/kontak`)**: Pemberitahuan pembaruan status laporan, pengelolaan akun, dukungan mode terang/gelap, dan informasi kontak DLH.

### 2. Portal Pengawas Kecamatan (`/pengawas`)
- Disediakan untuk **10 wilayah kecamatan** di Kota Samarinda (Samarinda Ulu, Samarinda Ilir, Sungai Pinang, Samarinda Utara, Samarinda Kota, Sungai Kunjang, Sambutan, Palaran, Loa Janan Ilir, dan Samarinda Seberang).
- **Dashboard Pengawas (`/pengawas`)**: Rekap harian (zona waktu WITA) TPS yang sudah dan belum dibersihkan di wilayah tugas serta riwayat laporan pembersihan.
- **Lapor Pembersihan TPS (`/pengawas/lapor`)**: Pelaporan TPS yang sudah dibersihkan dengan foto bukti terkompresi, validasi format gambar, verifikasi jarak GPS (maks. **100 meter** dari titik TPS), jeda antiduplikasi (**5 menit** per TPS), serta opsi penautan ke tindak lanjut laporan warga.

### 3. Dashboard Administrator DLH (`/admin`)
- **Pantauan Operasional & Analitik (`/admin`)**: Ringkasan KPI, filter wilayah kecamatan, peta sebaran laporan dengan *heatmap*, daftar **Area Kritis** bulanan, grafik rekap laporan bulanan, dan grafik rekap survei kepuasan.
- **Ekspor Rekap Excel (`.xlsx`)**: Unduh laporan operasional (mendukung filter kecamatan & rentang tanggal WITA) yang memuat **6 lembar kerja**:
  1. `Ringkasan` (rekapitulasi bulanan laporan & survei)
  2. `Laporan` (daftar pengaduan & gotong royong)
  3. `Survei Kepuasan`
  4. `Pembersihan TPS` (laporan pengawas lapangan)
  5. `Armada` (data unit & total ritase periode)
  6. `Ritase Harian`
- **Manajemen Laporan (`/admin/laporan`)**: Moderasi (persetujuan/penolakan) laporan masuk, pembaruan status penanganan, catatan dan foto bukti petugas.
- **Manajemen TPS (`/admin/tps`)**: Tambah, ubah, dan hapus data TPS lengkap dengan peta penunjuk koordinat interaktif, informasi fasilitas/jam operasional, serta pembaruan jam operasional secara massal (*bulk update*).
- **Manajemen Armada & Ritase (`/admin/armada`)**: Pengelolaan unit armada kebersihan (termasuk jenis armada, bagian pekerjaan, plat nomor, petugas, wilayah tugas, dan status operasional) serta pencatatan **ritase harian** (jumlah perjalanan pulang-pergi).
- **Audit Pembersihan TPS (`/admin/pembersihan-tps`)**: Pemantauan seluruh laporan pembersihan TPS dari pengawas beserta filter kecamatan/tanggal, jarak GPS, dan foto bukti.

---

## Teknologi yang Digunakan

| Kategori | Teknologi |
| --- | --- |
| **Framework** | Next.js 14 (App Router), React 18, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v4, Material Symbols Outlined, Lucide React |
| **Database & ORM** | MySQL / MariaDB, Prisma ORM (`@prisma/client` v6) |
| **Pemetaan (GIS)** | Leaflet, React Leaflet, `leaflet.heat` |
| **Autentikasi** | JWT (`jsonwebtoken` HS256 + Web Crypto API di Edge Middleware), `bcryptjs` |
| **Ekspor Laporan** | ExcelJS (`exceljs`) |

---

## Struktur Proyek

```text
.
├── app/
│   ├── admin/                  # Halaman dashboard & manajemen admin DLH
│   │   ├── armada/             # Manajemen armada & ritase
│   │   ├── laporan/            # Moderasi & tindak lanjut laporan warga
│   │   ├── login/              # Login administrator
│   │   ├── pembersihan-tps/    # Audit pembersihan TPS oleh pengawas
│   │   └── tps/                # Manajemen titik TPS & bulk update
│   ├── api/                    # Route Handlers REST API
│   │   ├── admin/              # API khusus admin (laporan-tps, rekap/export, survei)
│   │   ├── armada/             # CRUD armada & pencatatan ritase harian
│   │   ├── auth/               # Login, register, logout, me, profile
│   │   ├── laporan/            # CRUD & moderasi laporan sampah
│   │   ├── notifikasi/         # Daftar & tandai terbaca notifikasi
│   │   ├── pengawas/           # API laporan pembersihan TPS & laporan warga
│   │   ├── survei/             # Pengiriman survei kepuasan warga
│   │   └── tps/                # CRUD TPS, bulk-update, status kebersihan
│   ├── pengawas/               # Portal & formulir pelaporan pengawas lapangan
│   ├── lapor/                  # Formulir pengaduan sampah & gotong royong
│   ├── laporan/[id]/           # Detail laporan & survei kepuasan
│   ├── peta/                   # Peta interaktif TPS Samarinda
│   ├── riwayat/                # Riwayat laporan pengguna
│   ├── notifikasi/             # Daftar notifikasi pengguna
│   ├── profil/                 # Profil & ubah profil pengguna
│   ├── kontak/                 # Halaman informasi kontak DLH
│   ├── login/ & daftar/        # Halaman autentikasi warga & pengawas
│   └── page.tsx                # Beranda utama
├── components/
│   ├── admin/                  # Grafik rekap, manajer armada, ekspor Excel, area kritis
│   ├── layout/                 # Header, BottomNav, AdminSidebar
│   ├── map/                    # EcoMap, TpsMap, LocationPickerMap, HeatmapLayer
│   └── ui/                     # Komponen UI bersama
├── context/                    # AuthContext, ReportContext, ThemeContext
├── lib/                        # Prisma client, utilitas auth, validasi, geo, waktu WITA
├── prisma/
│   ├── schema.prisma           # Skema database Prisma (MySQL)
│   ├── migrations/             # Riwayat migrasi database
│   ├── armada-seed.json        # Data master armada Sarana Prasarana 2026
│   ├── seed-armada.mjs         # Script seed 96 unit armada
│   └── seed-pengawas.mjs       # Script generator 10 akun pengawas kecamatan
├── middleware.ts               # Proteksi rute berbasis peran (Edge JWT verification)
└── next.config.mjs             # Konfigurasi Next.js & security headers
```

---

## Skema Database

Aplikasi menggunakan MySQL dengan 8 model utama yang didefinisikan pada [`prisma/schema.prisma`](./prisma/schema.prisma):

| Model | Tabel | Deskripsi |
| --- | --- | --- |
| `Profile` | `profiles` | Data pengguna dengan peran `warga`, `pengawas`, atau `admin` |
| `LaporanSampah` | `laporan_sampah` | Laporan pengaduan sampah liar & permohonan gotong royong |
| `Tps` | `tps` | Titik lokasi TPS beserta koordinat, fasilitas, dan jam operasional |
| `Armada` | `armada` | Inventaris kendaraan armada kebersihan dan wilayah tugas |
| `RitaseArmada` | `ritase_armada` | Catatan jumlah perjalanan (ritase) pulang-pergi armada per hari |
| `LaporanPembersihanTps` | `laporan_pembersihan_tps` | Laporan bukti pembersihan TPS oleh pengawas lapangan |
| `Notifikasi` | `notifikasi` | Notifikasi pembaruan status untuk pengguna |
| `SurveiKepuasan` | `survei_kepuasan` | Rating (1–5) dan komentar kepuasan warga atas penanganan laporan |

---

## Prasyarat

- **Node.js** versi 18 atau lebih baru (disarankan v20 LTS)
- **npm** (atau package manager yang kompatibel)
- **MySQL** / **MariaDB** (misalnya melalui Laragon, XAMPP, atau Docker)

---

## Instalasi & Menjalankan Secara Lokal

### 1. Clone Repositori & Instal Dependensi
```bash
git clone <url-repositori>
cd DLH-main
npm install
```
> Script `postinstall` akan menjalankan `prisma generate` secara otomatis setelah instalasi paket selesai.

### 2. Konfigurasi Variabel Lingkungan
Salin berkas `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Sesuaikan nilai di dalam `.env`:

```env
# Koneksi database MySQL
DATABASE_URL="mysql://root:@localhost:3306/dlh_db"

# Kunci rahasia penandatanganan JWT (WAJIB diganti dengan string acak kuat di produksi)
JWT_SECRET="ganti-dengan-secret-key-yang-kuat"

# Environment aplikasi
NODE_ENV="development"
```

### 3. Siapkan Database & Jalankan Migrasi
Pastikan layanan MySQL aktif dan database (misalnya `dlh_db`) sudah dibuat, lalu terapkan skema Prisma:

```bash
npx prisma migrate deploy
```
*(Alternatif saat pengembangan awal: `npx prisma db push`)*

### 4. Seed Data Awal (Opsional)

- **Seed 96 unit armada (berdasarkan data Sarana Prasarana 2026)**:
  ```bash
  npm run db:seed-armada
  ```
  Untuk sekaligus menghapus data armada contoh lama (`arm-01` s/d `arm-30`):
  ```bash
  npm run db:seed-armada -- --hapus-demo
  ```

- **Seed 10 akun pengawas kecamatan**:
  ```bash
  npm run db:seed-pengawas
  ```
  Script akan membuat akun pengawas dengan password acak dan menyimpannya ke berkas lokal `pengawas-kredensial.csv` (berkas ini sudah masuk `.gitignore`; segera hapus setelah kredensial dibagikan). Untuk mereset password seluruh pengawas:
  ```bash
  npm run db:seed-pengawas -- --reset-password
  ```

### 5. Jalankan Server Pengembangan
```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Daftar Skrip NPM

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Next.js |
| `npm run build` | Membangun aplikasi untuk lingkungan produksi |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan pemeriksaan ESLint |
| `npm run db:seed-armada` | Mengisi data awal 96 unit armada ke database (idempoten) |
| `npm run db:seed-pengawas` | Membuat 10 akun pengawas per kecamatan Kota Samarinda |

---

## Ringkasan API Endpoint

| Grup | Endpoint | Deskripsi |
| --- | --- | --- |
| **Autentikasi** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/profile` | Registrasi, login/logout sesi cookie JWT, dan profil pengguna |
| **Laporan** | `GET/POST /api/laporan`, `GET/PATCH/DELETE /api/laporan/[id]` | Pengiriman, daftar, pembaruan status, dan hapus laporan warga |
| **TPS** | `GET/POST /api/tps`, `PATCH/DELETE /api/tps/[id]`, `PATCH /api/tps/bulk-update`, `GET /api/tps/kebersihan` | Data TPS, pembaruan massal jam operasional, dan status kebersihan harian |
| **Armada** | `GET/POST /api/armada`, `PATCH/DELETE /api/armada/[id]`, `GET/POST /api/armada/[id]/ritase` | Pengelolaan armada kebersihan dan pencatatan ritase harian |
| **Pengawas** | `GET/POST /api/pengawas/laporan-tps`, `GET /api/pengawas/laporan-warga` | Pelaporan pembersihan TPS (khusus peran `pengawas`) |
| **Admin** | `GET /api/admin/laporan-tps`, `DELETE /api/admin/laporan-tps/[id]`, `GET /api/admin/laporan-tps/[id]/foto`, `GET /api/admin/survei`, `GET /api/admin/rekap/export` | Audit pembersihan TPS, data survei, dan ekspor Excel `.xlsx` (khusus peran `admin`) |
| **Notifikasi & Survei** | `GET /api/notifikasi`, `PATCH /api/notifikasi/mark-read`, `GET/POST /api/survei` | Pengelolaan notifikasi dan pengiriman survei kepuasan |

---

## Keamanan & Proteksi Akses

- **Proteksi Rute di Edge (`middleware.ts`)**: Seluruh rute `/admin/*` dan `/api/admin/*` hanya dapat diakses oleh sesi JWT ber-role `admin`, sedangkan `/pengawas/*` dan `/api/pengawas/*` hanya untuk sesi ber-role `pengawas`.
- **Autentikasi Sesi**: Menggunakan JWT `HS256` yang disimpan pada cookie `session_token` dengan masa berlaku 7 hari dan hashing password menggunakan `bcryptjs`.
- **Security Headers (`next.config.mjs`)**: Mengaktifkan `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy`.
- **Catatan Produksi**: Pastikan `JWT_SECRET` selalu dikonfigurasi dengan kunci acak yang kuat saat `NODE_ENV="production"` (aplikasi akan menolak berjalan di produksi tanpa `JWT_SECRET`).

---

## Lisensi

Hak cipta milik **Dinas Lingkungan Hidup Kota Samarinda**. Dikembangkan untuk mendukung pengelolaan kebersihan dan partisipasi publik Kota Samarinda.
