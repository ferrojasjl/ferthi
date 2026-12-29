/**
 * Ferthi Hybrid AI Tutor Engine
 * - Uses live Gemini or OpenAI API when the user provides a key in Settings.
 * - Seamlessly falls back to a smart built-in tutor + Spanish-speaker grammar checker
 *   so the app is immediately engaging and useful without any API key.
 */

const SPANISH_SPEAKER_CHECKS = [
  {
    re: /\bi\s+have\s+(\d+|twenty|thirty|forty|eighteen|nineteen|twenty[- ]\w+)\s+years?\b/i,
    fix: (m) => `I am ${m[1]} years old`,
    why: 'En inglés la edad usa el verbo "to be" (I am...), nunca "have".'
  },
  {
    re: /\bi\s+am\s+agree\b/i,
    fix: () => 'I agree',
    why: '"Agree" ya es un verbo, así que no lleva "am" antes.'
  },
  {
    re: /\bpeople\s+is\b/i,
    fix: () => 'people are',
    why: '"People" es plural en inglés, siempre usa "are".'
  },
  {
    re: /\bdepend(s)?\s+of\b/i,
    fix: (m) => `depend${m[1] || ''} on`,
    why: 'La preposición correcta es "depend ON", no "of".'
  },
  {
    re: /\blisten\s+(music|to\s+the\s+music|songs|podcasts?)\b/i,
    fix: (m) => `listen to ${m[1].replace(/^to\s+the\s+/i, '')}`,
    why: 'Siempre lleva "to" después de "listen" antes de lo que escuchas.'
  },
  {
    re: /\bmarried\s+with\b/i,
    fix: () => 'married to',
    why: 'En inglés se dice "married TO someone".'
  },
  {
    re: /\bin\s+the\s+weekend\b/i,
    fix: () => 'on the weekend',
    why: 'Usa "on the weekend" (EE. UU.) o "at the weekend" (UK).'
  },
  {
    re: /\bvery\s+much\s+happy\b|\bmuch\s+good\b/i,
    fix: () => 'very happy / really good',
    why: 'Usa "very" o "really" con adjetivos.'
  },
  {
    re: /\bi\s+want\s+(a\s+coffee|coffee|water|a\s+latte|food)\b/i,
    fix: (m) => `I would like ${m[1]} (o "Could I have ${m[1]}?")`,
    why: '"I want" suena un poco directo; "I would like" o "Could I have" suena mucho más amable.'
  },
  {
    re: /\bi\s+no\s+(understand|know|have|like|want)\b/i,
    fix: (m) => `I don't ${m[1]}`,
    why: 'Para negar verbos en presente simple usa "don\'t" antes del verbo.'
  },
  {
    re: /\bmore\s+better\b/i,
    fix: () => 'much better',
    why: '"Better" ya es comparativo; no necesita "more".'
  },
  {
    re: /\bexplain\s+me\b/i,
    fix: () => 'explain to me',
    why: 'Se dice "explain TO me".'
  },
  {
    re: /\bi\s+work\s+in\s+home\b|\bi\s+work\s+on\s+home\b/i,
    fix: () => 'I work from home',
    why: 'La expresión correcta es "work from home".'
  },
  {
    re: /\bmake\s+a\s+question\b/i,
    fix: () => 'ask a question',
    why: 'En inglés las preguntas se "piden" (ask a question), no se "hacen".'
  },
  {
    re: /\bgo\s+to\s+home\b/i,
    fix: () => 'go home',
    why: '"Home" no lleva "to" cuando usas "go".'
  }
];

function analyzeLocalGrammar(text) {
  const clean = text.trim();
  const hits = [];
  for (const rule of SPANISH_SPEAKER_CHECKS) {
    const match = clean.match(rule.re);
    if (match) {
      hits.push({ fix: rule.fix(match), why: rule.why });
      if (hits.length >= 2) break;
    }
  }
  if (hits.length) {
    return {
      correction: `Sugerencia: ${hits.map((h) => `"${h.fix}"`).join(' · ')}`,
      tip: hits.map((h) => h.why).join(' ')
    };
  }
  if (/^[a-z]/.test(clean) && clean.length > 5 && !clean.includes(' ')) {
    return {
      correction: '',
      tip: '¡Buen inicio! Intenta responder con una frase completa para ganar más fluidez.'
    };
  }
  if (clean.split(/\s+/).length >= 4 && /\b(because|actually|really|would|could|today|tomorrow|weekend|learning|practice)\b/i.test(clean)) {
    return {
      correction: '',
      tip: '¡Excelente estructura! Muy natural tu respuesta.'
    };
  }
  return { correction: '', tip: '' };
}

function smartLocalReply(userText, scenario, turnIndex) {
  const lower = userText.toLowerCase();
  const feedback = analyzeLocalGrammar(userText);

  // Detect Spanish input and gently guide back to English
  if (/[áéíóúñ¿¡]|\b(hola|quiero|como|cómo|tengo|estoy|puedo|gracias|bien|mal|no sé|ayuda)\b/i.test(lower)) {
    return {
      reply: "I love the energy! Try saying that in English—even if it's simple. I'll help you polish it!",
      reply_es: '¡Me encanta tu energía! Intenta decirlo en inglés, aunque sea sencillo. ¡Yo te ayudo a pulirlo!',
      correction: feedback.correction || '¡No tengas miedo de equivocarte en inglés!',
      tip: 'Puedes usar una de las frases sugeridas de abajo si necesitas ayuda.',
      suggestions: scenario.suggestions.slice(0, 3),
      provider: 'local'
    };
  }

  // Scenario-specific multi-turn branches
  if (scenario.id === 'cafe') {
    if (/(coffee|latte|tea|iced|espresso|water|drink|croissant|sandwich|bagel|have|like|get)/i.test(lower)) {
      if (turnIndex < 2) {
        return {
          reply: "Awesome choice! Would you like that hot or iced, and is it for here or to go?",
          reply_es: '¡Excelente elección! ¿Lo quieres caliente o frío, y es para tomar aquí o para llevar?',
          ...feedback,
          suggestions: ["Iced and to go, please.", "Hot, for here please.", "What sizes do you have?"],
          provider: 'local'
        };
      }
      return {
        reply: "Got it! That'll be $4.75. Would you like to pay by card or cash?",
        reply_es: '¡Listo! Serían $4.75. ¿Te gustaría pagar con tarjeta o en efectivo?',
        ...feedback,
        suggestions: ["By card, please.", "Cash, here you go.", "Thank you so much!"],
        provider: 'local'
      };
    }
    if (/(card|cash|pay|here|thanks|thank you)/i.test(lower)) {
      return {
        reply: "Perfect, here's your order! Have an amazing day and enjoy your coffee!",
        reply_es: '¡Perfecto, aquí está tu pedido! ¡Que tengas un día increíble y disfruta tu café!',
        ...feedback,
        suggestions: ["Thanks! Have a great day!", "Could I also get a napkin?", "I'll come back tomorrow!"],
        provider: 'local'
      };
    }
  }

  if (scenario.id === 'airport') {
    if (/(passport|london|madrid|new york|tokyo|miami|flying|flight|ticket)/i.test(lower)) {
      return {
        reply: "Thank you! Are you checking any bags today, or do you only have a carry-on?",
        reply_es: '¡Gracias! ¿Vas a documentar alguna maleta hoy o solo llevas equipaje de mano?',
        ...feedback,
        suggestions: ["Only a carry-on bag.", "I have one suitcase to check.", "Can I get a window seat?"],
        provider: 'local'
      };
    }
    if (/(bag|carry|suitcase|seat|window|aisle|gate)/i.test(lower)) {
      return {
        reply: "All set! Here is your boarding pass. Your flight leaves from Gate 14B, and boarding starts in 40 minutes.",
        reply_es: '¡Todo listo! Aquí está tu tarjeta de embarque. Tu vuelo sale de la puerta 14B y el embarque empieza en 40 minutos.',
        ...feedback,
        suggestions: ["Thank you! Where is security?", "Is the flight on time?", "Have a nice day!"],
        provider: 'local'
      };
    }
  }

  if (scenario.id === 'friends') {
    if (/(english|practice|learn|goal|2027|music|movie|series|work|travel|hobby|love)/i.test(lower)) {
      return {
        reply: "That's so cool! I'm actually trying to learn a new language too. What kind of music or movies do you enjoy?",
        reply_es: '¡Qué genial! De hecho, yo también intento aprender un nuevo idioma. ¿Qué tipo de música o películas disfrutas?',
        ...feedback,
        suggestions: ["I love sci-fi movies and pop music.", "I mostly watch series on weekends.", "What about you?"],
        provider: 'local'
      };
    }
    if (/(weekend|plan|saturday|sunday|movie|what about you)/i.test(lower)) {
      return {
        reply: "On Saturday I might grab coffee with friends and go for a walk. You should join us sometime!",
        reply_es: 'El sábado quizá tome un café con amigos y salga a caminar. ¡Deberías unirte algún día!',
        ...feedback,
        suggestions: ["I'd love that, count me in!", "Sounds like a great plan.", "Let's stay in touch!"],
        provider: 'local'
      };
    }
  }

  if (scenario.id === 'interview') {
    if (turnIndex < 2) {
      return {
        reply: "That sounds impressive! What would you say is your biggest strength when working with a team?",
        reply_es: '¡Eso suena impresionante! ¿Cuál dirías que es tu mayor fortaleza al trabajar en equipo?',
        ...feedback,
        suggestions: ["I'm a fast learner and a good communicator.", "I stay calm under pressure.", "I really enjoy solving hard problems."],
        provider: 'local'
      };
    }
    return {
      reply: "Great answer! Finally, where do you see yourself in 2027 and why are you excited about this role?",
      reply_es: '¡Gran respuesta! Por último, ¿dónde te ves en 2027 y por qué te entusiasma este puesto?',
      ...feedback,
      suggestions: ["By 2027, I want to lead projects in English.", "I'm excited to grow and contribute globally.", "Thank you for this opportunity!"],
      provider: 'local'
    };
  }

  if (scenario.id === 'hotel') {
    if (/(reservation|yes|name|book)/i.test(lower)) {
      return {
        reply: "Found it! Here's your key card for room 412. Breakfast is from 7 to 10 AM. Do you have any questions?",
        reply_es: '¡La encontré! Aquí está tu llave para la habitación 412. El desayuno es de 7 a 10 AM. ¿Tienes alguna pregunta?',
        ...feedback,
        suggestions: ["What is the Wi-Fi password?", "Is there a gym in the hotel?", "Could I ask for extra towels?"],
        provider: 'local'
      };
    }
    if (/(wifi|wi-fi|password|breakfast|towel|gym)/i.test(lower)) {
      return {
        reply: "Of course! The Wi-Fi network is 'HotelGuest' and the password is 'welcome2027'. Let me know if you need anything else!",
        reply_es: '¡Claro! La red Wi-Fi es "HotelGuest" y la contraseña es "welcome2027". ¡Avísame si necesitas algo más!',
        ...feedback,
        suggestions: ["Thanks a lot, you're very helpful!", "Where is the elevator?", "That's all for now!"],
        provider: 'local'
      };
    }
  }

  // General intelligent conversational replies (Charla libre / fallback)
  const genericBranches = [
    {
      match: /(tired|sleepy|stress|busy|bad|hard|difficult)/i,
      reply: "I totally understand that. Take a deep breath—even five minutes of English today counts! What made your day busy?",
      reply_es: 'Lo entiendo totalmente. Respira hondo: ¡incluso 5 minutos de inglés hoy cuentan! ¿Qué hizo tu día tan ocupado?',
      suggestions: ["I had a lot of work today.", "I didn't sleep well last night.", "I'm feeling better now!"]
    },
    {
      match: /(great|good|happy|awesome|excited|amazing|fine|well)/i,
      reply: "Love to hear that! Keeping good energy helps you remember vocabulary faster. What are you excited about this week?",
      reply_es: '¡Me encanta escuchar eso! Mantener buena energía te ayuda a recordar vocabulario más rápido. ¿Qué te entusiasma esta semana?',
      suggestions: ["I'm excited to practice speaking.", "I have plans with my friends.", "I want to learn 10 new phrases."]
    },
    {
      match: /(travel|trip|vacation|country|city|london|usa|spain|japan)/i,
      reply: "Traveling is one of the best reasons to learn English! If you could fly anywhere in 2027, where would you go first?",
      reply_es: '¡Viajar es una de las mejores razones para aprender inglés! Si pudieras volar a cualquier lugar en 2027, ¿a dónde irías primero?',
      suggestions: ["I would love to visit New York.", "I'd go to London or Scotland.", "Maybe Japan to try the food!"]
    },
    {
      match: /(work|job|boss|meeting|office|remote|tech|project)/i,
      reply: "Nice! Being able to speak clearly at work opens huge doors. Do you prefer working from home or from an office?",
      reply_es: '¡Genial! Poder hablar con claridad en el trabajo abre puertas enormes. ¿Prefieres trabajar desde casa o en oficina?',
      suggestions: ["I prefer working from home.", "I like a mix of both.", "Working in a team keeps me motivated."]
    },
    {
      match: /(food|eat|coffee|pizza|sushi|dinner|lunch|cook)/i,
      reply: "Now you're making me hungry! What's your absolute favorite dish to eat or cook?",
      reply_es: '¡Ahora me estás dando hambre! ¿Cuál es tu platillo favorito absoluto para comer o cocinar?',
      suggestions: ["I really love homemade pasta.", "My favorite food is sushi.", "I usually cook something simple."]
    }
  ];

  for (const b of genericBranches) {
    if (b.match.test(lower)) {
      return {
        reply: b.reply,
        reply_es: b.reply_es,
        ...feedback,
        suggestions: b.suggestions,
        provider: 'local'
      };
    }
  }

  const starters = [
    {
      reply: "Interesting! Could you tell me a little more about that? Give me one extra detail in English.",
      reply_es: '¡Interesante! ¿Me puedes contar un poco más? Dame un detalle extra en inglés.',
      suggestions: ["Sure, I think it's really fun.", "Actually, it's something new for me.", "How about you?"]
    },
    {
      reply: "Nice job keeping the conversation going! How does that make you feel, and what will you do next?",
      reply_es: '¡Buen trabajo manteniendo la conversación! ¿Cómo te hace sentir eso y qué harás después?',
      suggestions: ["It makes me feel motivated.", "I'm going to practice more tonight.", "Let's change the topic!"]
    },
    {
      reply: "I get what you mean! By the way, if you had to explain this to a friend tomorrow, how would you summarize it?",
      reply_es: '¡Entiendo lo que dices! Por cierto, si tuvieras que explicarle esto a un amigo mañana, ¿cómo lo resumirías?',
      suggestions: ["I'd say practice makes progress.", "I would tell them to try it too.", "What do you think?"]
    }
  ];
  const pick = starters[turnIndex % starters.length];
  return {
    reply: pick.reply,
    reply_es: pick.reply_es,
    ...feedback,
    suggestions: pick.suggestions,
    provider: 'local'
  };
}

function parseJsonSafe(rawText) {
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch {}
    }
  }
  return null;
}

function buildSystemInstruction(scenario, userLevel, userName) {
  return `${scenario.systemPrompt}
Student name: ${userName || 'Student'}. Target CEFR level: ${userLevel || 'A1'}.
Goal: Help them practice writing, speaking, and listening in English toward fluency in 2027.
Respond strictly in valid JSON with this exact shape:
{
  "reply": "Natural reply in English (1-3 short conversational sentences matched to ${userLevel} level)",
  "reply_es": "Natural Spanish translation of your reply",
  "correction": "If the student made a grammar/spelling error or unnatural phrase, show the improved English version briefly; otherwise empty string",
  "tip": "Brief encouraging explanation in Spanish (1 sentence max) if there was an error or a great phrasing tip; otherwise empty string",
  "suggestions": ["Short natural reply option 1", "Option 2", "Option 3"]
}`;
}

async function callGemini({ apiKey, model, scenario, history, userText, userLevel, userName }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-2.5-flash')}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = history.slice(-8).map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }]
  }));
  contents.push({ role: 'user', parts: [{ text: userText }] });

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: buildSystemInstruction(scenario, userLevel, userName) }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        responseMimeType: 'application/json'
      }
    })
  });
  if (!resp.ok) throw new Error(`Gemini HTTP ${resp.status}`);
  const data = await resp.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = parseJsonSafe(raw);
  if (!parsed || !parsed.reply) throw new Error('Invalid Gemini JSON');
  return {
    reply: String(parsed.reply),
    reply_es: String(parsed.reply_es || ''),
    correction: String(parsed.correction || ''),
    tip: String(parsed.tip || ''),
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : [],
    provider: 'gemini'
  };
}

async function callOpenAI({ apiKey, model, scenario, history, userText, userLevel, userName }) {
  const messages = [
    { role: 'system', content: buildSystemInstruction(scenario, userLevel, userName) },
    ...history.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text
    })),
    { role: 'user', content: userText }
  ];

  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })
  });
  if (!resp.ok) throw new Error(`OpenAI HTTP ${resp.status}`);
  const data = await resp.json();
  const raw = data?.choices?.[0]?.message?.content || '';
  const parsed = parseJsonSafe(raw);
  if (!parsed || !parsed.reply) throw new Error('Invalid OpenAI JSON');
  return {
    reply: String(parsed.reply),
    reply_es: String(parsed.reply_es || ''),
    correction: String(parsed.correction || ''),
    tip: String(parsed.tip || ''),
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : [],
    provider: 'openai'
  };
}

export async function sendTutorMessage({ state, scenario, history, userText }) {
  const s = state.settings;
  const userLevel = state.profile.startLevel || 'A1';
  const userName = state.profile.name || 'Student';
  const turnIndex = history.filter((m) => m.role === 'user').length;

  try {
    if (s.aiProvider === 'gemini' && s.geminiKey.trim()) {
      return await callGemini({
        apiKey: s.geminiKey.trim(),
        model: s.geminiModel.trim() || 'gemini-2.5-flash',
        scenario,
        history,
        userText,
        userLevel,
        userName
      });
    }
    if (s.aiProvider === 'openai' && s.openaiKey.trim()) {
      return await callOpenAI({
        apiKey: s.openaiKey.trim(),
        model: s.openaiModel.trim() || 'gpt-4o-mini',
        scenario,
        history,
        userText,
        userLevel,
        userName
      });
    }
  } catch (err) {
    console.warn('API en vivo no disponible, usando Ferthi Local:', err);
    const local = smartLocalReply(userText, scenario, turnIndex);
    local.fallbackNotice = 'Sin conexión a tu API Key: respondí con el motor local de Ferthi.';
    return local;
  }

  return smartLocalReply(userText, scenario, turnIndex);
}

export async function testAiConnection(settings) {
  const dummyScenario = {
    id: 'test',
    systemPrompt: 'Say hi in one tiny friendly sentence.'
  };
  const fakeState = {
    settings,
    profile: { name: 'Friend', startLevel: 'A1' }
  };
  if (settings.aiProvider === 'gemini') {
    if (!settings.geminiKey.trim()) return { ok: false, message: 'Pega tu API Key de Gemini primero.' };
    try {
      const res = await callGemini({
        apiKey: settings.geminiKey.trim(),
        model: settings.geminiModel.trim() || 'gemini-2.5-flash',
        scenario: dummyScenario,
        history: [],
        userText: 'Hi!',
        userLevel: 'A1',
        userName: 'Friend'
      });
      return { ok: true, message: `¡Conectado con Gemini! Respuesta: "${res.reply}"` };
    } catch (e) {
      return { ok: false, message: `No se pudo conectar con Gemini (${e.message}). Revisa tu clave o modelo.` };
    }
  }
  if (settings.aiProvider === 'openai') {
    if (!settings.openaiKey.trim()) return { ok: false, message: 'Pega tu API Key de OpenAI primero.' };
    try {
      const res = await callOpenAI({
        apiKey: settings.openaiKey.trim(),
        model: settings.openaiModel.trim() || 'gpt-4o-mini',
        scenario: dummyScenario,
        history: [],
        userText: 'Hi!',
        userLevel: 'A1',
        userName: 'Friend'
      });
      return { ok: true, message: `¡Conectado con OpenAI! Respuesta: "${res.reply}"` };
    } catch (e) {
      return { ok: false, message: `No se pudo conectar con OpenAI (${e.message}). Revisa tu clave o modelo.` };
    }
  }
  return { ok: true, message: 'Modo Ferthi Local activo — listo para practicar sin necesidad de API Key.' };
}
