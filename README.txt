LOGIN GURU FIREBASE + BOOTSTRAP 5

Isi file:
- index.html           -> halaman login guru
- register.html        -> halaman daftar guru
- dashboard.html       -> dashboard guru sederhana
- style.css            -> style tampilan
- firebase-config.js   -> isi konfigurasi Firebase Anda di sini
- auth.js              -> proses login guru
- register.js          -> proses daftar guru
- dashboard.js         -> cek session dan tampilkan profil guru
- firestore.rules.example.txt -> contoh rule Firestore dasar

CARA MENJALANKAN
1. Buat project di Firebase.
2. Aktifkan Authentication -> Sign-in method -> Email/Password.
3. Aktifkan Cloud Firestore.
4. Buka file firebase-config.js lalu ganti semua placeholder dengan config project Firebase Anda.
5. Jalankan project ini lewat localhost. Contoh:
   - VS Code + Live Server
   - XAMPP htdocs
   - Laragon
   - python -m http.server

PENTING
- Jangan buka file HTML langsung dengan double click jika browser memblokir module import.
- Login mendukung email atau username.
- Jika user login pakai username, sistem akan mencari field username di koleksi users.
- Setelah register, data user akan disimpan ke Firestore pada koleksi: users/{uid}

STRUKTUR DATA USER DI FIRESTORE
users/{uid}
- nama: string
- username: string
- email: string
- role: "guru"
- aktif: true
- createdAt: timestamp

AGAR BISA TERHUBUNG KE ANDROID
- Android bisa memakai project Firebase yang sama.
- Data guru/siswa/materi/nilai tinggal dibaca dari Firestore yang sama.
- Nanti koleksi bisa ditambah misalnya:
  materials
  assignments
  grades
  classes

CATATAN
- Ini template dasar yang sudah siap dikembangkan.
- Jika mau, tahap berikutnya saya bisa tambahkan:
  1. CRUD data guru
  2. CRUD materi
  3. input nilai siswa
  4. upload file ke Firebase Storage
  5. versi Android Studio yang membaca data yang sama
