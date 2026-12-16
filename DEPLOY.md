# Panduan Deploy TeA

Arsitektur production:

| Bagian | Layanan | Biaya |
|---|---|---|
| API (Express, folder `server/`) | Render — Web Service dari `render.yaml` | Gratis |
| Database | MongoDB Atlas, database `tea_prod` | Gratis (M0) |
| Client (React + Vite, folder `client/`) | Vercel | Gratis |
| File upload | Cloudinary | Gratis |

Urutannya penting: **Atlas → Render (API) → Vercel (client) → isi CORS di Render.**

---

## 1. MongoDB Atlas

1. Buka cluster `teacherassistant` → **Database Access** → **Add New Database User**.
   - Username misalnya `tea_prod_app`, password: klik **Autogenerate** lalu salin.
   - **Built-in Role**: pilih *Specific Privileges* → `readWrite` pada database **`tea_prod`** saja.
     Jangan pakai user development yang sama.
2. **Network Access** → **Add IP Address** → **Allow access from anywhere** (`0.0.0.0/0`).
   Render gratis tidak punya IP tetap, jadi keamanan database bergantung pada password user di atas.
3. **Connect** → **Drivers** → salin connection string, ganti `<password>`:
   `mongodb+srv://tea_prod_app:PASSWORD@teacherassistant.hhg6n6g.mongodb.net/tea_prod?retryWrites=true&w=majority`

Database `tea_prod` dibuat otomatis saat API pertama kali menyimpan data (akun Admin).

## 2. Render (API)

1. Push branch yang mau di-deploy ke GitHub.
2. Masuk ke <https://render.com> dengan akun GitHub → **New** → **Blueprint** → pilih repo
   `TeA-TeacherAssistant` dan branch-nya. Render membaca `render.yaml` dan membuat service `tea-api`.
3. Render meminta nilai untuk variabel bertanda `sync: false`:

| Variabel | Isi |
|---|---|
| `MONGODB_URI` | Connection string dari langkah 1 |
| `CORS_ORIGIN` | Kosongkan dulu, diisi di langkah 4 |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Akun Admin pertama (dibuat sekali saat start pertama) |
| `GROQ_API_KEY` | Key dari <https://console.groq.com> |
| `GOOGLE_CLIENT_ID` | Sama dengan yang di `.env` lokal (opsional) |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Dari dashboard Cloudinary |
| `API_BASE_URL` | URL Render, misalnya `https://tea-api.onrender.com` |

`JWT_SECRET` dibuat acak otomatis oleh Render. `NODE_ENV=production` dan `MONGODB_DATABASE=tea_prod` sudah diset.

4. Tunggu deploy selesai, lalu buka `https://<nama-service>.onrender.com/health`.
   Harus muncul `{"status":"ok","database":"up"}`. Kalau gagal, lihat tab **Logs**:
   - `Invalid configuration: JWT_SECRET ...` → secret kosong/terlalu pendek.
   - `MongoDB ...` → cek user, password, dan Network Access di Atlas.
   - Baris `Warning: ...` hanya peringatan (misalnya key integrasi belum diisi), server tetap jalan.

> Render gratis "tidur" setelah 15 menit tanpa request. Request pertama setelahnya butuh ±30–60 detik.

## 3. Vercel (client)

1. <https://vercel.com> → **Add New** → **Project** → impor repo yang sama.
2. **Root Directory**: `client`. Framework terdeteksi otomatis sebagai **Vite**.
3. **Environment Variables**:

| Variabel | Isi |
|---|---|
| `VITE_API_BASE_URL` | URL Render dengan garis miring di akhir, misalnya `https://tea-api.onrender.com/` |
| `VITE_GOOGLE_CLIENT_ID` | Client ID Google (opsional) |

4. **Deploy**. `client/vercel.json` sudah mengarahkan semua rute ke `index.html`, jadi refresh di
   halaman seperti `/student/courses` tidak 404.

Variabel `VITE_*` dibaca saat build: kalau URL API berubah, **Redeploy** di Vercel.

## 4. Sambungkan keduanya

1. Render → service `tea-api` → **Environment** → isi `CORS_ORIGIN` dengan URL Vercel,
   misalnya `https://tea-teacher-assistant.vercel.app` (tanpa garis miring; pisahkan dengan koma kalau
   lebih dari satu domain). Simpan, Render deploy ulang otomatis.
2. Login Google (opsional): Google Cloud Console → **APIs & Services** → **Credentials** → OAuth
   Client ID → tambahkan URL Vercel di **Authorized JavaScript origins**.

## 5. Cek akhir

- Buka URL Vercel → login dengan akun Admin → buat akun Guru.
- Login sebagai Guru → buat kelas → tambah materi (manual dan AI) → unggah lampiran.
- Daftar akun Siswa → gabung kelas dengan kode → buka materi → Tanya TeA.

## Keamanan yang sudah aktif di API

- Server menolak start bila `JWT_SECRET` kosong atau lemah di production.
- CORS hanya mengizinkan domain di `CORS_ORIGIN`.
- Rate limit: 10 percobaan login gagal per 15 menit per IP, 10 pendaftaran per jam per IP,
  30 permintaan AI per 10 menit per pengguna.
- Header keamanan HTTP lewat `helmet`.
- Password disimpan sebagai hash bcrypt, file upload langsung ke Cloudinary.
