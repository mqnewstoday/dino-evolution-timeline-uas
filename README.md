# Dino Evolution Timeline

**Dino Evolution Timeline — Retro Edition** adalah game/simulasi edukasi ringan berbasis **Three.js + Vite**. Konsepnya menggunakan **interactive 2.5D timeline** sebagai canvas utama, lalu model dinosaurus ditampilkan melalui **3D GLB Viewer**. Visualnya dirombak ke gaya **retro game/educational CD-ROM era 1990–2000an** dengan panel pixel, warna arcade, scanline CRT, tombol blocky, dan layout sederhana. Desain ini tetap lebih ringan dibanding open-world museum 3D penuh, sehingga aman untuk desktop dan mobile browser.

## Fitur Utama yang Tetap Dipertahankan

- Timeline evolusi abstrak: Triassic, Jurassic, Cretaceous, dan Extinction.
- Background era berbasis CSS/Canvas yang berubah sesuai era.
- Opsional video loop per era sebagai animated background ringan, dengan fallback otomatis ke background statis.
- Model 3D lokal format `.glb` untuk dinosaurus dan objek edukasi.
- Popup informasi dinosaurus: mode Brief dan Detail.
- DinoDex progress untuk koleksi dinosaurus yang sudah dibuka.
- Quiz per era.
- Achievement/badge otomatis.
- Dino Comparison Mode untuk membandingkan ukuran dinosaurus dengan manusia.
- Animated timeline path.
- Particle effect ringan per era.
- GUI pengaturan: kualitas grafik, partikel, shadow, auto-rotate, mode informasi.
- Responsive untuk desktop dan mobile.
- Retro UI: pixel-style panel, CRT scanline, arcade button, blocky cards, dan 3D viewer bergaya monitor retro.
- Keyboard shortcut:
  - `1-4`: pilih era
  - `← / →`: pindah era
  - `D`: DinoDex
  - `Q`: Quiz
  - `S`: Settings
  - `C`: Compare Size

## Tech Stack

- Vite
- Three.js
- GLTFLoader
- OrbitControls
- HTML5 Canvas
- CSS responsive layout
- LocalStorage untuk progress DinoDex, settings, dan achievement

## Cara Menjalankan

Pastikan sudah menginstal **Node.js**.

```bash
cd dino-evolution-timeline
npm install
npm run dev
```

Lalu buka alamat yang muncul di terminal, biasanya:

```text
http://localhost:5173
```

Untuk build versi production:

```bash
npm run build
npm run preview
```

## Struktur Folder

```text
dino-evolution-timeline/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── public/
│   ├── videos/
│   │   ├── triassic-loop.mp4        # opsional
│   │   ├── jurassic-loop.mp4        # opsional
│   │   ├── cretaceous-loop.mp4      # opsional
│   │   └── extinction-loop.mp4      # opsional
│   ├── backgrounds/
│   │   ├── triassic-poster.jpg      # opsional
│   │   ├── jurassic-poster.jpg      # opsional
│   │   ├── cretaceous-poster.jpg    # opsional
│   │   └── extinction-poster.jpg    # opsional
│   └── models/
│       ├── coelophysis.glb
│       ├── eoraptor.glb
│       ├── plateosaurus.glb
│       ├── brachiosaurus.glb
│       ├── stegosaurus.glb
│       ├── allosaurus.glb
│       ├── diplodocus.glb
│       ├── trex.glb
│       ├── triceratops.glb
│       ├── velociraptor.glb
│       ├── ankylosaurus.glb
│       ├── parasaurolophus.glb
│       ├── meteor.glb
│       └── fossil.glb
└── src/
    ├── main.js
    └── styles.css
```


## Cara Menambahkan Video Background Per Era

Video bersifat **opsional**. Project tetap jalan tanpa video karena sudah ada background retro CSS bawaan. Kalau ingin memakai video loop, simpan file di folder:

```text
public/videos/
```

Gunakan nama file berikut agar langsung terbaca oleh kode:

```text
triassic-loop.mp4
jurassic-loop.mp4
cretaceous-loop.mp4
extinction-loop.mp4
```

Poster/fallback image bisa diletakkan di:

```text
public/backgrounds/
```

dengan nama:

```text
triassic-poster.jpg
jurassic-poster.jpg
cretaceous-poster.jpg
extinction-poster.jpg
```

Di dalam game, buka **Settings → Background Visual → Video Loop Per Era**. Sistemnya dibuat ringan karena:

- hanya 1 video era yang aktif diputar;
- video berjalan sebagai layer HTML, bukan texture Three.js;
- mode `Low` otomatis mematikan video untuk mobile;
- jika video tidak ditemukan, game fallback ke background statis tanpa error fatal.

Rekomendasi file video: MP4 H.264, 6–8 detik loop, 480p untuk mobile atau maksimal 720p untuk desktop, 24–30 fps, ukuran ideal 1–5 MB per era.

## Catatan Pengembangan Visual Retro

Model GLB yang ada di folder `public/models` adalah model low-poly ringan sebagai placeholder agar project langsung bisa dijalankan. Redesign retro utamanya ada di `src/styles.css`, sementara logic fitur tetap di `src/main.js`. Jika ingin memakai model dinosaurus yang lebih realistis, cukup ganti file `.glb` dengan nama file yang sama, atau ubah path model di `src/main.js` pada objek `DINOS`.

Agar tetap ringan di mobile:

- Gunakan mode grafik `Low`. Mode ini otomatis mematikan background video.
- Matikan shadow jika perangkat lambat.
- Matikan particle jika FPS turun.
- Gunakan model GLB low-poly dan texture maksimal 512px–1024px.

## Kesesuaian dengan Penugasan Grafika Komputer

- Objek 2D/3D: timeline canvas + model GLB 3D.
- Texture mapping: model GLB, material model, dan procedural floor texture.
- Lighting: ambient light, directional light, dan point light pada viewer 3D.
- Interaksi keyboard/mouse: pemilihan era, model rotation, zoom, keyboard shortcut.
- GUI: settings modal, DinoDex, quiz, info panel.
- Particle system: particle canvas per era.
- Physics/pathfinding: tidak digunakan karena konsep bukan simulasi fisika/open-world; ini bisa dijelaskan di paper sebagai keputusan desain untuk menjaga performa.
