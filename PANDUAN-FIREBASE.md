# Panduan setup Firebase (Jelajah Bandung)

1. Buka https://console.firebase.google.com, klik **Add project**, beri nama (mis. jelajah-bandung).
2. **Authentication > Get started > Sign-in method**: aktifkan **Google** dan **Email/Password**.
3. **Authentication > Settings > Authorized domains**: tambahkan domain tempat web dijalankan
   (`localhost` sudah ada; tambahkan domain hosting kalau sudah deploy).
4. **Firestore Database > Create database** (mode production, pilih region asia-southeast2 Jakarta).
5. Tab **Rules**: tempel isi file `firestore.rules`, lalu **Publish**.
6. **Project settings > General > Your apps > Web (</>)**: daftarkan app, salin objek `firebaseConfig`,
   tempel ke `js/firebase-config.js` (gantikan semua nilai `ISI_...`).
7. Jalankan lewat server lokal (jangan klik dua kali file HTML), misalnya:
   `python3 -m http.server 8000` lalu buka http://localhost:8000
   (login Google tidak jalan dari alamat `file://`).

## Struktur data
- `pesanan/{id}`: uid, paketId, paket, jenis, tanggal, orang, unit, total, nama, hp, email, jemput, catatan, status, metode, dibuat, dibayarPada
- `ulasan/{paketId_uid}`: paketId, uid, nama, rating (1-5), komentar, waktu

## Catatan pembayaran
Pembayaran adalah simulasi sandbox (QRIS, Virtual Account, e-wallet). Alurnya: pesanan dibuat
berstatus "Menunggu pembayaran", pengguna memilih metode, lalu status berubah menjadi "Dibayar".
Untuk gateway asli (Midtrans/Xendit) perlu satu fungsi server untuk membuat transaksi dan menerima
webhook. Fungsi `bayar()` di `js/akun.js` adalah titik yang diganti.
