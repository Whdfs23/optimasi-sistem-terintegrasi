import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 20 }, // Naik bertahap ke 20 pengguna bersamaan
    { duration: '20s', target: 50 }, // Tahan beban puncak 50 pengguna selama 20 detik
    { duration: '10s', target: 0 },  // Turun kembali ke 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // Target 95% respons di bawah 500ms
    http_req_failed: ['rate<0.01'],   // Target error di bawah 1%
  },
};

export default function () {
  const res = http.get('https://fitrep.tifrombel2.workers.dev/');

  check(res, {
    'status 200 OK': (r) => r.status === 200,
  });

  sleep(1);
}