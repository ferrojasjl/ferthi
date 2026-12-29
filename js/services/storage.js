import { SEED_VOCAB } from '../data/curriculum.js';

const STORAGE_KEY = 'ferthi_state_v1';

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildInitialVocab() {
  const now = Date.now();
  return SEED_VOCAB.map((v, i) => ({
    id: `v-seed-${i}`,
    en: v.en,
    es: v.es,
    ipa: v.ipa || '',
    topic: v.topic || 'General',
    example: v.example || '',
    level: v.level || 'A1',
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    dueAt: now - 1000
  }));
}

export function createDefaultState() {
  return {
    onboarded: false,
    profile: {
      name: '',
      startLevel: 'A1',
      dailyGoalMinutes: 15,
      topics: ['Vida diaria', 'Viajes'],
      targetYear: 2027
    },
    settings: {
      theme: 'light',
      accent: 'en-US',
      speechRate: 0.92,
      autoSpeak: true,
      soundEffects: true,
      aiProvider: 'local', // 'local' | 'gemini' | 'openai'
      geminiKey: '',
      geminiModel: 'gemini-2.5-flash',
      openaiKey: '',
      openaiModel: 'gpt-4o-mini',
      useOpenAiTts: false
    },
    progress: {
      xp: 0,
      streak: 0,
      bestStreak: 0,
      lastPracticeDate: null,
      streakFreezes: 1,
      totalMinutes: 0,
      completedLessons: {}, // { lessonId: { stars, bestScore, count, lastAt } }
      dailyActivity: {},    // { 'YYYY-MM-DD': { xp, minutes, lessons, messages } }
      skills: {
        listening: 8,
        speaking: 5,
        writing: 6,
        reading: 10,
        vocabulary: 12
      },
      aiMessagesCount: 0,
      voiceTurnsCount: 0,
      srsReviewsCount: 0,
      completedScenarios: []
    },
    vocab: buildInitialVocab(),
    chats: {} // { scenarioId: [ { role, text, es, correction, tip, suggestions, ts } ] }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      profile: { ...def.profile, ...(parsed.profile || {}) },
      settings: { ...def.settings, ...(parsed.settings || {}) },
      progress: {
        ...def.progress,
        ...(parsed.progress || {}),
        skills: { ...def.progress.skills, ...((parsed.progress && parsed.progress.skills) || {}) },
        completedLessons: { ...((parsed.progress && parsed.progress.completedLessons) || {}) },
        dailyActivity: { ...((parsed.progress && parsed.progress.dailyActivity) || {}) }
      },
      vocab: Array.isArray(parsed.vocab) && parsed.vocab.length ? parsed.vocab : def.vocab,
      chats: parsed.chats || {}
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('No se pudo guardar el estado local:', e);
  }
}

export function recordActivity(state, { xp = 0, minutes = 0, lesson = false, message = false, voice = false, srs = false, skillsDelta = {} }) {
  const tk = todayKey();
  const prev = state.progress.dailyActivity[tk] || { xp: 0, minutes: 0, lessons: 0, messages: 0 };
  state.progress.dailyActivity[tk] = {
    xp: prev.xp + xp,
    minutes: prev.minutes + minutes,
    lessons: prev.lessons + (lesson ? 1 : 0),
    messages: prev.messages + (message ? 1 : 0)
  };

  state.progress.xp += xp;
  state.progress.totalMinutes += minutes;
  if (message) state.progress.aiMessagesCount += 1;
  if (voice) state.progress.voiceTurnsCount += 1;
  if (srs) state.progress.srsReviewsCount += 1;

  // Update skills capped 0..100
  Object.entries(skillsDelta).forEach(([k, delta]) => {
    if (typeof state.progress.skills[k] === 'number') {
      state.progress.skills[k] = Math.min(100, Math.round(state.progress.skills[k] + delta));
    }
  });

  // Update streak
  const last = state.progress.lastPracticeDate;
  if (last !== tk) {
    if (!last) {
      state.progress.streak = 1;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yk = todayKey(yesterday);
      if (last === yk) {
        state.progress.streak += 1;
      } else {
        const twoDaysAgo = new Date();
        twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
        if (last === todayKey(twoDaysAgo) && state.progress.streakFreezes > 0) {
          state.progress.streakFreezes -= 1;
          state.progress.streak += 1;
        } else {
          state.progress.streak = 1;
        }
      }
    }
    state.progress.lastPracticeDate = tk;
    if (state.progress.streak > state.progress.bestStreak) {
      state.progress.bestStreak = state.progress.streak;
    }
  }
  saveState(state);
}

export function addVocabItem(state, item) {
  const norm = item.en.trim().toLowerCase();
  if (!norm) return false;
  const exists = state.vocab.some((v) => v.en.trim().toLowerCase() === norm);
  if (exists) return false;
  state.vocab.unshift({
    id: `v-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    en: item.en.trim(),
    es: (item.es || '').trim() || 'Frase guardada',
    ipa: item.ipa || '',
    topic: item.topic || 'Personal',
    example: item.example || '',
    level: item.level || state.profile.startLevel || 'A1',
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    dueAt: Date.now()
  });
  saveState(state);
  return true;
}

export function rateVocabSRS(state, vocabId, quality) {
  // quality: 1 (again), 2 (hard), 3 (good), 4 (easy)
  const card = state.vocab.find((v) => v.id === vocabId);
  if (!card) return;
  const dayMs = 24 * 60 * 60 * 1000;
  if (quality === 1) {
    card.reps = 0;
    card.intervalDays = 0;
    card.dueAt = Date.now() + 10 * 60 * 1000;
  } else if (quality === 2) {
    card.reps += 1;
    card.intervalDays = Math.max(1, Math.round((card.intervalDays || 1) * 1.2));
    card.ease = Math.max(1.3, card.ease - 0.12);
    card.dueAt = Date.now() + card.intervalDays * dayMs;
  } else if (quality === 3) {
    card.reps += 1;
    card.intervalDays = card.reps === 1 ? 1 : card.reps === 2 ? 3 : Math.round(card.intervalDays * card.ease);
    card.dueAt = Date.now() + card.intervalDays * dayMs;
  } else {
    card.reps += 1;
    card.intervalDays = Math.max(4, Math.round((card.intervalDays || 2) * (card.ease + 0.35)));
    card.ease += 0.12;
    card.dueAt = Date.now() + card.intervalDays * dayMs;
  }
  recordActivity(state, { xp: 4, minutes: 0.5, srs: true, skillsDelta: { vocabulary: 1 } });
}

export function getEstimatedCEFR(xp) {
  if (xp < 180) return { code: 'A1', label: 'Principiante', pct: Math.min(100, Math.round((xp / 180) * 100)) };
  if (xp < 520) return { code: 'A2', label: 'Básico práctico', pct: Math.min(100, Math.round(((xp - 180) / 340) * 100)) };
  if (xp < 1100) return { code: 'B1', label: 'Intermedio activo', pct: Math.min(100, Math.round(((xp - 520) / 580) * 100)) };
  return { code: 'B2', label: 'Fluidez 2027', pct: Math.min(100, Math.round(((xp - 1100) / 900) * 100)) };
}

export function getAchievements(state) {
  const p = state.progress;
  const lessonsDone = Object.keys(p.completedLessons).length;
  return [
    { id: 'first-step', icon: '🌱', title: 'Primer paso', desc: 'Completa tu primera lección', unlocked: lessonsDone >= 1 },
    { id: 'first-chat', icon: '💬', title: 'Rompehielos', desc: 'Envía 3 mensajes al Tutor IA', unlocked: p.aiMessagesCount >= 3 },
    { id: 'voice-brave', icon: '🎙️', title: 'Voz sin miedo', desc: 'Usa el micrófono 3 veces', unlocked: p.voiceTurnsCount >= 3 },
    { id: 'streak-3', icon: '🔥', title: 'Constancia 3', desc: 'Mantén 3 días de racha', unlocked: p.bestStreak >= 3 },
    { id: 'streak-7', icon: '⚡', title: 'Semana imparable', desc: 'Alcanza 7 días de racha', unlocked: p.bestStreak >= 7 },
    { id: 'vocab-20', icon: '🧠', title: 'Coleccionista', desc: 'Guarda o repasa 20 palabras', unlocked: state.vocab.length >= 20 || p.srsReviewsCount >= 10 },
    { id: 'xp-250', icon: '🏆', title: 'Rumbo a A2', desc: 'Suma 250 XP en Ferthi', unlocked: p.xp >= 250 },
    { id: 'chat-20', icon: '🌎', title: 'Conversador 2027', desc: 'Mantén 20 turnos con la IA', unlocked: p.aiMessagesCount >= 20 }
  ];
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return createDefaultState();
}
