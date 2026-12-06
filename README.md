# Optimasi Sistem Terintegrasi — Kelompok 3

Evaluasi perbandingan performa **branch `baseline`** vs. **branch `optimized`** pada aplikasi **FitRep (Smart IoT Push-Up Tracker)** menggunakan **Google Lighthouse** (Mobile) dan uji beban **Grafana k6** (maks. 50 VUs) pada mata kuliah **Teknologi Sistem Terintegrasi**, Program Studi Teknologi Informasi, Universitas Tidar.

## Ringkasan Eksekutif
Repositori ini mendokumentasikan optimasi performa aplikasi **FitRep (Smart IoT Push-Up Tracker)** pada lingkungan **Cloudflare Workers (Edge Server) & Wrangler Local Dev** (`https://fitrep.tifrombel2.workers.dev/`) dengan membandingkan cabang **`baseline`** dan **`optimized`**. Optimasi difokuskan pada penerapan *edge caching* (`Cache-Control` dan `_headers`), pengaturan *header* keamanan/CORS serta parameter koneksi MQTT (`worker.js` dan `js/mqttService.js`), penggantian Tailwind Play CDN *render-blocking* (~350 KB) menjadi Critical CSS internal (~3,8 KB) pada `index.html`, serta pemuatan skrip `defer` dan kelengkapan metadata SEO/aksesibilitas. Hasilnya, skor **Performance** naik dari **87 menjadi 100 (+14,9%)**, **SEO** naik dari **91 menjadi 100 (+9,9%)**, **FCP/LCP/Speed Index** turun **71,9%** (**3,2 s → 0,9 s**), **throughput** k6 naik **+101,3%** (**8,70 → 17,51 req/s**) dengan **0,00% error**, serta **avg latency** turun **63,5%** (**1,28 s → 467,14 ms**), **p95 latency** turun **85,6%** (**4,92 s → 710,05 ms**), dan **max latency** turun **82,9%** (**32,41 s → 5,53 s**).

## Anggota Kelompok
* **Muhammad Asyrof** (`2420506047`) — Koordinator
* **Widyadana Hussin Firmansyah** (`2440506054`) — Anggota

## Branch GitHub
* **`baseline`** — Kondisi awal sistem sebelum dilakukan optimasi.
* **`optimized`** — Kondisi sistem setelah tindakan optimasi diterapkan.

## Ringkasan Hasil Pengujian (Sebelum vs. Sesudah)

### Pengujian Lighthouse (Mobile)
| Metrik | Baseline | Optimized | Perubahan |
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

### Pengujian Beban (Grafana k6 — Maks. 50 VUs)
| Metrik | Baseline | Optimized | Perubahan |
| :--- | :---: | :---: | :--- |
| **Total Permintaan (`http_reqs`)** | `488` | `720` | `+232 request (+47,5%)` |
| **Throughput** | `8,70 req/s` | `17,51 req/s` | `+101,3% (lebih dari 2x lipat)` |
| **Error Rate (`http_req_failed`)** | `0,20%` | `0,00%` | `Bebas error / timeout` |
| **Avg Latency** | `1,28 s` | `467,14 ms` | `63,5% lebih cepat (-812,9 ms)` |
| **p95 Latency** | `4,92 s` | `710,05 ms` | `85,6% lebih cepat (-4,21 s)` |
| **Max Latency** | `32,41 s` | `5,53 s` | `82,9% lebih rendah (-26,88 s)` |

## Kelengkapan Berkas
* Hasil pengujian Lighthouse (sebelum & sesudah optimasi)
* Hasil pengujian Grafana k6 (sebelum & sesudah optimasi)
* Laporan Optimasi (PDF) berisi *baseline*, tindakan, hasil, dan visualisasi sebelum–sesudah
