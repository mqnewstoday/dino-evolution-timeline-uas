let dom = {};
let state = {};
let DINOS = {};
let ERAS = {};
let QUIZ = {};
let selectDinoFn = null;
let persistFn = null;
let showToastFn = null;

export function initUiModals(domElements, gameState, gameDinos, gameEras, gameQuiz, selectDino, persist, showToast) {
  dom = domElements;
  state = gameState;
  DINOS = gameDinos;
  ERAS = gameEras;
  QUIZ = gameQuiz;
  selectDinoFn = selectDino;
  persistFn = persist;
  showToastFn = showToast;

  // Cleanup iframes and reset tabs on close
  if (dom.devModal) {
    dom.devModal.addEventListener('close', () => {
      const vidContainer = dom.devModal.querySelector('#devVideoContainer');
      const pdfContainer = dom.devModal.querySelector('#devPdfContainer');
      if (vidContainer) vidContainer.innerHTML = '';
      if (pdfContainer) pdfContainer.innerHTML = '';

      // Reset to first tab (video tab) on close
      const parent = dom.devModal.querySelector('.dev-right-column');
      if (parent) {
        parent.querySelectorAll('.media-tab-headers .tab-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.target === 'video-tab');
        });
        parent.querySelectorAll('.media-tab-content .tab-pane').forEach(pane => {
          pane.classList.toggle('active', pane.id === 'video-tab');
        });
      }
    });
  }
}

export function openSettings() { dom.settingsModal.showModal(); }
export function openDex() { renderDex(); dom.dexModal.showModal(); }
export function openHelp() { dom.helpModal.showModal(); }

export function openDev() {
  // Inject YouTube Video
  const vidContainer = dom.devModal.querySelector('#devVideoContainer');
  if (vidContainer && !vidContainer.querySelector('iframe')) {
    vidContainer.innerHTML = `<iframe src="https://www.youtube.com/embed/vUq9wKymG1Q" title="Video Demo Dino Evolution Timeline" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  }

  // Inject Google Drive PDF Preview
  const pdfContainer = dom.devModal.querySelector('#devPdfContainer');
  if (pdfContainer && !pdfContainer.querySelector('iframe')) {
    pdfContainer.innerHTML = `<iframe src="https://drive.google.com/file/d/1KrWxK57T8GLfoluV_KKz6KO7yPqTu_ka/preview" title="Artikel Ilmiah Dino Evolution Timeline" allow="autoplay"></iframe>`;
  }

  // Bind tab switcher clicks
  const tabBtns = dom.devModal.querySelectorAll('.media-tab-headers .tab-btn');
  tabBtns.forEach(btn => {
    btn.removeEventListener('click', handleTabClick);
    btn.addEventListener('click', handleTabClick);
  });

  dom.devModal.showModal();
}

function handleTabClick(e) {
  const btn = e.currentTarget;
  const targetId = btn.dataset.target;
  const parent = btn.closest('.dev-right-column');

  // Deactivate all tabs
  parent.querySelectorAll('.media-tab-headers .tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Switch content panel
  parent.querySelectorAll('.media-tab-content .tab-pane').forEach(pane => pane.classList.remove('active'));
  parent.querySelector(`#${targetId}`)?.classList.add('active');
}

export function renderDex() {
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
    selectDinoFn(btn.dataset.dino);
  }));
}

export function openQuiz() {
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
      persistFn();
      showToastFn(`Achievement Unlocked: ${badge}`);
    }
  }
}
