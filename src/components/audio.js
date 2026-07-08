let BASE_URL = './';
let dom = {};
let state = {};

export let narratorAudio = null;
export let musicAudio = null;
export let currentPlayingMusicType = null; // 'timeline' or 'adventure'
export let runSfxAudio = null;

export function initAudio(baseUrl, domElements, gameState) {
  BASE_URL = baseUrl;
  dom = domElements;
  state = gameState;
}

export function toggleNarrator(forcePlay = false) {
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

export function playBgMusic(type = 'timeline') {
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

export function stopBgMusic() {
  if (musicAudio) {
    musicAudio.pause();
    musicAudio = null;
  }
  currentPlayingMusicType = null;
}

export function updateMusicVolume() {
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

export function playSfx(name) {
  const sfxUrl = `${BASE_URL}audio/Sound Effect/${name}.mp3`;
  const audio = new Audio(sfxUrl);
  audio.volume = 0.5;
  audio.play().catch(err => console.warn(`SFX play failed for ${name}:`, err));
  return audio;
}

export function stopNarrator() {
  if (narratorAudio) {
    narratorAudio.pause();
    narratorAudio = null;
    const btn = document.querySelector('#narratorPlayBtn');
    if (btn) btn.innerHTML = '🔊 Putar Suara';
  }
}


// Getters and setters for variables that main.js might need to read/modify
export function getNarratorAudio() { return narratorAudio; }
export function setNarratorAudio(val) { narratorAudio = val; }
export function getMusicAudio() { return musicAudio; }
export function setMusicAudio(val) { musicAudio = val; }
export function getRunSfxAudio() { return runSfxAudio; }
export function setRunSfxAudio(val) { runSfxAudio = val; }
