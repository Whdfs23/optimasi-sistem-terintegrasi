# optimasi-sistem-terintegrasi# Optimasi Sistem Terintegrasi — Baseline (`baseline`)

Branch ini berisi kondisi awal aplikasi **FitRep (Smart IoT Push-Up Tracker)** sebelum penerapan optimasi performa pada mata kuliah **Teknologi Sistem Terintegrasi**, Program Studi Teknologi Informasi, Universitas Tidar.

## Anggota Kelompok :
* **Muhammad Asyrof** (`2420506047`) — Koordinator
* **Widyadana Hussin Firmansyah** (`2440506054`) — Anggota

## Ringkasan Kondisi Awal (`baseline`)
* **Lingkungan & Target Uji:** Cloudflare Workers (Edge Server) & Wrangler Local Dev (`https://fitrep.tifrombel2.workers.dev/`), profil **Lighthouse Mobile** dan uji beban **Grafana k6** (maks. 50 VUs).
* **Temuan Utama (`baseline`):** Belum ada pengaturan `Cache-Control` pada `worker.js` maupun `_headers`, pemuatan Tailwind Play CDN (~350 KB) masih *render-blocking*, pemuatan skrip MQTT belum memakai `defer`, serta terjadi lonjakan latensi `p(95)` (`4,92 s`), `max` (`32,41 s`), dan `0,20%` kegagalan saat beban puncak 50 VUs.

## Cabang Lain
* Lihat cabang **`optimized`** untuk kode hasil optimasi, perbandingan lengkap *baseline* vs. *optimized*, serta dokumen **Laporan Optimasi (PDF)**.
