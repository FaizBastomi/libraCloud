# LibraCloud Frontend

Antarmuka web aplikasi manajemen peminjaman buku perpustakaan **LibraCloud** berbasis React, Vite, React Router, dan Tailwind CSS.

## Menjalankan Secara Lokal

1. Pastikan backend FastAPI berjalan di `http://localhost:8000` (atau sesuaikan URL melalui `.env`).
2. Masuk ke folder `frontend`:
   ```bash
   cd frontend
   ```
3. Salin `.env.example` menjadi `.env` (opsional, default mengarah ke `http://localhost:8000`):
   ```bash
   cp .env.example .env
   ```
4. Install dependencies:
   ```bash
   npm install
   ```
5. Jalankan development server:
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:5173`.

## Build Produksi
```bash
npm run build
```
Hasil build statis berada di folder `frontend/dist/` dan dapat dilayani oleh Nginx bersama backend FastAPI pada satu instance EC2.

## Komponen Reusable (`src/components/`)
- `Sidebar.jsx` — Navigasi utama responsif (desktop & mobile drawer)
- `Navbar.jsx` — Header aplikasi LibraCloud & tombol menu mobile
- `PageHeader.jsx` — Judul halaman, deskripsi, dan slot aksi
- `StatCard.jsx` — Kartu metrik ringkasan dashboard
- `DataTable.jsx` — Tabel generik dengan state loading, kosong, error, dan tombol refresh
- `StatusBadge.jsx` — Badge status peminjaman (`Dipinjam`/`Dikembalikan`) dan status stok (`Habis`/`tersedia`)
- `ConfirmModal.jsx` — Dialog konfirmasi sebelum menghapus data
- `ErrorAlert.jsx` — Banner peringatan pesan kesalahan API
- `FormInput.jsx` — Input form dengan label aksesibel dan pesan validasi
- `FormSelect.jsx` — Select dropdown aksesibel dengan dukungan opsi disabled
