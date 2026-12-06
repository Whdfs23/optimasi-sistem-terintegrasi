# Optimasi Sistem Terintegrasi

Evaluasi perbandingan performa **branch `baseline`** vs. **branch `optimized`** pada aplikasi **FitRep (Smart IoT Push-Up Tracker)** menggunakan **Google Lighthouse** (Mobile) dan uji beban **Grafana k6** (maks. 50 VUs) pada mata kuliah **Teknologi Sistem Terintegrasi**, Program Studi Teknologi Informasi, Universitas Tidar.

## Anggota Kelompok :
* **Muhammad Asyrof** (`2420506047`) — Koordinator
* **Widyadana Hussin Firmansyah** (`2440506054`) — Anggota

## Pembagian Branch
* **`baseline`** — Kondisi awal sistem sebelum optimasi serta bukti pengujian awal.
* **`optimized`** — Kondisi sistem setelah optimasi diterapkan, hasil pengujian pasca-optimasi, dan dokumen Laporan Optimasi (PDF).

## Ringkasan Hasil Pengujian

### Google Lighthouse (Mobile)
| Metrik | Baseline | Optimized | Perubahan / Dampak |
| :--- | :---: | :---: | :--- |
| **Performance** | `87` | `100` | `+13 poin (+14,9%)` |
| **Accessibility** | `84` | `84` | `Tetap` |
| **Best Practices** | `96` | `96` | `Tetap` |
| **SEO** | `91` | `100` | `+9 poin (+9,9%)` |
| **FCP** | `3,2 s` | `0,9 s` | `71,9% lebih cepat (-2,3 s)` |
| **LCP** | `3,2 s` | `0,9 s` | `71,9% lebih cepat (-2,3 s)` |
| **Speed Index** | `3,2 s` | `0,9 s` | `71,9% lebih cepat (-2,3 s)` |
| **TBT** | `0 ms` | `70 ms` | `Tetap optimal (< 200 ms)` |
| **CLS** | `0` | `0` | `Stabil tanpa pergeseran elemen` |

### Grafana k6 (Maks. 50 VUs)
| Metrik | Baseline | Optimized | Perubahan / Dampak |
| :--- | :---: | :---: | :--- |
| **Total Permintaan (`http_reqs`)** | `488` | `720` | `+232 request (+47,5%)` |
| **Throughput** | `8,70 req/s` | `17,51 req/s` | `+101,3% (lebih dari 2x lipat)` |
| **Error Rate (`http_req_failed`)** | `0,20%` | `0,00%` | `Bebas error / timeout` |
| **Avg Latency** | `1,28 s` | `467,14 ms` | `63,5% lebih cepat (-812,9 ms)` |
| **p95 Latency** | `4,92 s` | `710,05 ms` | `85,6% lebih cepat (-4,21 s)` |
| **Max Latency** | `32,41 s` | `5,53 s` | `82,9% lebih rendah (-26,88 s)` |
