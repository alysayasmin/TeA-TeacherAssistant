# Panduan Deploy TeA

Arsitektur production (semua gratis):

| Bagian | Layanan | URL |
|---|---|---|
| API (Express, folder `server/`) | Vercel project `tea-api`, fungsi serverless region Singapura (`sin1`) | https://tea-api-five.vercel.app |
| Client (React + Vite, folder `client/`) | Vercel project `tea-teacher-assistant` | https://tea-teacher-assistant.vercel.app |
| Database | MongoDB Atlas (Singapura), database `tea_prod` | — |
| File upload | Cloudinary | — |

Kedua project terhubung ke folder lokal lewat `vercel link` (folder `.vercel/`, tidak di-commit).

## Cara kerja API di Vercel

Vercel tidak menjalankan `server.js`. Setiap request masuk ke `server/api/index.js` (lihat
`server/vercel.json`), yang pada request pertama:

1. memeriksa environment (menolak dengan 503 bila `JWT_SECRET` kosong/lemah),
2. menyambung ke MongoDB, lalu
3. membuat akun Admin dari `ADMIN_EMAIL`/`ADMIN_PASSWORD` bila belum ada.

Koneksi dipakai ulang selama instance fungsi masih hangat. `server.js` tetap dipakai untuk
menjalankan API di lokal (`npm run dev`).

Batasan Vercel yang perlu diketahui:

- Body request maksimal **4,5 MB**, jadi file 4,5–5 MB ditolak Vercel sebelum sampai ke API.
- Rate limit disimpan di memori tiap instance, jadi batasnya per instance, bukan global.
- Request pertama setelah lama tidak dipakai bisa lebih lambat (cold start).

## Deploy ulang

```bash
cd server && vercel deploy --prod
```

```bash
cd client && vercel deploy --prod
```

## Environment variables

Diatur di Vercel → project → **Settings → Environment Variables** (Production), atau
`vercel env add NAMA production`. Setelah mengubah env, deploy ulang project tersebut.

`tea-api`: `NODE_ENV=production`, `MONGODB_URI`, `MONGODB_DATABASE=tea_prod`, `JWT_SECRET`
(acak, 32+ karakter), `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`,
`GROQ_API_KEY`, `GOOGLE_CLIENT_ID`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
`CLOUDINARY_API_SECRET`, `API_BASE_URL`, `CORS_ORIGIN=https://tea-teacher-assistant.vercel.app`.

`tea-teacher-assistant`: `VITE_API_BASE_URL=https://tea-api-five.vercel.app/` (pakai `/` di akhir)
dan `VITE_GOOGLE_CLIENT_ID`. Nilai ini ditanam saat build, jadi deploy ulang client setelah
mengubahnya.

## MongoDB Atlas

- **Network Access** harus mengizinkan `0.0.0.0/0`, karena IP fungsi Vercel berubah-ubah.
- Disarankan: user database terpisah untuk production dengan role `readWrite` hanya pada
  `tea_prod`, lalu ganti `MONGODB_URI` di `tea-api`.

## Login Google

Google Cloud Console → **APIs & Services → Credentials** → OAuth Client ID → tambahkan
`https://tea-teacher-assistant.vercel.app` di **Authorized JavaScript origins**.

## Cek akhir

- Buka URL client → login dengan akun Admin → buat akun Guru.
- Login sebagai Guru → buat kelas → tambah materi (manual dan AI) → unggah lampiran.
- Daftar akun Siswa → gabung kelas dengan kode → buka materi → Tanya TeA.

## Keamanan yang sudah aktif di API

- Server menolak start bila `JWT_SECRET` kosong atau lemah di production.
- CORS hanya mengizinkan domain di `CORS_ORIGIN`.
- Rate limit: 10 percobaan login gagal per 15 menit per IP, 10 pendaftaran per jam per IP,
  30 permintaan AI per 10 menit per pengguna.
- Header keamanan HTTP lewat `helmet`.
- Password disimpan sebagai hash bcrypt, file upload langsung ke Cloudinary.
