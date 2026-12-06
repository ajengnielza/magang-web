# Magang-Web

Frontend aplikasi **Jurnal Magang** untuk mengelola jurnal harian peserta magang dan proses review oleh mentor. Proyek ini dikembangkan menggunakan React, TypeScript, Vite, dan React Router serta terintegrasi dengan REST API backend.

Aplikasi menyediakan autentikasi berbasis access token dan refresh token, pengelolaan jurnal peserta, halaman profil, serta panel mentor untuk melihat dan memberikan review terhadap jurnal peserta.

## Daftar Isi

1. Fitur
2. Teknologi
3. Cara Menjalankan
4. Akun Uji
5. Arsitektur Autentikasi
6. Alur Pemulihan Sesi
7. Integrasi API
8. Hak Akses dan Routing
9. Pengelolaan Jurnal
10. Panel Mentor dan Review
11. Penanganan Error
12. Peta Kode Error
13. Keputusan Desain
14. Pengujian
15. Temuan Integrasi Minggu 20
16. Catatan Pembelajaran

---

## 1. Fitur

### Autentikasi
- Login menggunakan email dan password.
- Access token disimpan sementara di memori aplikasi.
- Refresh token disimpan menggunakan HttpOnly Cookie.
- Pemulihan sesi secara otomatis ketika aplikasi dibuka atau dimuat ulang.
- Penyegaran access token secara otomatis ketika token kedaluwarsa.
- Logout dengan menghapus sesi melalui API.
- Penanganan sesi berakhir dan gangguan server.

### Jurnal Peserta
- Menampilkan daftar jurnal milik peserta.
- Menambahkan jurnal melalui formulir dengan validasi.
- Menghapus jurnal dengan konfirmasi.
- Menampilkan detail jurnal.
- Menggunakan pagination dari server.
- Menampilkan status loading, error, data kosong, dan data berhasil.

### Profil
- Menampilkan informasi profil pengguna.
- Menampilkan nama, sekolah, email, fase, role, dan nomor telepon.
- Menampilkan tanda `-` apabila nomor telepon kosong.

### Panel Mentor
- Menampilkan daftar jurnal peserta.
- Menggunakan pagination.
- Menyediakan filter berdasarkan status review.
- Menyimpan filter dan halaman pada URL.
- Memberikan review dengan status belum direview, disetujui, atau revisi.
- Memvalidasi catatan mentor sebelum dikirim.
- Memuat ulang daftar jurnal setelah review berhasil.

### Fitur Pendukung
- Protected route berdasarkan autentikasi dan role.
- Halaman akses ditolak (403).
- Halaman tidak ditemukan (404).
- Validasi parameter URL.
- Penanganan pesan error yang ramah.
- Penggunaan AbortController untuk membatalkan request ketika diperlukan.

---

## 2. Teknologi

| Teknologi | Kegunaan |
|---|---|
| React 19 | Membangun antarmuka aplikasi |
| TypeScript 7 | Menjaga keamanan tipe data |
| Vite 8 | Development server dan build |
| React Router | Routing dan navigasi |
| CSS Modules | Pengelolaan styling komponen |
| REST API | Komunikasi frontend dan backend |
| Node.js | Runtime backend |
| Express | Framework backend |
| PostgreSQL | Database |
| Oxlint | Pemeriksaan kode |

---

## 3. Cara Menjalankan

### Prasyarat

- Node.js
- npm
- Repository backend API Magang
- PostgreSQL yang telah dikonfigurasi untuk backend

### 3.1 Menjalankan Backend

Buka terminal pertama:

```bash
cd E:\Api-magang
npm install
npm run dev
```

Pastikan backend berjalan di:

```text
http://localhost:3000
```

### 3.2 Menjalankan Frontend

Buka terminal kedua:

```bash
cd E:\magang-web-ajeng
npm install
npm run dev
```

Buka alamat berikut melalui browser:

```text
http://localhost:5173
```

Frontend menggunakan proxy Vite untuk meneruskan request `/api` ke backend. Dengan demikian, browser menggunakan satu origin untuk komunikasi aplikasi.

---

## 4. Akun Uji

Akun berikut digunakan khusus untuk kebutuhan pengembangan dan pengujian.

| Peran | Email | Password |
|---|---|---|
| Peserta | `dewi@test.com` | `passwordAman123` |
| Peserta tanpa jurnal | `kosong@test.com` | `passwordAman123` |
| Mentor | `mentor@test.com` | `mentor123` |

**Catatan:** Jangan menggunakan akun dan password pengujian ini untuk lingkungan produksi.

---

## 5. Arsitektur Autentikasi

Aplikasi menggunakan dua jenis token dengan fungsi dan tempat penyimpanan berbeda.

| Token | Penyimpanan | Masa Berlaku | Fungsi |
|---|---|---|---|
| Access token | Memori aplikasi (`client.ts`) | Singkat, sekitar 15 menit sesuai konfigurasi | Mengakses endpoint API yang membutuhkan autentikasi |
| Refresh token | HttpOnly Cookie | 7 hari sesuai konfigurasi | Memperoleh access token baru |

### Ketentuan Refresh Token

Cookie refresh token menggunakan konfigurasi:

- `httpOnly`
- `SameSite=Strict`
- `Path=/api/v1/auth`
- `Secure` disesuaikan dengan lingkungan deployment.

JavaScript tidak dapat membaca refresh token secara langsung.

### Alur Login

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant S as API

    B->>S: POST /auth/login
    S-->>B: 200 accessToken + Set-Cookie
    B->>B: Simpan access token di memori
    B->>S: GET /me
    S-->>B: 200 Data profil
```

### Alur Penyegaran Token

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant S as API

    B->>S: GET /me/jurnal
    S-->>B: 401 TOKEN_EXPIRED

    B->>S: POST /auth/refresh
    Note over B,S: Refresh token dikirim otomatis melalui cookie
    S-->>B: 200 Access token baru

    B->>S: GET /me/jurnal (diulang satu kali)
    S-->>B: 200 Data jurnal
```

### Alur Logout

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant S as API

    B->>S: POST /auth/logout
    S-->>B: 204 Cookie dihapus
    B->>B: Hapus access token dari memori
    B->>B: Perbarui status autentikasi
```

---

## 6. Pemulihan Sesi

Ketika aplikasi pertama kali dibuka atau halaman dimuat ulang, aplikasi melakukan pemulihan sesi melalui:

1. Memanggil `POST /auth/refresh`.
2. Menerima access token baru apabila refresh token masih valid.
3. Memanggil `GET /me` untuk mengambil informasi pengguna.
4. Memperbarui status autentikasi menjadi masuk atau keluar.

Status autentikasi dibedakan menjadi empat keadaan:

| Status | Keterangan |
|---|---|
| `memeriksa` | Aplikasi sedang memulihkan sesi |
| `keluar` | Pengguna tidak memiliki sesi yang valid |
| `masuk` | Pengguna berhasil terautentikasi |
| `galat` | Terjadi gangguan jaringan atau server ketika memulihkan sesi |

Status `memeriksa` digunakan agar halaman tidak langsung menampilkan tampilan login sebelum proses pemulihan sesi selesai.

### Single-flight Refresh

Aplikasi menggunakan mekanisme single-flight agar beberapa request yang mengalami token kedaluwarsa secara bersamaan tidak memicu banyak request refresh.

Contohnya, lima request yang mengalami `TOKEN_EXPIRED` secara bersamaan cukup menggunakan satu proses refresh yang sama.

---

## 7. Integrasi API

Seluruh komunikasi HTTP dikelola melalui `client.ts`. Komponen React tidak memanggil `fetch` secara langsung.

Endpoint utama yang digunakan:

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/v1/auth/login` | Login pengguna |
| POST | `/api/v1/auth/refresh` | Memperbarui access token |
| POST | `/api/v1/auth/logout` | Mengakhiri sesi |
| GET | `/api/v1/me` | Mengambil profil pengguna |
| GET | `/api/v1/me/jurnal` | Mengambil jurnal milik peserta |
| POST | `/api/v1/jurnal` | Menambahkan jurnal |
| DELETE | `/api/v1/jurnal/:id` | Menghapus jurnal |
| GET | `/api/v1/jurnal/:id` | Mengambil detail jurnal |
| GET | `/api/v1/mentor/jurnal` | Mengambil daftar jurnal untuk mentor |
| PATCH | `/api/v1/jurnal/:id/review` | Menyimpan review mentor |

Endpoint mengikuti kontrak API backend yang digunakan oleh frontend.

### Pembaruan Tipe API

Tipe TypeScript frontend mengikuti dokumentasi OpenAPI backend.

Jika dokumentasi API mengalami perubahan, tipe frontend dapat diperbarui menggunakan:

```bash
npm run api:types
```

Pastikan backend atau sumber dokumentasi OpenAPI tersedia sesuai konfigurasi perintah tersebut.

---

## 8. Hak Akses dan Routing

Aplikasi menggunakan protected route untuk membatasi akses berdasarkan status autentikasi dan role pengguna.

### Daftar Rute

| Rute | Fungsi | Hak Akses |
|---|---|---|
| `/login` | Halaman login | Pengguna belum login |
| `/jurnal` | Daftar jurnal peserta | Peserta |
| `/jurnal/:id` | Detail jurnal | Pengguna sesuai aturan kepemilikan |
| `/profil` | Profil pengguna | Pengguna yang sudah login |
| `/mentor/jurnal` | Panel mentor | Mentor |
| `/403` | Halaman akses ditolak | Umum |
| `*` | Halaman 404 | Umum |

### Pembatasan Berdasarkan Role

- Peserta dapat mengakses halaman jurnal dan profil sesuai hak aksesnya.
- Mentor dapat mengakses panel mentor.
- Peserta yang mencoba membuka panel mentor melalui frontend diarahkan ke halaman 403.
- Backend tetap memeriksa hak akses setiap request, sehingga pembatasan frontend bukan satu-satunya lapisan keamanan.

### Redirect Setelah Login

Aplikasi menyimpan tujuan halaman internal yang ingin dibuka pengguna sebelum login.

Contohnya:

```text
/jurnal?halaman=2
```

Setelah login berhasil, pengguna diarahkan kembali ke tujuan tersebut.

Validasi tujuan redirect dilakukan melalui `ambilTujuan` untuk mencegah open redirect ke alamat eksternal.

---

## 9. Pengelolaan Jurnal

Peserta dapat melihat, menambahkan, dan menghapus jurnal harian.

Setiap jurnal dapat menampilkan:

- Tanggal pembuatan.
- Kegiatan.
- Hambatan.
- Catatan mentor.
- Lampiran.
- Link commit.
- Status review.

### Status Review

| Status | Keterangan |
|---|---|
| `belum` | Belum direview mentor |
| `disetujui` | Jurnal disetujui |
| `revisi` | Jurnal perlu diperbaiki |

Daftar jurnal menggunakan pagination dari server. Data tidak dibuat secara statis di frontend, melainkan diambil dari API.

---

## 10. Panel Mentor dan Review

Panel mentor digunakan untuk melihat jurnal peserta dan memberikan hasil review.

### Filter dan Pagination

Filter status review tersedia dengan pilihan:

- Semua.
- Belum direview.
- Disetujui.
- Perlu revisi.

Filter dan halaman disimpan pada query parameter URL.

Contoh:

```text
/mentor/jurnal?status=belum
```

```text
/mentor/jurnal?status=disetujui&halaman=2
```

Parameter URL divalidasi sebelum digunakan.

### Validasi Review

Ketentuan pengisian review:

| Status Review | Ketentuan Catatan |
|---|---|
| Belum direview | Catatan boleh dikosongkan |
| Disetujui | Wajib diisi, minimal 5 karakter |
| Revisi | Wajib diisi, minimal 5 karakter |

Catatan maksimal 1000 karakter.

Apabila validasi gagal, aplikasi menampilkan pesan pada formulir dan tidak mengirim request ke server.

### Proses Review

1. Mentor membuka jurnal peserta.
2. Mentor memilih tombol Review.
3. Mentor menentukan status review.
4. Mentor mengisi catatan apabila statusnya disetujui atau revisi.
5. Frontend melakukan validasi.
6. Data dikirim ke endpoint review.
7. Jika berhasil, daftar jurnal dimuat ulang dari server.

Server tetap menjadi sumber kebenaran data. Karena itu, perubahan status jurnal mengikuti respons terbaru dari API.

---

## 11. Penanganan Error

Aplikasi memetakan error API menjadi pesan yang lebih mudah dipahami pengguna.

Beberapa kondisi yang ditangani:

- `TOKEN_EXPIRED`: menjalankan proses refresh secara otomatis.
- `UNAUTHORIZED`: sesi tidak valid atau refresh gagal sehingga pengguna perlu login kembali.
- `FORBIDDEN`: pengguna tidak memiliki izin untuk melakukan aksi.
- `422 Validation Error`: menampilkan pesan validasi pada kolom formulir.
- `429 Rate Limited`: menampilkan pesan ketika terlalu banyak permintaan.
- `NETWORK_ERROR`: menampilkan pesan ketika koneksi ke server bermasalah.
- `BAD_RESPONSE`: menampilkan pesan ketika respons server tidak dikenali.

Pesan error teknis tidak langsung ditampilkan kepada pengguna. Aplikasi menggunakan utilitas pemetaan pesan agar informasi yang ditampilkan lebih ramah.

---

## 12. Peta Kode Error ke Perilaku

| Kode Error | Perilaku Frontend |
|---|---|
| `TOKEN_EXPIRED` | Melakukan refresh token dan mengulang request satu kali |
| `UNAUTHORIZED` | Mengakhiri sesi apabila penyegaran gagal dan mengarahkan pengguna ke login |
| `FORBIDDEN` | Menampilkan halaman atau pesan akses ditolak |
| `VALIDATION_ERROR` | Menampilkan pesan validasi sesuai kolom |
| `429` | Menampilkan pesan pembatasan permintaan |
| `NETWORK_ERROR` | Menampilkan pesan gangguan koneksi |
| `BAD_RESPONSE` | Menampilkan pesan kesalahan respons server |

---

## 13. Keputusan Desain

1. **Satu klien API.** Seluruh request HTTP dikelola melalui `client.ts`, sehingga komponen tidak perlu menangani komunikasi HTTP secara langsung.

2. **Access token di memori.** Access token disimpan sementara dan tidak disimpan di `localStorage` maupun URL.

3. **Refresh token menggunakan HttpOnly Cookie.** Refresh token tidak dapat dibaca langsung oleh JavaScript.

4. **Refresh menggunakan `kirim`.** Fungsi `refreshSekali` menggunakan fungsi `kirim`, bukan `request`, agar kegagalan refresh tidak memicu proses refresh berulang.

5. **Hanya TOKEN_EXPIRED yang memicu refresh.** Tidak semua respons 401 dianggap sebagai token kedaluwarsa.

6. **Single-flight refresh.** Beberapa request yang membutuhkan refresh secara bersamaan menggunakan satu proses refresh.

7. **Protected route berdasarkan role.** Frontend mengatur pengalaman navigasi, sedangkan backend tetap menegakkan hak akses.

8. **Redirect hanya ke path internal.** Tujuan redirect divalidasi untuk mencegah open redirect.

9. **Filter dan pagination di URL.** Parameter halaman dan filter dapat dipertahankan ketika halaman dimuat ulang atau dibagikan.

10. **Validasi frontend dan backend.** Validasi frontend membantu pengguna, sedangkan backend tetap menjadi penentu validitas data.

11. **Penanganan request.** AbortController digunakan ketika request perlu dibatalkan, misalnya ketika komponen tidak lagi membutuhkan hasilnya.

---

## 14. Pengujian

Pengujian akhir dilakukan untuk memastikan integrasi frontend dan backend berjalan sesuai kebutuhan.

### Daftar Pengujian

| No. | Fitur | Skenario Pengujian | Hasil yang Diharapkan |
|---|---|---|---|
| 1 | Routing | Membuka seluruh rute aplikasi | Halaman sesuai rute dan hak akses |
| 2 | Login | Email tidak valid dan password salah | Pesan validasi atau error sesuai kondisi |
| 3 | Rate limit | Salah login sebanyak 11 kali | Pesan pembatasan login |
| 4 | Login berhasil | Menggunakan akun yang benar | Pengguna berhasil masuk |
| 5 | Pemulihan sesi | Login lalu reload halaman | Sesi dipulihkan tanpa login ulang |
| 6 | Refresh token | Access token kedaluwarsa | Refresh berhasil dan request diulang |
| 7 | Logout | Keluar lalu menekan Back | Sesi berakhir dan halaman terlindungi tidak menampilkan data lama |
| 8 | Redirect | Membuka rute privat sebelum login | Setelah login kembali ke tujuan awal |
| 9 | Profil | Membuka `/profil` | Informasi profil tampil sesuai data API |
| 10 | Panel mentor | Login sebagai mentor | Daftar jurnal dan pagination tampil |
| 11 | Filter | Memilih status review | URL mengikuti filter yang dipilih |
| 12 | Review | Menyimpan review dengan catatan tidak valid | Validasi ditampilkan dan request tidak dikirim |
| 13 | Review berhasil | Menyimpan catatan valid | Data tersimpan dan daftar dimuat ulang |
| 14 | Review belum direview | Memilih status belum direview | Catatan dikosongkan |
| 15 | Error review | Server dimatikan saat menyimpan | Pesan error ditampilkan dan tombol kembali aktif |
| 16 | FORBIDDEN | Peserta mengakses endpoint mentor | Backend mengembalikan 403 |
| 17 | Role peserta | Peserta membuka `/mentor/jurnal` | Dialihkan ke halaman 403 |

### Status Pengujian Minggu 20

Berdasarkan pengujian yang telah dilakukan selama pengembangan:

**Sudah diperiksa:**
- Seluruh rute utama yang dicantumkan pada pengujian routing dapat dibuka sesuai hasil pemeriksaan pengguna.
- Pemeriksaan TypeScript menggunakan `npx tsc -b` telah berhasil tanpa error setelah penyesuaian tipe `ReviewJurnalRequest`, `JurnalCard`, dan `DaftarJurnal`.

**Masih memerlukan konfirmasi pengujian:**
- Seluruh skenario login dan rate limit.
- Pemulihan sesi setelah reload.
- Refresh token setelah 10 detik dan kondisi cookie dihapus.
- Logout dan perilaku tombol Back.
- Redirect setelah login.
- Kelengkapan data profil.
- Filter dan pagination mentor.
- Seluruh skenario penyimpanan review.
- Penanganan error saat server mati.
- Pengujian FORBIDDEN dari backend.

**Catatan tampilan:** Halaman Panel Mentor dan Profil masih memerlukan penyempurnaan antarmuka. Pada Panel Mentor, identitas peserta saat ini ditampilkan menggunakan ID peserta, misalnya `Peserta #4`. Pengembangan tampilan nama peserta menjadi catatan penyempurnaan berikutnya dan memerlukan dukungan data nama dari API.

---

## 15. Temuan Integrasi Minggu 20

Selama integrasi dan pengujian aplikasi, ditemukan beberapa perbedaan antara dokumentasi lama dan kondisi implementasi terbaru.

| No. | Temuan | Kondisi Sebelumnya | Penyesuaian / Kondisi Terbaru |
|---|---|---|---|
| 1 | Penyimpanan access token | Dokumentasi lama menyebutkan sesi akan hilang setelah reload | Access token tetap disimpan di memori, tetapi sesi dapat dipulihkan menggunakan refresh token |
| 2 | Refresh token | Belum dijelaskan sebagai bagian dari frontend | Menggunakan HttpOnly Cookie dan endpoint `/auth/refresh` |
| 3 | Pemulihan sesi | Pengguna dianggap harus login ulang setelah reload | Aplikasi melakukan pemulihan sesi ketika pertama kali dibuka |
| 4 | Status autentikasi | Belum membedakan gangguan server dan kondisi logout | Menggunakan status `memeriksa`, `keluar`, `masuk`, dan `galat` |
| 5 | Request bersamaan | Belum memiliki penjelasan single-flight | Beberapa request yang membutuhkan refresh menggunakan satu proses penyegaran |
| 6 | Hak akses | Pembatasan halaman hanya dilihat dari sisi frontend | Backend tetap memeriksa role dan mengembalikan `403 FORBIDDEN` jika akses tidak diizinkan |
| 7 | Redirect login | Tujuan halaman perlu divalidasi | Menggunakan `ambilTujuan` agar redirect hanya menuju path internal |
| 8 | Navigasi | Penggunaan elemen `<a>` untuk navigasi internal dapat memuat ulang dokumen | Menggunakan `Link` dan `NavLink` dari React Router untuk navigasi internal |
| 9 | Review jurnal | Tipe review lama tidak sesuai dengan kontrak API | Menggunakan `ReviewJurnalRequest` agar status belum direview dapat dikirim tanpa catatan |
| 10 | Panel mentor | Tampilan awal hanya berupa halaman sederhana | Dikembangkan menjadi halaman dengan filter, daftar jurnal, pagination, dan formulir review |
| 11 | Identitas peserta | Daftar mentor menampilkan ID peserta | Nama peserta belum ditampilkan; perlu memastikan API menyediakan data nama peserta |
| 12 | Tampilan antarmuka | Beberapa halaman belum rapi | Panel Mentor dan Profil masih memerlukan penyempurnaan tampilan |

### Pembelajaran dari Temuan Integrasi

Integrasi frontend dan backend tidak cukup hanya memastikan request berhasil. Struktur tipe data, aturan autentikasi, status respons, hak akses, dan perilaku aplikasi ketika terjadi error juga harus sesuai dengan kontrak API.

Perubahan pada kontrak API perlu diikuti dengan penyesuaian tipe TypeScript dan komponen yang menggunakan data tersebut.

---

## 16. Catatan Pembelajaran

### Refleksi Minggu 20: Link vs Elemen `<a>`

Elemen `<a>` digunakan untuk berpindah halaman dengan memuat ulang seluruh dokumen. Akibatnya, JavaScript dijalankan kembali dari awal dan state aplikasi yang tersimpan di memori dapat hilang.

Sementara itu, `Link` dan `NavLink` dari React Router memungkinkan perpindahan halaman tanpa memuat ulang seluruh dokumen. Dengan begitu, state React dan access token yang tersimpan di memori tetap terjaga.

Oleh karena itu, tautan untuk berpindah halaman di dalam aplikasi sebaiknya menggunakan `Link` atau `NavLink`, sedangkan elemen `<a>` digunakan untuk membuka tautan di luar aplikasi.

### SOAL 2: Tabel Penyimpanan Token

| Jenis Penyimpanan | Cocok untuk Apa? | Kekurangan |
|---|---|---|
| Memory | Menyimpan access token sementara selama aplikasi berjalan | Token hilang ketika halaman dimuat ulang atau ditutup |
| localStorage | Menyimpan data yang tetap tersedia setelah browser ditutup | Dapat dibaca JavaScript dan berisiko dicuri melalui XSS |
| sessionStorage | Menyimpan data sementara selama sesi tab browser berlangsung | Dapat dibaca JavaScript dan berisiko dicuri melalui XSS |
| HttpOnly Cookie | Menyimpan refresh token agar tidak dapat dibaca langsung oleh JavaScript | Membutuhkan konfigurasi cookie dan perlindungan tambahan seperti SameSite dan Secure |

### Mengapa Access Token Disimpan di Memory, Sedangkan Refresh Token Tidak di localStorage?

Access token disimpan di memory karena memiliki masa berlaku singkat. Token ini juga hilang ketika halaman dimuat ulang sehingga pengguna perlu memperoleh token baru melalui mekanisme pemulihan sesi.

Sebaliknya, refresh token memiliki masa berlaku lebih lama dan dapat digunakan untuk menerbitkan access token baru. Jika disimpan di `localStorage`, token dapat dibaca oleh JavaScript sehingga berisiko dicuri melalui serangan XSS.

Karena itu, refresh token disimpan dalam HttpOnly Cookie agar tidak dapat diakses secara langsung oleh JavaScript.

### Refleksi: Keamanan Refresh Token dan XSS

Penggunaan cookie `httpOnly` membantu melindungi refresh token agar tidak bisa dibaca langsung oleh JavaScript. Namun, perlindungan ini belum sepenuhnya mengatasi serangan XSS.

Skrip berbahaya yang berhasil berjalan di halaman tetap dapat mengirim request refresh menggunakan cookie yang dikirim otomatis oleh browser.

Dengan demikian, cookie `httpOnly` membatasi risiko pencurian refresh token, tetapi pencegahan XSS tetap diperlukan. Beberapa hal yang perlu diperhatikan adalah menggunakan mekanisme escape bawaan React, menghindari penggunaan `dangerouslySetInnerHTML`, serta memvalidasi URL sebelum menampilkannya sebagai tautan.

### Refleksi: Context dan Status Auth

React Context digunakan untuk mengelola data yang dibutuhkan oleh banyak komponen tanpa harus meneruskan props secara berulang melalui banyak komponen (*prop drilling*).

Status autentikasi tidak cukup jika hanya menggunakan nilai boolean seperti `sudahLogin`. Aplikasi perlu membedakan empat kondisi, yaitu `memeriksa`, `keluar`, `masuk`, dan `galat`.

Selain itu, `AuthContext`, `AuthProvider`, dan custom hook `useAuth` digunakan untuk mengelola autentikasi. `useMemo` dan `useCallback` membantu menjaga identitas nilai Context agar tidak berubah ketika dependensinya masih sama.

### Pembaruan Minggu 20: Autentikasi dan Hak Akses

Pada minggu ini dilakukan pengembangan sistem autentikasi dan pembatasan hak akses pada aplikasi Jurnal Magang menggunakan React dan TypeScript.

Aktivitas pengembangan meliputi:

- Menerapkan mekanisme refresh token menggunakan HttpOnly Cookie.
- Mengelola access token di memori aplikasi.
- Membuat protected route.
- Menambahkan validasi tujuan redirect setelah login.
- Menerapkan pembatasan halaman berdasarkan role peserta dan mentor.
- Menambahkan halaman akses ditolak (403).
- Mengembangkan menu dan halaman Panel Mentor.
- Menambahkan filter status review dan pagination melalui URL.
- Membuat formulir review dengan validasi catatan mentor.
- Menyesuaikan tipe data komponen dengan kontrak API.

Pemeriksaan TypeScript dilakukan menggunakan `npx tsc -b` dan berhasil tanpa error setelah penyesuaian tipe data.

Pengujian fungsional dilakukan secara bertahap. Beberapa pengujian telah berhasil, sedangkan pengujian autentikasi, refresh token, logout, dan skenario review masih perlu diselesaikan.

---

## Refleksi Minggu 21: Status vs FetchStatus dan Server State

Pada minggu ini, saya mempelajari perbedaan `status` dan `fetchStatus` pada TanStack Query. `status` digunakan untuk mengetahui kondisi data, apakah masih menunggu, berhasil dimuat, atau mengalami error. Sementara itu, `fetchStatus` menunjukkan apakah aplikasi sedang mengambil data dari server atau tidak.

Saya juga memahami bahwa keduanya bisa memiliki kondisi yang berbeda. Contohnya, ketika kembali ke tab aplikasi setelah data menjadi stale, data lama tetap ditampilkan sambil aplikasi mengambil data terbaru di latar belakang. Dengan begitu, pengguna tidak perlu melihat halaman memuat ulang seluruhnya.

Selain itu, saya belajar bahwa menyimpan salinan data dari server ke `useState` dapat menimbulkan dua sumber data yang berbeda. Salinan tersebut bisa tidak sesuai dengan data terbaru dan harus diperbarui secara manual. Dengan TanStack Query, pengelolaan server state menjadi lebih teratur karena data disimpan dalam cache dan dapat digunakan oleh beberapa komponen tanpa harus melakukan permintaan API berulang kali.

## Refleksi Minggu 21: Query vs Mutation

Query membaca data: berjalan otomatis, hasilnya di-cache, dan boleh diulang kapan saja. Mutation mengubah data:
hanya berjalan saat dipanggil, tidak di-cache, dan tidak diulang otomatis. Menambah jurnal tidak boleh diulang
diam-diam karena permintaan pertama bisa saja sudah diproses server sementara jawabannya hilang di jaringan,
sehingga pengulangan menghasilkan dua jurnal. Mengambil daftar boleh diulang karena hasilnya tidak mengubah
apa pun. Pembaruan optimistis berbahaya untuk aksi yang sering ditolak server atau berakibat serius
(validasi rumit, pembayaran): pengguna melihat keberhasilan palsu lalu tiba-tiba rollback. Ia cocok hanya untuk
aksi yang hampir selalu berhasil dan sepele dibatalkan, dan wajib punya rollback serta sinkronisasi akhir
dengan server (onSettled).

## Refleksi Minggu 21: Validasi Klien vs Server

Validasi di klien hanya kenyamanan: ia menghemat satu permintaan untuk kesalahan sederhana dan memberi tahu
pengguna lebih cepat, tetapi pengguna bisa melewati form (curl, DevTools) dan aturan klien dan server bisa
menyimpang. Server tetap penentu akhir. Contoh aturan yang hanya server yang bisa memeriksa: email sudah
terdaftar, atau hak akses pengguna (403). Di aplikasi saya, link commit `http://localhost:3000/x` lolos skema
Zod tetapi ditolak server (kalau terbukti di SOAL 3); respons 422 itu dipetakan ke kolom linkCommit lewat
terapkanErrorServer, sedangkan error yang tidak punya kolom (mis. lampiran) dan kegagalan jaringan tampil
sebagai pesan umum di atas form dengan kode laporan, dan isian pengguna tidak dihapus.

## Penutup

Pada akhir Minggu 20, aplikasi Jurnal Magang telah dikembangkan dengan integrasi REST API, autentikasi menggunakan access token dan refresh token, pemulihan sesi, pembatasan hak akses berdasarkan role, pengelolaan jurnal, serta panel mentor untuk melakukan review.

Pemeriksaan TypeScript telah berhasil tanpa error. Pengujian fungsional masih perlu dilanjutkan untuk memastikan seluruh skenario berjalan sesuai ketentuan.

Penyempurnaan berikutnya difokuskan pada penyelesaian pengujian akhir, perbaikan tampilan halaman Profil dan Panel Mentor, serta peningkatan informasi identitas peserta pada daftar jurnal.