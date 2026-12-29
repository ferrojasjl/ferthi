import { CURRICULUM, LEVELS, COMMON_ERRORS_DRILL, PRONUNCIATION_DRILLS, LISTENING_DRILLS } from './data/curriculum.js';
import { SCENARIOS } from './data/scenarios.js';
import {
  loadState, saveState, recordActivity, addVocabItem, rateVocabSRS,
  getEstimatedCEFR, getAchievements, resetState, todayKey
} from './services/storage.js';
import { speakText, stopSpeaking, startListening, stopListening, hasSpeechRecognition, scorePronunciation } from './services/speech.js';
import { sendTutorMessage, testAiConnection } from './services/aiTutor.js';
import { launchConfetti, playTone } from './utils/confetti.js';

// ---------- Inline SVG Icons ----------
const ICONS = {
  sun: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  volume: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  volumeBig: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  mic: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
  micBig: `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`,
  send: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`,
  cards: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="16" rx="2"/><path d="M7 5V3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2"/></svg>`,
  headphones: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
  zap: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  snail: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="10" cy="13" r="5"/><path d="M10 13a2 2 0 1 0 2-2"/><path d="M2 18h14a4 4 0 0 0 4-4v-3l-2-2"/></svg>`
};

// ---------- App State ----------
let state = loadState();
let currentTab = 'home';
let selectedLevel = state.profile.startLevel || 'A1';
let activeScenarioId = 'free';
let tutorMode = 'chat'; // 'chat' | 'voice'
let tutorBusy = false;
let tutorListening = false;
let tutorSpeaking = false;
let voiceStatusText = 'Toca el micrófono y háblame en inglés';
let voiceLastReply = '';
let voiceLastEs = '';
let voiceShowEs = false;
let voiceLiveTranscript = '';
let deferredInstallPrompt = null;
let toastTimer = null;

// Onboarding draft
let onboardStep = 0;
let onboardDraft = {
  name: state.profile.name || '',
  startLevel: state.profile.startLevel || 'A1',
  dailyGoalMinutes: state.profile.dailyGoalMinutes || 15,
  topics: [...(state.profile.topics || ['Vida diaria', 'Viajes'])]
};

// ---------- Helpers ----------
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg, ms = 2400) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.settings.theme === 'dark' ? 'dark' : 'light');
  const slot = document.getElementById('theme-icon-slot');
  if (slot) slot.innerHTML = state.settings.theme === 'dark' ? ICONS.sun : ICONS.moon;
}

function updateHeaderStats() {
  const s = document.getElementById('stat-streak-val');
  const x = document.getElementById('stat-xp-val');
  if (s) s.textContent = String(state.progress.streak);
  if (x) x.textContent = String(state.progress.xp);
}

function speak(text, customRate = null, callbacks = {}) {
  return speakText(text, {
    rate: customRate !== null ? customRate : state.settings.speechRate,
    accent: state.settings.accent,
    openaiKey: state.settings.openaiKey,
    useOpenAiTts: state.settings.useOpenAiTts,
    ...callbacks
  });
}

function daysUntilEndOf2027() {
  const now = new Date();
  const end = new Date('2027-12-31T23:59:59');
  const diff = Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)));
  return diff;
}

function getAllLessonsFlat() {
  const list = [];
  CURRICULUM.forEach((u) => {
    u.lessons.forEach((l) => list.push({ unit: u, lesson: l }));
  });
  return list;
}

function getNextLesson() {
  const all = getAllLessonsFlat();
  const next = all.find(({ lesson }) => !state.progress.completedLessons[lesson.id]);
  return next || all[0];
}

function getTodayMinutes() {
  const entry = state.progress.dailyActivity[todayKey()];
  return entry ? Math.round(entry.minutes) : 0;
}

function getActiveProviderLabel() {
  const s = state.settings;
  if (s.aiProvider === 'gemini' && s.geminiKey.trim()) return { text: 'Gemini en vivo', live: true };
  if (s.aiProvider === 'openai' && s.openaiKey.trim()) return { text: 'OpenAI en vivo', live: true };
  return { text: 'Ferthi Local', live: false };
}

function ensureScenarioHistory(scenarioId) {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
  if (!Array.isArray(state.chats[scenarioId]) || !state.chats[scenarioId].length) {
    state.chats[scenarioId] = [
      {
        role: 'ai',
        text: scenario.opening,
        es: scenario.openingEs,
        showEs: false,
        suggestions: [...scenario.suggestions],
        ts: Date.now()
      }
    ];
    saveState(state);
  }
  return state.chats[scenarioId];
}

function switchTab(tab) {
  currentTab = tab;
  stopListening();
  stopSpeaking();
  tutorListening = false;
  tutorSpeaking = false;

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.app-view').forEach((view) => {
    view.classList.toggle('active', view.id === `view-${tab}`);
  });
  const main = document.getElementById('app-main');
  if (main) main.scrollTop = 0;

  if (tab === 'home') renderHome();
  else if (tab === 'tutor') renderTutor();
  else if (tab === 'practice') renderPractice();
  else if (tab === 'progress') renderProgress();
  else if (tab === 'settings') renderSettings();
}

// ==========================================================================
// ONBOARDING
// ==========================================================================
function renderOnboarding() {
  const el = document.getElementById('onboarding-screen');
  if (!el) return;
  if (state.onboarded) {
    el.classList.add('hidden');
    return;
  }
  el.classList.remove('hidden');

  const segs = [0, 1, 2].map((i) => `<div class="onboard-seg ${i <= onboardStep ? 'done' : ''}"></div>`).join('');
  let body = '';

  if (onboardStep === 0) {
    body = `
      <div class="onboard-mascot-wrap">
        <img src="./assets/ferthi-tutor.png" alt="Ferthi AI tutor" class="onboard-mascot" />
      </div>
      <h1 class="onboard-title">¡Hola! Soy Ferthi</h1>
      <p class="onboard-sub">Tu tutor personal de inglés con IA para hablar, escuchar y escribir todos los días rumbo a tu meta 2027.</p>
      <div class="onboard-field">
        <input id="ob-name-input" class="onboard-input" type="text" placeholder="¿Cómo te llamas?" value="${esc(onboardDraft.name)}" maxlength="28" autocomplete="given-name" />
      </div>
    `;
  } else if (onboardStep === 1) {
    const opts = [
      { id: 'A1', title: 'Empiezo desde cero (A1)', desc: 'Conozco pocas palabras o frases sueltas' },
      { id: 'A2', title: 'Sé algo básico (A2)', desc: 'Entiendo frases simples pero me cuesta hablar' },
      { id: 'B1', title: 'Puedo defenderme (B1)', desc: 'Quiero fluidez, oído y vocabulario natural' }
    ];
    body = `
      <h1 class="onboard-title">¿Cuál es tu punto de partida?</h1>
      <p class="onboard-sub">Ajustaré las lecciones y la velocidad de Ferthi a tu nivel. Podrás cambiarlo cuando quieras.</p>
      <div class="choice-list">
        ${opts.map((o) => `
          <button class="choice-card ${onboardDraft.startLevel === o.id ? 'selected' : ''}" data-ob-level="${o.id}" type="button">
            <div>
              <div class="choice-title">${o.title}</div>
              <div class="choice-desc">${o.desc}</div>
            </div>
            <span>${onboardDraft.startLevel === o.id ? ICONS.check : ''}</span>
          </button>
        `).join('')}
      </div>
    `;
  } else {
    const goals = [10, 15, 20, 30];
    const topics = ['Vida diaria', 'Viajes', 'Trabajo', 'Tecnología', 'Cultura', 'Comida'];
    body = `
      <h1 class="onboard-title">Tu ritmo para 2027</h1>
      <p class="onboard-sub">Constancia supera perfección. ¿Cuántos minutos al día te comprometes?</p>
      <div class="choice-list" style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:20px;">
        ${goals.map((g) => `
          <button class="choice-card ${onboardDraft.dailyGoalMinutes === g ? 'selected' : ''}" data-ob-goal="${g}" type="button" style="justify-content:center; padding:12px 4px; text-align:center;">
            <div>
              <div class="choice-title">${g}</div>
              <div class="choice-desc">min</div>
            </div>
          </button>
        `).join('')}
      </div>
      <div class="section-label" style="margin-top:0;">Temas que te motivan</div>
      <div class="topic-grid">
        ${topics.map((t) => `
          <button class="topic-chip ${onboardDraft.topics.includes(t) ? 'selected' : ''}" data-ob-topic="${t}" type="button">${t}</button>
        `).join('')}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="onboard-progress">${segs}</div>
    <div class="onboard-body">${body}</div>
    <div class="onboard-footer">
      ${onboardStep > 0 ? `<button id="ob-back" class="btn btn-secondary" type="button">Atrás</button>` : ''}
      <button id="ob-next" class="btn btn-primary btn-full" type="button">${onboardStep === 2 ? '¡Comenzar con Ferthi!' : 'Continuar'}</button>
    </div>
  `;

  const nameInput = el.querySelector('#ob-name-input');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => { onboardDraft.name = e.target.value; });
  }
  el.querySelectorAll('[data-ob-level]').forEach((b) => {
    b.addEventListener('click', () => {
      onboardDraft.startLevel = b.dataset.obLevel;
      renderOnboarding();
    });
  });
  el.querySelectorAll('[data-ob-goal]').forEach((b) => {
    b.addEventListener('click', () => {
      onboardDraft.dailyGoalMinutes = Number(b.dataset.obGoal);
      renderOnboarding();
    });
  });
  el.querySelectorAll('[data-ob-topic]').forEach((b) => {
    b.addEventListener('click', () => {
      const t = b.dataset.obTopic;
      if (onboardDraft.topics.includes(t)) {
        if (onboardDraft.topics.length > 1) onboardDraft.topics = onboardDraft.topics.filter((x) => x !== t);
      } else {
        onboardDraft.topics.push(t);
      }
      renderOnboarding();
    });
  });
  const backBtn = el.querySelector('#ob-back');
  if (backBtn) backBtn.addEventListener('click', () => { onboardStep -= 1; renderOnboarding(); });
  el.querySelector('#ob-next').addEventListener('click', () => {
    if (onboardStep < 2) {
      onboardStep += 1;
      renderOnboarding();
      return;
    }
    state.onboarded = true;
    state.profile.name = onboardDraft.name.trim() || 'Campeón';
    state.profile.startLevel = onboardDraft.startLevel;
    state.profile.dailyGoalMinutes = onboardDraft.dailyGoalMinutes;
    state.profile.topics = [...onboardDraft.topics];
    selectedLevel = onboardDraft.startLevel;
    saveState(state);
    playTone('complete', state.settings.soundEffects);
    launchConfetti(1400);
    el.classList.add('hidden');
    renderHome();
    updateHeaderStats();
    showToast(`¡Bienvenido a Ferthi, ${state.profile.name}!`);
  });
}

// ==========================================================================
// TAB 1: RUTA (HOME)
// ==========================================================================
function renderHome() {
  const view = document.getElementById('view-home');
  if (!view) return;
  const name = state.profile.name || 'Estudiante';
  const todayMin = getTodayMinutes();
  const goalMin = state.profile.dailyGoalMinutes || 15;
  const goalPct = Math.min(100, Math.round((todayMin / goalMin) * 100));
  const nextItem = getNextLesson();
  const cefr = getEstimatedCEFR(state.progress.xp);
  const daysLeft = daysUntilEndOf2027();
  const units = CURRICULUM.filter((u) => u.level === selectedLevel);
  const dueSrs = state.vocab.filter((v) => v.dueAt <= Date.now()).length;

  const ringCirc = 2 * Math.PI * 16;
  const ringDash = ringCirc * (1 - cefr.pct / 100);

  view.innerHTML = `
    <div class="hero-mission">
      <img src="./assets/ferthi-tutor.png" alt="Ferthi" class="hero-avatar" />
      <div class="hero-info">
        <div class="hero-kicker">Misión diaria · ¡Hola, ${esc(name)}!</div>
        <h1 class="hero-title">${todayMin >= goalMin ? '¡Meta de hoy cumplida!' : 'Sigue tu racha hoy'}</h1>
        <div class="hero-meta-row">
          <span>${todayMin} / ${goalMin} min hoy</span>
          <span>${goalPct}%</span>
        </div>
        <div class="hero-track"><div class="hero-fill" style="width:${goalPct}%"></div></div>
      </div>
    </div>

    <div class="quick-actions">
      <button class="quick-action-btn" id="home-btn-talk" type="button">
        <span class="qa-icon qa-coral">${ICONS.mic}</span>
        <div>
          <div class="qa-title">Hablar con IA</div>
          <div class="qa-sub">Voz y texto 24/7</div>
        </div>
      </button>
      <button class="quick-action-btn" id="home-btn-continue" type="button">
        <span class="qa-icon qa-teal">${ICONS.zap}</span>
        <div>
          <div class="qa-title">Lección rápida</div>
          <div class="qa-sub">${esc(nextItem.lesson.title)}</div>
        </div>
      </button>
    </div>

    <div class="goal-strip">
      <div class="goal-strip-left">
        <svg class="goal-ring" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="16" fill="none" stroke="var(--surface-sunk)" stroke-width="4.5"></circle>
          <circle cx="20" cy="20" r="16" fill="none" stroke="var(--teal)" stroke-width="4.5" stroke-linecap="round"
            stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringDash.toFixed(1)}" transform="rotate(-90 20 20)"></circle>
          <text x="20" y="24" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--text)">${cefr.code}</text>
        </svg>
        <div>
          <div class="goal-strip-title">Meta 2027 · ${cefr.label}</div>
          <div class="goal-strip-sub">${daysLeft} días para cerrar el 2027 con fluidez</div>
        </div>
      </div>
      ${dueSrs > 0 ? `<button class="badge badge-coral" id="home-btn-srs" type="button">${dueSrs} por repasar</button>` : `<span class="badge badge-emerald">Al día</span>`}
    </div>

    <div class="section-label">
      <span>Tu ruta de aprendizaje</span>
      <span>${Object.keys(state.progress.completedLessons).length} / ${getAllLessonsFlat().length} lecciones</span>
    </div>

    <div class="level-tabs">
      ${LEVELS.map((lv) => `
        <button class="level-pill ${selectedLevel === lv.id ? 'active' : ''}" data-level="${lv.id}" type="button">${lv.label}</button>
      `).join('')}
    </div>

    ${units.map((unit) => `
      <article class="unit-card">
        <div class="unit-head">
          <div>
            <span class="badge badge-teal">${esc(unit.topic)}</span>
            <h2 class="unit-title">${esc(unit.title)}</h2>
            <p class="unit-desc">${esc(unit.desc)}</p>
          </div>
          <span class="badge badge-neutral">${unit.level}</span>
        </div>
        <div class="lesson-list">
          ${unit.lessons.map((lesson, idx) => {
            const done = state.progress.completedLessons[lesson.id];
            const isNext = nextItem && nextItem.lesson.id === lesson.id;
            return `
              <button class="lesson-row ${done ? 'completed' : isNext ? 'current' : ''}" data-start-lesson="${lesson.id}" type="button">
                <span class="lesson-node">${done ? ICONS.check : idx + 1}</span>
                <div class="lesson-meta">
                  <div class="lesson-title">${esc(lesson.title)}</div>
                  <div class="lesson-info">${lesson.exercises.length} retos · ${lesson.minutes} min · +${lesson.xp} XP</div>
                </div>
                <span class="lesson-stars">${done ? '★'.repeat(done.stars || 3) : 'Iniciar'}</span>
              </button>
            `;
          }).join('')}
        </div>
      </article>
    `).join('')}
  `;

  view.querySelector('#home-btn-talk').addEventListener('click', () => switchTab('tutor'));
  view.querySelector('#home-btn-continue').addEventListener('click', () => openLesson(nextItem.lesson));
  const srsBtn = view.querySelector('#home-btn-srs');
  if (srsBtn) srsBtn.addEventListener('click', openFlashcardsModal);

  view.querySelectorAll('[data-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedLevel = btn.dataset.level;
      renderHome();
    });
  });
  view.querySelectorAll('[data-start-lesson]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = getAllLessonsFlat().find((x) => x.lesson.id === btn.dataset.startLesson);
      if (found) openLesson(found.lesson);
    });
  });
}

// ==========================================================================
// TAB 2: TUTOR IA (Chat + Live Voice Call)
// ==========================================================================
function renderTutor() {
  const view = document.getElementById('view-tutor');
  if (!view) return;
  const scenario = SCENARIOS.find((s) => s.id === activeScenarioId) || SCENARIOS[0];
  const history = ensureScenarioHistory(scenario.id);
  const prov = getActiveProviderLabel();

  const lastAi = [...history].reverse().find((m) => m.role === 'ai');
  const suggestions = (lastAi && Array.isArray(lastAi.suggestions) && lastAi.suggestions.length)
    ? lastAi.suggestions
    : scenario.suggestions;

  if (!voiceLastReply && lastAi) {
    voiceLastReply = lastAi.text;
    voiceLastEs = lastAi.es || '';
  }

  let bodyHtml = '';
  if (tutorMode === 'chat') {
    bodyHtml = `
      <div class="chat-messages" id="chat-messages">
        ${history.map((m, idx) => {
          if (m.role === 'ai') {
            return `
              <div class="msg-wrap ai">
                <div class="msg-bubble">
                  <div>${esc(m.text)}</div>
                  ${m.showEs && m.es ? `<div class="msg-translation">${esc(m.es)}</div>` : ''}
                </div>
                <div class="msg-actions">
                  <button class="msg-action-btn" data-speak-idx="${idx}" type="button">${ICONS.volume} Escuchar</button>
                  <button class="msg-action-btn" data-slow-idx="${idx}" type="button">${ICONS.snail} Lento</button>
                  ${m.es ? `<button class="msg-action-btn" data-trans-idx="${idx}" type="button">${ICONS.globe} ${m.showEs ? 'Ocultar' : 'Traducir'}</button>` : ''}
                  <button class="msg-action-btn" data-save-idx="${idx}" type="button">${ICONS.bookmark} Guardar</button>
                </div>
              </div>
            `;
          }
          const hasFeedback = m.correction || m.tip;
          return `
            <div class="msg-wrap user">
              <div class="msg-bubble">${esc(m.text)}</div>
              ${hasFeedback ? `
                <div class="msg-feedback ${!m.correction ? 'perfect' : ''}">
                  ${m.correction ? `<strong>${esc(m.correction)}</strong>` : '<strong>¡Muy bien dicho!</strong>'}
                  ${m.tip ? `<span>${esc(m.tip)}</span>` : ''}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
        ${tutorBusy ? `
          <div class="msg-wrap ai">
            <div class="msg-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>
          </div>
        ` : ''}
      </div>

      <div class="chat-suggestions">
        ${suggestions.map((sug) => `<button class="hint-chip" data-hint="${esc(sug)}" type="button">${esc(sug)}</button>`).join('')}
      </div>

      <div class="chat-composer">
        <button class="composer-circle-btn btn-mic ${tutorListening ? 'listening' : ''}" id="chat-mic-btn" type="button" aria-label="Hablar por micrófono" title="Hablar en inglés">
          ${ICONS.mic}
        </button>
        <div class="composer-input-wrap">
          <textarea id="chat-input" class="composer-input" rows="1" placeholder="${tutorListening ? 'Escuchando...' : 'Escribe o habla en inglés...'}"></textarea>
        </div>
        <button class="composer-circle-btn btn-send" id="chat-send-btn" type="button" aria-label="Enviar mensaje" title="Enviar">
          ${ICONS.send}
        </button>
      </div>
    `;
  } else {
    // Live Voice Call Mode
    const orbClass = tutorListening ? 'listening' : tutorSpeaking ? 'speaking' : '';
    const stateLabel = tutorListening ? 'Escuchando tu voz...' : tutorSpeaking ? 'Ferthi está hablando...' : tutorBusy ? 'Pensando...' : 'Tu turno para hablar';
    bodyHtml = `
      <div class="voice-stage">
        <div>
          <span class="badge badge-teal">${esc(scenario.title)} · ${esc(scenario.level)}</span>
          <p class="page-sub" style="margin-top:6px;">${esc(scenario.goal)}</p>
        </div>

        <div>
          <div class="voice-orb-wrap ${orbClass}">
            <div class="voice-ring"></div>
            <div class="voice-ring r2"></div>
            <img src="./assets/ferthi-tutor.png" alt="Ferthi" class="voice-avatar-img" />
          </div>
          <div class="voice-state-label ${tutorListening ? 'listening' : ''}">${stateLabel}</div>
          <div class="voice-caption">${esc(voiceLiveTranscript || voiceLastReply || scenario.opening)}</div>
          ${voiceShowEs && voiceLastEs ? `<p class="voice-subcaption">${esc(voiceLastEs)}</p>` : ''}
        </div>

        <div style="width:100%;">
          <div class="chat-suggestions" style="justify-content:center; padding:0 0 10px;">
            ${suggestions.slice(0, 2).map((s) => `<button class="hint-chip" data-voice-hint="${esc(s)}" type="button">${esc(s)}</button>`).join('')}
          </div>
          <div class="voice-controls">
            <button class="voice-side-btn" id="voice-slow-btn" type="button" title="Repetir lento">${ICONS.snail}</button>
            <button class="voice-main-btn ${tutorListening ? 'listening' : ''}" id="voice-mic-btn" type="button" aria-label="Hablar con Ferthi">
              ${ICONS.micBig}
            </button>
            <button class="voice-side-btn" id="voice-trans-btn" type="button" title="Mostrar traducción">${ICONS.globe}</button>
          </div>
          <p class="page-sub" style="font-size:0.75rem; margin-top:10px;">${hasSpeechRecognition() ? esc(voiceStatusText) : 'Tu navegador no soporta micrófono directo. Usa el modo Chat o Chrome en tu móvil.'}</p>
        </div>
      </div>
    `;
  }

  view.innerHTML = `
    <div class="tutor-topbar">
      <div class="tutor-head-row">
        <div class="tutor-identity">
          <img src="./assets/ferthi-tutor.png" alt="Ferthi" class="tutor-mini-avatar" />
          <div>
            <div class="tutor-name">Ferthi Tutor IA</div>
            <div class="tutor-status"><span class="status-dot ${prov.live ? '' : 'local'}"></span> ${prov.text}</div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <div class="mode-toggle">
            <button class="mode-btn ${tutorMode === 'chat' ? 'active' : ''}" id="mode-chat-btn" type="button">Chat</button>
            <button class="mode-btn ${tutorMode === 'voice' ? 'active' : ''}" id="mode-voice-btn" type="button">Llamada</button>
          </div>
          <button class="icon-btn-sm" id="tutor-reset-btn" type="button" title="Reiniciar escenario">${ICONS.refresh}</button>
        </div>
      </div>
      <div class="scenario-strip">
        ${SCENARIOS.map((sc) => `
          <button class="scenario-pill ${sc.id === activeScenarioId ? 'active' : ''}" data-scenario="${sc.id}" type="button">
            ${esc(sc.title)} <span style="opacity:0.75; font-size:0.68rem;">${sc.badge}</span>
          </button>
        `).join('')}
      </div>
    </div>
    ${bodyHtml}
  `;

  // Bind topbar
  view.querySelector('#mode-chat-btn').addEventListener('click', () => {
    stopListening();
    tutorListening = false;
    tutorMode = 'chat';
    renderTutor();
  });
  view.querySelector('#mode-voice-btn').addEventListener('click', () => {
    tutorMode = 'voice';
    voiceLastReply = lastAi ? lastAi.text : scenario.opening;
    voiceLastEs = lastAi ? (lastAi.es || '') : scenario.openingEs;
    renderTutor();
    speak(voiceLastReply, null, {
      onStart: () => { tutorSpeaking = true; updateVoiceVisuals(); },
      onEnd: () => { tutorSpeaking = false; updateVoiceVisuals(); }
    });
  });
  view.querySelector('#tutor-reset-btn').addEventListener('click', () => {
    stopSpeaking();
    stopListening();
    delete state.chats[activeScenarioId];
    voiceLastReply = '';
    voiceLastEs = '';
    voiceLiveTranscript = '';
    saveState(state);
    renderTutor();
    showToast('Conversación reiniciada');
  });
  view.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      stopListening();
      activeScenarioId = btn.dataset.scenario;
      voiceLastReply = '';
      voiceLastEs = '';
      voiceLiveTranscript = '';
      renderTutor();
    });
  });

  if (tutorMode === 'chat') {
    const stream = view.querySelector('#chat-messages');
    if (stream) stream.scrollTop = stream.scrollHeight;

    view.querySelectorAll('[data-speak-idx]').forEach((b) => {
      b.addEventListener('click', () => speak(history[Number(b.dataset.speakIdx)].text));
    });
    view.querySelectorAll('[data-slow-idx]').forEach((b) => {
      b.addEventListener('click', () => speak(history[Number(b.dataset.slowIdx)].text, 0.65));
    });
    view.querySelectorAll('[data-trans-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        const msg = history[Number(b.dataset.transIdx)];
        msg.showEs = !msg.showEs;
        saveState(state);
        renderTutor();
      });
    });
    view.querySelectorAll('[data-save-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        const msg = history[Number(b.dataset.saveIdx)];
        const added = addVocabItem(state, { en: msg.text, es: msg.es || 'Frase del Tutor IA', topic: scenario.title });
        showToast(added ? '¡Guardado en tu vocabulario!' : 'Ya estaba en tu vocabulario');
      });
    });
    view.querySelectorAll('[data-hint]').forEach((b) => {
      b.addEventListener('click', () => handleTutorSend(b.dataset.hint, false));
    });

    const input = view.querySelector('#chat-input');
    const sendBtn = view.querySelector('#chat-send-btn');
    const submit = () => {
      const val = input.value.trim();
      if (!val || tutorBusy) return;
      input.value = '';
      handleTutorSend(val, false);
    };
    sendBtn.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submit();
      }
    });

    view.querySelector('#chat-mic-btn').addEventListener('click', () => {
      if (tutorListening) {
        stopListening();
        tutorListening = false;
        renderTutor();
        return;
      }
      if (!hasSpeechRecognition()) {
        showToast('Tu navegador no soporta voz. Usa Chrome o Safari en tu móvil.');
        return;
      }
      startListening({
        lang: state.settings.accent,
        onStart: () => {
          tutorListening = true;
          const mb = document.querySelector('#chat-mic-btn');
          if (mb) mb.classList.add('listening');
        },
        onResult: (txt) => {
          const inp = document.querySelector('#chat-input');
          if (inp) inp.value = txt;
        },
        onFinal: (txt) => {
          tutorListening = false;
          handleTutorSend(txt, true);
        },
        onError: (err) => {
          tutorListening = false;
          if (err === 'not-allowed') showToast('Permite el acceso al micrófono para hablar.');
          else if (err === 'no-speech') showToast('No escuché tu voz, intenta de nuevo.');
          renderTutor();
        },
        onEnd: () => {
          tutorListening = false;
          const mb = document.querySelector('#chat-mic-btn');
          if (mb) mb.classList.remove('listening');
        }
      });
    });
  } else {
    // Voice call controls
    view.querySelector('#voice-slow-btn').addEventListener('click', () => {
      speak(voiceLastReply || scenario.opening, 0.65, {
        onStart: () => { tutorSpeaking = true; updateVoiceVisuals(); },
        onEnd: () => { tutorSpeaking = false; updateVoiceVisuals(); }
      });
    });
    view.querySelector('#voice-trans-btn').addEventListener('click', () => {
      voiceShowEs = !voiceShowEs;
      renderTutor();
    });
    view.querySelectorAll('[data-voice-hint]').forEach((b) => {
      b.addEventListener('click', () => handleTutorSend(b.dataset.voiceHint, true));
    });
    view.querySelector('#voice-mic-btn').addEventListener('click', () => {
      if (tutorListening) {
        stopListening();
        tutorListening = false;
        updateVoiceVisuals();
        return;
      }
      if (!hasSpeechRecognition()) {
        showToast('Usa el modo Chat si tu navegador no permite micrófono.');
        return;
      }
      voiceLiveTranscript = '';
      startListening({
        lang: state.settings.accent,
        onStart: () => {
          tutorListening = true;
          voiceStatusText = 'Habla ahora en inglés...';
          updateVoiceVisuals();
        },
        onResult: (txt) => {
          voiceLiveTranscript = txt;
          const cap = document.querySelector('.voice-caption');
          if (cap) cap.textContent = txt || voiceLastReply;
        },
        onFinal: (txt) => {
          tutorListening = false;
          voiceLiveTranscript = '';
          handleTutorSend(txt, true);
        },
        onError: (err) => {
          tutorListening = false;
          voiceStatusText = err === 'not-allowed' ? 'Activa el permiso de micrófono.' : 'Intenta hablar un poco más cerca.';
          updateVoiceVisuals();
        },
        onEnd: () => {
          tutorListening = false;
          updateVoiceVisuals();
        }
      });
    });
  }
}

function updateVoiceVisuals() {
  const orb = document.querySelector('.voice-orb-wrap');
  const lbl = document.querySelector('.voice-state-label');
  const btn = document.querySelector('#voice-mic-btn');
  if (orb) {
    orb.classList.toggle('listening', tutorListening);
    orb.classList.toggle('speaking', tutorSpeaking);
  }
  if (lbl) {
    lbl.classList.toggle('listening', tutorListening);
    lbl.textContent = tutorListening ? 'Escuchando tu voz...' : tutorSpeaking ? 'Ferthi está hablando...' : tutorBusy ? 'Pensando...' : 'Tu turno para hablar';
  }
  if (btn) btn.classList.toggle('listening', tutorListening);
}

async function handleTutorSend(text, viaVoice = false) {
  const scenario = SCENARIOS.find((s) => s.id === activeScenarioId) || SCENARIOS[0];
  const history = ensureScenarioHistory(scenario.id);
  const userMsg = { role: 'user', text, ts: Date.now() };
  history.push(userMsg);
  tutorBusy = true;
  renderTutor();

  const res = await sendTutorMessage({ state, scenario, history: history.slice(0, -1), userText: text });
  userMsg.correction = res.correction || '';
  userMsg.tip = res.tip || '';

  const aiMsg = {
    role: 'ai',
    text: res.reply,
    es: res.reply_es || '',
    showEs: false,
    suggestions: res.suggestions || scenario.suggestions,
    ts: Date.now()
  };
  history.push(aiMsg);
  tutorBusy = false;

  recordActivity(state, {
    xp: viaVoice ? 12 : 8,
    minutes: 1,
    message: true,
    voice: viaVoice,
    skillsDelta: {
      speaking: viaVoice ? 3 : 0,
      writing: viaVoice ? 1 : 2,
      listening: 1
    }
  });
  updateHeaderStats();

  voiceLastReply = aiMsg.text;
  voiceLastEs = aiMsg.es;
  if (res.fallbackNotice) showToast(res.fallbackNotice, 3000);
  playTone('tap', state.settings.soundEffects);
  renderTutor();

  if (state.settings.autoSpeak || tutorMode === 'voice') {
    speak(aiMsg.text, null, {
      onStart: () => { tutorSpeaking = true; updateVoiceVisuals(); },
      onEnd: () => { tutorSpeaking = false; updateVoiceVisuals(); }
    });
  }
}

// ==========================================================================
// TAB 3: PRÁCTICA (SRS Flashcards, Pronunciación, Oído, Errores, Vocabulario)
// ==========================================================================
function renderPractice() {
  const view = document.getElementById('view-practice');
  if (!view) return;
  const dueCount = state.vocab.filter((v) => v.dueAt <= Date.now()).length;

  view.innerHTML = `
    <div class="page-intro">
      <h1 class="page-title">Laboratorio de práctica</h1>
      <p class="page-sub">Entrena distinto cada día para no aburrirte nunca.</p>
    </div>

    <div class="lab-grid">
      <button class="lab-card" id="lab-srs-btn" type="button">
        <span class="lab-icon qa-teal">${ICONS.cards}</span>
        <div class="lab-title">Tarjetas SRS</div>
        <div class="lab-desc">${dueCount > 0 ? `${dueCount} frases listas para repasar` : 'Repasa tu banco inteligente'}</div>
      </button>
      <button class="lab-card" id="lab-speak-btn" type="button">
        <span class="lab-icon qa-coral">${ICONS.mic}</span>
        <div class="lab-title">Pronunciación</div>
        <div class="lab-desc">Habla y recibe puntaje palabra por palabra</div>
      </button>
      <button class="lab-card" id="lab-listen-btn" type="button">
        <span class="lab-icon" style="background:var(--amber-soft); color:var(--amber-dark);">${ICONS.headphones}</span>
        <div class="lab-title">Oído rápido</div>
        <div class="lab-desc">Entrena tu comprensión con frases reales</div>
      </button>
      <button class="lab-card" id="lab-errors-btn" type="button">
        <span class="lab-icon" style="background:var(--emerald-soft); color:var(--emerald);">${ICONS.shield}</span>
        <div class="lab-title">Errores comunes</div>
        <div class="lab-desc">Corrige las trampas típicas al traducir</div>
      </button>
    </div>

    <div class="section-label">
      <span>Tu vocabulario guardado (${state.vocab.length})</span>
    </div>

    <form class="card add-vocab-form" id="add-vocab-form">
      <div class="form-row">
        <input id="v-en" class="text-input" type="text" placeholder="Frase en inglés" required />
        <input id="v-es" class="text-input" type="text" placeholder="Significado en español" required />
      </div>
      <button class="btn btn-primary btn-sm" type="submit">Agregar a mi banco SRS</button>
    </form>

    <div class="vocab-list">
      ${state.vocab.slice(0, 24).map((v) => `
        <div class="vocab-item">
          <div style="min-width:0;">
            <div>
              <span class="vocab-word">${esc(v.en)}</span>
              ${v.ipa ? `<span class="vocab-ipa">${esc(v.ipa)}</span>` : ''}
            </div>
            <div class="vocab-es">${esc(v.es)} · <span style="opacity:0.75;">${esc(v.topic)}</span></div>
          </div>
          <div style="display:flex; gap:6px; flex-shrink:0;">
            <button class="icon-btn-sm" data-say-vocab="${esc(v.en)}" type="button" aria-label="Escuchar">${ICONS.volume}</button>
            <button class="icon-btn-sm" data-del-vocab="${esc(v.id)}" type="button" aria-label="Eliminar">${ICONS.trash}</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  view.querySelector('#lab-srs-btn').addEventListener('click', openFlashcardsModal);
  view.querySelector('#lab-speak-btn').addEventListener('click', openPronunciationModal);
  view.querySelector('#lab-listen-btn').addEventListener('click', () => {
    openLesson({ id: 'drill-listen', title: 'Oído rápido', xp: 20, minutes: 3, exercises: LISTENING_DRILLS, isDrill: true });
  });
  view.querySelector('#lab-errors-btn').addEventListener('click', () => {
    openLesson({ id: 'drill-errors', title: 'Errores comunes', xp: 25, minutes: 4, exercises: COMMON_ERRORS_DRILL, isDrill: true });
  });

  view.querySelector('#add-vocab-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const en = view.querySelector('#v-en').value.trim();
    const es = view.querySelector('#v-es').value.trim();
    if (!en || !es) return;
    const added = addVocabItem(state, { en, es, topic: 'Personal' });
    showToast(added ? '¡Frase agregada a tu repaso!' : 'Esa frase ya existe.');
    renderPractice();
  });

  view.querySelectorAll('[data-say-vocab]').forEach((b) => {
    b.addEventListener('click', () => speak(b.dataset.sayVocab));
  });
  view.querySelectorAll('[data-del-vocab]').forEach((b) => {
    b.addEventListener('click', () => {
      state.vocab = state.vocab.filter((v) => v.id !== b.dataset.delVocab);
      saveState(state);
      renderPractice();
    });
  });
}

// ==========================================================================
// TAB 4: PROGRESO (META 2027)
// ==========================================================================
function renderProgress() {
  const view = document.getElementById('view-progress');
  if (!view) return;
  const p = state.progress;
  const cefr = getEstimatedCEFR(p.xp);
  const daysLeft = daysUntilEndOf2027();
  const goalMin = state.profile.dailyGoalMinutes || 15;
  const dayNames = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  // Last 7 days chart
  const weekCols = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = todayKey(d);
    const min = Math.round((p.dailyActivity[k]?.minutes || 0));
    const pct = Math.min(100, Math.round((min / Math.max(goalMin, 10)) * 100));
    weekCols.push({ label: dayNames[d.getDay()], min, pct, met: min >= goalMin });
  }

  // Last 28 days heatmap
  const heatCells = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = todayKey(d);
    const act = p.dailyActivity[k];
    const xp = act ? act.xp : 0;
    const lvl = xp === 0 ? '' : xp < 25 ? 'l1' : xp < 60 ? 'l2' : 'l3';
    heatCells.push({ day: d.getDate(), lvl });
  }

  const skills = [
    { name: 'Escucha', val: p.skills.listening, cls: '' },
    { name: 'Habla', val: p.skills.speaking, cls: 'coral' },
    { name: 'Escritura', val: p.skills.writing, cls: 'amber' },
    { name: 'Lectura', val: p.skills.reading, cls: 'emerald' },
    { name: 'Vocabulario', val: p.skills.vocabulary, cls: '' }
  ];

  const achs = getAchievements(state);

  view.innerHTML = `
    <div class="page-intro">
      <h1 class="page-title">Tu camino 2027</h1>
      <p class="page-sub">Seguimiento real de tu compromiso diario con Ferthi.</p>
    </div>

    <div class="stats-grid">
      <div class="metric-box">
        <div class="metric-val">${p.streak}</div>
        <div class="metric-lbl">Racha actual</div>
      </div>
      <div class="metric-box">
        <div class="metric-val">${p.xp}</div>
        <div class="metric-lbl">XP total</div>
      </div>
      <div class="metric-box">
        <div class="metric-val">${Math.round(p.totalMinutes)}</div>
        <div class="metric-lbl">Minutos</div>
      </div>
    </div>

    <div class="card" style="margin-bottom:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <div>
          <span class="badge badge-teal">Nivel estimado ${cefr.code}</span>
          <h3 style="font-size:1.1rem; margin-top:6px;">${cefr.label}</h3>
        </div>
        <div style="text-align:right;">
          <div style="font-family:var(--font-display); font-weight:800; font-size:1.25rem; color:var(--coral);">${daysLeft}</div>
          <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">días meta 2027</div>
        </div>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${cefr.pct}%"></div></div>
      <p style="font-size:0.77rem; color:var(--text-secondary); margin-top:8px;">
        Escudos de racha disponibles: <strong>${p.streakFreezes}</strong> · Mejor racha: <strong>${p.bestStreak} días</strong>
      </p>
    </div>

    <div class="card" style="margin-bottom:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 style="font-size:1rem;">Últimos 7 días</h3>
        <span class="badge badge-neutral">Meta ${goalMin} min/día</span>
      </div>
      <div class="week-chart">
        ${weekCols.map((c) => `
          <div class="week-col">
            <div class="week-bar-bg" title="${c.min} min">
              <div class="week-bar-fill ${c.met ? 'goal-met' : ''}" style="height:${c.pct}%"></div>
            </div>
            <span class="week-day">${c.label}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card" style="margin-bottom:14px;">
      <h3 style="font-size:1rem;">Constancia (28 días)</h3>
      <div class="heatmap-grid">
        ${heatCells.map((hc) => `<div class="heat-cell ${hc.lvl}">${hc.day}</div>`).join('')}
      </div>
    </div>

    <div class="card" style="margin-bottom:14px;">
      <h3 style="font-size:1rem; margin-bottom:12px;">Habilidades</h3>
      ${skills.map((sk) => `
        <div class="skill-row">
          <div class="skill-head"><span>${sk.name}</span><span>${sk.val}%</span></div>
          <div class="progress-track"><div class="progress-fill ${sk.cls}" style="width:${sk.val}%"></div></div>
        </div>
      `).join('')}
    </div>

    <div class="section-label"><span>Logros</span><span>${achs.filter((a) => a.unlocked).length}/${achs.length}</span></div>
    <div class="badge-grid">
      ${achs.map((a) => `
        <div class="ach-card ${a.unlocked ? '' : 'locked'}">
          <span class="ach-icon">${a.icon}</span>
          <div>
            <div class="ach-title">${a.title}</div>
            <div class="ach-desc">${a.desc}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// ==========================================================================
// TAB 5: AJUSTES (Profile, Voice, Live AI API Keys, PWA Install, Backup)
// ==========================================================================
function renderSettings() {
  const view = document.getElementById('view-settings');
  if (!view) return;
  const s = state.settings;
  const prov = getActiveProviderLabel();

  view.innerHTML = `
    <div class="page-intro">
      <h1 class="page-title">Ajustes y perfil</h1>
      <p class="page-sub">Personaliza Ferthi, conecta tu IA en vivo e instálala en tu móvil.</p>
    </div>

    <div class="settings-group">
      <div class="settings-group-title">Tu perfil</div>
      <div class="setting-field">
        <label for="set-name">Tu nombre</label>
        <input id="set-name" class="text-input" type="text" value="${esc(state.profile.name)}" />
      </div>
      <div class="form-row">
        <div class="setting-field" style="flex:1;">
          <label for="set-level">Nivel actual</label>
          <select id="set-level" class="text-input">
            ${['A1', 'A2', 'B1', 'B2'].map((lv) => `<option value="${lv}" ${state.profile.startLevel === lv ? 'selected' : ''}>${lv}</option>`).join('')}
          </select>
        </div>
        <div class="setting-field" style="flex:1;">
          <label for="set-goal">Meta diaria</label>
          <select id="set-goal" class="text-input">
            ${[10, 15, 20, 30].map((g) => `<option value="${g}" ${state.profile.dailyGoalMinutes === g ? 'selected' : ''}>${g} min/día</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-title">Voz y apariencia</div>
      <div class="setting-row">
        <div>
          <div class="setting-label">Modo oscuro (Night Study)</div>
          <div class="setting-desc">Ideal para practicar de noche</div>
        </div>
        <button class="toggle ${s.theme === 'dark' ? 'on' : ''}" id="set-theme-toggle" type="button" aria-label="Alternar modo oscuro"></button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-label">Auto-reproducir voz de Ferthi</div>
          <div class="setting-desc">Escucha cada respuesta en el chat</div>
        </div>
        <button class="toggle ${s.autoSpeak ? 'on' : ''}" id="set-autospeak-toggle" type="button" aria-label="Auto reproducir"></button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-label">Efectos de sonido</div>
          <div class="setting-desc">Tonos suaves al acertar o completar</div>
        </div>
        <button class="toggle ${s.soundEffects ? 'on' : ''}" id="set-sound-toggle" type="button" aria-label="Efectos de sonido"></button>
      </div>
      <div class="form-row" style="margin-top:12px;">
        <div class="setting-field" style="flex:1; margin-bottom:0;">
          <label for="set-accent">Acento de voz</label>
          <select id="set-accent" class="text-input">
            <option value="en-US" ${s.accent === 'en-US' ? 'selected' : ''}>EE. UU. (US)</option>
            <option value="en-GB" ${s.accent === 'en-GB' ? 'selected' : ''}>Reino Unido (UK)</option>
          </select>
        </div>
        <div class="setting-field" style="flex:1; margin-bottom:0;">
          <label for="set-rate">Velocidad</label>
          <select id="set-rate" class="text-input">
            <option value="0.72" ${s.speechRate <= 0.76 ? 'selected' : ''}>Muy lenta (0.7×)</option>
            <option value="0.85" ${s.speechRate > 0.76 && s.speechRate < 0.9 ? 'selected' : ''}>Lenta (0.85×)</option>
            <option value="0.92" ${s.speechRate >= 0.9 && s.speechRate <= 0.97 ? 'selected' : ''}>Natural (0.92×)</option>
            <option value="1.05" ${s.speechRate > 0.97 ? 'selected' : ''}>Rápida (1.05×)</option>
          </select>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-title">
        <span>Motor de IA en vivo</span>
        <span class="badge ${prov.live ? 'badge-emerald' : 'badge-amber'}">${prov.text}</span>
      </div>
      <p class="setting-desc" style="margin-bottom:12px;">
        Sin clave usas <strong>Ferthi Local</strong> gratis. Si pegas tu propia API Key de Gemini u OpenAI (se guarda solo en tu dispositivo), desbloqueas conversación 100% libre.
      </p>
      <div class="setting-field">
        <label for="set-provider">Proveedor</label>
        <select id="set-provider" class="text-input">
          <option value="local" ${s.aiProvider === 'local' ? 'selected' : ''}>Ferthi Local (integrado, gratis)</option>
          <option value="gemini" ${s.aiProvider === 'gemini' ? 'selected' : ''}>Google Gemini API</option>
          <option value="openai" ${s.aiProvider === 'openai' ? 'selected' : ''}>OpenAI API</option>
        </select>
      </div>
      ${s.aiProvider === 'gemini' ? `
        <div class="setting-field">
          <label for="set-gemini-key">Gemini API Key</label>
          <input id="set-gemini-key" class="text-input" type="password" placeholder="AIza..." value="${esc(s.geminiKey)}" />
        </div>
        <div class="setting-field">
          <label for="set-gemini-model">Modelo Gemini</label>
          <input id="set-gemini-model" class="text-input" type="text" value="${esc(s.geminiModel)}" />
        </div>
      ` : ''}
      ${s.aiProvider === 'openai' ? `
        <div class="setting-field">
          <label for="set-openai-key">OpenAI API Key</label>
          <input id="set-openai-key" class="text-input" type="password" placeholder="sk-..." value="${esc(s.openaiKey)}" />
        </div>
        <div class="setting-field">
          <label for="set-openai-model">Modelo OpenAI</label>
          <input id="set-openai-model" class="text-input" type="text" value="${esc(s.openaiModel)}" />
        </div>
        <div class="setting-row" style="padding-top:2px;">
          <div>
            <div class="setting-label">Voz neuronal de OpenAI (TTS)</div>
            <div class="setting-desc">Audio más humano (usa tu clave)</div>
          </div>
          <button class="toggle ${s.useOpenAiTts ? 'on' : ''}" id="set-oaitts-toggle" type="button"></button>
        </div>
      ` : ''}
      <div style="display:flex; gap:8px; margin-top:10px;">
        <button class="btn btn-soft btn-sm" id="btn-test-ai" type="button">Probar conexión</button>
        <button class="btn btn-secondary btn-sm" id="btn-test-voice" type="button">${ICONS.volume} Probar voz</button>
      </div>
      <p id="ai-test-result" class="setting-desc" style="margin-top:8px;"></p>
    </div>

    <div class="settings-group">
      <div class="settings-group-title">Instalar Ferthi en tu móvil</div>
      <p class="setting-desc" style="margin-bottom:10px;">
        <strong>Android (Chrome):</strong> menú ⋮ → "Agregar a la pantalla principal" o "Instalar app".<br/>
        <strong>iPhone (Safari):</strong> botón Compartir → "Agregar a inicio".
      </p>
      <button class="btn btn-primary btn-sm btn-full ${deferredInstallPrompt ? '' : 'hidden'}" id="btn-pwa-install" type="button">Instalar Ferthi ahora</button>
    </div>

    <div class="settings-group">
      <div class="settings-group-title">Respaldo y datos</div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" id="btn-export-data" type="button">Exportar progreso</button>
        <button class="btn btn-secondary btn-sm" id="btn-import-data" type="button">Importar respaldo</button>
        <input type="file" id="import-file-input" accept="application/json" class="hidden" />
        <button class="btn btn-danger-soft btn-sm" id="btn-reset-data" type="button">Reiniciar app</button>
      </div>
    </div>
  `;

  // Bindings
  view.querySelector('#set-name').addEventListener('change', (e) => {
    state.profile.name = e.target.value.trim() || 'Estudiante';
    saveState(state);
    showToast('Nombre actualizado');
  });
  view.querySelector('#set-level').addEventListener('change', (e) => {
    state.profile.startLevel = e.target.value;
    selectedLevel = e.target.value;
    saveState(state);
  });
  view.querySelector('#set-goal').addEventListener('change', (e) => {
    state.profile.dailyGoalMinutes = Number(e.target.value);
    saveState(state);
  });
  view.querySelector('#set-theme-toggle').addEventListener('click', () => {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    saveState(state);
    applyTheme();
    renderSettings();
  });
  view.querySelector('#set-autospeak-toggle').addEventListener('click', () => {
    state.settings.autoSpeak = !state.settings.autoSpeak;
    saveState(state);
    renderSettings();
  });
  view.querySelector('#set-sound-toggle').addEventListener('click', () => {
    state.settings.soundEffects = !state.settings.soundEffects;
    saveState(state);
    renderSettings();
  });
  view.querySelector('#set-accent').addEventListener('change', (e) => {
    state.settings.accent = e.target.value;
    saveState(state);
  });
  view.querySelector('#set-rate').addEventListener('change', (e) => {
    state.settings.speechRate = Number(e.target.value);
    saveState(state);
  });
  view.querySelector('#set-provider').addEventListener('change', (e) => {
    state.settings.aiProvider = e.target.value;
    saveState(state);
    renderSettings();
  });
  const gk = view.querySelector('#set-gemini-key');
  if (gk) gk.addEventListener('input', (e) => { state.settings.geminiKey = e.target.value; saveState(state); });
  const gm = view.querySelector('#set-gemini-model');
  if (gm) gm.addEventListener('input', (e) => { state.settings.geminiModel = e.target.value; saveState(state); });
  const ok = view.querySelector('#set-openai-key');
  if (ok) ok.addEventListener('input', (e) => { state.settings.openaiKey = e.target.value; saveState(state); });
  const om = view.querySelector('#set-openai-model');
  if (om) om.addEventListener('input', (e) => { state.settings.openaiModel = e.target.value; saveState(state); });
  const oat = view.querySelector('#set-oaitts-toggle');
  if (oat) oat.addEventListener('click', () => {
    state.settings.useOpenAiTts = !state.settings.useOpenAiTts;
    saveState(state);
    renderSettings();
  });

  view.querySelector('#btn-test-voice').addEventListener('click', () => {
    speak("Hi! I'm Ferthi, ready to help you speak English fluently in twenty twenty-seven!");
  });
  view.querySelector('#btn-test-ai').addEventListener('click', async () => {
    const out = view.querySelector('#ai-test-result');
    out.textContent = 'Probando conexión...';
    const res = await testAiConnection(state.settings);
    out.textContent = res.message;
    out.style.color = res.ok ? 'var(--emerald)' : 'var(--danger)';
  });

  const pwaBtn = view.querySelector('#btn-pwa-install');
  if (pwaBtn) {
    pwaBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      pwaBtn.classList.add('hidden');
    });
  }

  view.querySelector('#btn-export-data').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ferthi-respaldo-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo descargado');
  });

  const fileIn = view.querySelector('#import-file-input');
  view.querySelector('#btn-import-data').addEventListener('click', () => fileIn.click());
  fileIn.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.progress && parsed.profile) {
          state = { ...state, ...parsed };
          saveState(state);
          applyTheme();
          updateHeaderStats();
          renderSettings();
          showToast('¡Progreso restaurado!');
        } else {
          showToast('Archivo inválido');
        }
      } catch {
        showToast('No se pudo leer el archivo');
      }
    };
    reader.readAsText(f);
  });

  view.querySelector('#btn-reset-data').addEventListener('click', () => {
    if (confirm('¿Seguro que quieres borrar todo tu progreso y volver a empezar?')) {
      state = resetState();
      onboardStep = 0;
      applyTheme();
      updateHeaderStats();
      renderOnboarding();
      switchTab('home');
    }
  });
}

// ==========================================================================
// MODAL: INTERACTIVE LESSON RUNNER
// ==========================================================================
function closeModal() {
  stopSpeaking();
  stopListening();
  const ov = document.getElementById('modal-overlay');
  if (ov) ov.classList.add('hidden');
}

function openLesson(lesson) {
  const ov = document.getElementById('modal-overlay');
  const box = document.getElementById('modal-container');
  if (!ov || !box) return;
  ov.classList.remove('hidden');

  let idx = 0;
  let correctCount = 0;
  let answered = false;
  let lastResult = null; // { ok, detail }

  // Per-exercise transient state
  let selectedOpt = null;
  let placedWords = [];
  let shuffledBank = [];
  let spokenResult = null;
  let listeningNow = false;
  let matchSelLeft = null;
  let matchSelRight = null;
  let matchedSet = new Set();
  let matchRightOrder = [];

  function initExerciseState() {
    const ex = lesson.exercises[idx];
    answered = false;
    lastResult = null;
    selectedOpt = null;
    placedWords = [];
    spokenResult = null;
    listeningNow = false;
    matchSelLeft = null;
    matchSelRight = null;
    matchedSet = new Set();
    if (ex.type === 'build_sentence') {
      shuffledBank = ex.words.map((w, i) => ({ w, i, used: false })).sort(() => Math.random() - 0.5);
    }
    if (ex.type === 'match_pairs') {
      matchRightOrder = ex.pairs.map((p, i) => ({ text: p[1], id: i })).sort(() => Math.random() - 0.5);
    }
    if (ex.audio && (ex.type === 'listen_pick' || ex.type === 'speak_shadow')) {
      setTimeout(() => speak(ex.audio), 250);
    }
  }

  function finishLesson() {
    const total = lesson.exercises.length;
    const acc = Math.round((correctCount / total) * 100);
    const stars = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;

    if (!lesson.isDrill) {
      const prev = state.progress.completedLessons[lesson.id];
      state.progress.completedLessons[lesson.id] = {
        stars: Math.max(stars, prev?.stars || 0),
        bestScore: Math.max(acc, prev?.bestScore || 0),
        count: (prev?.count || 0) + 1,
        lastAt: Date.now()
      };
      if (Array.isArray(lesson.vocab)) {
        lesson.vocab.forEach((v) => addVocabItem(state, v));
      }
    }

    recordActivity(state, {
      xp: lesson.xp,
      minutes: lesson.minutes || 4,
      lesson: !lesson.isDrill,
      skillsDelta: { listening: 3, speaking: 3, writing: 2, reading: 2, vocabulary: 3 }
    });
    updateHeaderStats();
    playTone('complete', state.settings.soundEffects);
    launchConfetti(1600);

    box.innerHTML = `
      <div class="lesson-header">
        <button class="icon-btn-sm" id="ls-close" type="button">${ICONS.close}</button>
        <div style="font-weight:800;">Resumen</div>
      </div>
      <div class="lesson-body" style="justify-content:center; text-align:center;">
        <div class="summary-score-ring">${acc}%</div>
        <h2 style="font-size:1.6rem; font-weight:800;">¡Reto completado!</h2>
        <p class="page-sub" style="margin-top:6px;">${esc(lesson.title)} · ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
        <div class="summary-grid">
          <div class="metric-box"><div class="metric-val">+${lesson.xp}</div><div class="metric-lbl">XP ganados</div></div>
          <div class="metric-box"><div class="metric-val">${correctCount}/${total}</div><div class="metric-lbl">Aciertos</div></div>
          <div class="metric-box"><div class="metric-val">${state.progress.streak}</div><div class="metric-lbl">Racha</div></div>
        </div>
        ${Array.isArray(lesson.vocab) && lesson.vocab.length ? `
          <div class="card-alt" style="text-align:left; margin-bottom:16px;">
            <div style="font-size:0.76rem; font-weight:800; color:var(--teal); margin-bottom:6px;">NUEVAS FRASES EN TU BANCO SRS</div>
            ${lesson.vocab.map((v) => `<div style="font-size:0.86rem; padding:3px 0;"><strong>${esc(v.en)}</strong> — ${esc(v.es)}</div>`).join('')}
          </div>
        ` : ''}
        <button class="btn btn-primary btn-full" id="ls-done-btn" type="button">Volver a Ferthi</button>
      </div>
    `;
    box.querySelector('#ls-close').addEventListener('click', () => { closeModal(); renderHome(); });
    box.querySelector('#ls-done-btn').addEventListener('click', () => { closeModal(); if (currentTab === 'home') renderHome(); else if (currentTab === 'practice') renderPractice(); });
  }

  function renderStep() {
    if (idx >= lesson.exercises.length) {
      finishLesson();
      return;
    }
    const ex = lesson.exercises[idx];
    const pct = Math.round((idx / lesson.exercises.length) * 100);
    const typeLabels = {
      listen_pick: 'Escucha y elige',
      build_sentence: 'Arma la frase',
      speak_shadow: 'Habla en voz alta',
      type_translate: 'Escribe en inglés',
      mini_dialogue: 'Mini conversación',
      match_pairs: 'Conecta pares'
    };

    let contentHtml = '';

    if (ex.type === 'listen_pick') {
      contentHtml = `
        <div class="audio-card">
          <button class="audio-big-btn" id="ex-play-audio" type="button" aria-label="Reproducir">${ICONS.volumeBig}</button>
          <div style="flex:1;">
            <div style="font-weight:800; font-size:0.95rem;">Escucha la frase</div>
            <div style="display:flex; gap:8px; margin-top:6px;">
              <button class="msg-action-btn" id="ex-play-normal" type="button">${ICONS.volume} Normal</button>
              <button class="msg-action-btn" id="ex-play-slow" type="button">${ICONS.snail} Lento</button>
            </div>
          </div>
        </div>
        <div class="option-list">
          ${ex.options.map((o, i) => {
            let cls = 'option-btn';
            if (answered) {
              if (i === ex.answer) cls += ' correct';
              else if (i === selectedOpt) cls += ' wrong';
            } else if (selectedOpt === i) cls += ' selected';
            return `<button class="${cls}" data-opt="${i}" type="button" ${answered ? 'disabled' : ''}>${esc(o)}</button>`;
          }).join('')}
        </div>
      `;
    } else if (ex.type === 'mini_dialogue') {
      contentHtml = `
        <div class="card" style="margin-bottom:16px;">
          <div style="font-size:0.74rem; font-weight:800; color:var(--coral); margin-bottom:5px;">${esc(ex.speaker)}</div>
          <div style="font-weight:700; font-size:1.06rem; margin-bottom:8px;">“${esc(ex.speakerLine)}”</div>
          <button class="msg-action-btn" id="ex-play-line" type="button">${ICONS.volume} Escuchar</button>
        </div>
        <div class="option-list">
          ${ex.options.map((o, i) => {
            let cls = 'option-btn';
            if (answered) {
              if (i === ex.answer) cls += ' correct';
              else if (i === selectedOpt) cls += ' wrong';
            } else if (selectedOpt === i) cls += ' selected';
            return `<button class="${cls}" data-opt="${i}" type="button" ${answered ? 'disabled' : ''}>${esc(o)}</button>`;
          }).join('')}
        </div>
      `;
    } else if (ex.type === 'build_sentence') {
      contentHtml = `
        <div class="build-answer-zone" id="build-zone">
          ${placedWords.length
            ? placedWords.map((pw, i) => `<button class="word-chip placed" data-remove-pw="${i}" type="button" ${answered ? 'disabled' : ''}>${esc(pw.w)}</button>`).join('')
            : `<span style="color:var(--text-muted); font-size:0.86rem; margin:auto;">Toca las palabras para armar la frase...</span>`}
        </div>
        <div class="word-bank">
          ${shuffledBank.map((bw, i) => `<button class="word-chip ${bw.used ? 'used' : ''}" data-pick-bw="${i}" type="button" ${answered ? 'disabled' : ''}>${esc(bw.w)}</button>`).join('')}
        </div>
      `;
    } else if (ex.type === 'type_translate') {
      contentHtml = `
        <div class="card-alt" style="margin-bottom:14px;">
          <div style="font-size:0.8rem; color:var(--text-secondary);"><strong>Pista:</strong> ${esc(ex.hint || '')}</div>
        </div>
        <input id="ex-type-input" class="onboard-input" type="text" placeholder="Escribe tu respuesta en inglés..." autocomplete="off" ${answered ? 'disabled' : ''} />
      `;
    } else if (ex.type === 'speak_shadow') {
      contentHtml = `
        <div class="card" style="text-align:center; margin-bottom:16px;">
          <div style="font-family:var(--font-display); font-size:1.3rem; font-weight:800; margin-bottom:6px;">${esc(ex.displayText)}</div>
          <div style="font-size:0.86rem; color:var(--text-secondary); margin-bottom:12px;">${esc(ex.es)}</div>
          <div style="display:flex; justify-content:center; gap:8px;">
            <button class="msg-action-btn" id="ex-shadow-play" type="button">${ICONS.volume} Escuchar</button>
            <button class="msg-action-btn" id="ex-shadow-slow" type="button">${ICONS.snail} Lento</button>
          </div>
        </div>
        <div style="text-align:center; margin:16px 0;">
          <button class="voice-main-btn ${listeningNow ? 'listening' : ''}" id="ex-shadow-mic" type="button" ${answered ? 'disabled' : ''}>${ICONS.micBig}</button>
          <p class="page-sub" style="margin-top:10px; font-size:0.84rem;" id="ex-shadow-status">
            ${listeningNow ? 'Escuchando...' : spokenResult ? `Puntaje de pronunciación: ${spokenResult.score}%` : hasSpeechRecognition() ? 'Toca el micrófono y repite la frase' : 'Tu navegador no soporta micrófono'}
          </p>
          ${spokenResult ? `
            <div class="word-diff">
              ${spokenResult.tokens.map((t) => `<span class="diff-tok ${t.status}">${esc(t.word)}</span>`).join('')}
            </div>
          ` : ''}
          ${!answered ? `<button class="btn btn-ghost btn-sm" id="ex-skip-mic" type="button" style="margin-top:10px;">No puedo hablar ahora (saltar)</button>` : ''}
        </div>
      `;
    } else if (ex.type === 'match_pairs') {
      contentHtml = `
        <div class="match-grid">
          <div class="match-col">
            ${ex.pairs.map((p, i) => `
              <button class="match-btn ${matchedSet.has(i) ? 'matched' : matchSelLeft === i ? 'selected' : ''}" data-ml="${i}" type="button">${esc(p[0])}</button>
            `).join('')}
          </div>
          <div class="match-col">
            ${matchRightOrder.map((r) => `
              <button class="match-btn ${matchedSet.has(r.id) ? 'matched' : matchSelRight === r.id ? 'selected' : ''}" data-mr="${r.id}" type="button">${esc(r.text)}</button>
            `).join('')}
          </div>
        </div>
      `;
    }

    const canCheck = !answered && (
      ((ex.type === 'listen_pick' || ex.type === 'mini_dialogue') && selectedOpt !== null) ||
      (ex.type === 'build_sentence' && placedWords.length > 0) ||
      (ex.type === 'type_translate')
    );

    box.innerHTML = `
      <div class="lesson-header">
        <button class="icon-btn-sm" id="ls-close" type="button" aria-label="Salir">${ICONS.close}</button>
        <div class="progress-track" style="flex:1;"><div class="progress-fill" style="width:${pct}%"></div></div>
        <span style="font-size:0.78rem; font-weight:800; color:var(--text-muted);">${idx + 1}/${lesson.exercises.length}</span>
      </div>
      <div class="lesson-body">
        <div class="lesson-type-label">${typeLabels[ex.type] || 'Reto'}</div>
        <h2 class="lesson-prompt">${esc(ex.prompt)}</h2>
        ${contentHtml}
      </div>
      <div class="lesson-footer ${answered ? (lastResult?.ok ? 'correct' : 'wrong') : ''}">
        ${answered ? `
          <div class="feedback-banner ${lastResult?.ok ? 'correct' : 'wrong'}">
            <div class="feedback-title">${lastResult?.ok ? '¡Excelente!' : 'Buen intento, aprende esto:'}</div>
            <div class="feedback-detail">${esc(lastResult?.detail || ex.tip || '')}</div>
          </div>
          <button class="btn ${lastResult?.ok ? 'btn-emerald' : 'btn-coral'} btn-full" id="ex-continue" type="button">Continuar</button>
        ` : (ex.type === 'speak_shadow' || ex.type === 'match_pairs') ? `
          <div style="text-align:center; font-size:0.82rem; color:var(--text-secondary);">Completa el reto para avanzar</div>
        ` : `
          <button class="btn btn-primary btn-full" id="ex-check" type="button" ${canCheck ? '' : 'disabled'}>Comprobar</button>
        `}
      </div>
    `;

    box.querySelector('#ls-close').addEventListener('click', closeModal);

    // Exercise bindings
    if (ex.type === 'listen_pick') {
      box.querySelector('#ex-play-audio').addEventListener('click', () => speak(ex.audio));
      box.querySelector('#ex-play-normal').addEventListener('click', () => speak(ex.audio));
      box.querySelector('#ex-play-slow').addEventListener('click', () => speak(ex.audio, 0.65));
    }
    if (ex.type === 'mini_dialogue') {
      box.querySelector('#ex-play-line').addEventListener('click', () => speak(ex.speakerLine));
    }
    box.querySelectorAll('[data-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedOpt = Number(b.dataset.opt);
        renderStep();
      });
    });
    box.querySelectorAll('[data-pick-bw]').forEach((b) => {
      b.addEventListener('click', () => {
        const bi = Number(b.dataset.pickBw);
        const item = shuffledBank[bi];
        item.used = true;
        placedWords.push({ w: item.w, bankIdx: bi });
        speak(item.w.replace(/[.,!?]/g, ''), 1.0);
        renderStep();
      });
    });
    box.querySelectorAll('[data-remove-pw]').forEach((b) => {
      b.addEventListener('click', () => {
        const pi = Number(b.dataset.removePw);
        const [removed] = placedWords.splice(pi, 1);
        if (removed) shuffledBank[removed.bankIdx].used = false;
        renderStep();
      });
    });

    if (ex.type === 'speak_shadow') {
      box.querySelector('#ex-shadow-play').addEventListener('click', () => speak(ex.audio));
      box.querySelector('#ex-shadow-slow').addEventListener('click', () => speak(ex.audio, 0.65));
      const skipBtn = box.querySelector('#ex-skip-mic');
      if (skipBtn) skipBtn.addEventListener('click', () => {
        answered = true;
        correctCount += 1;
        lastResult = { ok: true, detail: '¡Sin problema! Cuando estés cómodo, usa el micrófono.' };
        renderStep();
      });
      box.querySelector('#ex-shadow-mic').addEventListener('click', () => {
        if (!hasSpeechRecognition()) {
          showToast('Usa el botón de saltar si tu navegador no permite micrófono.');
          return;
        }
        startListening({
          lang: state.settings.accent,
          onStart: () => { listeningNow = true; renderStep(); },
          onFinal: (spoken) => {
            listeningNow = false;
            spokenResult = scorePronunciation(ex.displayText, spoken);
            answered = true;
            const ok = spokenResult.score >= 60;
            if (ok) correctCount += 1;
            playTone(ok ? 'correct' : 'wrong', state.settings.soundEffects);
            recordActivity(state, { xp: 0, voice: true, skillsDelta: { speaking: 2 } });
            lastResult = {
              ok,
              detail: `${ok ? `¡Muy buena pronunciación (${spokenResult.score}%)!` : `Escuché "${spoken}".`} ${ex.tip}`
            };
            renderStep();
          },
          onError: () => {
            listeningNow = false;
            showToast('No pude captar audio. Intenta de nuevo.');
            renderStep();
          },
          onEnd: () => { listeningNow = false; }
        });
      });
    }

    if (ex.type === 'match_pairs') {
      const checkMatch = () => {
        if (matchSelLeft === null || matchSelRight === null) return;
        if (matchSelLeft === matchSelRight) {
          matchedSet.add(matchSelLeft);
          speak(ex.pairs[matchSelLeft][0], 0.95);
          playTone('correct', state.settings.soundEffects);
          matchSelLeft = null;
          matchSelRight = null;
          if (matchedSet.size === ex.pairs.length) {
            answered = true;
            correctCount += 1;
            lastResult = { ok: true, detail: ex.tip };
          }
          renderStep();
        } else {
          playTone('wrong', state.settings.soundEffects);
          const wrongBtns = box.querySelectorAll('.match-btn.selected');
          wrongBtns.forEach((wb) => wb.classList.add('wrong'));
          setTimeout(() => { matchSelLeft = null; matchSelRight = null; renderStep(); }, 380);
        }
      };
      box.querySelectorAll('[data-ml]').forEach((b) => {
        b.addEventListener('click', () => {
          matchSelLeft = Number(b.dataset.ml);
          speak(ex.pairs[matchSelLeft][0], 0.95);
          if (matchSelRight !== null) checkMatch();
          else renderStep();
        });
      });
      box.querySelectorAll('[data-mr]').forEach((b) => {
        b.addEventListener('click', () => {
          matchSelRight = Number(b.dataset.mr);
          if (matchSelLeft !== null) checkMatch();
          else renderStep();
        });
      });
    }

    const checkBtn = box.querySelector('#ex-check');
    if (checkBtn) {
      checkBtn.addEventListener('click', () => {
        let ok = false;
        let detail = ex.tip || '';
        if (ex.type === 'listen_pick' || ex.type === 'mini_dialogue') {
          ok = selectedOpt === ex.answer;
          if (!ok) detail = `Respuesta correcta: "${ex.options[ex.answer]}". ${ex.tip || ''}`;
        } else if (ex.type === 'build_sentence') {
          const built = placedWords.map((p) => p.w).join(' ');
          const target = ex.answerWords.join(' ');
          ok = built.toLowerCase() === target.toLowerCase();
          if (ex.audio) speak(ex.audio);
          if (!ok) detail = `Frase correcta: "${target}". ${ex.tip || ''}`;
        } else if (ex.type === 'type_translate') {
          const inputVal = (box.querySelector('#ex-type-input')?.value || '').trim().toLowerCase().replace(/[.!?]+$/g, '');
          if (!inputVal) { showToast('Escribe tu respuesta primero'); return; }
          ok = (ex.accepted || []).some((a) => a.replace(/[.!?]+$/g, '') === inputVal)
            || (ex.flexiblePrefix || []).some((pref) => inputVal.startsWith(pref) && inputVal.length > pref.length + 1);
          if (!ok) detail = `Ejemplo correcto: "${ex.displayAnswer}". ${ex.tip || ''}`;
        }
        answered = true;
        if (ok) correctCount += 1;
        playTone(ok ? 'correct' : 'wrong', state.settings.soundEffects);
        lastResult = { ok, detail };
        renderStep();
      });
    }

    const contBtn = box.querySelector('#ex-continue');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        idx += 1;
        if (idx < lesson.exercises.length) initExerciseState();
        renderStep();
      });
    }
  }

  initExerciseState();
  renderStep();
}

// ==========================================================================
// MODAL: SRS FLASHCARDS
// ==========================================================================
function openFlashcardsModal() {
  const ov = document.getElementById('modal-overlay');
  const box = document.getElementById('modal-container');
  ov.classList.remove('hidden');

  const due = state.vocab.filter((v) => v.dueAt <= Date.now());
  const deck = (due.length ? due : state.vocab).slice(0, 12);
  let idx = 0;
  let flipped = false;

  function render() {
    if (idx >= deck.length) {
      playTone('complete', state.settings.soundEffects);
      launchConfetti(1200);
      box.innerHTML = `
        <div class="lesson-header">
          <button class="icon-btn-sm" id="fc-close" type="button">${ICONS.close}</button>
          <div style="font-weight:800;">Repaso SRS</div>
        </div>
        <div class="lesson-body" style="justify-content:center; text-align:center;">
          <div class="summary-score-ring">✓</div>
          <h2 style="font-size:1.5rem;">¡Repaso completado!</h2>
          <p class="page-sub" style="margin:8px 0 22px;">Repasaste ${deck.length} frases. Ferthi te las recordará en el momento exacto.</p>
          <button class="btn btn-primary btn-full" id="fc-done" type="button">Listo</button>
        </div>
      `;
      box.querySelector('#fc-close').addEventListener('click', () => { closeModal(); renderPractice(); renderHome(); });
      box.querySelector('#fc-done').addEventListener('click', () => { closeModal(); renderPractice(); renderHome(); });
      return;
    }

    const card = deck[idx];
    const pct = Math.round((idx / deck.length) * 100);
    box.innerHTML = `
      <div class="lesson-header">
        <button class="icon-btn-sm" id="fc-close" type="button">${ICONS.close}</button>
        <div class="progress-track" style="flex:1;"><div class="progress-fill amber" style="width:${pct}%"></div></div>
        <span style="font-size:0.78rem; font-weight:800; color:var(--text-muted);">${idx + 1}/${deck.length}</span>
      </div>
      <div class="lesson-body">
        <div class="lesson-type-label">Toca la tarjeta para ver la respuesta</div>
        <div class="flashcard-stage">
          <div class="flashcard-inner ${flipped ? 'flipped' : ''}" id="flashcard-el">
            <div class="flashcard-face">
              <span class="badge badge-neutral" style="margin-bottom:14px;">${esc(card.topic)}</span>
              <div class="flash-word">${esc(card.en)}</div>
              ${card.ipa ? `<div class="flash-ipa">${esc(card.ipa)}</div>` : ''}
              <button class="msg-action-btn" id="fc-play" type="button">${ICONS.volume} Escuchar</button>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="flash-word" style="font-size:1.5rem;">${esc(card.es)}</div>
              ${card.example ? `<p style="font-size:0.9rem; color:var(--text-secondary); margin-top:10px;">“${esc(card.example)}”</p>` : ''}
            </div>
          </div>
        </div>
      </div>
      <div class="lesson-footer">
        ${flipped ? `
          <div class="srs-rating-grid">
            <button class="srs-btn srs-again" data-q="1" type="button">Otra vez<span>10 min</span></button>
            <button class="srs-btn srs-hard" data-q="2" type="button">Difícil<span>1 día</span></button>
            <button class="srs-btn srs-good" data-q="3" type="button">Bien<span>3 días</span></button>
            <button class="srs-btn srs-easy" data-q="4" type="button">Fácil<span>+5 días</span></button>
          </div>
        ` : `<button class="btn btn-primary btn-full" id="fc-reveal" type="button">Mostrar significado</button>`}
      </div>
    `;

    box.querySelector('#fc-close').addEventListener('click', () => { closeModal(); renderPractice(); });
    box.querySelector('#fc-play').addEventListener('click', (e) => { e.stopPropagation(); speak(card.en); });
    box.querySelector('#flashcard-el').addEventListener('click', () => { flipped = !flipped; render(); });
    const rev = box.querySelector('#fc-reveal');
    if (rev) rev.addEventListener('click', () => { flipped = true; speak(card.en); render(); });
    box.querySelectorAll('[data-q]').forEach((b) => {
      b.addEventListener('click', () => {
        rateVocabSRS(state, card.id, Number(b.dataset.q));
        updateHeaderStats();
        playTone('tap', state.settings.soundEffects);
        idx += 1;
        flipped = false;
        render();
      });
    });
  }

  render();
}

// ==========================================================================
// MODAL: PRONUNCIATION STUDIO
// ==========================================================================
function openPronunciationModal() {
  const ov = document.getElementById('modal-overlay');
  const box = document.getElementById('modal-container');
  ov.classList.remove('hidden');

  let idx = 0;
  let result = null;
  let listening = false;
  let spokenRaw = '';

  function render() {
    const item = PRONUNCIATION_DRILLS[idx % PRONUNCIATION_DRILLS.length];
    box.innerHTML = `
      <div class="lesson-header">
        <button class="icon-btn-sm" id="pr-close" type="button">${ICONS.close}</button>
        <div style="font-weight:800;">Estudio de Pronunciación</div>
      </div>
      <div class="lesson-body" style="justify-content:center;">
        <div class="card" style="text-align:center; padding:22px 18px;">
          <span class="badge badge-coral" style="margin-bottom:10px;">Frase ${idx + 1} de ${PRONUNCIATION_DRILLS.length}</span>
          <div style="font-family:var(--font-display); font-size:1.38rem; font-weight:800; line-height:1.25;">${esc(item.text)}</div>
          <div class="vocab-ipa" style="margin:8px 0;">${esc(item.ipa)}</div>
          <p style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:14px;">${esc(item.es)}</p>
          <div style="display:flex; justify-content:center; gap:8px;">
            <button class="msg-action-btn" id="pr-play" type="button">${ICONS.volume} Escuchar</button>
            <button class="msg-action-btn" id="pr-slow" type="button">${ICONS.snail} Lento</button>
          </div>
        </div>

        <div style="text-align:center; margin-top:24px;">
          <button class="voice-main-btn ${listening ? 'listening' : ''}" id="pr-mic" type="button">${ICONS.micBig}</button>
          <p class="page-sub" style="margin-top:10px;">
            ${listening ? 'Habla ahora...' : result ? `Precisión: ${result.score}% · Escuché: "${esc(spokenRaw)}"` : 'Toca el micrófono y repite la frase'}
          </p>
          ${result ? `<div class="word-diff">${result.tokens.map((t) => `<span class="diff-tok ${t.status}">${esc(t.word)}</span>`).join('')}</div>` : ''}
        </div>
      </div>
      <div class="lesson-footer">
        <button class="btn btn-primary btn-full" id="pr-next" type="button">Siguiente frase</button>
      </div>
    `;

    box.querySelector('#pr-close').addEventListener('click', closeModal);
    box.querySelector('#pr-play').addEventListener('click', () => speak(item.text));
    box.querySelector('#pr-slow').addEventListener('click', () => speak(item.text, 0.65));
    box.querySelector('#pr-next').addEventListener('click', () => {
      idx = (idx + 1) % PRONUNCIATION_DRILLS.length;
      result = null;
      spokenRaw = '';
      render();
      speak(PRONUNCIATION_DRILLS[idx].text);
    });
    box.querySelector('#pr-mic').addEventListener('click', () => {
      if (!hasSpeechRecognition()) {
        showToast('Tu navegador no soporta reconocimiento de voz.');
        return;
      }
      startListening({
        lang: state.settings.accent,
        onStart: () => { listening = true; render(); },
        onFinal: (txt) => {
          listening = false;
          spokenRaw = txt;
          result = scorePronunciation(item.text, txt);
          recordActivity(state, { xp: 6, minutes: 0.5, voice: true, skillsDelta: { speaking: 2 } });
          updateHeaderStats();
          playTone(result.score >= 70 ? 'correct' : 'wrong', state.settings.soundEffects);
          render();
        },
        onError: () => {
          listening = false;
          showToast('No capté audio, intenta de nuevo.');
          render();
        }
      });
    });
  }

  render();
  setTimeout(() => speak(PRONUNCIATION_DRILLS[0].text), 250);
}

// ==========================================================================
// BOOTSTRAP
// ==========================================================================
function init() {
  applyTheme();
  updateHeaderStats();

  // Header controls
  document.getElementById('btn-header-theme')?.addEventListener('click', () => {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    saveState(state);
    applyTheme();
    if (currentTab === 'settings') renderSettings();
  });
  document.getElementById('btn-header-streak')?.addEventListener('click', () => switchTab('progress'));
  document.getElementById('btn-header-xp')?.addEventListener('click', () => switchTab('progress'));

  // Bottom navigation
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // PWA install event
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (currentTab === 'settings') renderSettings();
  });

  // Service worker registration
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Initial view
  renderOnboarding();
  renderHome();
}

init();
