/**
 * Ferthi Voice Engine — TTS (native Web Speech + optional OpenAI neural TTS)
 * + STT (SpeechRecognition) + word-by-word pronunciation scoring.
 */

let currentAudio = null;
let activeRecognition = null;

export function hasSpeechRecognition() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function stopSpeaking() {
  try {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  } catch {}
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio = null;
    } catch {}
  }
}

function pickEnglishVoice(accent = 'en-US') {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  const preferredNames = [
    'Samantha', 'Google US English', 'Aria', 'Jenny', 'Ava', 'Allison',
    'Daniel', 'Google UK English Female', 'Karen', 'Moira'
  ];
  const langExact = voices.filter((v) => v.lang.toLowerCase() === accent.toLowerCase());
  const langAny = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  for (const name of preferredNames) {
    const match = langExact.find((v) => v.name.includes(name)) || langAny.find((v) => v.name.includes(name));
    if (match) return match;
  }
  return langExact[0] || langAny[0] || voices[0];
}

export async function speakText(text, options = {}) {
  const {
    rate = 0.92,
    accent = 'en-US',
    openaiKey = '',
    useOpenAiTts = false,
    onStart = null,
    onEnd = null
  } = options;

  stopSpeaking();
  if (!text || !text.trim()) return;

  // Optional neural TTS if user configured OpenAI key & enabled it
  if (useOpenAiTts && openaiKey && openaiKey.startsWith('sk-')) {
    try {
      if (onStart) onStart();
      const resp = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: accent === 'en-GB' ? 'fable' : 'nova',
          input: text,
          speed: Math.min(1.5, Math.max(0.5, rate))
        })
      });
      if (resp.ok) {
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        currentAudio = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          if (currentAudio === audio) currentAudio = null;
          if (onEnd) onEnd();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          if (onEnd) onEnd();
        };
        await audio.play();
        return;
      }
    } catch {
      // Fallback cleanly to native browser TTS
    }
  }

  // Native Web Speech API
  if (!window.speechSynthesis) {
    if (onEnd) onEnd();
    return;
  }

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = accent;
  utter.rate = Math.min(1.4, Math.max(0.55, rate));
  utter.pitch = 1.0;
  const voice = pickEnglishVoice(accent);
  if (voice) utter.voice = voice;

  utter.onstart = () => { if (onStart) onStart(); };
  utter.onend = () => { if (onEnd) onEnd(); };
  utter.onerror = () => { if (onEnd) onEnd(); };

  try {
    window.speechSynthesis.speak(utter);
  } catch {
    if (onEnd) onEnd();
  }
}

export function stopListening() {
  if (activeRecognition) {
    try {
      activeRecognition.abort();
    } catch {}
    activeRecognition = null;
  }
}

export function startListening({ lang = 'en-US', onResult, onFinal, onError, onStart, onEnd }) {
  stopListening();
  stopSpeaking();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (onError) onError('unsupported');
    return null;
  }

  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  let finalText = '';
  let emittedFinal = false;

  rec.onstart = () => { if (onStart) onStart(); };
  rec.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const t = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalText += t + ' ';
      } else {
        interim += t;
      }
    }
    const combined = (finalText + interim).trim();
    if (onResult) onResult(combined, !!finalText.trim());
  };

  rec.onerror = (event) => {
    activeRecognition = null;
    if (event.error === 'aborted') return;
    if (onError) onError(event.error || 'unknown');
  };

  rec.onend = () => {
    activeRecognition = null;
    if (finalText.trim() && !emittedFinal) {
      emittedFinal = true;
      if (onFinal) onFinal(finalText.trim());
    }
    if (onEnd) onEnd();
  };

  activeRecognition = rec;
  try {
    rec.start();
  } catch {
    if (onError) onError('start_failed');
  }
  return rec;
}

// ---------- Pronunciation Comparison ----------

function normalizeTokens(str) {
  return (str || '')
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function wordSimilarity(a, b) {
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (!maxLen) return 1;
  return Math.max(0, 1 - levenshtein(a, b) / maxLen);
}

export function scorePronunciation(expected, spoken) {
  const expDisplay = expected.replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean);
  const expTokens = normalizeTokens(expected);
  const spkTokens = normalizeTokens(spoken);

  if (!expTokens.length) return { score: 0, tokens: [] };

  let total = 0;
  const used = new Set();
  const tokens = expTokens.map((tok, i) => {
    let best = 0;
    let bestIdx = -1;
    spkTokens.forEach((sTok, j) => {
      if (used.has(j)) return;
      const sim = wordSimilarity(tok, sTok);
      if (sim > best) {
        best = sim;
        bestIdx = j;
      }
    });
    if (bestIdx >= 0 && best >= 0.65) used.add(bestIdx);
    const status = best >= 0.85 ? 'ok' : best >= 0.58 ? 'close' : 'miss';
    total += status === 'ok' ? 1 : status === 'close' ? 0.65 : 0;
    return { word: expDisplay[i] || tok, status, sim: best };
  });

  const score = Math.round((total / expTokens.length) * 100);
  return { score, tokens };
}
