#!/bin/bash

# Script monitoring sederhana untuk server Linux AWS EC2 (LibraCloud)
echo "=========================================="
echo "   LAPORAN STATUS SERVER EC2 LIBRACLOUD   "
echo "=========================================="
echo "Tanggal & Waktu : $(date)"
echo "Hostname        : $(hostname)"
echo "Sistem Operasi  : $(lsb_release -ds 2>/dev/null || uname -sr)"
echo ""

# 1. Cek Kapasitas Disk (Target 40 GB)
echo "--- Status Penyimpanan (Disk) ---"
df -h / | awk 'NR==1 || NR==2 {print $1, $2, $3, $4, $5}'
echo ""

# 2. Cek Penggunaan RAM
echo "--- Status Memori (RAM) ---"
free -h | awk 'NR==1 || NR==2 {print $1, $2, $3, $4}'
echo ""

# 3. Cek Status Service / Health Check API
echo "--- Status Layanan Aplikasi ---"
if systemctl is-active --quiet nginx; then
    echo "[OK] Nginx Web Server aktif."
else
    echo "[INFO] Nginx belum aktif / belum terpasang."
fi

HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/health)
if [ "$HTTP_STATUS" == "200" ]; then
    echo "[OK] Backend FastAPI (/health) berjalan normal (HTTP 200)."
else
    echo "[WARNING] Backend FastAPI tidak merespons (HTTP $HTTP_STATUS)."
fi
echo "=========================================="
