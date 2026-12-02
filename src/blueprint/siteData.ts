import { Point2D } from './geometry';

export type LayerKey =
  | 'boundary'
  | 'grid'
  | 'riverBridge'
  | 'trails'
  | 'buildings'
  | 'karstCaves';

export interface LayerDefinition {
  key: LayerKey;
  label: string;
  description: string;
  swatchColor: string;
}

export const BLUEPRINT_LAYERS: LayerDefinition[] = [
  {
    key: 'boundary',
    label: 'Poligon Batas',
    description: 'Batas poligon kuning survei satelit (60.730,71 m² · keliling 972,15 m)',
    swatchColor: '#fbbf24',
  },
  {
    key: 'grid',
    label: 'Grid Skala',
    description: 'Grid koordinat 100 m (sub-grid 20 m) & skala meter presisi',
    swatchColor: '#38bdf8',
  },
  {
    key: 'riverBridge',
    label: 'Sungai & Jembatan',
    description: 'Aliran sungai dari sudut Timur Laut (P4–P5) berbelok SSW ke P10–P11 & jembatan utama',
    swatchColor: '#0ea5e9',
  },
  {
    key: 'trails',
    label: 'Jalur Setapak',
    description: 'Jalur setapak taman barat ke jembatan utama, jalur timur E–F–G & tangga tebing',
    swatchColor: '#f59e0b',
  },
  {
    key: 'buildings',
    label: 'Bangunan A–C & E',
    description: 'Gerbang barat, Bola Leppangeng, Pusat Informasi, Kompleks C, Bola Toana (timur sungai)',
    swatchColor: '#e2e8f0',
  },
  {
    key: 'karstCaves',
    label: 'Situs Gua & Taman Batu D, F, G',
    description: 'Taman Batu meluas hingga tepi barat sungai, tebing karst, Leang Petta Kere & Pettae',
    swatchColor: '#34d399',
  },
];

export type MarkerCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface SiteMarker {
  code: MarkerCode;
  name: string;
  category: 'Bangunan' | 'Situs Arkeologi & Karst';
  layerGroup: 'buildings' | 'karstCaves';
  positionM: Point2D;
  elevationM: number;
  orientationNote: string;
  summary: string;
  levelDesignNotes: string;
}

export const SITE_MARKERS: SiteMarker[] = [
  {
    code: 'A',
    name: 'Bola Leppangeng',
    category: 'Bangunan',
    layerGroup: 'buildings',
    positionM: { x: 148, y: 256 },
    elevationM: 30.2,
    orientationNote: 'Sisi Selatan (bawah) setelah masuk gerbang, di barat aliran sungai',
    summary:
      'Rumah panggung tradisional bergaya Bugis-Makassar sebagai balai singgah pengunjung di zona selatan taman.',
    levelDesignNotes:
      'Struktur panggung 16 × 11 m di sisi selatan area taman sebelum aliran sungai hilir menuju P10–P11.',
  },
  {
    code: 'B',
    name: 'Pusat Informasi Gambar Prasejarah',
    category: 'Bangunan',
    layerGroup: 'buildings',
    positionM: { x: 114, y: 162 },
    elevationM: 31.4,
    orientationNote: 'Sisi Barat Laut / Utara-Barat (kiri atas) setelah masuk gerbang',
    summary:
      'Bangunan ikonik beratap segitiga tinggi (A-frame) yang menyajikan galeri interpretasi seni cadas Maros-Pangkep.',
    levelDesignNotes:
      'Denah atap pelana curam (A-frame) di kuadran barat laut setelah melewati Gerbang Utama & Plaza Masuk.',
  },
  {
    code: 'C',
    name: 'Ruang Rapat, Musala, Toilet',
    category: 'Bangunan',
    layerGroup: 'buildings',
    positionM: { x: 146, y: 134 },
    elevationM: 31.8,
    orientationNote: 'Sebelah Utara / Timur Laut (kanan atas) dari bangunan B',
    summary:
      'Klaster bangunan layanan publik pengelola BPCB Sulsel mencakup ruang pertemuan, musala, dan fasilitas sanitasi.',
    levelDesignNotes:
      'Kompleks massa berbentuk L di kanan atas bangunan B, menghadap halaman tengah menuju Taman Batu.',
  },
  {
    code: 'D',
    name: 'Taman Batu',
    category: 'Situs Arkeologi & Karst',
    layerGroup: 'karstCaves',
    positionM: { x: 218, y: 128 },
    elevationM: 33.5,
    orientationNote: 'Zona tengah taman hingga tepi barat sungai, seberang E & jembatan',
    summary:
      'Gugusan formasi menara dan bongkah batu gamping karst prasejarah yang membentang dari tengah taman hingga tepi barat aliran sungai.',
    levelDesignNotes:
      'Zona rintangan alami luas (X 184–264 m) di sisi barat sungai tepat di seberang kawasan E. Bola Toana dan Jembatan Utama.',
  },
  {
    code: 'E',
    name: 'Bola Toana',
    category: 'Bangunan',
    layerGroup: 'buildings',
    positionM: { x: 326, y: 122 },
    elevationM: 34.6,
    orientationNote: 'Sisi Timur (seberang sungai), sebaris vertikal di utara F. Leang Petta Kere',
    summary:
      'Rumah adat panggung besar di zona timur sungai, sejajar sumbu Utara–Selatan tepat di sebelah utara tebing Leang Petta Kere.',
    levelDesignNotes:
      'Massa panggung 20 × 12 m di seberang timur sungai (X 326 m), terhubung jalur setapak sisi timur menuju F dan Jembatan Utama.',
  },
  {
    code: 'F',
    name: 'Leang Petta Kere',
    category: 'Situs Arkeologi & Karst',
    layerGroup: 'karstCaves',
    positionM: { x: 326, y: 176 },
    elevationM: 46.8,
    orientationNote: 'Seberang sungai pada tebing timur, sebaris vertikal di selatan E. Bola Toana',
    summary:
      'Ceruk gua prasejarah terkenal dengan lukisan cap tangan dan babirusa; diakses melintasi Jembatan Utama lalu tangga menanjak.',
    levelDesignNotes:
      'Titik elevasi tinggi (X 326 m) sejajar vertikal dengan E. Bola Toana, terhubung jalur setapak sisi timur & tangga naik 26 m.',
  },
  {
    code: 'G',
    name: 'Leang Pettae',
    category: 'Situs Arkeologi & Karst',
    layerGroup: 'karstCaves',
    positionM: { x: 304, y: 258 },
    elevationM: 41.2,
    orientationNote: 'Seberang sungai di kaki tebing bukit sisi Tenggara / Selatan (kanan bawah)',
    summary:
      'Gua hunian prasejarah di kaki tebing karst bagian tenggara, dipisahkan oleh aliran sungai dari area taman A–D.',
    levelDesignNotes:
      'Ceruk gua dasar bukit sisi tenggara di seberang sungai, terhubung jalur setapak sisi timur dari Jembatan Utama.',
  },
];

// West boundary road: Jalan Poros Pakalu Rammang-Rammang (follows P1 -> P11 road curve)
export const MAIN_ROAD_POINTS_M: Point2D[] = [
  { x: 52, y: 55 },
  { x: 56, y: 105 },
  { x: 60, y: 142 },
  { x: 62, y: 185 },
  { x: 64, y: 230 },
  { x: 68, y: 286 },
  { x: 62, y: 318 },
  { x: 42, y: 348 },
];

// Secondary southern road / Jalan Kote Kampung reference from Image 1
export const SOUTH_ROAD_BRANCH_M: Point2D[] = [
  { x: 68, y: 286 },
  { x: 120, y: 300 },
  { x: 178, y: 311 },
  { x: 256, y: 316 },
];

// Reference landmark outside western fence from Image 1
export const MASJID_REF_M: Point2D = { x: 53, y: 188 };

// Main Gate & Entry Plaza on West side
export const MAIN_GATE_M: Point2D = { x: 70, y: 204 };
export const ENTRY_PLAZA_M: Point2D = { x: 100, y: 204 };

// River centerline (Sungai Leang-Leang):
// Enters right from the Northeast corner near boundary segment P4-P5,
// flows diagonally SW/South separating west park (A-D) from east hill zone (E, F, G),
// and exits at South-Southwest near P10-P11.
export const RIVER_CENTERLINE_M: Point2D[] = [
  { x: 338, y: 50 }, // Upstream entry from Northeast (outside P4-P5)
  { x: 322, y: 74 }, // Crosses NE polygon edge between P4 and P5
  { x: 302, y: 98 }, // Flows diagonally SW, passing NW of E. Bola Toana
  { x: 286, y: 122 }, // Directly west of E. Bola Toana (326, 122) & east of Taman Batu D
  { x: 270, y: 150 },
  { x: 258, y: 174 }, // Single Main Bridge crossing
  { x: 242, y: 208 },
  { x: 222, y: 246 },
  { x: 198, y: 286 },
  { x: 180, y: 318 }, // Exits boundary between P10 and P11
  { x: 166, y: 346 },
];

// Single Main Bridge across river in the middle (connecting west park A-D to east zone E, F, G)
export const BRIDGE_SPAN_M = {
  start: { x: 240, y: 174 },
  end: { x: 276, y: 174 },
  widthM: 6,
};

// Branching footpaths (Jalur Setapak Bercabang) aligned with single central bridge & east-side E-F-G path
export const TRAIL_PATHS_M: { id: string; points: Point2D[]; isStairs?: boolean }[] = [
  // Gate to Entry Plaza ("Anda Di Sini")
  {
    id: 'gate-entry',
    points: [
      { x: 64, y: 204 },
      { x: 100, y: 204 },
    ],
  },
  // Entry Plaza south branch to A (Bola Leppangeng) & curving up west bank to Main Bridge
  {
    id: 'plaza-to-a',
    points: [
      { x: 100, y: 204 },
      { x: 112, y: 234 },
      { x: 132, y: 252 },
      { x: 148, y: 256 },
      { x: 182, y: 246 },
      { x: 214, y: 208 },
      { x: 240, y: 174 },
    ],
  },
  // Entry Plaza northwest branch to B (A-frame) and northeast to C (Ruang Rapat, Musala, Toilet)
  {
    id: 'plaza-to-b-c',
    points: [
      { x: 100, y: 204 },
      { x: 106, y: 174 },
      { x: 114, y: 162 },
      { x: 130, y: 146 },
      { x: 146, y: 134 },
    ],
  },
  // Central walkway from Entry Plaza to Main Bridge westhead
  {
    id: 'plaza-to-bridge',
    points: [
      { x: 100, y: 204 },
      { x: 148, y: 188 },
      { x: 198, y: 178 },
      { x: 240, y: 174 },
    ],
  },
  // Path from C into expanded Taman Batu D (west bank) and down to Main Bridge westhead
  {
    id: 'c-through-d-to-bridge',
    points: [
      { x: 146, y: 134 },
      { x: 174, y: 122 },
      { x: 218, y: 128 },
      { x: 244, y: 148 },
      { x: 240, y: 174 },
    ],
  },
  // Single Main Bridge crossing to East Bank junction serving E, F & G
  {
    id: 'bridge-to-east-caves',
    points: [
      { x: 240, y: 174 },
      { x: 276, y: 174 },
      { x: 300, y: 176 },
      { x: 304, y: 216 },
      { x: 304, y: 258 },
    ],
  },
  // East-side footpath connecting E. Bola Toana down to F. Leang Petta Kere trailhead (east bank)
  {
    id: 'east-path-e-to-f',
    points: [
      { x: 326, y: 122 },
      { x: 312, y: 144 },
      { x: 300, y: 162 },
      { x: 300, y: 176 },
    ],
  },
  // Staircase ascent from east path up to F (Leang Petta Kere)
  {
    id: 'stairs-to-f',
    isStairs: true,
    points: [
      { x: 300, y: 176 },
      { x: 326, y: 176 },
    ],
  },
];

// Expanded Karst rock boulder clusters for D (Taman Batu) stretching from central park to west riverbank
export const KARST_BOULDERS_D_M: { x: number; y: number; rx: number; ry: number; rot: number }[] = [
  // Central cluster (clear of C's label)
  { x: 190, y: 118, rx: 7.5, ry: 5.0, rot: -14 },
  { x: 204, y: 114, rx: 8.5, ry: 5.2, rot: 10 },
  { x: 196, y: 134, rx: 8.0, ry: 4.8, rot: 18 },
  { x: 214, y: 128, rx: 9.5, ry: 5.8, rot: -8 },
  { x: 210, y: 144, rx: 7.2, ry: 4.6, rot: 14 },
  // Middle-east extension
  { x: 228, y: 115, rx: 8.8, ry: 5.4, rot: -16 },
  { x: 234, y: 132, rx: 9.0, ry: 5.5, rot: 12 },
  { x: 230, y: 148, rx: 7.5, ry: 4.8, rot: -18 },
  // Eastern tip reaching the western riverbank opposite E. Bola Toana and the bridge
  { x: 250, y: 117, rx: 8.2, ry: 5.2, rot: 8 },
  { x: 264, y: 122, rx: 7.4, ry: 4.8, rot: -12 },
  { x: 254, y: 138, rx: 8.4, ry: 5.0, rot: 16 },
  { x: 248, y: 152, rx: 6.8, ry: 4.4, rot: -10 },
];

// Subtle contour boundary around expanded D. Taman Batu zone
export const KARST_GARDEN_ZONE_D_M: Point2D[] = [
  { x: 178, y: 114 },
  { x: 204, y: 104 },
  { x: 256, y: 107 },
  { x: 274, y: 120 },
  { x: 262, y: 148 },
  { x: 242, y: 160 },
  { x: 196, y: 152 },
  { x: 180, y: 134 },
];

// Karst hill/cliff ridge polygons along East & Southeast boundary (across river, south of E terrace)
export const KARST_CLIFF_ZONES_M: { points: Point2D[]; label: string; elevLabel: string }[] = [
  {
    label: 'TEBING KARST TIMUR',
    elevLabel: '38–58,7 m',
    points: [
      { x: 314, y: 148 },
      { x: 340, y: 148 },
      { x: 348, y: 198 },
      { x: 374, y: 238 },
      { x: 371, y: 274 },
      { x: 326, y: 288 },
      { x: 312, y: 268 },
      { x: 314, y: 224 },
      { x: 316, y: 184 },
    ],
  },
  {
    label: 'BUKIT KARST TENGGARA',
    elevLabel: '34–48,5 m',
    points: [
      { x: 272, y: 274 },
      { x: 308, y: 268 },
      { x: 356, y: 276 },
      { x: 284, y: 302 },
      { x: 260, y: 294 },
    ],
  },
];

// Top-down architectural footprints for buildings A, B, C, E
export interface BuildingFootprint {
  code: 'A' | 'B' | 'C' | 'E';
  centerM: Point2D;
  widthM: number;
  heightM: number;
  rotationDeg: number;
  style: 'stilt-house' | 'a-frame' | 'complex';
}

export const BUILDING_FOOTPRINTS: BuildingFootprint[] = [
  {
    code: 'A',
    centerM: { x: 148, y: 256 },
    widthM: 16,
    heightM: 11,
    rotationDeg: -4,
    style: 'stilt-house',
  },
  {
    code: 'B',
    centerM: { x: 114, y: 162 },
    widthM: 14,
    heightM: 12,
    rotationDeg: 14,
    style: 'a-frame',
  },
  {
    code: 'C',
    centerM: { x: 146, y: 134 },
    widthM: 22,
    heightM: 14,
    rotationDeg: -10,
    style: 'complex',
  },
  {
    code: 'E',
    centerM: { x: 326, y: 122 },
    widthM: 20,
    heightM: 12,
    rotationDeg: 0,
    style: 'stilt-house',
  },
];
