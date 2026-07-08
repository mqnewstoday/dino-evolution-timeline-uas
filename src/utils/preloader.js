let BASE_URL = './';
let dom = {};

export function initPreloader(baseUrl, domElements) {
  BASE_URL = baseUrl;
  dom = domElements;
}

export function preloadAdventureAssets(silent = false) {
  return new Promise((resolve) => {
    const images = [];
    const audios = [];
    
    // 1. Collect all images to preload
    for (let i = 1; i <= 9; i++) {
      images.push(`${BASE_URL}assets/img/dino-sprite/Dino${i}.webp`);
    }
    for (let i = 1; i <= 6; i++) {
      images.push(`${BASE_URL}assets/img/dino-sprite/dino-lose${i}.webp`);
      images.push(`${BASE_URL}assets/img/robot-sprite/R-Attack${i}.webp`);
      images.push(`${BASE_URL}assets/img/robot-sprite/R-Lose${i}.webp`);
    }
    for (let i = 1; i <= 8; i++) {
      images.push(`${BASE_URL}assets/img/dino-sprite/red-fire${i}.webp`);
    }
    images.push(`${BASE_URL}assets/img/robot-sprite/R-Silence.webp`);
    for (let i = 1; i <= 4; i++) {
      images.push(`${BASE_URL}assets/img/robot-sprite/blue-power${i}.webp`);
      images.push(`${BASE_URL}assets/img/damage/damage${i}.webp`);
    }
    // Preload background WebP
    images.push(`${BASE_URL}assets/img/latar-belakang/latarbelakang.webp`);
    
    // 2. Collect audio to preload
    audios.push(`${BASE_URL}audio/Music/music-for-adventure.mp3`);
    audios.push(`${BASE_URL}audio/Sound Effect/fire-power.mp3`);
    audios.push(`${BASE_URL}audio/Sound Effect/explosion.mp3`);
    audios.push(`${BASE_URL}audio/Sound Effect/jump.mp3`);
    audios.push(`${BASE_URL}audio/Sound Effect/death.mp3`);

    const total = images.length + audios.length;
    let loaded = 0;

    function updateProgress(itemName) {
      loaded++;
      const percent = Math.min(100, Math.floor((loaded / total) * 100));
      
      if (!silent) {
        if (dom.loaderProgressFill) {
          dom.loaderProgressFill.style.width = `${percent}%`;
        }
        if (dom.loaderStatusText) {
          dom.loaderStatusText.textContent = `Memuat ${itemName} (${percent}%)`;
        }
      }

      if (loaded >= total) {
        if (!silent) {
          setTimeout(() => {
            dom.adventureLoader?.classList.add('fade-out');
            resolve();
          }, 300);
        } else {
          resolve();
        }
      }
    }

    // Initialize UI status
    if (!silent) {
      if (dom.adventureLoader) {
        dom.adventureLoader.classList.remove('fade-out');
        dom.adventureLoader.style.display = 'flex'; // Ensure visible
      }
      if (dom.loaderProgressFill) dom.loaderProgressFill.style.width = '0%';
      if (dom.loaderStatusText) dom.loaderStatusText.textContent = 'Memulai pemuatan... (0%)';
    }

    // Start loading images
    images.forEach(src => {
      const img = new Image();
      const filename = src.substring(src.lastIndexOf('/') + 1);
      img.onload = () => updateProgress(filename);
      img.onerror = () => updateProgress(filename); // avoid getting stuck if an image fails
      img.src = src;
    });

    // Start loading audio
    audios.forEach(src => {
      const audio = new Audio();
      const filename = src.substring(src.lastIndexOf('/') + 1);
      audio.oncanplaythrough = () => {
        // Only trigger once
        audio.oncanplaythrough = null;
        updateProgress(filename);
      };
      audio.onerror = () => updateProgress(filename); // avoid getting stuck if audio fails
      audio.src = src;
      audio.load();
    });
  });
}
