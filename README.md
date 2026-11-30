# LibraCloud

Aplikasi web manajemen peminjaman buku perpustakaan dengan arsitektur terpisah antara **Backend REST API (FastAPI)** dan **Frontend SPA (React + Vite + Tailwind CSS)**.

## Fitur Utama

- **Dashboard (`/`)**: ringkasan statistik real-time dari `GET /api/dashboard` (`available_copies`, `active_borrowings`, `total_books`, `total_members`) serta daftar transaksi peminjaman terbaru.
- **Manajemen Buku (`/books`)**: tambah, ubah metadata/total stok, cari berdasarkan judul/penulis/kategori, dan hapus buku. `available_copies` dihitung otomatis oleh backend; penghapusan buku yang memiliki riwayat transaksi ditolak (`HTTP 409`).
- **Manajemen Anggota (`/members`)**: tambah, ubah, dan hapus data anggota dengan validasi format email, keunikan email (`HTTP 409`), format tanggal `YYYY-MM-DD`, serta penolakan hapus jika anggota memiliki riwayat transaksi (`HTTP 409`).
- **Transaksi Peminjaman (`/borrowings`)**: catat peminjaman (otomatis mengurangi stok buku 1 eksemplar), perpanjang jatuh tempo transaksi aktif, proses pengembalian (`PATCH /api/borrowings/{id}/return` yang memulihkan stok), dan hapus transaksi (menghapus transaksi aktif memulihkan stok).

## Tech Stack

| Bagian | Teknologi |
|---|---|
| **Backend** | Python 3.11+, FastAPI, Uvicorn, Pydantic (`pydantic[email]`), Pytest, HTTPX |
| **Penyimpanan** | In-memory Python `list` / `dict` + `threading.Lock` (tanpa database) |
| **Frontend** | React 19, Vite 6, React Router 7, Tailwind CSS v4, Fetch API |
| **Desain UI** | Palet `#1e4d3b` & `#faf8f5`, font Google Fonts `Ubuntu` & `Inter`, ikon kustom SVG + favicon set |

## Struktur Proyek

```text
LibraCloud/
├── backend/
│   ├── main.py                       # Entry point FastAPI, CORS, /api/dashboard, /health
│   ├── data.py                       # Seed data in-memory, counter ID, threading.Lock
│   ├── models.py                     # Schema & validasi Pydantic
│   ├── routers/
│   │   ├── books.py                  # Endpoint /api/books
│   │   ├── members.py                # Endpoint /api/members
│   │   └── borrowings.py             # Endpoint /api/borrowings
│   ├── services/
│   │   └── borrowing_service.py      # Logika peminjaman, pengembalian, mutasi stok, ringkasan
│   ├── tests/
│   │   └── test_api.py               # Suite pengujian integrasi pytest (11 test)
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
└── frontend/
    ├── public/                       # Favicon (.ico, .svg), apple-touch-icon, webmanifest
    ├── src/
    │   ├── components/               # Sidebar, Navbar, BrandLogo, PageHeader, StatCard,
    │   │                             # DataTable, StatusBadge, ConfirmModal, ErrorAlert,
    │   │                             # FormInput, FormSelect
    │   ├── pages/                    # Dashboard, Books, Members, Borrowings
    │   ├── services/api.js           # Client Fetch API & parser error FastAPI
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css                 # Konfigurasi Tailwind v4 & token tema
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    └── README.md
```

## Prasyarat

- **Python** 3.11+
- **Node.js** 24+ dan **npm**

## Cara Instalasi dan Menjalankan Secara Lokal

Jalankan backend dan frontend pada **dua terminal terpisah**.

### 1. Setup & Jalankan Backend

```bash
cd backend
python -m venv .venv
```

Aktifkan virtual environment:
- **Windows (PowerShell):**
  ```powershell
  .\.venv\Scripts\Activate.ps1
  ```
- **Linux / macOS:**
  ```bash
  source .venv/bin/activate
  ```

Install dependency dan jalankan server:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- API berjalan di `http://localhost:8000`
- Dokumentasi Swagger UI tersedia di `http://localhost:8000/docs`
- Origin CORS default adalah `http://localhost:5173` (dapat diubah melalui environment variable `CORS_ORIGINS`, lihat `backend/.env.example`)

### 2. Setup & Jalankan Frontend

```bash
cd frontend
npm install
npm run dev
```

- Aplikasi frontend berjalan di `http://localhost:5173`
- Secara default `frontend/src/services/api.js` mengarah ke `http://localhost:8000`. Jika URL backend berbeda, salin `frontend/.env.example` menjadi `frontend/.env` lalu ubah `VITE_API_BASE_URL`:
  ```bash
  cp .env.example .env
  ```

### 3. Build Produksi Frontend

```bash
cd frontend
npm run build
```

Hasil build statis tersimpan di folder `frontend/dist/`.

## Pengujian Backend

Dari folder `backend/` (dengan virtual environment aktif):

```bash
pytest -v
```

Pengujian mencakup CRUD seluruh entitas, pengurangan/pemulihan stok saat pinjam dan kembali, penolakan stok kosong (`409`), referensi tidak ditemukan (`404`), validasi jatuh tempo (`422`), penolakan hapus entitas bersejarah transaksi (`409`), dan konsistensi `/api/dashboard`.

## Ringkasan Endpoint API

| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/health` | Health check backend |
| `GET` | `/api/dashboard` | Statistik ringkasan perpustakaan |
| `GET` | `/api/books` | Daftar buku (opsional `?search=`) |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/books/{id}` | Detail, tambah, ubah, hapus buku |
| `GET` | `/api/members` | Daftar anggota |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/members/{id}` | Detail, tambah, ubah, hapus anggota |
| `GET` | `/api/borrowings` | Daftar transaksi peminjaman |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/borrowings/{id}` | Detail, buat, ubah jatuh tempo, hapus transaksi |
| `PATCH` | `/api/borrowings/{id}/return` | Kembalikan buku dan pulihkan stok |

## Keterbatasan & Rencana Deployment Cloud

- **Penyimpanan In-Memory**: seluruh data disimpan dalam memori proses Python sehingga perubahan akan hilang dan kembali ke data seed awal setiap kali server backend dimulai ulang.
- **Satu Proses Backend**: backend harus dijalankan sebagai satu proses (tanpa multi-worker) karena state in-memory tidak dibagikan antar-worker atau antar-instance.
- **Rencana Deploy**: aplikasi dapat di-deploy pada **satu instance AWS EC2** dengan Nginx melayani file statis dari `frontend/dist/` dan mem-proxy request `/api` ke satu proses Uvicorn backend.
