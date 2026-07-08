import './styles.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { initPreloader, preloadAdventureAssets } from './utils/preloader.js';
import { initAudio, toggleNarrator, playBgMusic, stopBgMusic, updateMusicVolume, playSfx, stopNarrator } from './components/audio.js';
import { initUiModals, openSettings, openDex, openHelp, openDev, openQuiz, renderDex } from './components/uiModals.js';
import { initThreeViewer, setupThree, loadDinoModel, tickThreeViewer, applyThreeGraphicsSettings, setHumanVisible, updateHumanPosition, resizeThreeRenderer } from './components/threeViewer.js';
import { initAdventure, openAdventure, closeAdventure, handleAdventureKeyDown, handleAdventureKeyUp } from './components/adventure.js';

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
  adventureLoader: document.querySelector('#adventureLoader'),
  loaderProgressFill: document.querySelector('#loaderProgressFill'),
  loaderStatusText: document.querySelector('#loaderStatusText'),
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

initPreloader(BASE_URL, dom);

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

initAudio(BASE_URL, dom, state);
initUiModals(dom, state, DINOS, ERAS, QUIZ, selectDino, persist, showToast);
initThreeViewer(BASE_URL, dom, state, showToast, DINOS);
initAdventure(BASE_URL, dom, state, eraOrder, ERAS, selectEra, persist, updateLockedEraStyles, showToast);

let particleCtx, particles = [];
let animationFrame;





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
  stopNarrator();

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
  loadDinoModel(dino);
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

function resizeRenderer() {
  resizeThreeRenderer();
}

function animate() {
  animationFrame = requestAnimationFrame(animate);
  const rotDelta = state.settings.quality === 'low' ? 0.004 : 0.006;
  tickThreeViewer(rotDelta, state.settings.autoRotate, state.compare);
  updateParticles();
}

function applyGraphicsSettings() {
  applyThreeGraphicsSettings();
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
  setHumanVisible(state.compare);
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
    stopNarrator();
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
      handleAdventureKeyDown(event);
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
    handleAdventureKeyUp(event);
  });
}

function boot() {
  try {
    setupThree();
  } catch (err) {
    console.warn("Three.js/WebGL initialization failed:", err);
  }

  setupEvents();
  updateLockedEraStyles();

  try {
    applyGraphicsSettings();
  } catch (err) {
    console.warn("Failed to apply graphics settings:", err);
  }

  try {
    selectEra(state.era);
  } catch (err) {
    console.warn("Failed to select initial era:", err);
  }

  updateDexCount();
  preloadAdventureAssets(true);
  requestAnimationFrame(layoutTimelineNodes);

  try {
    animate();
  } catch (err) {
    console.warn("Animate loop failed:", err);
  }

  showToast('Simulasi aktif: timeline interaktif + 3D viewer.');
}

boot();
