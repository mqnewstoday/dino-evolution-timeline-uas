import { preloadAdventureAssets } from '../utils/preloader.js';
import { playBgMusic, stopBgMusic, playSfx, getRunSfxAudio, setRunSfxAudio } from './audio.js';

let BASE_URL = './';
let dom = {};
let state = {};
let eraOrder = [];
let ERAS = {};
let selectEraFn = null;
let persistFn = null;
let updateLockedEraStylesFn = null;
let showToastFn = null;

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

let cachedStageWidth = 800; // set once in openAdventure, safe from clientWidth=0 on mobile

let projectiles = []; // array of active projectile objects

let dinoDamageTimer = 0;
let robotDamageTimer = 0;

let dinoLoseFrame = 0;
let dinoLoseLastTime = 0;
let robotLoseFrame = 0;
let robotLoseLastTime = 0;

// Flag to re-initialize timing variables on the first frame after openAdventure()
let isFirstAdventureFrame = false;

// Adventure animation variables
let adventureBgPos = 0;
let adventureSpeed = 0;
let adventureCurrentSpeed = 0;
let adventureFrameIndex = 0;
let adventureLastFrameTime = 0;
let lastDinoAttackTime = 0;
let adventureAnimFrameId = null;
let bgImageRatio = 4.0; // Dynamic aspect ratio of background image

// ── Virtual resolution constants ──────────────────────────────────────────
const VIRTUAL_W = 800;
const VIRTUAL_H = 450;

/** Scale the adventure stage to fill the available viewport space. */
function scaleStage() {
  if (!dom.adventureStage) return;

  const wrapper = document.getElementById('adventureControlsWrapper');
  const isMobile = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  // On mobile, controls bar sits at bottom — subtract its height from available space
  const ctrlH = (isMobile && wrapper) ? (wrapper.offsetHeight || 80) : 0;
  const availW = window.innerWidth;
  const availH = window.innerHeight - ctrlH;

  const scale = Math.min(availW / VIRTUAL_W, availH / VIRTUAL_H);

  // Center the scaled stage within the available area
  const scaledW = VIRTUAL_W * scale;
  const scaledH = VIRTUAL_H * scale;
  const offsetX = (availW - scaledW) / 2;
  const offsetY = (availH - scaledH) / 2;

  dom.adventureStage.style.left = `${offsetX}px`;
  dom.adventureStage.style.top  = `${offsetY}px`;
  dom.adventureStage.style.transform = `scale(${scale})`;

  cachedStageWidth = VIRTUAL_W;
}

export function initAdventure(baseUrl, domElements, gameState, erasOrder, gameEras, selectEra, persist, updateLockedEraStyles, showToast) {
  BASE_URL = baseUrl;
  dom = domElements;
  state = gameState;
  eraOrder = erasOrder;
  ERAS = gameEras;
  selectEraFn = selectEra;
  persistFn = persist;
  updateLockedEraStylesFn = updateLockedEraStyles;
  showToastFn = showToast;
  
  // Load background image to find its natural aspect ratio dynamically
  const bgImg = new Image();
  bgImg.src = `${baseUrl}assets/img/latar-belakang/latarbelakang.webp`;
  bgImg.onload = () => {
    if (bgImg.naturalHeight > 0) {
      bgImageRatio = bgImg.naturalWidth / bgImg.naturalHeight;
    }
  };

  // Rescale on every window resize
  window.addEventListener('resize', scaleStage);
  
  // Setup adventure stage specific event listeners
  setupAdventureEvents();
}

function setAdventureState(newState) {
  state.adventureState = newState;
  
  // Manage run BGM / SFX
  if (newState === 'run') {
    let runSfx = getRunSfxAudio();
    if (!runSfx) {
      runSfx = new Audio(`${BASE_URL}audio/Sound Effect/run.mp3`);
      runSfx.loop = true;
      runSfx.volume = 0.45;
      runSfx.play().catch(err => console.warn("Run SFX failed:", err));
      setRunSfxAudio(runSfx);
    }
  } else {
    let runSfx = getRunSfxAudio();
    if (runSfx) {
      runSfx.pause();
      setRunSfxAudio(null);
    }
  }
}

function triggerJump() {
  if (isJumping || dinoIsDying || introState !== 'fight') return;
  isJumping = true;
  verticalVelocity = jumpInitialVelocity;
  playSfx('jump');
}

// Terrain is flat — characters sit on ground via CSS bottom %
function getTerrainHeight() { return 0; }

function updateAdventureFrame() {
  if (!dom.adventureDino) return;
  let frameFile = 'Dino1.webp';
  
  if (dinoIsDying) {
    frameFile = `dino-lose${dinoLoseFrame + 1}.webp`;
  } else if (dinoDamageTimer > 0) {
    frameFile = 'dino-lose1.webp'; // Hit reaction frame!
  } else if (isJumping) {
    const peakHeight = (jumpInitialVelocity * jumpInitialVelocity) / (2 * gravity);
    const ratio = Math.min(1, Math.max(0, dinoY / peakHeight));
    
    if (verticalVelocity >= 0) {
      if (ratio < 0.25) {
        frameFile = 'Dino6.webp';
      } else if (ratio < 0.6) {
        frameFile = 'Dino7.webp';
      } else if (ratio < 0.9) {
        frameFile = 'Dino8.webp';
      } else {
        frameFile = 'Dino9.webp';
      }
    } else {
      if (ratio >= 0.9) {
        frameFile = 'Dino9.webp';
      } else if (ratio >= 0.6) {
        frameFile = 'Dino8.webp';
      } else if (ratio >= 0.25) {
        frameFile = 'Dino7.webp';
      } else {
        frameFile = 'Dino6.webp';
      }
    }
  } else if (state.adventureState === 'idle') {
    frameFile = 'Dino1.webp';
  } else if (state.adventureState === 'run') {
    frameFile = adventureFrameIndex === 0 ? 'Dino2.webp' : 'Dino3.webp';
  } else if (state.adventureState === 'attack') {
    frameFile = adventureFrameIndex === 0 ? 'Dino4.webp' : 'Dino5.webp';
  }
  
  dom.adventureDino.src = `${BASE_URL}assets/img/dino-sprite/${frameFile}`;
}

function updateRobotFrame(timestamp) {
  if (!dom.adventureRobot) return;
  let spriteName = 'R-Silence.webp';
  
  if (robotState === 'lose') {
    const elapsed = timestamp - robotLastFrameTime;
    if (elapsed > 150) {
      robotFrameIndex++;
      robotLastFrameTime = timestamp;
      if (robotFrameIndex >= 6) {
        robotFrameIndex = 5;
        triggerVictory();
      }
    }
    spriteName = `R-Lose${Math.min(5, robotFrameIndex) + 1}.webp`;
  } else if (robotDamageTimer > 0 && !robotIsDying) {
    spriteName = 'R-Attack5.webp'; // Hit reaction frame!
  } else if (robotState === 'silence') {
    spriteName = 'R-Silence.webp';
  } else if (robotState === 'attack') {
    const elapsed = timestamp - robotLastFrameTime;
    if (elapsed > 110) {
      robotFrameIndex++;
      robotLastFrameTime = timestamp;
      
      if (robotFrameIndex === 3) {
        spawnRobotProjectile();
      }
      
      if (robotFrameIndex >= 6) {
        robotState = 'silence';
        robotFrameIndex = 0;
      }
    }
    spriteName = `R-Attack${robotFrameIndex + 1}.webp`;
  }
  
  dom.adventureRobot.src = `${BASE_URL}assets/img/robot-sprite/${spriteName}`;
}

function updateHealthUI() {
  if (dom.dinoHealthFill) dom.dinoHealthFill.style.width = `${dinoHealth}%`;
  if (dom.dinoHealthText) dom.dinoHealthText.textContent = `Dino: ${dinoHealth}/100`;
  
  if (dom.robotHealthFill) dom.robotHealthFill.style.width = `${robotHealth}%`;
  if (dom.robotHealthText) dom.robotHealthText.textContent = `Robot: ${robotHealth}/100`;
}

function showDamageFlash(target) {
  if (target === 'dino') {
    dinoDamageTimer = 240;
    if (dom.dinoDamage) {
      dom.dinoDamage.style.left = `${dinoX + 38}px`;
      dom.dinoDamage.style.bottom = `calc(13% + ${dinoY + 15}px)`;
      dom.dinoDamage.classList.remove('hidden');
    }
    dom.adventureDino?.classList.add('taking-damage');
  } else {
    robotDamageTimer = 240;
    if (dom.robotDamage) {
      dom.robotDamage.style.left = `${robotX + 29}px`;
      const currentFloat = robotFloatOffset;
      const hoverY = robotY + (!robotIsDying ? Math.sin(currentFloat) * 5 : 0);
      dom.robotDamage.style.bottom = `calc(13% + ${hoverY + 15}px)`;
      dom.robotDamage.classList.remove('hidden');
    }
    dom.adventureRobot?.classList.add('taking-damage');
  }
}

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
    setAdventureState('idle');
  }
}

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

function spawnDinoProjectile() {
  if (!dom.adventureStage || dinoIsDying) return;
  playSfx('fire-power');
  
  const el = document.createElement('img');
  el.className = 'projectile red-fire';
  el.src = `${BASE_URL}assets/img/dino-sprite/red-fire1.webp`;
  dom.adventureStage.appendChild(el);
  
  const willDodge = Math.random() < 0.45;
  if (willDodge && robotState === 'silence' && !robotIsDying) {
    setTimeout(() => {
      if (introState === 'fight' && !robotIsDying) {
        triggerRobotDodge();
      }
    }, 280);
  }
  
  projectiles.push({
    el: el,
    type: 'red-fire',
    x: dinoX + 38,
    y: dinoY + 38,
    vx: 9,
    frameIndex: 0,
    lastFrameTime: performance.now(),
    state: 'prep'
  });
}

function spawnRobotProjectile() {
  if (!dom.adventureStage || robotIsDying || introState !== 'fight') return;
  playSfx('fire-power');
  
  const el = document.createElement('img');
  el.className = 'projectile blue-power';
  el.src = `${BASE_URL}assets/img/robot-sprite/blue-power1.webp`;
  dom.adventureStage.appendChild(el);
  
  const currentFloat = robotFloatOffset;
  const hoverY = robotY + (!robotIsDying ? Math.sin(currentFloat) * 5 : 0);
  projectiles.push({
    el: el,
    type: 'blue-power',
    x: robotX + 29,
    y: hoverY + 29,
    vx: -9,
    frameIndex: 0,
    lastFrameTime: performance.now(),
    state: 'travel'
  });
}

function triggerRobotDodge() {
  if (robotState !== 'silence' || robotIsDying) return;
  robotTargetY = robotBaseY + 65;
  robotTargetX = robotBaseX + 60;
  robotDodgeTimer = 750;
  playSfx('jump');
}

function triggerGameOver() {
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

function triggerVictory() {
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

  const idx = eraOrder.indexOf(state.era);
  if (idx >= 0 && idx < eraOrder.length - 1) {
    const nextEra = eraOrder[idx + 1];
    if (!state.unlockedEras.has(nextEra)) {
      state.unlockedEras.add(nextEra);
      persistFn();
      updateLockedEraStylesFn();
      showToastFn(`🏆 Selamat! Era ${ERAS[nextEra].title} berhasil dibuka!`);
      state.eraToAutoplay = nextEra;
    }
  }
}

export async function openAdventure() {
  if (adventureAnimFrameId) {
    cancelAnimationFrame(adventureAnimFrameId);
    adventureAnimFrameId = null;
  }
  state.adventureActive = true;
  
  dom.adventureScreen?.classList.remove('hidden');
  dom.adventureStage?.querySelectorAll('.projectile').forEach(el => el.remove());

  isJumping = false;
  dinoY = 0;
  verticalVelocity = 0;
  
  introState = 'dino-walk';
  dinoX = -120;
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

  // Will be set properly after screen is visible (see below)
  cachedStageWidth = 800;

  const stageWidth = cachedStageWidth;
  robotX = stageWidth + 100;
  robotBaseX = stageWidth * 0.7;
  robotTargetX = robotBaseX;
  robotTargetY = robotBaseY;
  robotY = robotBaseY;

  adventureBgPos = 0;
  adventureSpeed = 0;
  adventureCurrentSpeed = 0;
  adventureFrameIndex = 0;
  adventureLastFrameTime = 0;
  lastDinoAttackTime = 0;

  isFirstAdventureFrame = true;
  
  if (dom.adventureDino) {
    dom.adventureDino.style.left = `${dinoX}px`;
    dom.adventureDino.style.transform = '';
    dom.adventureDino.classList.remove('taking-damage');
  }
  if (dom.adventureRobot) {
    dom.adventureRobot.style.left = `${robotX}px`;
    dom.adventureRobot.classList.remove('taking-damage');
    dom.adventureRobot.classList.remove('hidden'); // Show immediately!
  }

  updateHealthUI();
  
  dom.dinoHealthBar?.classList.add('hidden');
  dom.robotHealthBar?.classList.add('hidden');
  dom.dinoDamage?.classList.add('hidden');
  dom.robotDamage?.classList.add('hidden');
  dom.adventureEndingOverlay?.classList.add('hidden');
  
  setAdventureState('run');
  
  if (dom.adventureLoader) {
    dom.adventureLoader.classList.remove('fade-out');
    dom.adventureLoader.style.display = 'flex';
  }
  
  await preloadAdventureAssets();
  
  playBgMusic('adventure');
  
  setTimeout(() => {
    if (dom.adventureLoader) {
      dom.adventureLoader.style.display = 'none';
    }
    // Scale stage to fill the screen correctly
    scaleStage();
    // cachedStageWidth is always VIRTUAL_W after scale
    cachedStageWidth = VIRTUAL_W;
    robotX = cachedStageWidth + 100;
    robotBaseX = cachedStageWidth * 0.7;
    robotTargetX = robotBaseX;
  }, 400);

  // Initial scale before assets finish loading
  scaleStage();

  adventureAnimFrameId = requestAnimationFrame(updateAdventureLoop);
}

export function closeAdventure() {
  state.adventureActive = false;
  playBgMusic('timeline');
  dom.adventureScreen?.classList.add('hidden');
  
  const runSfx = getRunSfxAudio();
  if (runSfx) {
    runSfx.pause();
    setRunSfxAudio(null);
  }
  
  if (adventureAnimFrameId) {
    cancelAnimationFrame(adventureAnimFrameId);
    adventureAnimFrameId = null;
  }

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

  dom.adventureStage?.querySelectorAll('.projectile').forEach(el => el.remove());

  if (state.eraToAutoplay) {
    const newEra = state.eraToAutoplay;
    state.eraToAutoplay = null;
    selectEraFn(newEra);
  }
}

function updateAdventureLoop(timestamp) {
  if (!state.adventureActive) return;

  if (isFirstAdventureFrame) {
    isFirstAdventureFrame = false;
    adventureLastFrameTime = timestamp;
    robotLastFrameTime = timestamp;
    dinoLoseLastTime = timestamp;
    robotLoseLastTime = timestamp;
    lastDinoAttackTime = 0;
  }

  robotFloatOffset += 0.05;
  const hoverY = robotY + (!robotIsDying ? Math.sin(robotFloatOffset) * 5 : 0);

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

  if (dinoDamageTimer > 0) {
    dinoDamageTimer -= 16;
    updateAdventureFrame();
    if (dinoDamageTimer <= 0) {
      dom.dinoDamage?.classList.add('hidden');
      dom.adventureDino?.classList.remove('taking-damage');
      updateAdventureFrame();
    } else {
      const frame = 4 - Math.floor(dinoDamageTimer / 60);
      if (dom.dinoDamage) {
        dom.dinoDamage.src = `${BASE_URL}assets/img/damage/damage${Math.min(4, Math.max(1, frame))}.webp`;
        dom.dinoDamage.style.left = `${dinoX + 10}px`;
        dom.dinoDamage.style.transform = `translate3d(0, ${-dinoY}px, 0)`;
      }
    }
  }
  if (robotDamageTimer > 0) {
    robotDamageTimer -= 16;
    updateRobotFrame(timestamp);
    if (robotDamageTimer <= 0) {
      dom.robotDamage?.classList.add('hidden');
      dom.adventureRobot?.classList.remove('taking-damage');
      updateRobotFrame(timestamp);
    } else {
      const frame = 4 - Math.floor(robotDamageTimer / 60);
      if (dom.robotDamage) {
        dom.robotDamage.src = `${BASE_URL}assets/img/damage/damage${Math.min(4, Math.max(1, frame))}.webp`;
        dom.robotDamage.style.left = `${robotX + 10}px`;
        dom.robotDamage.style.transform = `translate3d(0, ${-hoverY}px, 0)`;
      }
    }
  }

  if (dinoIsDying) {
    const elapsed = timestamp - dinoLoseLastTime;
    if (elapsed > 150) {
      dinoLoseFrame++;
      dinoLoseLastTime = timestamp;
      if (dinoLoseFrame >= 6) {
        dinoLoseFrame = 5;
        triggerGameOver();
      }
      updateAdventureFrame();
    }
  }

  const stageWidth = cachedStageWidth > 0 ? cachedStageWidth : 800;

  if (introState === 'dino-walk') {
    const targetDinoX = stageWidth * 0.15;
    if (dinoX < targetDinoX) {
      dinoX += 1.2;
    }
    const robotBaseXval = stageWidth * 0.7;
    if (robotX > robotBaseXval) {
      robotX -= 1.6;
    }
    adventureSpeed = 2.4;
    if (dinoX >= targetDinoX && robotX <= robotBaseXval) {
      dinoX = targetDinoX;
      robotX = robotBaseXval;
      setAdventureState('idle');
      introState = 'fight';
      
      dom.dinoHealthBar?.classList.remove('hidden');
      dom.robotHealthBar?.classList.remove('hidden');
      
      robotNextAttackTime = timestamp + 1500;
    }
  } else if (introState === 'fight') {
    adventureSpeed = state.adventureState === 'run' ? 5 : 0;
    
    if (timestamp > robotNextAttackTime && robotState === 'silence' && !robotIsDying && !dinoIsDying) {
      robotState = 'attack';
      robotFrameIndex = 0;
      robotLastFrameTime = timestamp;
      robotNextAttackTime = timestamp + robotAttackCooldown + Math.random() * 1500;
    }
  }

  if (adventureSpeed > 0) {
    adventureCurrentSpeed += (adventureSpeed - adventureCurrentSpeed) * 0.08;
  } else {
    adventureCurrentSpeed += (0 - adventureCurrentSpeed) * 0.2;
    if (Math.abs(adventureCurrentSpeed) < 0.1) adventureCurrentSpeed = 0;
  }
  adventureBgPos -= adventureCurrentSpeed;
  // Dynamic background tile width based on stage rendered height and image aspect ratio
  // Since background height in CSS is 100%, the tile height is stageHeight.
  const stageHeight = VIRTUAL_H;
  const tileWidth = stageHeight * bgImageRatio;

  // Seamless infinite scroll: keep bgPos in range [-tileWidth, 0]
  if (adventureBgPos < -tileWidth) {
    adventureBgPos += tileWidth;
  } else if (adventureBgPos > 0) {
    adventureBgPos = 0;
  }
  if (dom.adventureBg) {
    dom.adventureBg.style.transform = `translate3d(${adventureBgPos}px, 0, 0)`;
  }

  if (robotDodgeTimer > 0) {
    robotDodgeTimer -= 16;
    if (robotDodgeTimer <= 0) {
      robotTargetX = robotBaseX;
      robotTargetY = robotBaseY;
    }
  }

  if (introState === 'fight' && !robotIsDying) {
    robotX += (robotTargetX - robotX) * 0.1;
    robotY += (robotTargetY - robotY) * 0.1;
  }

  if (dom.adventureDino) {
    dom.adventureDino.style.left = `${dinoX}px`;
    dom.adventureDino.style.transform = `translate3d(0, ${-dinoY}px, 0)`;
  }
  if (dom.adventureRobot) {
    dom.adventureRobot.style.left = `${robotX}px`;
    dom.adventureRobot.style.transform = `translate3d(0, ${-hoverY}px, 0)`;
  }

  const elapsed = timestamp - adventureLastFrameTime;
  if (!dinoIsDying) {
    if (isJumping) {
      updateAdventureFrame();
    } else if (state.adventureState !== 'idle') {
      if (elapsed > 110) {
        adventureFrameIndex = 1 - adventureFrameIndex;
        adventureLastFrameTime = timestamp;
        updateAdventureFrame();
      }
    } else {
      updateAdventureFrame();
    }
  }

  for (let i = 0; i < projectiles.length; i++) {
    const p = projectiles[i];
    const elapsed = timestamp - p.lastFrameTime;
    
    if (p.type === 'red-fire') {
      if (p.state === 'prep') {
        p.x = dinoX + 38;
        p.y = dinoY + 38;
        if (elapsed > 180) {
          p.state = 'travel';
          p.vx = 9;
        }
      } else if (p.state === 'travel') {
        p.x += p.vx;
        if (elapsed > 80) {
          p.frameIndex = (p.frameIndex + 1) % 4;
          p.lastFrameTime = timestamp;
        }
        
        const robotCenter = robotX + 29;
        if (p.x >= robotCenter - 25 && p.x <= robotCenter + 25) {
          const robotCenterY = hoverY + 29;
          if (p.y >= robotCenterY - 30 && p.y <= robotCenterY + 30) {
            p.state = 'hit';
            p.frameIndex = 4;
            p.lastFrameTime = timestamp;
            damageRobot(20);
          }
        }
        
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
      
      p.el.src = `${BASE_URL}assets/img/dino-sprite/red-fire${p.frameIndex + 1}.webp`;
      p.el.style.left = `${p.x}px`;
      p.el.style.transform = `translate3d(0, ${-p.y}px, 0)`;
      
    } else if (p.type === 'blue-power') {
      if (p.state === 'travel') {
        p.x += p.vx;
        if (elapsed > 100) {
          p.frameIndex = (p.frameIndex + 1) % 3;
          p.lastFrameTime = timestamp;
        }
        
        const dinoCenter = dinoX + 38;
        if (p.x <= dinoCenter + 25 && p.x >= dinoCenter - 25) {
          if (dinoY > 40) {
            p.state = 'miss';
            p.frameIndex = 2;
          } else {
            p.state = 'hit';
            p.frameIndex = 3;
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
      
      p.el.src = `${BASE_URL}assets/img/robot-sprite/blue-power${p.frameIndex + 1}.webp`;
      p.el.style.left = `${p.x}px`;
      p.el.style.transform = `translate3d(0, ${-p.y}px, 0)`;
    }
  }

  updateRobotFrame(timestamp);

  let scaleX = 1;
  let scaleY = 1;
  if (state.adventureState === 'idle' && !isJumping && !dinoIsDying) {
    const breatheTime = timestamp * 0.005;
    scaleY = 1 + 0.03 * Math.sin(breatheTime);
    scaleX = 1 - 0.015 * Math.sin(breatheTime);
  }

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

  if (dom.adventureDino) {
    dom.adventureDino.style.transform = `translate3d(0, ${-visualY}px, 0) rotate(${angle}rad) scale(${scaleX}, ${scaleY})`;
  }

  // Update HP bars positions right above character heads
  if (dom.dinoHealthBar && !dom.dinoHealthBar.classList.contains('hidden')) {
    dom.dinoHealthBar.style.left = `${dinoX}px`;
    dom.dinoHealthBar.style.transform = `translate3d(0, ${-(dinoY + 105)}px, 0)`;
  }
  if (dom.robotHealthBar && !dom.robotHealthBar.classList.contains('hidden')) {
    dom.robotHealthBar.style.left = `${robotX}px`;
    dom.robotHealthBar.style.transform = `translate3d(0, ${-(hoverY + 80)}px, 0)`;
  }

  adventureAnimFrameId = requestAnimationFrame(updateAdventureLoop);
}

// Event handlers
function setupAdventureEvents() {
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
    if (introState === 'fight' && !dinoIsDying && !robotIsDying) {
      setAdventureState('run');
    }
  });
  dom.mobileMajuBtn?.addEventListener('pointerup', e => {
    e.preventDefault();
    if (introState === 'fight' && state.adventureState === 'run') {
      setAdventureState('idle');
    }
  });
  dom.mobileMajuBtn?.addEventListener('pointerleave', () => {
    if (introState === 'fight' && state.adventureState === 'run') {
      setAdventureState('idle');
    }
  });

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
    }
  });
  dom.mobileSerangBtn?.addEventListener('pointerup', e => {
    e.preventDefault();
    if (introState === 'fight' && state.adventureState === 'attack') {
      setAdventureState('idle');
    }
  });
}

export function handleAdventureKeyDown(event) {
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
    event.preventDefault();
    if (state.adventureState !== 'attack') {
      if (introState === 'fight' && !dinoIsDying && !robotIsDying) {
        const now = performance.now();
        if (now - lastDinoAttackTime > 900) {
          lastDinoAttackTime = now;
          setAdventureState('attack');
          spawnDinoProjectile();
        }
      }
    }
  }
}

export function handleAdventureKeyUp(event) {
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
    if (introState === 'fight' && state.adventureState === 'run') {
      setAdventureState('idle');
    }
  }
  if (event.key === ' ' || event.key.toLowerCase() === 'f') {
    if (introState === 'fight' && state.adventureState === 'attack') {
      setAdventureState('idle');
    }
  }
}
