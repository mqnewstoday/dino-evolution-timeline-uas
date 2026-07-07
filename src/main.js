import './styles.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE_URL = import.meta.env.BASE_URL || './';

const ERAS = {
  triassic: {
    id: 'triassic', title: 'Triassic', years: '252–201 juta tahun lalu', dominance: 35,
    subtitle: 'Awal kemunculan dinosaurus',
    description: 'Era awal setelah kepunahan besar Permian. Dinosaurus pertama mulai muncul, ukuran tubuh masih relatif kecil, dan ekosistem darat mulai pulih secara bertahap.',
    badge: 'Triassic Explorer',
    particle: { count: 34, color: 'rgba(255, 143, 61, 0.72)', size: 2.2, drift: 0.35 },
    dinos: ['coelophysis', 'eoraptor', 'plateosaurus']
  },
  jurassic: {
    id: 'jurassic', title: 'Jurassic', years: '201–145 juta tahun lalu', dominance: 75,
    subtitle: 'Dinosaurus raksasa mulai mendominasi',
    description: 'Iklim hangat dan hutan luas mendukung berkembangnya sauropoda besar, dinosaurus herbivora, serta predator besar. Era ini menunjukkan kenaikan kuat dalam dominasi dinosaurus.',
    badge: 'Jurassic Researcher',
    particle: { count: 46, color: 'rgba(112, 229, 146, 0.66)', size: 2.6, drift: 0.55 },
    dinos: ['brachiosaurus', 'stegosaurus', 'allosaurus', 'diplodocus']
  },
  cretaceous: {
    id: 'cretaceous', title: 'Cretaceous', years: '145–66 juta tahun lalu', dominance: 95,
    subtitle: 'Puncak keanekaragaman dinosaurus',
    description: 'Banyak dinosaurus populer hidup pada masa ini, termasuk Tyrannosaurus rex, Triceratops, Velociraptor, Ankylosaurus, dan Parasaurolophus. Timeline mencapai puncak dominasi sebelum kepunahan.',
    badge: 'Cretaceous Master',
    particle: { count: 42, color: 'rgba(246, 211, 91, 0.68)', size: 2.5, drift: 0.42 },
    dinos: ['trex', 'triceratops', 'velociraptor', 'ankylosaurus', 'parasaurolophus']
  },
  extinction: {
    id: 'extinction', title: 'Extinction', years: '±66 juta tahun lalu', dominance: 10,
    subtitle: 'Penurunan tajam akibat kepunahan K-Pg',
    description: 'Peristiwa kepunahan besar menandai berakhirnya sebagian besar dinosaurus non-unggas. Area ini berfokus pada dampak meteor, lapisan fosil, dan transisi menuju kehidupan modern.',
    badge: 'Extinction Survivor',
    particle: { count: 58, color: 'rgba(255, 83, 91, 0.72)', size: 2.4, drift: 0.8 },
    dinos: ['meteor', 'fossil']
  }
};

const ERA_MEDIA = {
  triassic: { video: `${BASE_URL}videos/triassic-loop.mp4`, poster: `${BASE_URL}backgrounds/triassic-poster.jpg` },
  jurassic: { video: `${BASE_URL}videos/jurassic-loop.mp4`, poster: `${BASE_URL}backgrounds/jurassic-poster.jpg` },
  cretaceous: { video: `${BASE_URL}videos/cretaceous-loop.mp4`, poster: `${BASE_URL}backgrounds/cretaceous-poster.jpg` },
  extinction: { video: `${BASE_URL}videos/extinction-loop.mp4`, poster: `${BASE_URL}backgrounds/extinction-poster.jpg` }
};

const DEFAULT_SETTINGS = {
  quality: 'medium',
  backgroundMode: 'video',
  particles: true,
  shadows: true,
  autoRotate: true,
  infoMode: 'brief',
  musicEnabled: true,
  musicVolume: 0.25,
  selectedMusic: 'musik1',
  narratorAutoplay: true
};

const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

const DINOS = {
  coelophysis: {
    id: 'coelophysis', name: 'Coelophysis', emoji: '🦖', era: 'triassic', model: 'triassic/coelophysis.glb', bg: './assets/img/triassic/coelophysis.webp', diet: 'Karnivora', habitat: 'Gurun, sungai purba', length: 3, height: 1.1,
    short: 'Dinosaurus kecil, ringan, dan cepat dari akhir Triassic.',
    fact: 'Coelophysis sering digunakan sebagai contoh dinosaurus awal karena tubuhnya ramping dan adaptif.',
    details: ['Memiliki kaki belakang panjang untuk bergerak cepat.', 'Berburu hewan kecil dan mungkin hidup dalam kelompok.', 'Cocok untuk menunjukkan awal evolusi dinosaurus theropoda.'],
    youtubeId: 'CXqoI7I5GDI'
  },
  eoraptor: {
    id: 'eoraptor', name: 'Eoraptor', emoji: '🦕', era: 'triassic', model: 'triassic/eoraptor.glb', bg: './assets/img/triassic/eoraptor.jpg', diet: 'Omnivora', habitat: 'Dataran kering', length: 1, height: 0.5,
    short: 'Salah satu dinosaurus awal berukuran kecil.',
    fact: 'Eoraptor menunjukkan bentuk tubuh sederhana pada masa awal evolusi dinosaurus.',
    details: ['Ukuran tubuhnya kecil sehingga ringan untuk visualisasi.', 'Struktur tubuhnya menjadi contoh awal dinosaurus bipedal.', 'Cocok ditaruh pada titik awal timeline.'],
    youtubeId: 'qwYRnviGr68'
  },
  plateosaurus: {
    id: 'plateosaurus', name: 'Plateosaurus', emoji: '🌿', era: 'triassic', model: 'triassic/plateosaurus.glb', bg: './assets/img/triassic/plateosaurus.webp', diet: 'Herbivora', habitat: 'Dataran terbuka', length: 8, height: 3,
    short: 'Herbivora besar awal dari akhir Triassic.',
    fact: 'Plateosaurus memperlihatkan kenaikan ukuran tubuh pada dinosaurus herbivora awal.',
    details: ['Dapat divisualkan sebagai transisi menuju sauropoda besar.', 'Memakan tumbuhan dan memiliki leher relatif panjang.', 'Menjadi indikator bahwa dinosaurus mulai mengisi relung ekologis besar.'],
    youtubeId: 'Bp8dRQ5p_ps'
  },
  brachiosaurus: {
    id: 'brachiosaurus', name: 'Brachiosaurus', emoji: '🦕', era: 'jurassic', model: 'jurassic/brachiosaurus.glb', diet: 'Herbivora', habitat: 'Hutan terbuka', length: 22, height: 12,
    short: 'Sauropoda raksasa berleher panjang dari Jurassic.',
    fact: 'Kaki depan yang lebih tinggi membuat tubuhnya tampak menjulang.',
    details: ['Mewakili puncak ukuran tubuh pada dinosaurus herbivora.', 'Kemungkinan memakan daun tinggi pada pohon purba.', 'Bagus untuk fitur comparison mode karena ukurannya sangat besar.'],
    youtubeId: '3EDkaBx9YRc'
  },
  stegosaurus: {
    id: 'stegosaurus', name: 'Stegosaurus', emoji: '🛡️', era: 'jurassic', model: 'jurassic/stegosaurus.glb', diet: 'Herbivora', habitat: 'Hutan dan dataran', length: 9, height: 4,
    short: 'Dinosaurus herbivora dengan lempeng punggung khas.',
    fact: 'Lempeng pada punggungnya menjadi ciri visual yang sangat mudah dikenali.',
    details: ['Memiliki duri pada ekor yang dapat dipakai sebagai pertahanan.', 'Bentuk tubuhnya cocok untuk menjelaskan adaptasi pertahanan.', 'Modelnya memperkaya variasi bentuk dinosaurus di era Jurassic.'],
    youtubeId: 'gK6XOYIQFpw'
  },
  allosaurus: {
    id: 'allosaurus', name: 'Allosaurus', emoji: '🦖', era: 'jurassic', model: 'jurassic/allosaurus.glb', diet: 'Karnivora', habitat: 'Hutan dan dataran Jurassic', length: 10, height: 4.5,
    short: 'Predator besar dari Jurassic.',
    fact: 'Allosaurus menjadi salah satu predator penting sebelum masa Tyrannosaurus rex.',
    details: ['Dapat digunakan sebagai pembanding antara predator Jurassic and Cretaceous.', 'Memiliki rahang besar and tubuh bipedal kuat.', 'Memberikan variasi interaksi edukasi tentang rantai makanan.'],
    youtubeId: '6gVIQQlie2c'
  },
  diplodocus: {
    id: 'diplodocus', name: 'Diplodocus', emoji: '🌿', era: 'jurassic', model: 'jurassic/diplodocus.glb', diet: 'Herbivora', habitat: 'Dataran luas', length: 25, height: 5,
    short: 'Sauropoda berleher dan berekor sangat panjang.',
    fact: 'Diplodocus dikenal karena proporsi tubuh yang sangat memanjang.',
    details: ['Visualnya cocok untuk menjelaskan variasi sauropoda.', 'Panjang tubuh besar tetapi tinggi tidak seekstrem Brachiosaurus.', 'Bagus untuk membandingkan panjang dinosaurus dengan manusia.'],
    youtubeId: 'Sa0iNH8I--c'
  },
  trex: {
    id: 'trex', name: 'Tyrannosaurus rex', emoji: '🦖', era: 'cretaceous', model: 'cretaceous/t-rex.glb', diet: 'Karnivora', habitat: 'Dataran dan hutan Cretaceous', length: 12, height: 5.5,
    short: 'Predator besar paling populer dari akhir Cretaceous.',
    fact: 'T. rex memiliki gigitan kuat and tubuh besar sebagai predator puncak.',
    details: ['Menjadi ikon utama untuk menarik perhatian user.', 'Cocok sebagai dinosaurus puncak pada dominance meter.', 'Ukuran tubuhnya efektif untuk mode perbandingan.'],
    youtubeId: 'Be0-2qVfSbg'
  },
  triceratops: {
    id: 'triceratops', name: 'Triceratops', emoji: '🦏', era: 'cretaceous', model: 'cretaceous/triceratops_dinosaur.glb', diet: 'Herbivora', habitat: 'Dataran Cretaceous', length: 9, height: 3,
    short: 'Herbivora bertanduk tiga dengan frill besar.',
    fact: 'Triceratops sering dikaitkan dengan pertahanan terhadap predator besar.',
    details: ['Tanduk dan frill memberi ciri visual kuat.', 'Mewakili dinosaurus herbivora besar pada akhir Cretaceous.', 'Bagus untuk menjelaskan adaptasi pertahanan.'],
    youtubeId: 'AWi0AioAg8c'
  },
  velociraptor: {
    id: 'velociraptor', name: 'Velociraptor', emoji: '🐾', era: 'cretaceous', model: 'cretaceous/velociraptor.glb', diet: 'Karnivora', habitat: 'Lingkungan kering', length: 2, height: 0.7,
    short: 'Theropoda kecil yang lincah dari Cretaceous.',
    fact: 'Velociraptor sebenarnya lebih kecil daripada gambaran populer di film.',
    details: ['Cocok untuk edukasi klarifikasi miskonsepsi.', 'Memiliki tubuh ringan dan cakar melengkung.', 'Ukuran kecilnya bagus dibandingkan dengan T. rex.'],
    youtubeId: 'HcDGFEsBSZM'
  },
  ankylosaurus: {
    id: 'ankylosaurus', name: 'Ankylosaurus', emoji: '🛡️', era: 'cretaceous', model: 'cretaceous/ankylosaurus.glb', diet: 'Herbivora', habitat: 'Dataran dan hutan rendah', length: 8, height: 2,
    short: 'Dinosaurus berlapis zirah dengan gada ekor.',
    fact: 'Ankylosaurus terkenal karena perlindungan tubuh seperti armor.',
    details: ['Cocok untuk fitur edukasi adaptasi pertahanan.', 'Gada ekornya mudah dijadikan highlight visual.', 'Menambah variasi bentuk tubuh di era Cretaceous.'],
    youtubeId: 'GaJ-zVDq-cY'
  },
  parasaurolophus: {
    id: 'parasaurolophus', name: 'Parasaurolophus', emoji: '🎺', era: 'cretaceous', model: 'cretaceous/parasaurolophus.glb', diet: 'Herbivora', habitat: 'Dataran dan rawa', length: 10, height: 4,
    short: 'Hadrosaur dengan jambul kepala panjang.',
    fact: 'Jambulnya sering dikaitkan dengan komunikasi suara.',
    details: ['Memperlihatkan variasi bentuk kepala dinosaurus.', 'Cocok untuk tambahan audio narasi di pengembangan lanjut.', 'Menjadi contoh dinosaurus sosial dan herbivora.'],
    youtubeId: '-KKvyjtUgzk'
  },
  meteor: {
    id: 'meteor', name: 'K-Pg Meteor Impact', emoji: '☄️', era: 'extinction', model: 'extinction/k-pg-boundary.glb', diet: 'Peristiwa', habitat: 'Atmosfer Bumi', length: 10, height: 10,
    short: 'Visualisasi peristiwa meteor pada akhir Cretaceous.',
    fact: 'Bagian ini menjelaskan penurunan tajam pada timeline evolusi dinosaurus.',
    details: ['Bukan dinosaurus, tetapi event edukasi utama.', 'Memakai partikel abu dan warna merah gelap.', 'Membantu menjelaskan penyebab garis timeline turun.'],
    youtubeId: 'zipGhw5tQqY'
  },
  fossil: {
    id: 'fossil', name: 'Fossil Record', emoji: '🦴', era: 'extinction', model: 'extinction/tyrannosaurus_fossil.glb', diet: 'Bukti ilmiah', habitat: 'Lapisan batuan', length: 12, height: 4.5,
    short: 'Fosil sebagai bukti perubahan kehidupan masa lalu.',
    fact: 'Fosil membantu ilmuwan merekonstruksi sejarah dinosaurus.',
    details: ['Menjadi penghubung antara edukasi evolusi dan bukti ilmiah.', 'Cocok untuk penutup simulasi.', 'Dapat dijelaskan sebagai objek 3D tambahan selain dinosaurus.'],
    youtubeId: 'raj6PHdNkRg'
  }
};

const QUIZ = {
  triassic: [
    { q: 'Apa makna utama zona Triassic dalam timeline?', options: ['Awal kemunculan dinosaurus', 'Puncak dominasi T. rex', 'Kepunahan total mamalia'], answer: 0, explain: 'Triassic menjadi fase awal dinosaurus mulai muncul dan berevolusi.' },
    { q: 'Dinosaurus mana yang termasuk era Triassic pada simulasi ini?', options: ['Coelophysis', 'Triceratops', 'Brachiosaurus'], answer: 0, explain: 'Coelophysis ditempatkan sebagai dinosaurus awal dari Triassic.' }
  ],
  jurassic: [
    { q: 'Era mana yang divisualkan dengan hutan lebat dan sauropoda besar?', options: ['Jurassic', 'Extinction', 'Triassic'], answer: 0, explain: 'Jurassic digambarkan dengan hutan luas dan dinosaurus raksasa seperti Brachiosaurus.' },
    { q: 'Stegosaurus dikenal karena...', options: ['Lempeng pada punggung', 'Tanduk tiga', 'Jambul panjang'], answer: 0, explain: 'Stegosaurus memiliki lempeng punggung dan duri ekor.' }
  ],
  cretaceous: [
    { q: 'Pada timeline ini, Cretaceous digambarkan sebagai...', options: ['Puncak dominasi dinosaurus', 'Awal munculnya dinosaurus', 'Era tanpa predator besar'], answer: 0, explain: 'Cretaceous menampilkan banyak dinosaurus populer dan puncak dominasi.' },
    { q: 'Dinosaurus bertanduk tiga pada era Cretaceous adalah...', options: ['Triceratops', 'Diplodocus', 'Coelophysis'], answer: 0, explain: 'Triceratops adalah herbivora bertanduk tiga dengan frill besar.' }
  ],
  extinction: [
    { q: 'Mengapa garis timeline turun tajam pada zona Extinction?', options: ['Karena kepunahan besar', 'Karena dinosaurus makin besar', 'Karena tidak ada tumbuhan'], answer: 0, explain: 'Penurunan tajam merepresentasikan kepunahan besar di akhir Cretaceous.' },
    { q: 'Objek apa yang dipakai untuk menggambarkan peristiwa kepunahan?', options: ['Meteor impact', 'Brachiosaurus', 'Hutan Jurassic'], answer: 0, explain: 'Meteor impact menjadi visual utama zona kepunahan.' }
  ]
};


const dom = {
  startScreen: document.querySelector('#startScreen'),
  startBtn: document.querySelector('#startBtn'),
  howBtn: document.querySelector('#howBtn'),
  devBtn: document.querySelector('#devBtn'),
  eraTitle: document.querySelector('#eraTitle'),
  eraYears: document.querySelector('#eraYears'),
  eraSubtitle: document.querySelector('#eraSubtitle'),
  eraDescription: document.querySelector('#eraDescription'),
  dominanceText: document.querySelector('#dominanceText'),
  dinoCards: document.querySelector('#dinoCards'),
  dinoStripTitle: document.querySelector('#dinoStripTitle'),
  nextEraBtn: document.querySelector('#nextEraBtn'),
  dinoName: document.querySelector('#dinoName'),
  dinoInfo: document.querySelector('#dinoInfo'),
  dinoCanvas: document.querySelector('#dinoCanvas'),
  loading3d: document.querySelector('#loading3d'),
  dexCount: document.querySelector('#dexCount'),
  compareOverlay: document.querySelector('#compareOverlay'),
  dinoSizeBar: document.querySelector('#dinoSizeBar'),
  dinoSizeLabel: document.querySelector('#dinoSizeLabel'),
  compareBtn: document.querySelector('#compareBtn'),
  prevDinoBtn: document.querySelector('#prevDinoBtn'),
  nextDinoBtn: document.querySelector('#nextDinoBtn'),
  autoRotateBtn: document.querySelector('#autoRotateBtn'),
  settingsBtn: document.querySelector('#settingsBtn'),
  quizBtn: document.querySelector('#quizBtn'),
  dinoDexBtn: document.querySelector('#dinoDexBtn'),
  settingsModal: document.querySelector('#settingsModal'),
  dexModal: document.querySelector('#dexModal'),
  quizModal: document.querySelector('#quizModal'),
  helpModal: document.querySelector('#helpModal'),
  devModal: document.querySelector('#devModal'),
  timelineMap: document.querySelector('#timelineMap'),
  timelineContent: document.querySelector('#timelineContent'),
  timelinePath: document.querySelector('#timelinePath'),
  eraVideoLayer: document.querySelector('#eraVideoLayer'),
  eraVideo: document.querySelector('#eraVideo'),
  qualitySelect: document.querySelector('#qualitySelect'),
  backgroundModeSelect: document.querySelector('#backgroundModeSelect'),
  videoStatus: document.querySelector('#videoStatus'),
  particleToggle: document.querySelector('#particleToggle'),
  shadowToggle: document.querySelector('#shadowToggle'),
  rotateToggle: document.querySelector('#rotateToggle'),
  infoModeSelect: document.querySelector('#infoModeSelect'),
  resetProgressBtn: document.querySelector('#resetProgressBtn'),
  backToStartBtn: document.querySelector('#backToStartBtn'),
  musicToggle: document.querySelector('#musicToggle'),
  musicVolumeSlider: document.querySelector('#musicVolumeSlider'),
  volumeValue: document.querySelector('#volumeValue'),
  musicSelect: document.querySelector('#musicSelect'),
  narratorAutoplayToggle: document.querySelector('#narratorAutoplayToggle'),
  dexGrid: document.querySelector('#dexGrid'),
  quizTitle: document.querySelector('#quizTitle'),
  quizBody: document.querySelector('#quizBody'),
  briefModeBtn: document.querySelector('#briefModeBtn'),
  detailModeBtn: document.querySelector('#detailModeBtn'),
  particleCanvas: document.querySelector('#particleCanvas'),
  toast: document.querySelector('#toast'),
  adventureBtn: document.querySelector('#adventureBtn'),
  adventureScreen: document.querySelector('#adventureScreen'),
  closeAdventureBtn: document.querySelector('#closeAdventureBtn'),
  adventureStage: document.querySelector('#adventureStage'),
  adventureBg: document.querySelector('#adventureBg'),
  adventureDino: document.querySelector('#adventureDino'),
  mobileMajuBtn: document.querySelector('#mobileMajuBtn'),
  mobileLompatBtn: document.querySelector('#mobileLompatBtn'),
  mobileSerangBtn: document.querySelector('#mobileSerangBtn'),
  adventureRobot: document.querySelector('#adventureRobot'),
  dinoHealthBar: document.querySelector('#dinoHealthBar'),
  dinoHealthFill: document.querySelector('#dinoHealthFill'),
  dinoHealthText: document.querySelector('#dinoHealthText'),
  robotHealthBar: document.querySelector('#robotHealthBar'),
  robotHealthFill: document.querySelector('#robotHealthFill'),
  robotHealthText: document.querySelector('#robotHealthText'),
  dinoDamage: document.querySelector('#dinoDamage'),
  robotDamage: document.querySelector('#robotDamage'),
  adventureEndingOverlay: document.querySelector('#adventureEndingOverlay'),
  endingTitle: document.querySelector('#endingTitle'),
  endingSubtitle: document.querySelector('#endingSubtitle'),
  restartAdventureBtn: document.querySelector('#restartAdventureBtn'),
  exitAdventureBtn: document.querySelector('#exitAdventureBtn')
};

const savedSettings = JSON.parse(localStorage.getItem('det-settings') || '{}');

// Migration: Force backgroundMode to 'video' for existing users once
if (!localStorage.getItem('det-settings-migrated-v1')) {
  savedSettings.backgroundMode = 'video';
  localStorage.setItem('det-settings-migrated-v1', 'true');
}

const state = {
  era: 'triassic',
  dino: 'coelophysis',
  discovered: new Set(JSON.parse(localStorage.getItem('det-discovered') || '[]')),
  badges: new Set(JSON.parse(localStorage.getItem('det-badges') || '[]')),
  unlockedEras: new Set(JSON.parse(localStorage.getItem('det-unlocked-eras') || '["triassic"]')),
  settings: { ...DEFAULT_SETTINGS, ...savedSettings },
  compare: false,
  adventureActive: false,
  adventureState: 'idle',
  eraToAutoplay: null
};

const eraOrder = Object.keys(ERAS);
let scene, camera, renderer, controls, loader, currentModel, currentMixer, currentLoadingPath = null;
let humanModel = null, humanMixer = null;
let currentDinoRenderedHeight = 3.1; // actual Y size of current dino in Three.js units
let resizeObserver;
let particleCtx, particles = [];
let animationFrame;

// 2D Adventure game variables
let adventureBgPos = 0;
let adventureSpeed = 0;
let adventureCurrentSpeed = 0;
let adventureLastFrameTime = 0;
let adventureFrameIndex = 0;
let adventureAnimFrameId = null;

// Physics variables for Jump and Terrain adaptation
const gravity = 0.45;
const jumpInitialVelocity = 11.5;
let isJumping = false;
let dinoY = 0;
let verticalVelocity = 0;

// 2D Adventure Combat and Battle variables
let introState = 'dino-walk'; // 'dino-walk', 'robot-enter', 'fight', 'game-over', 'victory'
let dinoX = -100; // start off-screen left
let dinoHealth = 100;
let robotHealth = 100;
let dinoIsDying = false;
let robotIsDying = false;

let robotX = 0;
let robotY = 15; // floating low so projectiles line up with dino face
let robotFloatOffset = 0;
let robotState = 'silence'; // 'silence', 'attack', 'lose'
let robotFrameIndex = 0;
let robotLastFrameTime = 0;

let robotBaseX = 0; // calculated dynamically
let robotBaseY = 15; // Keep robot lower so it lines up with dino face height
let robotTargetX = 0;
let robotTargetY = 15;
let robotDodgeTimer = 0;
let robotAttackCooldown = 3000; // auto attack every 3s
let robotNextAttackTime = 0;

let projectiles = []; // array of active projectile objects

let dinoDamageTimer = 0;
let robotDamageTimer = 0;

let dinoLoseFrame = 0;
let dinoLoseLastTime = 0;
let robotLoseFrame = 0;
let robotLoseLastTime = 0;

// Flag to re-initialize timing variables on the first frame after openAdventure()
let isFirstAdventureFrame = false;

let narratorAudio = null;

function toggleNarrator(forcePlay = false) {
  const btn = document.querySelector('#narratorPlayBtn');
  
  if (narratorAudio) {
    narratorAudio.pause();
    narratorAudio = null;
    if (btn) btn.innerHTML = '🔊 Putar Suara';
    if (!forcePlay) return;
  }
  
  const eraId = state.era;
  const fileName = eraId === 'cretaceous' ? 'cretaseous.mp3' : `${eraId}.mp3`;
  const audioUrl = `${BASE_URL}audio/Narator/${fileName}`;
  
  narratorAudio = new Audio(audioUrl);
  
  if (btn) btn.innerHTML = '🔇 Hentikan';
  
  narratorAudio.play().catch(err => {
    console.warn("Autoplay audio blocked by browser:", err);
    if (btn) btn.innerHTML = '🔊 Putar Suara';
    narratorAudio = null;
  });
  
  narratorAudio.onended = () => {
    if (btn) btn.innerHTML = '🔊 Putar Suara';
    narratorAudio = null;
  };
}

let musicAudio = null;
let currentPlayingMusicType = null; // 'timeline' or 'adventure'

function playBgMusic(type = 'timeline') {
  if (!state.settings.musicEnabled) {
    stopBgMusic();
    return;
  }
  
  const desiredTrack = type === 'adventure' ? 'music-for-adventure' : state.settings.selectedMusic;
  const desiredSrc = `${BASE_URL}audio/Music/${desiredTrack}.mp3`;
  
  // If already playing the correct track, just play it and update volume
  if (musicAudio && currentPlayingMusicType === type && musicAudio.src.includes(desiredTrack)) {
    musicAudio.volume = state.settings.musicVolume;
    if (musicAudio.paused) {
      musicAudio.play().catch(err => console.warn("Music play failed:", err));
    }
    return;
  }
  
  // Otherwise, stop current track
  stopBgMusic();
  
  musicAudio = new Audio(desiredSrc);
  musicAudio.loop = true;
  musicAudio.volume = state.settings.musicVolume;
  currentPlayingMusicType = type;
  
  musicAudio.play().catch(err => {
    console.warn("Autoplay music blocked by browser:", err);
  });
}

function stopBgMusic() {
  if (musicAudio) {
    musicAudio.pause();
    musicAudio = null;
  }
  currentPlayingMusicType = null;
}

function updateMusicVolume() {
  if (musicAudio) {
    musicAudio.volume = state.settings.musicVolume;
  }
  // Update Settings Modal UI elements if they exist
  if (dom.volumeValue) {
    dom.volumeValue.textContent = `${Math.round(state.settings.musicVolume * 100)}%`;
  }
  if (dom.musicVolumeSlider) {
    dom.musicVolumeSlider.value = state.settings.musicVolume;
  }
}

function playSfx(name) {
  const sfxUrl = `${BASE_URL}audio/Sound Effect/${name}.mp3`;
  const audio = new Audio(sfxUrl);
  audio.volume = 0.5;
  audio.play().catch(err => console.warn(`SFX play failed for ${name}:`, err));
  return audio;
}

function persist() {
  localStorage.setItem('det-discovered', JSON.stringify([...state.discovered]));
  localStorage.setItem('det-badges', JSON.stringify([...state.badges]));
  localStorage.setItem('det-unlocked-eras', JSON.stringify([...state.unlockedEras]));
  localStorage.setItem('det-settings', JSON.stringify(state.settings));
}

function modelPath(file) {
  return `${BASE_URL}models/${file}`;
}

function canUseVideoBackground() {
  return state.settings.backgroundMode === 'video'
    && state.settings.quality !== 'low'
    && !prefersReducedMotion?.matches;
}

function updateEraVideo() {
  if (!dom.eraVideo || !dom.eraVideoLayer) return;
  const shouldPlayVideo = canUseVideoBackground();
  const media = ERA_MEDIA[state.era];
  document.body.classList.toggle('video-bg-active', shouldPlayVideo);

  if (!shouldPlayVideo || !media) {
    dom.eraVideo.pause();
    dom.eraVideo.removeAttribute('src');
    delete dom.eraVideo.dataset.src;
    dom.eraVideo.load();
    dom.eraVideoLayer.classList.add('hidden');
    if (dom.videoStatus) {
      dom.videoStatus.classList.remove('ok', 'warn');
      dom.videoStatus.textContent = state.settings.quality === 'low'
        ? 'Mode Low aktif: background video dimatikan otomatis agar mobile tetap ringan.'
        : 'Background statis aktif. Pilih Video Loop Per Era kalau file video sudah disiapkan.';
    }
    return;
  }

  dom.eraVideoLayer.classList.remove('hidden');
  dom.eraVideo.poster = media.poster;
  if (dom.eraVideo.dataset.src !== media.video) {
    dom.eraVideo.dataset.src = media.video;
    dom.eraVideo.src = media.video;
    dom.eraVideo.load();
  }

  dom.eraVideo.onerror = () => {
    dom.eraVideoLayer.classList.add('hidden');
    document.body.classList.remove('video-bg-active');
    delete dom.eraVideo.dataset.src;
    if (dom.videoStatus) {
      dom.videoStatus.classList.remove('ok');
      dom.videoStatus.classList.add('warn');
      dom.videoStatus.textContent = `File video ${media.video} belum ditemukan. Background statis dipakai sebagai fallback.`;
    }
  };

  dom.eraVideo.play().then(() => {
    if (dom.videoStatus) {
      dom.videoStatus.classList.remove('warn');
      dom.videoStatus.classList.add('ok');
      dom.videoStatus.textContent = `Video aktif untuk ${ERAS[state.era].title}. Hanya satu video era yang diputar.`;
    }
  }).catch(() => {
    dom.eraVideoLayer.classList.add('hidden');
    document.body.classList.remove('video-bg-active');
    delete dom.eraVideo.dataset.src;
    if (dom.videoStatus) {
      dom.videoStatus.classList.remove('ok');
      dom.videoStatus.classList.add('warn');
      dom.videoStatus.textContent = 'Video belum tersedia/terblokir autoplay. Game memakai background statis sebagai fallback.';
    }
  });
}

function layoutTimelineNodes() {
  if (!dom.timelineContent || !dom.timelinePath) return;
  const mapRect = dom.timelineContent.getBoundingClientRect();
  if (!mapRect.width || !mapRect.height) return;
  const totalLength = dom.timelinePath.getTotalLength();
  const svgWidth = 1000;
  const svgHeight = 420;
  const isMobile = window.innerWidth < 720;
  const pad = 8;

  document.querySelectorAll('.era-node').forEach(btn => {
    const progress = Number(btn.dataset.progress || 0);
    const point = dom.timelinePath.getPointAtLength(totalLength * progress);
    const px = (point.x / svgWidth) * mapRect.width;
    const py = (point.y / svgHeight) * mapRect.height;
    const btnWidth = btn.offsetWidth || (isMobile ? 112 : 146);
    const btnHeight = btn.offsetHeight || (isMobile ? 48 : 58);
    
    // Position button so marker aligns with path point (marker is fixed at left padding)
    const markerOffsetX = isMobile ? 16 : 22; // 8px left + 8px half-width mobile, 12px left + 10px half-width desktop
    const markerOffsetY = btnHeight / 2;
    
    let left = px - markerOffsetX;
    let top = py - markerOffsetY;
    
    left = Math.max(pad, Math.min(mapRect.width - btnWidth - pad, left));
    top = Math.max(pad, Math.min(mapRect.height - btnHeight - pad, top));
    
    const markerLeft = isMobile ? 8 : 12;
    
    btn.style.left = `${left}px`;
    btn.style.top = `${top}px`;
    btn.style.setProperty('--marker-left', `${markerLeft}px`);
    btn.style.setProperty('--marker-top', `50%`);
  });
  dom.timelineMap.classList.add('ready');
}

function selectEra(eraId, selectFirst = true) {
  const era = ERAS[eraId];
  if (!era) return;
  
  // If the era is locked, don't allow selection
  if (eraId !== 'triassic' && !state.unlockedEras.has(eraId)) {
    return;
  }

  // Stop currently playing narrator audio when switching eras
  if (narratorAudio) {
    narratorAudio.pause();
    narratorAudio = null;
    const btn = document.querySelector('#narratorPlayBtn');
    if (btn) btn.innerHTML = '🔊 Putar Suara';
  }

  state.era = eraId;
  document.body.dataset.era = eraId;
  dom.eraTitle.textContent = era.title;
  dom.eraYears.textContent = era.years;
  dom.eraSubtitle.textContent = era.subtitle;
  dom.eraDescription.textContent = era.description;
  dom.dominanceText.textContent = `${era.dominance}%`;
  dom.dinoStripTitle.textContent = `${era.title} Collection`;
  document.querySelectorAll('.era-node').forEach(btn => btn.classList.toggle('active', btn.dataset.era === eraId));
  updateDominanceBars();
  renderDinoCards();
  initParticles();
  updateEraVideo();
  requestAnimationFrame(layoutTimelineNodes);
  updateAdventureBtnState();
  if (selectFirst) selectDino(era.dinos[0]);
}

function updateLockedEraStyles() {
  document.querySelectorAll('.era-node').forEach(btn => {
    const eraId = btn.dataset.era;
    if (eraId !== 'triassic' && !state.unlockedEras.has(eraId)) {
      btn.classList.add('locked');
    } else {
      btn.classList.remove('locked');
    }
  });
}

function updateAdventureBtnState() {
  document.querySelectorAll('.era-node').forEach(node => {
    const eraId = node.dataset.era;
    const btn = node.querySelector('.era-adventure-btn');
    if (!btn) return;
    
    const eraDinos = ERAS[eraId].dinos;
    const allDiscovered = eraDinos.every(id => state.discovered.has(id));
    
    // Check if the era itself is locked
    const isEraLocked = eraId !== 'triassic' && !state.unlockedEras.has(eraId);
    
    if (isEraLocked) {
      btn.classList.add('locked');
      btn.innerHTML = '🔒';
      btn.title = 'Era Terkunci';
    } else if (allDiscovered) {
      btn.classList.remove('locked');
      btn.innerHTML = '🗺️';
      btn.title = 'Battle Robot (Adventure)';
    } else {
      btn.classList.add('locked');
      btn.innerHTML = '🔒';
      btn.title = `Lengkapi DinoDex ${ERAS[eraId].title} untuk main`;
    }
  });
}

function updateDominanceBars() {
  Object.entries(ERAS).forEach(([id, era]) => {
    const bar = document.querySelector(`#${id}Bar`);
    if (bar) bar.style.height = `${Math.max(era.dominance, 8)}%`;
  });
}

function renderDinoCards() {
  const era = ERAS[state.era];
  dom.dinoCards.innerHTML = era.dinos.map(id => {
    const d = DINOS[id];
    const isDiscovered = state.discovered.has(id);
    const bgStyle = d.bg ? `style="background-image: linear-gradient(rgba(17, 19, 31, 0.4), rgba(17, 19, 31, 0.6)), url('${d.bg}'); background-size: cover; background-position: center;"` : '';
    return `<button class="dino-card ${id === state.dino ? 'active' : ''}" data-dino="${id}" ${bgStyle}>
      <span class="status">${isDiscovered ? 'Opened' : 'New'}</span>
      <span class="emoji">${d.emoji}</span>
      <strong>${d.name}</strong>
      <p>${d.short}</p>
    </button>`;
  }).join('');
  dom.dinoCards.querySelectorAll('[data-dino]').forEach(card => {
    card.addEventListener('click', () => selectDino(card.dataset.dino));
  });
}

function selectDino(dinoId) {
  const dino = DINOS[dinoId];
  if (!dino) return;
  state.dino = dinoId;
  if (dino.era !== state.era) selectEra(dino.era, false);
  state.discovered.add(dinoId);
  checkEraCompletion(dino.era);
  persist();
  dom.dinoName.textContent = dino.name;
  renderDinoCards();
  renderDinoInfo();
  updateDexCount();
  updateCompareOverlay();
  loadModel(dino);
  updateAdventureBtnState();
}

function renderDinoInfo() {
  const d = DINOS[state.dino];
  const era = ERAS[d.era];
  const brief = state.settings.infoMode === 'brief';
  dom.briefModeBtn.classList.toggle('active', brief);
  dom.detailModeBtn.classList.toggle('active', !brief);
  const grid = `<div class="info-grid">
    <div class="info-chip"><span>Era</span><strong>${era.title}</strong></div>
    <div class="info-chip"><span>Jenis</span><strong>${d.diet}</strong></div>
    <div class="info-chip"><span>Habitat</span><strong>${d.habitat}</strong></div>
    <div class="info-chip"><span>Ukuran</span><strong>±${d.length}m panjang</strong></div>
  </div>`;
  if (brief) {
    dom.dinoInfo.innerHTML = `<h3>${d.emoji} ${d.name}</h3>${grid}<p>${d.short}</p><p><strong>Fakta:</strong> ${d.fact}</p>`;
  } else {
    const videoEmbed = d.youtubeId ? `<div class="dino-video-container">
      <h4>📺 Video Edukatif</h4>
      <div class="dino-video-wrapper">
        <iframe 
          src="https://www.youtube.com/embed/${d.youtubeId}?rel=0&modestbranding=1" 
          title="${d.name} Video"
          frameborder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen>
        </iframe>
      </div>
    </div>` : '';
    dom.dinoInfo.innerHTML = `<h3>${d.emoji} ${d.name}</h3>${grid}<p>${d.short}</p><p><strong>Fakta utama:</strong> ${d.fact}</p><ul>${d.details.map(x => `<li>${x}</li>`).join('')}</ul>${videoEmbed}`;
  }
}

function updateDexCount() {
  const total = Object.keys(DINOS).filter(id => DINOS[id].era !== 'extinction').length;
  const opened = [...state.discovered].filter(id => DINOS[id] && DINOS[id].era !== 'extinction').length;
  dom.dexCount.textContent = `${opened} / ${total}`;
}

function checkEraCompletion(eraId) {
  const era = ERAS[eraId];
  const completed = era.dinos.every(id => state.discovered.has(id));
  if (completed && !state.badges.has(era.badge)) {
    state.badges.add(era.badge);
    showToast(`Achievement Unlocked: ${era.badge}`);
  }
}

function showToast(message) {
  const toast = dom.toast;
  toast.textContent = message;
  toast.classList.remove('hidden');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.add('hidden'), 2600);
}

function setupThree() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.8, 6.2);
  renderer = new THREE.WebGLRenderer({ canvas: dom.dinoCanvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 2.6;
  controls.maxDistance = 9;
  controls.target.set(0, 1.1, 0);
  loader = new GLTFLoader();

  const ambient = new THREE.AmbientLight(0xffffff, 1.55);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.width = 1024;
  key.shadow.mapSize.height = 1024;
  scene.add(key);
  const rim = new THREE.PointLight(0xffd48a, 2, 9);
  rim.position.set(-3.5, 2, 2.5);
  scene.add(rim);
  const floor = createFloor();
  scene.add(floor);

  resizeObserver = new ResizeObserver(resizeRenderer);
  resizeObserver.observe(dom.dinoCanvas.parentElement);
  applyGraphicsSettings();
  loadHumanModel();
  animate();
}

function createFloor() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#10131f'; ctx.fillRect(0,0,256,256);
  ctx.strokeStyle = 'rgba(242,211,139,.26)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 32) { ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i,256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0,i); ctx.lineTo(256,i); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  for (let i=0;i<120;i++) ctx.fillRect(Math.random()*256, Math.random()*256, 1, 1);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4,4);
  const mat = new THREE.MeshStandardMaterial({ color: 0x23283b, roughness: .9, metalness: .02, map: texture, flatShading: true });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.75, .08, 64), mat);
  mesh.position.y = -.02;
  mesh.receiveShadow = true;
  return mesh;
}

function resizeRenderer() {
  const parent = dom.dinoCanvas.parentElement;
  const { width, height } = parent.getBoundingClientRect();
  if (!width || !height) return;
  const pixel = state.settings.quality === 'high' ? Math.min(window.devicePixelRatio, 2) : state.settings.quality === 'medium' ? Math.min(window.devicePixelRatio, 1.5) : 1;
  renderer.setPixelRatio(pixel);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function loadModel(dino) {
  dom.loading3d.classList.remove('hidden');
  const path = modelPath(dino.model);
  currentLoadingPath = path;
  
  if (currentModel) {
    scene.remove(currentModel);
    currentModel.traverse?.(obj => {
      if (obj.geometry) obj.geometry.dispose?.();
      if (obj.material) Array.isArray(obj.material) ? obj.material.forEach(m => m.dispose?.()) : obj.material.dispose?.();
    });
    currentModel = null;
  }
  currentMixer = null;
  
  loader.load(path, gltf => {
    if (currentLoadingPath !== path) {
      gltf.scene.traverse?.(obj => {
        if (obj.geometry) obj.geometry.dispose?.();
        if (obj.material) Array.isArray(obj.material) ? obj.material.forEach(m => m.dispose?.()) : obj.material.dispose?.();
      });
      return;
    }
    
    const model = gltf.scene;
    currentModel = normalizeModel(model, dino);
    
    currentModel.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = state.settings.shadows;
        obj.receiveShadow = true;
        if (obj.material) {
          obj.material.roughness = Math.min(obj.material.roughness ?? .8, .9);
          obj.material.metalness = Math.min(obj.material.metalness ?? 0, .05);
        }
      }
    });
    scene.add(currentModel);
    // Measure the ACTUAL rendered height of the dino model in Three.js units
    // (normalizeModel scales by max dimension which is often length, not height)
    const dinoBbox = new THREE.Box3().setFromObject(currentModel);
    currentDinoRenderedHeight = Math.max(dinoBbox.getSize(new THREE.Vector3()).y, 0.01);
    repositionHumanModel(dino);

    if (gltf.animations?.length) {
      // Strip root translation tracks from animations to keep the model in place
      gltf.animations.forEach(clip => {
        clip.tracks = clip.tracks.filter(track => {
          const isRootPosition = track.name.endsWith('.position') && (
            track.name === '.position' ||
            track.name.startsWith('Armature.position') ||
            track.name.startsWith('RootNode.position') ||
            !track.name.includes('/')
          );
          return !isRootPosition;
        });
      });

      // Disable mixer for brachiosaurus and meteor to keep them completely still
      const shouldAnimate = dino.id !== 'brachiosaurus' && 
                            dino.id !== 'meteor' && 
                            !dino.model.includes('brachiosaurus') && 
                            !dino.model.includes('k-pg');

      if (shouldAnimate) {
        currentMixer = new THREE.AnimationMixer(model);
        const action = currentMixer.clipAction(gltf.animations[0]);
        action.play();
      }
    }

    dom.loading3d.classList.add('hidden');
    showToast(`${dino.name} berhasil dibuka di DinoDex`);
  }, undefined, err => {
    console.error(err);
    currentModel = createFallbackModel(dino);
    scene.add(currentModel);
    dom.loading3d.classList.add('hidden');
    showToast('GLB tidak terbaca, memakai fallback procedural model.');
  });
}

function normalizeModel(model, dino) {
  const wrapper = new THREE.Group();

  // 1. Scale first so all bbox calculations are in final scaled space
  const box0 = new THREE.Box3().setFromObject(model);
  const size0 = box0.getSize(new THREE.Vector3());
  const maxDim = Math.max(size0.x, size0.y, size0.z) || 1;
  const target = dino.era === 'extinction' ? 2.6 : 3.1;
  model.scale.setScalar(target / maxDim);

  // 2. Recompute bbox in scaled world space
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());

  // 3. Offset model so:
  //    - horizontal center (X,Z) is at wrapper origin (0,_,0)
  //    - bottom of model sits at y=0 (on top of floor platform)
  model.position.set(-center.x, -box.min.y, -center.z);

  // 4. Add to wrapper. Rotate wrapper (not inner model) so auto-rotate
  //    always pivots around the true geometric centre.
  wrapper.add(model);
  wrapper.rotation.y = -0.35;
  return wrapper;
}

/**
 * Load the human skeleton GLB once at startup.
 * Inner model is normalised so that 1 Three.js unit = the model's VERTICAL (Y) extent.
 * The outer humanModel group is then scaled to the correct Three.js height per dino.
 */
function loadHumanModel() {
  const humanLoader = new GLTFLoader();
  humanLoader.load(
    `${BASE_URL}models/human/human_skeleton.glb`,
    gltf => {
      humanModel = new THREE.Group();
      const inner = gltf.scene;

      // Use Y-axis height (vertical) to normalise – NOT max dimension.
      // This ensures 1 humanModel unit = 1 actual unit of human height.
      const box0 = new THREE.Box3().setFromObject(inner);
      const size0 = box0.getSize(new THREE.Vector3());
      const rawYHeight = size0.y || size0.x || 1; // vertical extent of the raw model
      inner.scale.setScalar(1 / rawYHeight);

      // Recompute after scale to ground and center the model
      const box1 = new THREE.Box3().setFromObject(inner);
      const c1 = box1.getCenter(new THREE.Vector3());
      // Ground: bottom of model at y=0 in humanModel local space
      inner.position.set(-c1.x, -box1.min.y, -c1.z);

      inner.traverse(obj => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });

      humanModel.add(inner);
      humanModel.visible = false;
      scene.add(humanModel);

      if (gltf.animations?.length) {
        humanMixer = new THREE.AnimationMixer(inner);
        const action = humanMixer.clipAction(gltf.animations[0]);
        action.play();
      }

      // Apply correct scale for the currently active dino
      const activeDino = DINOS[state.dino];
      if (activeDino) repositionHumanModel(activeDino);
    },
    undefined,
    err => console.warn('Human skeleton model not found:', err)
  );
}

/**
 * Scale and position the human model to accurately represent 1.7 m height
 * relative to the currently rendered dino model.
 *
 * Key insight: we measure the ACTUAL bounding box Y of the rendered dino wrapper
 * (currentDinoRenderedHeight, in Three.js units) and compare it to the dino's
 * real-world height (dino.height, in metres). That gives an exact unit-to-metre ratio.
 *
 *   unitsPerMetre = currentDinoRenderedHeight / dino.height
 *   humanThreeHeight = 1.7 (m) * unitsPerMetre
 *
 * The inner human model is already normalised so that scale=1 => height=1 Three.js unit,
 * so we just set humanModel.scale.setScalar(humanThreeHeight).
 */
function repositionHumanModel(dino) {
  if (!humanModel) return;

  const dinoRealHeight = dino.height || 1.7; // real-world height in metres
  // Use the measured rendered bbox height, fallback to a sensible estimate
  const renderedHeight = currentDinoRenderedHeight || 3.1;

  // 1 Three.js unit corresponds to this many real-world metres
  const unitsPerMetre = renderedHeight / dinoRealHeight;

  // Human is 1.7 m tall in the real world
  const humanThreeHeight = 1.7 * unitsPerMetre;
  humanModel.scale.setScalar(humanThreeHeight);

  // Position: place human to the right of the dino.
  // Offset from scene centre = half the dino's rendered width + small gap.
  // We use half the dino bbox X (estimated ~60% of Y for most dinos), clamped.
  const dinoHalfWidth = Math.min(renderedHeight * 0.55, 2.0);
  const humanHalfWidth = humanThreeHeight * 0.25;
  const gap = 0.25;
  humanModel.position.set(dinoHalfWidth + humanHalfWidth + gap, 0, 0);
  humanModel.rotation.y = 0; // face forward, independent of dino rotation
  humanModel.visible = state.compare;
}

function createFallbackModel(dino) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#ff8b35'), roughness: .85, flatShading: true });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 10), mat);
  body.scale.set(1.45, .55, .55);
  body.position.y = 1;
  const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 16, 8), mat);
  head.position.set(1.55, 1.25, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.28, 1.6, 10), mat);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-1.65, 1.05, 0);
  group.add(body, head, tail);
  group.traverse(obj => { if (obj.isMesh) obj.castShadow = obj.receiveShadow = true; });
  return group;
}

function animate() {
  animationFrame = requestAnimationFrame(animate);
  const rotDelta = state.settings.quality === 'low' ? 0.004 : 0.006;
  if (currentModel && state.settings.autoRotate) currentModel.rotation.y += rotDelta;
  // Sync human model rotation with dino wrapper
  if (humanModel && state.compare && currentModel && state.settings.autoRotate) {
    humanModel.rotation.y = currentModel.rotation.y;
  }
  if (currentMixer) currentMixer.update(0.016);
  if (humanMixer) humanMixer.update(0.016);
  controls?.update();
  renderer?.render(scene, camera);
  updateParticles();
}

function applyGraphicsSettings() {
  if (!renderer) return;
  renderer.shadowMap.enabled = !!state.settings.shadows;
  resizeRenderer();
  if (currentModel) currentModel.traverse(obj => { if (obj.isMesh) obj.castShadow = !!state.settings.shadows; });
  dom.autoRotateBtn.textContent = `Auto Rotate: ${state.settings.autoRotate ? 'ON' : 'OFF'}`;
  
  dom.qualitySelect.value = state.settings.quality;
  dom.backgroundModeSelect.value = state.settings.backgroundMode;
  dom.particleToggle.checked = state.settings.particles;
  dom.shadowToggle.checked = state.settings.shadows;
  dom.rotateToggle.checked = state.settings.autoRotate;
  dom.infoModeSelect.value = state.settings.infoMode;
  
  if (dom.musicToggle) dom.musicToggle.checked = state.settings.musicEnabled;
  if (dom.musicVolumeSlider) dom.musicVolumeSlider.value = state.settings.musicVolume;
  if (dom.musicSelect) dom.musicSelect.value = state.settings.selectedMusic;
  if (dom.narratorAutoplayToggle) dom.narratorAutoplayToggle.checked = state.settings.narratorAutoplay;
  
  updateMusicVolume();
  if (state.adventureActive) {
    playBgMusic('adventure');
  } else if (dom.startScreen && !dom.startScreen.classList.contains('hidden')) {
    stopBgMusic();
  } else {
    playBgMusic('timeline');
  }
  
  renderDinoInfo();
  initParticles();
  updateEraVideo();
  requestAnimationFrame(layoutTimelineNodes);
  persist();
}

function updateCompareOverlay() {
  const d = DINOS[state.dino];
  dom.compareOverlay.classList.toggle('hidden', !state.compare);
  const relative = Math.max(8, Math.min(100, (d.length / 25) * 100));
  dom.dinoSizeBar.style.width = `${relative}%`;
  dom.dinoSizeLabel.textContent = `${d.name} ±${d.length}m`;

  // Toggle 3D human model visibility
  if (humanModel) {
    humanModel.visible = state.compare;
  }
}

function initParticles() {
  const canvas = dom.particleCanvas;
  if (!canvas) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  const ratio = state.settings.quality === 'low' ? 1 : Math.min(devicePixelRatio, 1.5);
  canvas.width = Math.max(1, rect.width * ratio);
  canvas.height = Math.max(1, rect.height * ratio);
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  particleCtx = canvas.getContext('2d');
  particleCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const cfg = ERAS[state.era].particle;
  const q = state.settings.quality === 'high' ? 1.2 : state.settings.quality === 'medium' ? 1 : .55;
  const count = state.settings.particles ? Math.round(cfg.count * q) : 0;
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * rect.width,
    y: Math.random() * rect.height,
    vx: (Math.random() - .5) * cfg.drift,
    vy: (.2 + Math.random() * .8) * cfg.drift,
    r: Math.random() * cfg.size + .6,
    a: Math.random() * .55 + .2,
    color: cfg.color
  }));
}

function updateParticles() {
  if (!particleCtx) return;
  const canvas = dom.particleCanvas;
  const rect = canvas.parentElement.getBoundingClientRect();
  particleCtx.clearRect(0, 0, rect.width, rect.height);
  if (!state.settings.particles) return;
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y > rect.height + 10) { p.y = -10; p.x = Math.random() * rect.width; }
    if (p.x < -10) p.x = rect.width + 10;
    if (p.x > rect.width + 10) p.x = -10;
    particleCtx.globalAlpha = p.a;
    particleCtx.fillStyle = p.color;
    particleCtx.beginPath();
    particleCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    particleCtx.fill();
  }
  particleCtx.globalAlpha = 1;
}

// Cooldown for dinosaur attack spawning
let lastDinoAttackTime = 0;

let runSfxAudio = null;

function setAdventureState(newState) {
  // Skip full reset if state is not actually changing — prevents frame-index reset
  // from keyboard key-repeat causing the "sliding" bug (no leg animation while moving).
  if (state.adventureState === newState) return;
  state.adventureState = newState;
  
  // Set target speed and current speed immediately if idle to prevent sliding
  if (newState === 'idle') {
    adventureSpeed = 0;
    adventureCurrentSpeed = 0; // Stop immediately!
  } else if (newState === 'run') {
    adventureSpeed = 5; // Pixels per frame
  } else if (newState === 'attack') {
    adventureSpeed = 0; // Standing still during attack duel
  }
  
  // Play run sound loop if state is run
  if (newState === 'run' && introState === 'fight' && !dinoIsDying) {
    if (!runSfxAudio) {
      runSfxAudio = new Audio(`${BASE_URL}audio/Sound Effect/run.mp3`);
      runSfxAudio.loop = true;
      runSfxAudio.volume = 0.45;
      runSfxAudio.play().catch(err => console.warn("Run SFX failed:", err));
    }
  } else {
    if (runSfxAudio) {
      runSfxAudio.pause();
      runSfxAudio = null;
    }
  }
  
  // Handle screen shake for attacking state
  dom.adventureStage?.classList.toggle('shake', newState === 'attack');
  
  // Reset frame timing
  adventureFrameIndex = 0;
  adventureLastFrameTime = 0;
  
  // Immediately update frame image
  updateAdventureFrame();
}

/**
 * Trigger a jump impulse if the dinosaur is currently on the ground.
 */
function triggerJump() {
  if (!isJumping && !dinoIsDying && introState === 'fight') {
    isJumping = true;
    verticalVelocity = jumpInitialVelocity;
    playSfx('jump');
  }
}

/**
 * Calculate the terrain height at a given world X coordinate.
 * Returns a height offset in pixels.
 */
function getTerrainHeight(x) {
  return 0; // Ground is flat and uniform
}

/**
 * Update the Dino sprite frame image based on the current state.
 */
function updateAdventureFrame() {
  if (!dom.adventureDino) return;
  let frameFile = 'Dino1.png';
  
  if (dinoIsDying) {
    frameFile = `dino-lose${dinoLoseFrame + 1}.png`;
  } else if (isJumping) {
    // Peak height of the jump is calculated from: v0^2 / (2 * g)
    const peakHeight = (jumpInitialVelocity * jumpInitialVelocity) / (2 * gravity);
    const ratio = Math.min(1, Math.max(0, dinoY / peakHeight));
    
    if (verticalVelocity >= 0) {
      // Ascending: Dino6 -> Dino7 -> Dino8 -> Dino9
      if (ratio < 0.25) {
        frameFile = 'Dino6.png';
      } else if (ratio < 0.6) {
        frameFile = 'Dino7.png';
      } else if (ratio < 0.9) {
        frameFile = 'Dino8.png';
      } else {
        frameFile = 'Dino9.png';
      }
    } else {
      // Descending: Dino9 -> Dino8 -> Dino7 -> Dino6
      if (ratio >= 0.9) {
        frameFile = 'Dino9.png';
      } else if (ratio >= 0.6) {
        frameFile = 'Dino8.png';
      } else if (ratio >= 0.25) {
        frameFile = 'Dino7.png';
      } else {
        frameFile = 'Dino6.png';
      }
    }
  } else if (state.adventureState === 'idle') {
    frameFile = 'Dino1.png';
  } else if (state.adventureState === 'run') {
    // Alternate between Dino2 and Dino3
    frameFile = adventureFrameIndex === 0 ? 'Dino2.png' : 'Dino3.png';
  } else if (state.adventureState === 'attack') {
    // Alternate between Dino4 and Dino5
    frameFile = adventureFrameIndex === 0 ? 'Dino4.png' : 'Dino5.png';
  }
  
  dom.adventureDino.src = `${BASE_URL}assets/img/dino-sprite/${frameFile}`;
}

/**
 * Animate the enemy Robot frame cycle.
 */
function updateRobotFrame(timestamp) {
  if (!dom.adventureRobot) return;
  let spriteName = 'R-Silence.png';
  
  if (robotState === 'silence') {
    spriteName = 'R-Silence.png';
  } else if (robotState === 'attack') {
    const elapsed = timestamp - robotLastFrameTime;
    if (elapsed > 110) {
      robotFrameIndex++;
      robotLastFrameTime = timestamp;
      
      // Spawn blue-power projectile at frame index 3
      if (robotFrameIndex === 3) {
        spawnRobotProjectile();
      }
      
      if (robotFrameIndex >= 6) {
        robotState = 'silence';
        robotFrameIndex = 0;
      }
    }
    spriteName = `R-Attack${robotFrameIndex + 1}.png`;
  } else if (robotState === 'lose') {
    const elapsed = timestamp - robotLastFrameTime;
    if (elapsed > 150) {
      robotFrameIndex++;
      robotLastFrameTime = timestamp;
      if (robotFrameIndex >= 6) {
        robotFrameIndex = 5; // Lock on final frame
        triggerVictory();
      }
    }
    spriteName = `R-Lose${Math.min(5, robotFrameIndex) + 1}.png`;
  }
  
  dom.adventureRobot.src = `${BASE_URL}assets/img/robot-sprite/${spriteName}`;
}

/**
 * Update HP UI bars and texts.
 */
function updateHealthUI() {
  if (dom.dinoHealthFill) dom.dinoHealthFill.style.width = `${dinoHealth}%`;
  if (dom.dinoHealthText) dom.dinoHealthText.textContent = `Dino: ${dinoHealth}/100`;
  
  if (dom.robotHealthFill) dom.robotHealthFill.style.width = `${robotHealth}%`;
  if (dom.robotHealthText) dom.robotHealthText.textContent = `Robot: ${robotHealth}/100`;
}

/**
 * Trigger damage visual flash overlay.
 */
function showDamageFlash(target) {
  if (target === 'dino') {
    dinoDamageTimer = 240;
    dom.dinoDamage?.classList.remove('hidden');
    dom.adventureDino?.classList.add('taking-damage');
  } else {
    robotDamageTimer = 240;
    dom.robotDamage?.classList.remove('hidden');
    dom.adventureRobot?.classList.add('taking-damage');
  }
}

/**
 * Apply damage to dinosaur and trigger lose state if HP reaches 0.
 */
function damageDino(amount) {
  if (dinoIsDying || introState !== 'fight') return;
  dinoHealth = Math.max(0, dinoHealth - amount);
  updateHealthUI();
  showDamageFlash('dino');
  playSfx('explosion');
  
  if (dinoHealth <= 0) {
    dinoIsDying = true;
    dinoLoseFrame = 0;
    dinoLoseLastTime = performance.now();
    setAdventureState('idle'); // Stop general movement
  }
}

/**
 * Apply damage to Robot and trigger lose state if HP reaches 0.
 */
function damageRobot(amount) {
  if (robotIsDying || introState !== 'fight') return;
  robotHealth = Math.max(0, robotHealth - amount);
  updateHealthUI();
  showDamageFlash('robot');
  playSfx('explosion');
  
  if (robotHealth <= 0) {
    robotIsDying = true;
    robotState = 'lose';
    robotFrameIndex = 0;
    robotLastFrameTime = performance.now();
  }
}

/**
 * Spawns Dino's red-fire projectile.
 */
function spawnDinoProjectile() {
  if (!dom.adventureStage || dinoIsDying) return;
  playSfx('fire-power');
  
  const el = document.createElement('img');
  el.className = 'projectile red-fire';
  el.src = `${BASE_URL}assets/img/dino-sprite/red-fire1.png`;
  dom.adventureStage.appendChild(el);
  
  const willDodge = Math.random() < 0.45;
  if (willDodge && robotState === 'silence' && !robotIsDying) {
    // Tell Robot to dodge shortly after firing
    setTimeout(() => {
      if (introState === 'fight' && !robotIsDying) {
        triggerRobotDodge();
      }
    }, 280);
  }
  
  projectiles.push({
    el: el,
    type: 'red-fire',
    x: dinoX + 70,
    y: dinoY + 32,
    vx: 9,
    frameIndex: 0,
    lastFrameTime: performance.now(),
    state: 'prep' // starts in mouth preparation
  });
}

/**
 * Spawns Robot's blue-power projectile.
 */
function spawnRobotProjectile() {
  if (!dom.adventureStage || robotIsDying || introState !== 'fight') return;
  playSfx('fire-power');
  
  const el = document.createElement('img');
  el.className = 'projectile blue-power';
  el.src = `${BASE_URL}assets/img/robot-sprite/blue-power1.png`;
  dom.adventureStage.appendChild(el);
  
  projectiles.push({
    el: el,
    type: 'blue-power',
    x: robotX - 10,
    y: robotY + 30,
    vx: -9,
    frameIndex: 0,
    lastFrameTime: performance.now(),
    state: 'travel'
  });
}

/**
 * Makes the robot dodge by sliding up and back quickly.
 */
function triggerRobotDodge() {
  if (robotState !== 'silence' || robotIsDying) return;
  robotTargetY = robotBaseY + 65; // Slide up
  robotTargetX = robotBaseX + 60; // Slide back
  robotDodgeTimer = 750; // stay high for 750ms
  playSfx('jump');
}

/**
 * Trigger defeat / game-over overlay screen.
 */
function triggerGameOver() {
  // If either ending already triggered, don't overwrite — first-to-fire wins.
  if (introState === 'game-over' || introState === 'victory') return;
  introState = 'game-over';
  playSfx('death');
  
  if (dom.endingTitle) {
    dom.endingTitle.textContent = 'Game Over';
    dom.endingTitle.style.background = 'linear-gradient(135deg, #ff4d5e, #ff8b35)';
    dom.endingTitle.style.webkitBackgroundClip = 'text';
  }
  if (dom.endingSubtitle) dom.endingSubtitle.textContent = 'Dinosaur kamu kehabisan nyawa!';
  dom.adventureEndingOverlay?.classList.remove('hidden');
}

/**
 * Trigger victory / robot explosion ending screen.
 */
function triggerVictory() {
  // If either ending already triggered, don't overwrite — first-to-fire wins.
  if (introState === 'victory' || introState === 'game-over') return;
  introState = 'victory';
  playSfx('death');
  
  if (dom.endingTitle) {
    dom.endingTitle.textContent = 'Victory!';
    dom.endingTitle.style.background = 'linear-gradient(135deg, #64d388, #f6d15b)';
    dom.endingTitle.style.webkitBackgroundClip = 'text';
  }
  if (dom.endingSubtitle) dom.endingSubtitle.textContent = 'Kamu berhasil menghancurkan Robot!';
  dom.adventureEndingOverlay?.classList.remove('hidden');

  // Lock progression: Unlock next era in the timeline
  const idx = eraOrder.indexOf(state.era);
  if (idx >= 0 && idx < eraOrder.length - 1) {
    const nextEra = eraOrder[idx + 1];
    if (!state.unlockedEras.has(nextEra)) {
      state.unlockedEras.add(nextEra);
      persist();
      updateLockedEraStyles();
      showToast(`🏆 Selamat! Era ${ERAS[nextEra].title} berhasil dibuka!`);
      
      // Queue autoplay for this newly unlocked era when returning to the timeline
      state.eraToAutoplay = nextEra;
    }
  }
}

function preloadAdventureAssets() {
  const preloader = [];
  for (let i = 1; i <= 9; i++) {
    preloader.push(`${BASE_URL}assets/img/dino-sprite/Dino${i}.png`);
  }
  for (let i = 1; i <= 6; i++) {
    preloader.push(`${BASE_URL}assets/img/dino-sprite/dino-lose${i}.png`);
    preloader.push(`${BASE_URL}assets/img/robot-sprite/R-Attack${i}.png`);
    preloader.push(`${BASE_URL}assets/img/robot-sprite/R-Lose${i}.png`);
  }
  for (let i = 1; i <= 8; i++) {
    preloader.push(`${BASE_URL}assets/img/dino-sprite/red-fire${i}.png`);
  }
  preloader.push(`${BASE_URL}assets/img/robot-sprite/R-Silence.png`);
  for (let i = 1; i <= 4; i++) {
    preloader.push(`${BASE_URL}assets/img/robot-sprite/blue-power${i}.png`);
    preloader.push(`${BASE_URL}assets/img/damage/damage${i}.png`);
  }
  
  preloader.forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

/**
 * Open the fullscreen 2D Dino Adventure page.
 */
function openAdventure() {
  // Cancel any running animation loop FIRST to prevent multiple loops stacking up
  if (adventureAnimFrameId) {
    cancelAnimationFrame(adventureAnimFrameId);
    adventureAnimFrameId = null;
  }
  state.adventureActive = true;
  playBgMusic('adventure');
  dom.adventureScreen?.classList.remove('hidden');
  
  // Clean up any remaining visual elements
  dom.adventureStage?.querySelectorAll('.projectile').forEach(el => el.remove());

  // Reset physics states
  isJumping = false;
  dinoY = 0;
  verticalVelocity = 0;
  
  // Reset Combat / Battle states
  introState = 'dino-walk';
  dinoX = -120; // start off-screen left
  dinoHealth = 100;
  robotHealth = 100;
  dinoIsDying = false;
  robotIsDying = false;
  projectiles = [];
  
  dinoDamageTimer = 0;
  robotDamageTimer = 0;
  dinoLoseFrame = 0;
  dinoLoseLastTime = 0;
  robotLoseFrame = 0;
  robotLoseLastTime = 0;

  robotState = 'silence';
  robotFrameIndex = 0;
  robotLastFrameTime = 0;
  robotFloatOffset = 0;
  robotX = 0;
  robotY = robotBaseY;
  robotTargetX = 0;
  robotTargetY = robotBaseY;
  robotDodgeTimer = 0;
  robotNextAttackTime = 0;

  // Reset adventure animation timing variables to prevent speed glitch on restart
  adventureBgPos = 0;
  adventureSpeed = 0;
  adventureCurrentSpeed = 0;
  adventureFrameIndex = 0;
  adventureLastFrameTime = 0;
  lastDinoAttackTime = 0;

  // Signal the loop to re-init all timestamps on first frame
  isFirstAdventureFrame = true;
  
  // Position Dino initially
  if (dom.adventureDino) {
    dom.adventureDino.style.left = `${dinoX}px`;
    dom.adventureDino.style.transform = '';
    dom.adventureDino.classList.remove('taking-damage');
  }
  if (dom.adventureRobot) {
    dom.adventureRobot.classList.remove('taking-damage');
  }

  // Set health UI
  updateHealthUI();
  
  // Hide overlays/combat UI initially
  dom.adventureRobot?.classList.add('hidden');
  dom.dinoHealthBar?.classList.add('hidden');
  dom.robotHealthBar?.classList.add('hidden');
  dom.dinoDamage?.classList.add('hidden');
  dom.robotDamage?.classList.add('hidden');
  dom.adventureEndingOverlay?.classList.add('hidden');
  
  // Set initial movement state to walk Dino in
  setAdventureState('run');
  
  // Start the render loop - use requestAnimationFrame callback to get actual timestamp
  adventureAnimFrameId = requestAnimationFrame(updateAdventureLoop);
}

/**
 * Close the 2D Dino Adventure page and return to the main dashboard.
 */
function closeAdventure() {
  state.adventureActive = false;
  playBgMusic('timeline');
  dom.adventureScreen?.classList.add('hidden');
  
  // Stop run SFX loop
  if (runSfxAudio) {
    runSfxAudio.pause();
    runSfxAudio = null;
  }
  
  // Cancel frame updates
  if (adventureAnimFrameId) {
    cancelAnimationFrame(adventureAnimFrameId);
    adventureAnimFrameId = null;
  }

  // Clean up styles
  if (dom.adventureDino) {
    dom.adventureDino.style.transform = '';
    dom.adventureDino.style.left = '';
  }
  if (dom.adventureRobot) {
    dom.adventureRobot.style.transform = '';
    dom.adventureRobot.style.left = '';
    dom.adventureRobot.classList.add('hidden');
  }
  
  dom.dinoHealthBar?.classList.add('hidden');
  dom.robotHealthBar?.classList.add('hidden');
  dom.dinoDamage?.classList.add('hidden');
  dom.robotDamage?.classList.add('hidden');
  dom.adventureEndingOverlay?.classList.add('hidden');

  // Remove dynamic elements
  dom.adventureStage?.querySelectorAll('.projectile').forEach(el => el.remove());

  // Check if we need to autoplay a newly unlocked era
  if (state.eraToAutoplay) {
    const newEra = state.eraToAutoplay;
    state.eraToAutoplay = null;
    
    // Switch to the newly unlocked era
    selectEra(newEra);
    
    // Auto play its narrator if enabled
    if (state.settings.narratorAutoplay) {
      setTimeout(() => {
        toggleNarrator(true);
      }, 600);
    }
  }
}

/**
 * Infinite loop for updating the 2D adventure game/animation.
 * Animates the background scroll and switches sprite frames.
 */
function updateAdventureLoop(timestamp) {
  if (!state.adventureActive) return;

  // On the very first frame after openAdventure(), seed all timing vars with the real timestamp
  // This prevents the huge elapsed-time delta that causes everything to run at max speed.
  if (isFirstAdventureFrame) {
    isFirstAdventureFrame = false;
    adventureLastFrameTime = timestamp;
    robotLastFrameTime = timestamp;
    dinoLoseLastTime = timestamp;
    robotLoseLastTime = timestamp;
    lastDinoAttackTime = 0; // keep at 0 so first attack window works
  }

  // Add floating vertical oscillation when Robot is alive
  robotFloatOffset += 0.05;
  const hoverY = robotY + (!robotIsDying ? Math.sin(robotFloatOffset) * 5 : 0);

  // 1. Physics update for jumping
  if (isJumping) {
    verticalVelocity -= gravity;
    dinoY += verticalVelocity;
    if (dinoY <= 0) {
      dinoY = 0;
      isJumping = false;
      verticalVelocity = 0;
      updateAdventureFrame();
    }
  }

  // Update damage flash timers
  if (dinoDamageTimer > 0) {
    dinoDamageTimer -= 16;
    if (dinoDamageTimer <= 0) {
      dom.dinoDamage?.classList.add('hidden');
      dom.adventureDino?.classList.remove('taking-damage');
    } else {
      const frame = 4 - Math.floor(dinoDamageTimer / 60);
      if (dom.dinoDamage) {
        dom.dinoDamage.src = `${BASE_URL}assets/img/damage/damage${Math.min(4, Math.max(1, frame))}.png`;
        dom.dinoDamage.style.left = `${dinoX + 10}px`;
        dom.dinoDamage.style.transform = `translate3d(0, ${-dinoY}px, 0)`;
      }
    }
  }
  if (robotDamageTimer > 0) {
    robotDamageTimer -= 16;
    if (robotDamageTimer <= 0) {
      dom.robotDamage?.classList.add('hidden');
      dom.adventureRobot?.classList.remove('taking-damage');
    } else {
      const frame = 4 - Math.floor(robotDamageTimer / 60);
      if (dom.robotDamage) {
        dom.robotDamage.src = `${BASE_URL}assets/img/damage/damage${Math.min(4, Math.max(1, frame))}.png`;
        dom.robotDamage.style.left = `${robotX + 10}px`;
        dom.robotDamage.style.transform = `translate3d(0, ${-hoverY}px, 0)`;
      }
    }
  }

  // Update Dino death frame
  if (dinoIsDying) {
    const elapsed = timestamp - dinoLoseLastTime;
    if (elapsed > 150) {
      dinoLoseFrame++;
      dinoLoseLastTime = timestamp;
      if (dinoLoseFrame >= 6) {
        dinoLoseFrame = 5; // Lock on final frame
        triggerGameOver();
      }
      updateAdventureFrame();
    }
  }

  // Calculate coordinates and stage properties
  const stageWidth = dom.adventureStage ? dom.adventureStage.clientWidth : 800;

  // 1.4 Combat Cinematic Intro Scripting
  if (introState === 'dino-walk') {
    const targetDinoX = stageWidth * 0.15;
    dinoX += 1.2; // Walk in slower
    adventureSpeed = 2.4; // Scroll slower
    if (dinoX >= targetDinoX) {
      dinoX = targetDinoX;
      setAdventureState('idle');
      introState = 'robot-enter';
      
      // Spawn robot off-screen right
      robotX = stageWidth + 100;
      robotBaseX = stageWidth * 0.7;
      robotTargetX = robotBaseX;
      robotTargetY = robotBaseY;
      robotY = robotBaseY;
      dom.adventureRobot?.classList.remove('hidden');
    }
  } else if (introState === 'robot-enter') {
    adventureSpeed = 0;
    robotX -= 1.5; // Slow down robot entry further
    if (robotX <= robotBaseX) {
      robotX = robotBaseX;
      introState = 'fight';
      
      // Show HP UI
      dom.dinoHealthBar?.classList.remove('hidden');
      dom.robotHealthBar?.classList.remove('hidden');
      
      robotNextAttackTime = timestamp + 1500; // Fire first attack in 1.5s
    }
  } else if (introState === 'fight') {
    adventureSpeed = state.adventureState === 'run' ? 5 : 0;
    
    // Auto-attack for Robot AI
    if (timestamp > robotNextAttackTime && robotState === 'silence' && !robotIsDying && !dinoIsDying) {
      robotState = 'attack';
      robotFrameIndex = 0;
      robotLastFrameTime = timestamp;
      robotNextAttackTime = timestamp + robotAttackCooldown + Math.random() * 1500;
    }
  } else {
    adventureSpeed = 0;
  }

  // Move backgrounds
  if (adventureSpeed > 0) {
    adventureCurrentSpeed += (adventureSpeed - adventureCurrentSpeed) * 0.08;
  } else {
    adventureCurrentSpeed += (0 - adventureCurrentSpeed) * 0.2;
    if (Math.abs(adventureCurrentSpeed) < 0.1) adventureCurrentSpeed = 0;
  }
  adventureBgPos -= adventureCurrentSpeed;
  if (dom.adventureBg) {
    dom.adventureBg.style.backgroundPositionX = `${adventureBgPos}px`;
  }

  // Update Robot Dodging timer & base target position interpolation
  if (robotDodgeTimer > 0) {
    robotDodgeTimer -= 16;
    if (robotDodgeTimer <= 0) {
      robotTargetX = robotBaseX;
      robotTargetY = robotBaseY;
    }
  }
  robotX += (robotTargetX - robotX) * 0.1;
  robotY += (robotTargetY - robotY) * 0.1;

  // Position characters in DOM
  if (dom.adventureDino) {
    dom.adventureDino.style.left = `${dinoX}px`;
  }
  if (dom.adventureRobot) {
    dom.adventureRobot.style.left = `${robotX}px`;
    // scaleX(1) makes the robot face left (reversed to match image)
    dom.adventureRobot.style.transform = `translate3d(0, ${-hoverY}px, 0) scaleX(1)`;
  }

  // Update HP bars positions
  if (dom.dinoHealthBar && !dom.dinoHealthBar.classList.contains('hidden')) {
    dom.dinoHealthBar.style.left = `${dinoX}px`;
    dom.dinoHealthBar.style.transform = `translate3d(0, ${-(dinoY + 105)}px, 0)`;
  }
  if (dom.robotHealthBar && !dom.robotHealthBar.classList.contains('hidden')) {
    dom.robotHealthBar.style.left = `${robotX}px`;
    dom.robotHealthBar.style.transform = `translate3d(0, ${-(hoverY + 80)}px, 0)`;
  }

  // 1.5 Projectiles Update
  for (let i = 0; i < projectiles.length; i++) {
    const p = projectiles[i];
    const elapsed = timestamp - p.lastFrameTime;
    
    if (p.type === 'red-fire') {
      if (p.state === 'prep') {
        p.x = dinoX + 70;
        p.y = dinoY + 32;
        if (elapsed > 80) {
          p.frameIndex++;
          p.lastFrameTime = timestamp;
          if (p.frameIndex >= 3) {
            p.state = 'travel';
          }
        }
      } else if (p.state === 'travel') {
        p.x += p.vx;
        if (elapsed > 80) {
          // Cycle frames 4 to 6 (index 3 to 5)
          p.frameIndex = 3 + ((p.frameIndex - 3 + 1) % 3);
          p.lastFrameTime = timestamp;
        }
        
        // Check collision with Robot
        const robotCenter = robotX + 45;
        if (p.x >= robotCenter - 30 && p.x <= robotCenter + 10) {
          if (hoverY > robotBaseY + 20) {
            p.state = 'miss';
            p.frameIndex = 5; // red-fire6
          } else {
            p.state = 'hit';
            p.frameIndex = 6; // red-fire7 (explosion)
            p.lastFrameTime = timestamp;
            damageRobot(15);
          }
        }
        
        if (p.x > stageWidth + 100) {
          p.el.remove();
          projectiles.splice(i, 1);
          i--;
          continue;
        }
      } else if (p.state === 'miss') {
        p.x += p.vx;
        p.frameIndex = 5;
        if (p.x > stageWidth + 100) {
          p.el.remove();
          projectiles.splice(i, 1);
          i--;
          continue;
        }
      } else if (p.state === 'hit') {
        if (elapsed > 80) {
          p.frameIndex++;
          p.lastFrameTime = timestamp;
          if (p.frameIndex >= 8) {
            p.el.remove();
            projectiles.splice(i, 1);
            i--;
            continue;
          }
        }
      }
      
      p.el.src = `${BASE_URL}assets/img/dino-sprite/red-fire${p.frameIndex + 1}.png`;
      p.el.style.left = `${p.x}px`;
      p.el.style.transform = `translate3d(0, ${-p.y}px, 0)`;
      
    } else if (p.type === 'blue-power') {
      if (p.state === 'travel') {
        p.x += p.vx;
        if (elapsed > 100) {
          p.frameIndex = (p.frameIndex + 1) % 3;
          p.lastFrameTime = timestamp;
        }
        
        // Check collision with Dino
        const dinoCenter = dinoX + 45;
        if (p.x <= dinoCenter + 30 && p.x >= dinoCenter - 10) {
          if (dinoY > 40) {
            p.state = 'miss';
            p.frameIndex = 2; // blue-power3
          } else {
            p.state = 'hit';
            p.frameIndex = 3; // blue-power4 (explosion)
            p.lastFrameTime = timestamp;
            damageDino(20);
          }
        }
        
        if (p.x < -100) {
          p.el.remove();
          projectiles.splice(i, 1);
          i--;
          continue;
        }
      } else if (p.state === 'miss') {
        p.x += p.vx;
        p.frameIndex = 2;
        if (p.x < -100) {
          p.el.remove();
          projectiles.splice(i, 1);
          i--;
          continue;
        }
      } else if (p.state === 'hit') {
        p.frameIndex = 3;
        if (elapsed > 150) {
          p.el.remove();
          projectiles.splice(i, 1);
          i--;
          continue;
        }
      }
      
      p.el.src = `${BASE_URL}assets/img/robot-sprite/blue-power${p.frameIndex + 1}.png`;
      p.el.style.left = `${p.x}px`;
      // No scaleX flip - sprite naturally faces left (toward dino)
      p.el.style.transform = `translate3d(0, ${-p.y}px, 0)`;
    }
  }

  // Update enemy Robot frame cycles
  updateRobotFrame(timestamp);

  // 3. Apply breathing effect (squash & stretch) when idle on the ground
  let scaleX = 1;
  let scaleY = 1;
  if (state.adventureState === 'idle' && !isJumping && !dinoIsDying) {
    const breatheTime = timestamp * 0.005;
    scaleY = 1 + 0.03 * Math.sin(breatheTime);
    scaleX = 1 - 0.015 * Math.sin(breatheTime);
  }

  // Update Dino transforms
  if (dom.adventureDino) {
    let angle = 0;
    if (isJumping) {
      angle = -verticalVelocity * 0.02;
    } else if (state.adventureState === 'run') {
      angle = 0.04;
    } else if (state.adventureState === 'attack') {
      angle = 0.06;
    }
    
    // Running step bobbing
    let stepBob = 0;
    if (!isJumping && !dinoIsDying) {
      if (state.adventureState === 'run') {
        stepBob = Math.abs(Math.sin(timestamp * 0.015)) * 4;
      } else if (state.adventureState === 'attack') {
        stepBob = Math.abs(Math.sin(timestamp * 0.025)) * 2;
      }
    }
    
    const visualY = dinoY + stepBob;
    dom.adventureDino.style.transform = `translate3d(0, ${-visualY}px, 0) rotate(${angle}rad) scale(${scaleX}, ${scaleY})`;
  }
  
  // 5. Dino Sprite frame cycle timer
  if (dinoIsDying) {
    // handled above
  } else if (isJumping) {
    updateAdventureFrame();
  } else if (state.adventureState !== 'idle') {
    const elapsed = timestamp - adventureLastFrameTime;
    if (elapsed > 110) {
      adventureFrameIndex = (adventureFrameIndex + 1) % 2;
      updateAdventureFrame();
      adventureLastFrameTime = timestamp;
    }
  } else {
    updateAdventureFrame();
  }
  
  adventureAnimFrameId = requestAnimationFrame(updateAdventureLoop);
}

function openSettings() { dom.settingsModal.showModal(); }
function openDex() { renderDex(); dom.dexModal.showModal(); }
function openHelp() { dom.helpModal.showModal(); }
function openDev() { dom.devModal.showModal(); }

function renderDex() {
  const ids = Object.keys(DINOS);
  dom.dexGrid.innerHTML = ids.map(id => {
    const d = DINOS[id];
    const opened = state.discovered.has(id);
    return `<button class="dex-item ${opened ? '' : 'locked'}" data-dino="${id}" ${opened ? '' : 'disabled'}>
      <strong>${opened ? `${d.emoji} ${d.name}` : '??? Locked'}</strong>
      <span>${opened ? `${ERAS[d.era].title} • ${d.diet}<br>${d.short}` : 'Buka dengan memilih objek ini pada timeline.'}</span>
    </button>`;
  }).join('');
  dom.dexGrid.querySelectorAll('[data-dino]').forEach(btn => btn.addEventListener('click', () => {
    dom.dexModal.close();
    selectDino(btn.dataset.dino);
  }));
}

function openQuiz() {
  const era = ERAS[state.era];
  const qs = QUIZ[state.era] || [];
  dom.quizTitle.textContent = `${era.title} Quiz`;
  dom.quizBody.innerHTML = qs.map((item, idx) => `<div class="quiz-question" data-idx="${idx}">
    <strong>${idx + 1}. ${item.q}</strong>
    <div class="quiz-options">${item.options.map((opt, i) => `<button type="button" data-q="${idx}" data-i="${i}">${opt}</button>`).join('')}</div>
    <p class="quiz-result hidden"></p>
  </div>`).join('');
  dom.quizBody.querySelectorAll('.quiz-options button').forEach(btn => btn.addEventListener('click', handleQuizAnswer));
  dom.quizModal.showModal();
}

function handleQuizAnswer(event) {
  const btn = event.currentTarget;
  const qIndex = Number(btn.dataset.q);
  const answer = Number(btn.dataset.i);
  const item = QUIZ[state.era][qIndex];
  const wrap = btn.closest('.quiz-question');
  wrap.querySelectorAll('button').forEach(option => {
    option.disabled = true;
    const optIndex = Number(option.dataset.i);
    option.classList.toggle('correct', optIndex === item.answer);
    option.classList.toggle('wrong', optIndex === answer && answer !== item.answer);
  });
  const result = wrap.querySelector('.quiz-result');
  result.classList.remove('hidden');
  result.textContent = answer === item.answer ? `Benar. ${item.explain}` : `Belum tepat. ${item.explain}`;
  if (answer === item.answer) {
    const badge = `${ERAS[state.era].title} Quiz Badge`;
    if (!state.badges.has(badge)) {
      state.badges.add(badge);
      persist();
      showToast(`Achievement Unlocked: ${badge}`);
    }
  }
}

function nextEra(step = 1) {
  const index = eraOrder.indexOf(state.era);
  const next = eraOrder[(index + step + eraOrder.length) % eraOrder.length];
  if (next !== 'triassic' && !state.unlockedEras.has(next)) {
    showToast(`🔒 Era berikutnya (${ERAS[next].title}) masih terkunci!`);
    return;
  }
  selectEra(next);
}

function nextDino(step = 1) {
  const list = ERAS[state.era].dinos;
  const index = list.indexOf(state.dino);
  selectDino(list[(index + step + list.length) % list.length]);
}

function setupEvents() {
  document.querySelector('#narratorPlayBtn')?.addEventListener('click', () => toggleNarrator());
  dom.closeAdventureBtn?.addEventListener('click', closeAdventure);

  dom.restartAdventureBtn?.addEventListener('click', () => {
    openAdventure();
  });
  dom.exitAdventureBtn?.addEventListener('click', () => {
    closeAdventure();
  });

  // Mobile Controls pointer down/up for Maju (Run)
  dom.mobileMajuBtn?.addEventListener('pointerdown', e => {
    e.preventDefault();
    setAdventureState('run');
  });
  dom.mobileMajuBtn?.addEventListener('pointerup', e => {
    e.preventDefault();
    setAdventureState('idle');
  });
  dom.mobileMajuBtn?.addEventListener('pointerleave', () => setAdventureState('idle'));

  // Mobile Controls pointer down for Lompat (Jump)
  dom.mobileLompatBtn?.addEventListener('pointerdown', e => {
    e.preventDefault();
    triggerJump();
  });

  // Mobile Controls pointer down/up for Serang (Attack)
  dom.mobileSerangBtn?.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (introState === 'fight' && !dinoIsDying && !robotIsDying) {
      const now = performance.now();
      if (now - lastDinoAttackTime > 900) {
        lastDinoAttackTime = now;
        setAdventureState('attack');
        spawnDinoProjectile();
      }
    } else {
      setAdventureState('attack');
    }
  });
  dom.mobileSerangBtn?.addEventListener('pointerup', e => {
    e.preventDefault();
    setAdventureState('idle');
  });
  dom.mobileSerangBtn?.addEventListener('pointerleave', () => setAdventureState('idle'));

  dom.startBtn.addEventListener('click', () => {
    dom.startScreen.classList.add('hidden');
    updateEraVideo();
    // Play background music
    playBgMusic('timeline');
    // Auto play Triassic narrator on first landing if enabled
    if (state.settings.narratorAutoplay) {
      setTimeout(() => {
        toggleNarrator(true);
      }, 500);
    }
  });
  dom.howBtn.addEventListener('click', openHelp);
  dom.devBtn.addEventListener('click', openDev);
  
  document.querySelectorAll('.era-node').forEach(node => node.addEventListener('click', (event) => {
    const eraId = node.dataset.era;
    
    // Handle clicking the nested adventure maps button
    if (event.target.closest('.era-adventure-btn')) {
      if (eraId !== 'triassic' && !state.unlockedEras.has(eraId)) {
        showToast(`🔒 Era ini masih terkunci!`);
        return;
      }
      const eraDinos = ERAS[eraId].dinos;
      const allDiscovered = eraDinos.every(id => state.discovered.has(id));
      if (!allDiscovered) {
        showToast(`🔒 Lengkapi DinoDex untuk Era ${ERAS[eraId].title} terlebih dahulu untuk menantang Robot!`);
        return;
      }
      selectEra(eraId, false); // Switch to the era without replacing current dino selection
      openAdventure();
      return;
    }
    
    if (eraId !== 'triassic' && !state.unlockedEras.has(eraId)) {
      const idx = eraOrder.indexOf(eraId);
      const prevEra = eraOrder[idx - 1];
      const prevEraTitle = ERAS[prevEra]?.title || 'sebelumnya';
      showToast(`🔒 Era ${ERAS[eraId].title} terkunci! Kalahkan robot di Era ${prevEraTitle} untuk membukanya.`);
      return;
    }
    selectEra(eraId);
  }));
  dom.nextEraBtn.addEventListener('click', () => nextEra(1));
  dom.prevDinoBtn.addEventListener('click', () => nextDino(-1));
  dom.nextDinoBtn.addEventListener('click', () => nextDino(1));
  dom.compareBtn.addEventListener('click', () => { state.compare = !state.compare; updateCompareOverlay(); });
  dom.autoRotateBtn.addEventListener('click', () => { state.settings.autoRotate = !state.settings.autoRotate; applyGraphicsSettings(); });
  dom.settingsBtn.addEventListener('click', openSettings);
  dom.quizBtn.addEventListener('click', openQuiz);
  dom.dinoDexBtn.addEventListener('click', openDex);
  dom.briefModeBtn.addEventListener('click', () => { state.settings.infoMode = 'brief'; applyGraphicsSettings(); });
  dom.detailModeBtn.addEventListener('click', () => { state.settings.infoMode = 'detail'; applyGraphicsSettings(); });

  dom.qualitySelect.addEventListener('change', e => { state.settings.quality = e.target.value; applyGraphicsSettings(); });
  dom.backgroundModeSelect.addEventListener('change', e => { state.settings.backgroundMode = e.target.value; applyGraphicsSettings(); });
  dom.particleToggle.addEventListener('change', e => { state.settings.particles = e.target.checked; applyGraphicsSettings(); });
  dom.shadowToggle.addEventListener('change', e => { state.settings.shadows = e.target.checked; applyGraphicsSettings(); });
  dom.rotateToggle.addEventListener('change', e => { state.settings.autoRotate = e.target.checked; applyGraphicsSettings(); });
  dom.infoModeSelect.addEventListener('change', e => { state.settings.infoMode = e.target.value; applyGraphicsSettings(); });
  dom.musicToggle?.addEventListener('change', e => { state.settings.musicEnabled = e.target.checked; applyGraphicsSettings(); });
  dom.musicVolumeSlider?.addEventListener('input', e => { state.settings.musicVolume = parseFloat(e.target.value); updateMusicVolume(); persist(); });
  dom.musicSelect?.addEventListener('change', e => { state.settings.selectedMusic = e.target.value; applyGraphicsSettings(); });
  dom.narratorAutoplayToggle?.addEventListener('change', e => { state.settings.narratorAutoplay = e.target.checked; applyGraphicsSettings(); });
  dom.resetProgressBtn.addEventListener('click', () => {
    state.discovered.clear();
    state.badges.clear();
    state.unlockedEras = new Set(['triassic']);
    persist();
    updateLockedEraStyles();
    selectEra('triassic');
    renderDinoCards();
    renderDex();
    updateDexCount();
    showToast('Progress DinoDex dan Era berhasil direset.');
  });
  dom.backToStartBtn.addEventListener('click', () => {
    dom.settingsModal.close();
    dom.startScreen.classList.remove('hidden');
    // Stop narrator audio
    if (narratorAudio) {
      narratorAudio.pause();
      narratorAudio = null;
      const btn = document.querySelector('#narratorPlayBtn');
      if (btn) btn.innerHTML = '🔊 Putar Suara';
    }
    // Stop background music
    stopBgMusic();
  });

  document.querySelectorAll('.mobile-dock [data-action]').forEach(btn => btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action === 'dex') openDex();
    if (action === 'quiz') openQuiz();
    if (action === 'settings') openSettings();
    if (action === 'compare') { state.compare = !state.compare; updateCompareOverlay(); }
  }));

  window.addEventListener('resize', () => { resizeRenderer(); initParticles(); layoutTimelineNodes(); });
  prefersReducedMotion?.addEventListener?.('change', updateEraVideo);
  
  window.addEventListener('keydown', event => {
    if (event.target?.matches?.('input, select, textarea')) return;
    
    // Keydown handlers for 2D Adventure Mode
    if (state.adventureActive) {
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        if (introState === 'fight' && !dinoIsDying && !robotIsDying) {
          if (state.adventureState !== 'run' && state.adventureState !== 'attack') {
            setAdventureState('run');
          }
        }
      }
      if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') {
        event.preventDefault();
        triggerJump();
      }
      if (event.key === ' ' || event.key.toLowerCase() === 'f') {
        event.preventDefault(); // Prevent browser space scrolling
        if (state.adventureState !== 'attack') {
          if (introState === 'fight' && !dinoIsDying && !robotIsDying) {
            const now = performance.now();
            if (now - lastDinoAttackTime > 900) {
              lastDinoAttackTime = now;
              setAdventureState('attack');
              spawnDinoProjectile();
            }
          } else {
            setAdventureState('attack');
          }
        }
      }
      return;
    }

    // Keydown handlers for 3D Timeline Dashboard
    if (event.key >= '1' && event.key <= '4') selectEra(eraOrder[Number(event.key)-1]);
    if (event.key === 'ArrowRight') nextEra(1);
    if (event.key === 'ArrowLeft') nextEra(-1);
    if (event.key.toLowerCase() === 'd') openDex();
    if (event.key.toLowerCase() === 'q') openQuiz();
    if (event.key.toLowerCase() === 's') openSettings();
    if (event.key.toLowerCase() === 'c') { state.compare = !state.compare; updateCompareOverlay(); }
  });

  window.addEventListener('keyup', event => {
    if (!state.adventureActive) return;
    
    if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
      if (state.adventureState === 'run') {
        setAdventureState('idle');
      }
    }
    if (event.key === ' ' || event.key.toLowerCase() === 'f') {
      if (state.adventureState === 'attack') {
        setAdventureState('idle');
      }
    }
  });
}

function boot() {
  setupThree();
  setupEvents();
  updateLockedEraStyles();
  applyGraphicsSettings();
  selectEra(state.era);
  updateDexCount();
  preloadAdventureAssets();
  requestAnimationFrame(layoutTimelineNodes);
  showToast('Simulasi aktif: timeline interaktif + 3D viewer.');
}

boot();
