# Revisi Aliran Sungai & Jembatan — Blueprint 2D Leang-Leang

Rencana pembaruan ini menyelaraskan jalur aliran **Sungai Leang-Leang**, posisi **Jembatan Utama**, dan konektivitas zona belakang (**E, F, G**) pada aplikasi *2D Top-Down Level Design Blueprint* agar sesuai dengan papan denah resmi BPCB Sulsel setelah rotasi `90°` ke orientasi Utara di atas.

## User Review & Critical Decisions

> [!IMPORTANT]
> Seluruh keputusan tata letak sungai dan jembatan berikut telah dikonfirmasi melalui pertanyaan klarifikasi dan menjadi acuan utama implementasi:

- **Jalur Hilir Sungai (Dikonfirmasi)**: Aliran sungai masuk dari sisi **Timur / Timur Laut** melewati sisi selatan bangunan **E. Bola Toana**, berbelok ke **Selatan / Barat Daya** menyusuri kaki tebing karst (memisahkan taman **A–D** dengan tebing gua **F & G**), lalu keluar dari poligon kuning di **sisi selatan-barat daya dekat P10–P11**.
- **Konfigurasi Jembatan (Dikonfirmasi)**: Menggunakan **1 Jembatan Utama saja di bagian tengah** untuk menghubungkan jalur setapak kawasan taman tengah dengan akses menuju **E, F, dan G** (jembatan kecil kedua di selatan dihapus).
- **Posisi E. Bola Toana (Dikonfirmasi)**: Ditempatkan tepat di **tepi utara/atas hulu sungai di sisi timur laut**, sebelum aliran sungai berbelok ke selatan.

---

## 1. Overview & Core Concept

- **What It Does**: Memperbarui geometri sungai, jembatan tunggal, serta jaringan jalur setapak bercabang pada kanvas SVG blueprint berlatar `#0a192f` tanpa mengubah bentuk batas poligon kuning survei (`60.730,71 m²`, keliling `972,15 m`, skala grid `100 m`) maupun posisi zona depan (**Gerbang Utama, A, B, C, D**).
- **Target Audience**: Desainer level game 2D/3D dan pengguna Blender yang membutuhkan *Background Reference* top-down yang presisi secara geografis.
- **Key Value**: Menghilangkan ketidaksesuaian arah hulu–hilir sungai sehingga struktur pemisah alami antara area wisata bangunan/karst (**A–D**) dan tebing gua prasejarah (**F, G**) tepat seperti denah BPCB Sulsel.

---

## 2. User Experience & Visual Design

- **Spatial Layout & Orientation (Utara di Atas)**:
  - **Barat (Kiri)**: Jalan raya utama (`Jl. Poros Pakalu Rammang-Rammang`), referensi `Masjid Jami Nurul Amien`, `Gerbang Utama`, `Plaza Masuk`, serta bangunan **B** (A-frame di barat laut plaza) dan **C** (timur laut bangunan B).
  - **Tengah-Utara & Selatan (Sisi Barat Sungai)**: Gugusan **D. Taman Batu** di tengah-utara (barat aliran sungai) dan **A. Bola Leppangeng** di sisi selatan sebelum aliran sungai.
  - **Timur Laut & Timur–Tenggara (Area Hulu & Seberang Sungai)**: **E. Bola Toana** berdiri di tepi utara hulu sungai yang datang dari sisi timur/timur laut; di bawahnya sungai mengalir melewati **1 Jembatan Utama** lalu berbelok ke selatan/barat daya memisahkan taman dari tebing bukit **F. Leang Petta Kere** (timur, dengan tangga naik) dan **G. Leang Pettae** (tenggara/selatan).
- **Visual Identity & Typography**:
  - Mempertahankan kanvas biru teknik `#0a192f`, panel kontrol struktural `#0d1f3a` dengan garis tipis `#1e3a5f`, serta aksen `amber-400` untuk poligon batas dan penanda aktif, `sky-400` untuk sungai/jembatan, dan `emerald-400` untuk zona karst & gua.
  - Menggunakan pasangan tipografi `Plus Jakarta Sans` untuk label dan `JetBrains Mono` (`tabular-nums`) untuk pembacaan koordinat meter, skala `100 m`, dan elevasi.
- **Interactive Controls & Clean Exports**:
  - Checkbox toggle untuk 6 layer (`Poligon Batas`, `Grid Skala`, `Sungai & Jembatan`, `Jalur Setapak`, `Bangunan A–C & E`, `Situs Gua & Taman Batu D, F, G`) tetap bekerja secara instan.
  - Klik pada marker **A–G** membuka kartu detail dengan koordinat meter, elevasi, dan catatan posisi terbaru.
  - Tombol **Download SVG**, **Download PNG** (`4680×2960`), dan **Download HTML5** mengekspor peta dengan jalur sungai & jembatan tunggal yang sudah diperbarui, bebas dari tombol UI.

---

## 3. Key Product Decisions & Trade-Offs

- **Single Central Bridge Routing**:
  - *Chosen Approach*: Menempatkan **1 Jembatan Utama** pada tikungan tengah aliran sungai sehingga jalur dari `Plaza Masuk`, `A. Bola Leppangeng`, dan `D. Taman Batu` terhubung melintasi sungai ke jaringan setapak tebing timur menuju `F` (melalui tangga naik) dan `G`, sementara jalur tepi utara dari `D` menjangkau `E. Bola Toana` di tepi utara hulu sungai (serta terhubung di sekitar simpul jembatan).
  - *Why*: Memenuhi pilihan pengguna untuk menjaga jembatan tetap satu titik penyeberangan utama yang ikonik tanpa menambah jembatan sekunder di hilir selatan.
  - *Alternatives Considered*: Menambahkan jembatan penyeberangan kedua di dekat `G` (ditolak sesuai preferensi pengguna).
- **Preserving Survey Polygon & Front Zone Coordinates**:
  - *Chosen Approach*: Mempertahankan seluruh koordinat poligon survei `P1–P11` (`60.730,71 m²`), skala `100 m = 400 unit SVG`, kompas Utara di atas, serta posisi `Gerbang`, `A`, `B`, `C`, dan `D` yang sudah terverifikasi di pengujian geometri.
  - *Why*: Menjaga konsistensi referensi satelit Google Earth dan memastikan seluruh marker tetap berada di dalam batas poligon resmi.

---

## 4. Technical Architecture & Data Strategy

```
┌────────────────────────────────────────────────────────────────────┐
│  Survey Geometry Engine (100m Scale = 400 SVG units, 60,730.71 m²) │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│  Site Layout & River Geometry Data                                 │
│  • River Path: East/NE Inlet (south of E) ──► Central Bend ──► SSW │
│  • Single Main Bridge: Center crossing linking Park ◄──► Cliff F/G │
│  • Branching Trails: Plaza ─► A/B/C/D ─► Bridge ─► F (stairs) & G  │
│  • Updated Marker Notes & Coordinates (E north bank, F/G east hill)│
└───────────┬──────────────────────────────────────────┬─────────────┘
            │                                          │
            ▼                                          ▼
┌───────────────────────────────┐        ┌───────────────────────────┐
│  Interactive Blueprint Canvas │        │  Layer Controls & Tooltip │
│  • SVG Layers & Hit Targets   │◄──────►│  • 6 Layer Checkboxes     │
│  • North Compass & 100m Scale │        │  • Marker A–G Inspector   │
│  • Right-Side CAD Legend      │        │  • SVG / PNG / HTML5 Out  │
└───────────────────────────────┘        └───────────────────────────┘
```

- **Skema Aliran Sungai (Koordinat Meter)**:
  - **Hulu (Timur / Timur Laut)**: Masuk dari sisi timur dekat batas `P4–P5` (`X ≈ 340 m, Y ≈ 128 m`), mengalir ke barat-barat daya tepat di selatan **E. Bola Toana** (`X ≈ 286 m, Y ≈ 100 m`).
  - **Tikungan & Jembatan Utama (Tengah)**: Membelok ke selatan di sekitar `(X ≈ 238 m, Y ≈ 158 m)` melewati tepat di bawah **Jembatan Utama**.
  - **Hilir (Selatan / Barat Daya)**: Menyusuri kaki tebing karst di barat **F** dan **G**, memisahkan **A. Bola Leppangeng** (`X ≈ 148 m, Y ≈ 256 m`) dari **G. Leang Pettae** (`X ≈ 304 m, Y ≈ 258 m`), lalu keluar dari poligon di sisi **selatan-barat daya dekat P10–P11** (`X ≈ 186 m, Y ≈ 312 m`).
- **Automated Verification Plan**:
  - Memperbarui pengujian unit geometri agar memvalidasi bahwa jalur sungai masuk dari timur/timur laut melewati selatan `E`, seluruh 7 marker `A–G` berada di dalam poligon, dan hanya terdapat 1 jembatan utama.
  - Memverifikasi tampilan render di browser headless (`1440×900`) untuk memastikan tidak ada label yang tumpang tindih dengan aliran sungai baru, panah arah arus menunjuk Timur $\to$ Selatan-Barat Daya, dan seluruh tombol ekspor SVG/PNG/HTML5 berfungsi tanpa galat.
