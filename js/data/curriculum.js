/**
 * Ferthi Curriculum — Progressive CEFR A1 -> B2 Path
 * Diverse exercise types to keep practice engaging:
 *   listen_pick, build_sentence, speak_shadow, type_translate, mini_dialogue, match_pairs
 */

export const LEVELS = [
  { id: 'A1', label: 'A1 · Base', desc: 'Desde cero hasta presentarte y sobrevivir en el día a día' },
  { id: 'A2', label: 'A2 · Práctico', desc: 'Situaciones reales: cafés, viajes, tiendas y rutinas' },
  { id: 'B1', label: 'B1 · Activo', desc: 'Conversaciones fluidas sobre trabajo, opiniones y planes' },
  { id: 'B2', label: 'B2 · Fluidez', desc: 'Matices, expresiones naturales y seguridad total para 2027' }
];

export const SEED_VOCAB = [
  { en: 'How are you doing?', es: '¿Cómo te va?', ipa: '/haʊ ɑːr juː ˈduːɪŋ/', topic: 'Vida diaria', example: 'Hey Alex! How are you doing today?', level: 'A1' },
  { en: 'Nice to meet you', es: 'Mucho gusto en conocerte', ipa: '/naɪs tuː miːt juː/', topic: 'Vida diaria', example: 'Hi, I am Ferthi. Nice to meet you!', level: 'A1' },
  { en: 'Could I have...?', es: '¿Me podría dar...?', ipa: '/kʊd aɪ hæv/', topic: 'Comida', example: 'Could I have an iced coffee, please?', level: 'A1' },
  { en: 'I am looking for...', es: 'Estoy buscando...', ipa: '/aɪ æm ˈlʊkɪŋ fɔːr/', topic: 'Viajes', example: 'Excuse me, I am looking for the train station.', level: 'A1' },
  { en: 'That makes sense', es: 'Eso tiene sentido', ipa: '/ðæt meɪks sɛns/', topic: 'Trabajo', example: 'Oh, now that makes sense! Thanks.', level: 'A2' },
  { en: 'I really appreciate it', es: 'De verdad lo aprecio', ipa: '/aɪ ˈrɪəli əˈpriːʃieɪt ɪt/', topic: 'Vida diaria', example: 'Thanks for helping me, I really appreciate it.', level: 'A2' },
  { en: 'By the way', es: 'Por cierto / a propósito', ipa: '/baɪ ðə weɪ/', topic: 'Cultura', example: 'By the way, did you watch that new series?', level: 'A2' },
  { en: 'Let me think about it', es: 'Déjame pensarlo', ipa: '/lɛt miː θɪŋk əˈbaʊt ɪt/', topic: 'Trabajo', example: 'Sounds great, let me think about it tonight.', level: 'B1' },
  { en: 'I am used to waking up early', es: 'Estoy acostumbrado a levantarme temprano', ipa: '/juːst tuː ˈweɪkɪŋ ʌp/', topic: 'Vida diaria', example: 'I am used to waking up early on weekdays.', level: 'B1' },
  { en: 'To be honest', es: 'Para ser honesto', ipa: '/tuː biː ˈɒnɪst/', topic: 'Cultura', example: 'To be honest, I prefer speaking with real examples.', level: 'B1' },
  { en: 'Keep up the good work', es: 'Sigue con el buen trabajo', ipa: '/kiːp ʌp ðə ɡʊd wɜːrk/', topic: 'Trabajo', example: 'Your English improved fast. Keep up the good work!', level: 'B2' },
  { en: 'At the end of the day', es: 'Al final del día / en el fondo', ipa: '/æt ði ɛnd əv ðə deɪ/', topic: 'Cultura', example: 'At the end of the day, daily practice beats perfection.', level: 'B2' }
];

export const COMMON_ERRORS_DRILL = [
  {
    id: 'err-1',
    type: 'listen_pick',
    prompt: '¿Cuál frase está correctamente dicha para tu edad?',
    audio: 'I am twenty-five years old.',
    hideAudioText: true,
    options: [
      'I have twenty-five years.',
      'I am twenty-five years old.',
      'I have twenty-five years old.',
      'My age has twenty-five.'
    ],
    answer: 1,
    tip: 'En inglés la edad se dice con el verbo "to be" (I am...), nunca con "have".'
  },
  {
    id: 'err-2',
    type: 'type_translate',
    prompt: 'Corrige el error típico: "I am agree with you"',
    hint: 'En inglés "agree" ya es un verbo',
    accepted: ['i agree with you', 'i agree with you.', 'i agree'],
    displayAnswer: 'I agree with you.',
    tip: 'No uses "am" antes de "agree". Simplemente di "I agree with you".'
  },
  {
    id: 'err-3',
    type: 'listen_pick',
    prompt: 'Elige la opción natural para "Escucho música"',
    audio: 'I listen to music every morning.',
    hideAudioText: true,
    options: [
      'I listen music every morning.',
      'I hear to music every morning.',
      'I listen to music every morning.',
      'I listening music every morning.'
    ],
    answer: 2,
    tip: 'Después de "listen" siempre va "to" antes de lo que escuchas: listen TO music.'
  },
  {
    id: 'err-4',
    type: 'build_sentence',
    prompt: 'Arma la frase correcta: "La gente es muy amable"',
    words: ['People', 'are', 'very', 'friendly', 'is', 'a', 'peoples'],
    answerWords: ['People', 'are', 'very', 'friendly'],
    audio: 'People are very friendly.',
    tip: '"People" es plural en inglés, así que siempre usa "are", nunca "is".'
  },
  {
    id: 'err-5',
    type: 'listen_pick',
    prompt: '¿Cómo dices "Depende del clima"?',
    audio: 'It depends on the weather.',
    hideAudioText: true,
    options: [
      'Depends of the weather.',
      'It depends on the weather.',
      'It depends from the weather.',
      'It depend on the weather.'
    ],
    answer: 1,
    tip: 'Dos claves: usa el sujeto "It" y la preposición "on" (depend ON).'
  }
];

export const PRONUNCIATION_DRILLS = [
  { text: 'Good morning, how are you today?', es: 'Buenos días, ¿cómo estás hoy?', ipa: '/ɡʊd ˈmɔːrnɪŋ haʊ ɑːr juː təˈdeɪ/' },
  { text: 'Could I have a cup of coffee, please?', es: '¿Me podría dar una taza de café, por favor?', ipa: '/kʊd aɪ hæv ə kʌp əv ˈkɔːfi pliːz/' },
  { text: 'I am learning English every single day.', es: 'Estoy aprendiendo inglés todos los días.', ipa: '/aɪ æm ˈlɜːrnɪŋ ˈɪŋɡlɪʃ ˈɛvri ˈsɪŋɡəl deɪ/' },
  { text: 'Where is the nearest subway station?', es: '¿Dónde está la estación de metro más cercana?', ipa: '/wɛr ɪz ðə ˈnɪrɪst ˈsʌbweɪ ˈsteɪʃən/' },
  { text: 'Thank you so much, I really appreciate it.', es: 'Muchas gracias, de verdad lo aprecio.', ipa: '/θæŋk juː soʊ mʌtʃ aɪ ˈrɪəli əˈpriːʃieɪt ɪt/' },
  { text: 'Thought you might like to hear this idea.', es: 'Pensé que te gustaría escuchar esta idea.', ipa: '/θɔːt juː maɪt laɪk tuː hɪr ðɪs aɪˈdɪə/' }
];

export const LISTENING_DRILLS = [
  {
    id: 'lis-1',
    type: 'listen_pick',
    prompt: 'Escucha y elige qué quiere la persona:',
    audio: 'Excuse me, could I get the bill when you have a moment?',
    hideAudioText: true,
    options: ['Quiere pedir el menú', 'Quiere pagar la cuenta', 'Quiere reservar una mesa', 'Busca el baño'],
    answer: 1,
    tip: '"The bill" (o "the check" en EE. UU.) significa la cuenta.'
  },
  {
    id: 'lis-2',
    type: 'listen_pick',
    prompt: '¿A qué hora sale el vuelo?',
    audio: 'Attention please, flight four-twenty to Madrid is now boarding at gate twelve.',
    hideAudioText: true,
    options: ['El vuelo 420 está embarcando en la puerta 12', 'El vuelo fue cancelado', 'La puerta 20 abre en 4 horas', 'El equipaje está en la cinta 12'],
    answer: 0,
    tip: '"Boarding at gate twelve" significa embarcando en la puerta 12.'
  },
  {
    id: 'lis-3',
    type: 'listen_pick',
    prompt: '¿Qué propone tu amigo?',
    audio: 'Hey, I am running ten minutes late. Grab a table and I will be right there!',
    hideAudioText: true,
    options: ['Quiere cancelar el plan', 'Llega 10 minutos tarde, pide una mesa', 'Está esperando en la puerta', 'Ya terminó de comer'],
    answer: 1,
    tip: '"Running late" es una expresión muy común para decir que vas retrasado.'
  },
  {
    id: 'lis-4',
    type: 'listen_pick',
    prompt: 'Escucha con atención la respuesta:',
    audio: 'To be honest, I would rather stay home and watch a movie tonight.',
    hideAudioText: true,
    options: ['Prefiere salir a cenar', 'Prefiere quedarse en casa y ver una película', 'Va al cine solo', 'No le gustan las películas'],
    answer: 1,
    tip: '"I would rather..." es la forma más natural de decir "Preferiría...".'
  }
];

export const CURRICULUM = [
  // ===================== A1 =====================
  {
    id: 'u-a1-1',
    level: 'A1',
    topic: 'Vida diaria',
    title: 'Primeros saludos reales',
    desc: 'Saluda con confianza, preséntate y rompe el hielo.',
    lessons: [
      {
        id: 'l-a1-1-1',
        title: 'Saludar y responder natural',
        xp: 25,
        minutes: 4,
        vocab: [
          { en: 'Good morning', es: 'Buenos días', ipa: '/ɡʊd ˈmɔːrnɪŋ/', topic: 'Vida diaria', example: 'Good morning! Ready to practice?', level: 'A1' },
          { en: 'How is it going?', es: '¿Cómo va todo?', ipa: '/haʊ ɪz ɪt ˈɡoʊɪŋ/', topic: 'Vida diaria', example: 'Hey Sam, how is it going?', level: 'A1' },
          { en: 'Pretty good', es: 'Bastante bien', ipa: '/ˈprɪti ɡʊd/', topic: 'Vida diaria', example: 'Pretty good, thanks for asking!', level: 'A1' }
        ],
        exercises: [
          {
            type: 'listen_pick',
            prompt: 'Escucha el saludo y elige su significado:',
            audio: 'Hey! How is it going?',
            hideAudioText: true,
            options: ['¡Hola! ¿Cómo va todo?', '¿Dónde vives?', 'Mucho gusto', 'Hasta mañana'],
            answer: 0,
            tip: '"How is it going?" suena mucho más natural que solo "¿How are you?".'
          },
          {
            type: 'build_sentence',
            prompt: 'Construye: "Mucho gusto en conocerte"',
            words: ['Nice', 'to', 'meet', 'you', 'see', 'good'],
            answerWords: ['Nice', 'to', 'meet', 'you'],
            audio: 'Nice to meet you!',
            tip: 'La estructura fija es: Nice + to + verbo (meet) + you.'
          },
          {
            type: 'speak_shadow',
            prompt: 'Di en voz alta esta presentación:',
            audio: 'Hi, I am learning English with Ferthi.',
            displayText: 'Hi, I am learning English with Ferthi.',
            es: 'Hola, estoy aprendiendo inglés con Ferthi.',
            tip: 'Pronuncia "with" con la lengua suavemente entre los dientes.'
          },
          {
            type: 'match_pairs',
            prompt: 'Une cada frase en inglés con su significado:',
            pairs: [
              ['Good morning', 'Buenos días'],
              ['Pretty good', 'Bastante bien'],
              ['See you later', 'Nos vemos luego'],
              ['Excuse me', 'Disculpa']
            ],
            tip: 'Escucharás estas 4 expresiones prácticamente todos los días.'
          },
          {
            type: 'mini_dialogue',
            prompt: 'Responde en esta conversación rápida:',
            speaker: 'Alex (nuevo amigo)',
            speakerLine: 'Hey! Nice to meet you. How are you doing today?',
            options: [
              'Pretty good, thanks! And you?',
              'I have twenty years.',
              'Yes, the table is blue.'
            ],
            answer: 0,
            tip: 'Siempre devuelve la pregunta con "And you?" o "What about you?" para mantener la charla.'
          }
        ]
      },
      {
        id: 'l-a1-1-2',
        title: 'Hablar sobre ti mismo',
        xp: 30,
        minutes: 5,
        vocab: [
          { en: 'I am from...', es: 'Soy de...', ipa: '/aɪ æm frɒm/', topic: 'Vida diaria', example: 'I am from Chile.', level: 'A1' },
          { en: 'I work as a...', es: 'Trabajo como...', ipa: '/aɪ wɜːrk æz ə/', topic: 'Trabajo', example: 'I work as a designer.', level: 'A1' }
        ],
        exercises: [
          {
            type: 'build_sentence',
            prompt: 'Construye: "Estoy aprendiendo inglés porque es mi meta"',
            words: ['I', 'am', 'learning', 'English', 'every', 'day', 'learn'],
            answerWords: ['I', 'am', 'learning', 'English', 'every', 'day'],
            audio: 'I am learning English every day.',
            tip: 'Para acciones en progreso ahora o esta etapa usa: I am + verbo-ing.'
          },
          {
            type: 'type_translate',
            prompt: 'Escribe en inglés: "Soy de Chile" (o "Soy de México")',
            hint: 'Usa: I am from...',
            accepted: ['i am from chile', "i'm from chile", 'i am from mexico', "i'm from mexico", 'i am from'],
            flexiblePrefix: ['i am from ', "i'm from "],
            displayAnswer: 'I am from Chile.',
            tip: 'Puedes usar la forma corta "I\'m from..." que es la más común al hablar.'
          },
          {
            type: 'listen_pick',
            prompt: '¿Qué dice esta persona sobre su trabajo?',
            audio: 'I work remotely from home, and I really love it.',
            hideAudioText: true,
            options: ['Trabaja desde casa y le encanta', 'Está buscando trabajo nuevo', 'Trabaja en un aeropuerto', 'Odia levantarse temprano'],
            answer: 0,
            tip: '"Remotely" significa de forma remota / a distancia.'
          },
          {
            type: 'speak_shadow',
            prompt: 'Repite con ritmo natural:',
            audio: 'My goal is to speak English fluently.',
            displayText: 'My goal is to speak English fluently.',
            es: 'Mi meta es hablar inglés con fluidez.',
            tip: 'Haz una pequeña pausa antes de "fluently" y enfoca la fuerza en FLU-ent-ly.'
          }
        ]
      }
    ]
  },
  {
    id: 'u-a1-2',
    level: 'A1',
    topic: 'Comida',
    title: 'Cafetería y comida',
    desc: 'Pide tu café, desayuna y resuelve en restaurantes.',
    lessons: [
      {
        id: 'l-a1-2-1',
        title: 'Pedir con cortesía',
        xp: 30,
        minutes: 5,
        vocab: [
          { en: 'Can I get...?', es: '¿Me puedes dar...?', ipa: '/kæn aɪ ɡɛt/', topic: 'Comida', example: 'Can I get a latte to go?', level: 'A1' },
          { en: 'To go', es: 'Para llevar', ipa: '/tuː ɡoʊ/', topic: 'Comida', example: 'I would like a sandwich to go.', level: 'A1' },
          { en: 'The check, please', es: 'La cuenta, por favor', ipa: '/ðə tʃɛk pliːz/', topic: 'Comida', example: 'Could we have the check, please?', level: 'A1' }
        ],
        exercises: [
          {
            type: 'mini_dialogue',
            prompt: 'Estás en una cafetería en Nueva York:',
            speaker: 'Barista',
            speakerLine: 'Hi! What can I get started for you today?',
            options: [
              'Could I have a medium iced coffee, please?',
              'I am twenty years old.',
              'Yes, yesterday was rainy.'
            ],
            answer: 0,
            tip: '"Could I have..." suena amable y natural en cualquier lugar.'
          },
          {
            type: 'build_sentence',
            prompt: 'Construye: "Quisiera una taza de café, por favor"',
            words: ['I', 'would', 'like', 'a', 'coffee,', 'please', 'wanting'],
            answerWords: ['I', 'would', 'like', 'a', 'coffee,', 'please'],
            audio: 'I would like a coffee, please.',
            tip: '"I would like" (o "I\'d like") es más educado que "I want".'
          },
          {
            type: 'match_pairs',
            prompt: 'Empareja el vocabulario de cafetería:',
            pairs: [
              ['For here', 'Para tomar aquí'],
              ['To go', 'Para llevar'],
              ['The bill', 'La cuenta'],
              ['Water', 'Agua']
            ],
            tip: 'En EE. UU. escuchas "for here or to go?" casi siempre al pagar.'
          },
          {
            type: 'speak_shadow',
            prompt: 'Pide tu bebida en voz alta:',
            audio: 'Can I get a large coffee to go, please?',
            displayText: 'Can I get a large coffee to go, please?',
            es: '¿Me das un café grande para llevar, por favor?',
            tip: 'Une suavemente "Can I get a" → suena casi como "ca-nai-ge-da".'
          }
        ]
      }
    ]
  },

  // ===================== A2 =====================
  {
    id: 'u-a2-1',
    level: 'A2',
    topic: 'Viajes',
    title: 'Viajes y aeropuerto',
    desc: 'Muévete sin estrés por aeropuertos, hoteles y ciudades.',
    lessons: [
      {
        id: 'l-a2-1-1',
        title: 'En el aeropuerto',
        xp: 35,
        minutes: 6,
        vocab: [
          { en: 'Boarding pass', es: 'Tarjeta de embarque', ipa: '/ˈbɔːrdɪŋ pæs/', topic: 'Viajes', example: 'Here is my passport and boarding pass.', level: 'A2' },
          { en: 'Carry-on bag', es: 'Equipaje de mano', ipa: '/ˈkæri ɒn bæɡ/', topic: 'Viajes', example: 'I only have one carry-on bag.', level: 'A2' },
          { en: 'Delayed', es: 'Retrasado', ipa: '/dɪˈleɪd/', topic: 'Viajes', example: 'My flight is delayed by one hour.', level: 'A2' }
        ],
        exercises: [
          {
            type: 'listen_pick',
            prompt: 'Escucha el anuncio del aeropuerto:',
            audio: 'Your flight is delayed by thirty minutes. We apologize for the inconvenience.',
            hideAudioText: true,
            options: ['Tu vuelo está retrasado 30 minutos', 'Tu vuelo ya despegó', 'Tu maleta está lista', 'Debes cambiar de aeropuerto'],
            answer: 0,
            tip: 'Atención a "delayed" (retrasado) y "minutes" (minutos).'
          },
          {
            type: 'build_sentence',
            prompt: 'Construye: "¿Dónde está mi puerta de embarque?"',
            words: ['Where', 'is', 'my', 'boarding', 'gate?', 'are', 'pass'],
            answerWords: ['Where', 'is', 'my', 'boarding', 'gate?'],
            audio: 'Where is my boarding gate?',
            tip: 'Gate = puerta de embarque. Boarding pass = boleto/tarjeta.'
          },
          {
            type: 'type_translate',
            prompt: 'Escribe en inglés: "Solo tengo una maleta"',
            hint: 'Usa: I only have one bag / suitcase',
            accepted: ['i only have one bag', 'i only have one suitcase', 'i have only one bag', 'i only have one luggage'],
            displayAnswer: 'I only have one bag.',
            tip: 'En inglés "luggage" es incontable; usa "one bag" o "one suitcase".'
          },
          {
            type: 'speak_shadow',
            prompt: 'Practica esta pregunta clave:',
            audio: 'Excuse me, how do I get to the city center?',
            displayText: 'Excuse me, how do I get to the city center?',
            es: 'Disculpa, ¿cómo llego al centro de la ciudad?',
            tip: '"How do I get to...?" sirve para llegar a cualquier lugar.'
          }
        ]
      }
    ]
  },

  // ===================== B1 =====================
  {
    id: 'u-b1-1',
    level: 'B1',
    topic: 'Trabajo',
    title: 'Trabajo y reuniones',
    desc: 'Da actualizaciones, opina con claridad y suena profesional.',
    lessons: [
      {
        id: 'l-b1-1-1',
        title: 'Reuniones diarias (Standup)',
        xp: 40,
        minutes: 6,
        vocab: [
          { en: 'I am working on...', es: 'Estoy trabajando en...', ipa: '/ˈwɜːrkɪŋ ɒn/', topic: 'Trabajo', example: 'Today I am working on the new app design.', level: 'B1' },
          { en: 'Let me double-check', es: 'Déjame verificar bien', ipa: '/ˈdʌbəl tʃɛk/', topic: 'Trabajo', example: 'Let me double-check those numbers.', level: 'B1' },
          { en: 'Quick question', es: 'Una pregunta rápida', ipa: '/kwɪk ˈkwɛstʃən/', topic: 'Trabajo', example: 'Hey, quick question about tomorrow.', level: 'B1' }
        ],
        exercises: [
          {
            type: 'mini_dialogue',
            prompt: 'Tu líder te pregunta en la reunión:',
            speaker: 'Project Lead',
            speakerLine: 'Hey, do you have any blockers on your task today?',
            options: [
              'No blockers so far, I will finish the draft by five.',
              'Yes, the weather is cold outside.',
              'I am working since Monday morning.'
            ],
            answer: 0,
            tip: '"So far" = hasta ahora. Es una frase de oro para reuniones.'
          },
          {
            type: 'build_sentence',
            prompt: 'Construye: "Déjame verificar eso y te aviso"',
            words: ['Let', 'me', 'check', 'that', 'and', 'get', 'back', 'to', 'you', 'give'],
            answerWords: ['Let', 'me', 'check', 'that', 'and', 'get', 'back', 'to', 'you'],
            audio: 'Let me check that and get back to you.',
            tip: '"Get back to you" significa "te contacto de vuelta / te aviso".'
          },
          {
            type: 'speak_shadow',
            prompt: 'Di esta actualización profesional:',
            audio: 'I made great progress today, and everything is on track.',
            displayText: 'I made great progress today, and everything is on track.',
            es: 'Avancé mucho hoy y todo va según el plan.',
            tip: '"On track" significa que algo va por buen camino / a tiempo.'
          },
          {
            type: 'match_pairs',
            prompt: 'Une cada expresión laboral:',
            pairs: [
              ['On track', 'Según lo previsto'],
              ['Deadline', 'Fecha límite'],
              ['Quick question', 'Pregunta rápida'],
              ['Follow up', 'Dar seguimiento']
            ],
            tip: 'Dominar estas 4 palabras te hace sonar seguro en equipos internacionales.'
          }
        ]
      }
    ]
  },

  // ===================== B2 =====================
  {
    id: 'u-b2-1',
    level: 'B2',
    topic: 'Cultura',
    title: 'Fluidez y matices 2027',
    desc: 'Conecta ideas largas, negocia y suena realmente natural.',
    lessons: [
      {
        id: 'l-b2-1-1',
        title: 'Opinar con naturalidad',
        xp: 45,
        minutes: 7,
        vocab: [
          { en: 'It turns out that...', es: 'Resulta que...', ipa: '/ɪt tɜːrnz aʊt ðæt/', topic: 'Cultura', example: 'It turns out that speaking daily makes a huge difference.', level: 'B2' },
          { en: 'Look on the bright side', es: 'Mira el lado positivo', ipa: '/lʊk ɒn ðə braɪt saɪd/', topic: 'Cultura', example: 'Look on the bright side: every mistake teaches you.', level: 'B2' },
          { en: 'Worth the effort', es: 'Vale la pena el esfuerzo', ipa: '/wɜːrθ ði ˈɛfərt/', topic: 'Vida diaria', example: 'Learning English is totally worth the effort.', level: 'B2' }
        ],
        exercises: [
          {
            type: 'listen_pick',
            prompt: '¿Qué quiere decir esta frase idiomática?',
            audio: 'At first it felt intimidating, but it turns out speaking a little every day pays off.',
            hideAudioText: true,
            options: [
              'Hablar un poco cada día da resultados',
              'Es imposible perder el miedo',
              'Cuesta mucho dinero estudiar',
              'Solo sirve estudiar los domingos'
            ],
            answer: 0,
            tip: '"Pays off" significa que un esfuerzo termina rindiendo frutos.'
          },
          {
            type: 'build_sentence',
            prompt: 'Construye: "Para ser honesto, definitivamente vale la pena el esfuerzo"',
            words: ['To', 'be', 'honest,', 'it', 'is', 'totally', 'worth', 'the', 'effort', 'value'],
            answerWords: ['To', 'be', 'honest,', 'it', 'is', 'totally', 'worth', 'the', 'effort'],
            audio: 'To be honest, it is totally worth the effort.',
            tip: '"Worth + sustantivo/gerundio" expresa que algo vale la pena.'
          },
          {
            type: 'type_translate',
            prompt: 'Escribe en inglés: "Resulta que es más fácil de lo que pensé"',
            hint: 'Empieza con: It turns out',
            accepted: [
              'it turns out it is easier than i thought',
              "it turns out it's easier than i thought",
              'it turns out that it is easier than i thought'
            ],
            flexiblePrefix: ['it turns out'],
            displayAnswer: "It turns out it's easier than I thought.",
            tip: '"Easier than I thought" es un bloque muy útil para contar sorpresas.'
          },
          {
            type: 'speak_shadow',
            prompt: 'Lanza tu declaración para 2027:',
            audio: 'Consistency beats perfection every single time.',
            displayText: 'Consistency beats perfection every single time.',
            es: 'La constancia siempre supera a la perfección.',
            tip: 'Marca claridad en "con-SIS-ten-cy" y "per-FEC-tion".'
          }
        ]
      }
    ]
  }
];
