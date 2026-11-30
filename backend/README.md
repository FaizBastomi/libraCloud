# LibraCloud Backend

REST API manajemen peminjaman buku perpustakaan berbasis **FastAPI** menggunakan penyimpanan in-memory (list/dictionary Python tanpa database).

## Keterbatasan Penyimpanan In-Memory
- Semua data (`books`, `members`, `borrowings`) disimpan dalam memori proses Python (`data.py`) menggunakan `threading.Lock` agar mutasi stok aman pada satu proses.
- Perubahan data akan hilang dan kembali ke data seed awal setiap kali server di-restart.
- Jalankan sebagai **satu proses backend** (tanpa multi-worker), karena state in-memory tidak dibagi antar-worker atau antar-instance.

## Rencana Deploy Cloud
Aplikasi backend ini dirancang untuk dijalankan pada **satu instance AWS EC2** bersama file statis frontend (hasil `npm run build`) yang dilayani oleh Nginx sebagai reverse proxy. Penyimpanan terdistribusi/database dan horizontal scaling multi-instance berada di luar cakupan tugas ini.

## Menjalankan Secara Lokal

1. Masuk ke folder `backend`:
   ```bash
   cd backend
   ```
2. Buat dan aktifkan virtual environment:
   ```bash
   python -m venv .venv
   # Windows PowerShell:
   .venv\Scripts\Activate.ps1
   # Linux/macOS:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Salin `.env.example` jika ingin mengubah origin CORS:
   ```bash
   cp .env.example .env
   ```
   (Atau set environment variable `CORS_ORIGINS=http://localhost:5173`).
5. Jalankan server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
6. Dokumentasi API interaktif tersedia di `http://localhost:8000/docs`.

## Pengujian
```bash
pytest -v
```
