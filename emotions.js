/**
 * Diário de Pintura Emocional — Nuanced Emotion Analysis & AI Bridge
 * Inspired by Candy's Stanford AI@GSB demo (Nov 2026).
 *
 * Works 100% locally out of the box (PT-BR & EN) with subtext detection
 * (brevity, repetition, contrast clauses, understatement, energy cues),
 * and optionally connects to Gemini, Claude (Anthropic), or OpenAI APIs.
 */

window.EmotionEngine = (function () {
  'use strict';

  // Museum-grade watercolor pigment library & nuanced emotional archetypes
  const ARCHETYPES = [
    {
      id: 'heavy_sadness',
      color: '#5b6796',
      undertone: '#3f4970',
      stroke: 'drip',
      valence: -0.85,
      arousal: 0.25,
      pt: {
        label: 'Tristeza pesada',
        insight: 'Você nomeou esse peso sem tentar enfeitá-lo, deixando espaço para uma tristeza quieta e densa existir.',
        shortInsight: 'Você nomeou sem rodeios, e a simplicidade sugere uma tristeza que parece assentada, difícil de explicar embora.'
      },
      en: {
        label: 'Heavy sadness',
        insight: 'You let the weight show plainly, giving space to a quiet sadness rather than trying to talk yourself out of it.',
        shortInsight: 'You named it plainly, suggesting a sadness that feels settled rather than something you can explain away.'
      },
      keywords: [
        'triste', 'tristeza', 'tristinha', 'chorar', 'chorei', 'chorando', 'lágrimas', 'lagrimas',
        'mal', 'péssimo', 'pessimo', 'horrível', 'horrivel', 'desanimado', 'desanimada', 'desânimo',
        'desanimo', 'abatido', 'abatida', 'deprê', 'depre', 'deprimido', 'deprimida', 'luto', 'dor',
        'doendo', 'machucou', 'magoado', 'magoada', 'coração partido', 'vontade de chorar', 'sombrio',
        'sad', 'sadness', 'cry', 'cried', 'crying', 'tears', 'miserable', 'heartbroken', 'hurt',
        'hurting', 'grief', 'gloomy', 'down', 'depressed', 'awful', 'terrible', 'upset', 'blue'
      ]
    },
    {
      id: 'quiet_isolation',
      color: '#535e73',
      undertone: '#3c4657',
      stroke: 'mist',
      valence: -0.65,
      arousal: 0.15,
      pt: {
        label: 'Isolamento silencioso',
        insight: 'Há uma sensação de estar carregando esse momento por conta própria, com pouca energia para traduzi-lo ao mundo.',
        shortInsight: 'A contenção nas palavras sugere que você está lidando com isso em silêncio, no seu próprio canto.'
      },
      en: {
        label: 'Quiet isolation',
        insight: 'There is a sense of carrying this feeling on your own, without much left over to explain it to anyone else.',
        shortInsight: 'The flatness of the phrasing hints that you may be sitting with this feeling on your own.'
      },
      keywords: [
        'sozinho', 'sozinha', 'solidão', 'solidao', 'isolado', 'isolada', 'ninguém', 'ninguem',
        'vazio', 'vazia', 'distante', 'incompreendido', 'incompreendida', 'quieto', 'quieta',
        'calado', 'calada', 'silêncio', 'silencio', 'sumir', 'desconectado', 'desconectada',
        'lonely', 'alone', 'isolated', 'empty', 'emptiness', 'nobody', 'distant', 'invisible', 'quiet'
      ]
    },
    {
      id: 'worn_weariness',
      color: '#6b785c',
      undertone: '#4c5740',
      stroke: 'drip',
      valence: -0.45,
      arousal: 0.12,
      pt: {
        label: 'Cansaço acumulado',
        insight: 'O corpo e a mente parecem pedir pausa — aquele esgotamento de quem já segurou pontas demais hoje.',
        shortInsight: 'Ter poucas palavras sobrando sugere um cansaço fundo demais até para desembaraçar o que houve.'
      },
      en: {
        label: 'Worn-down weariness',
        insight: 'Your mind and body sound ready to set everything down — the bone-deep fatigue of holding too much for too long.',
        shortInsight: 'Having so few words left suggests you may be too tired to untangle everything underneath.'
      },
      keywords: [
        'cansado', 'cansada', 'cansaço', 'cansaco', 'exausto', 'exausta', 'esgotado', 'esgotada',
        'sem energia', 'sem forças', 'sem forcas', 'morto', 'morta', 'acabado', 'acabada', 'sono',
        'dormir', 'pesado', 'pesada', 'sobrecarregado', 'sobrecarregada', 'burnout', 'drenado',
        'drenada', 'arrastado', 'arrastada', 'cansativo', 'puxado', 'corrido', 'longo',
        'tired', 'exhausted', 'drained', 'weary', 'burnout', 'burnt out', 'fatigued', 'sleepy',
        'worn out', 'heavy', 'beat', 'depleted', 'overworked'
      ]
    },
    {
      id: 'bright_anticipation',
      color: '#d94d70',
      undertone: '#e8768f',
      stroke: 'bloom',
      valence: 0.85,
      arousal: 0.85,
      pt: {
        label: 'Antecipação luminosa',
        insight: 'Você se ilumina ao falar do que vem pela frente — dá para sentir a abertura real de algo que importa.',
        shortInsight: 'Há um brilho imediato voltado para o que está prestes a acontecer.'
      },
      en: {
        label: 'Bright anticipation',
        insight: 'You light up about what is ahead, and it clearly feels like a real opening for you.',
        shortInsight: 'There is an unmistakable spark leaning forward into what comes next.'
      },
      keywords: [
        'animado', 'animada', 'empolgado', 'empolgada', 'entusiasmado', 'entusiasmada', 'oportunidade',
        'mal posso esperar', 'ansioso de um jeito bom', 'expectativa',
        'estreia', 'novo projeto', 'começar', 'comecar', 'lançamento', 'lancamento', 'apresentar',
        'palco', 'demo', 'viagem', 'sonho', 'convidado', 'convidada', 'chance',
        'excited', 'exciting', 'thrilled', 'opportunity', 'can\'t wait',
        'looking forward', 'eager', 'anticipation', 'present', 'launch', 'big day', 'showtime'
      ]
    },
    {
      id: 'pre_event_jitters',
      color: '#c96f55',
      undertone: '#b04e38',
      stroke: 'splatter',
      valence: -0.1,
      arousal: 0.82,
      pt: {
        label: 'Frio na barriga',
        insight: 'Existe uma vibração nervosa por baixo da superfície — daquelas que só aparecem quando algo importa de verdade.',
        shortInsight: 'Um tremor leve de expectativa que mostra o quanto você se importa com o resultado.'
      },
      en: {
        label: 'Restless jitters',
        insight: 'There is a flutter of nerves underneath, the kind that only arrives when something genuinely matters to you.',
        shortInsight: 'A humming edge of nerves that reveals how much care you have invested.'
      },
      keywords: [
        'nervoso', 'nervosa', 'frio na barriga', 'tenso', 'tensa', 'tensão', 'tensao', 'borboletas',
        'medo', 'receio', 'inseguro', 'insegura', 'dúvida', 'duvida', 'apreensivo', 'apreensiva',
        'coração acelerado', 'tremendo', 'suando', 'pressão', 'pressao', 'entrevista', 'prova',
        'nervous', 'jitters', 'jittery', 'butterflies', 'anxious', 'uneasy', 'afraid', 'scared',
        'worried', 'worry', 'tense', 'apprehensive', 'shaky', 'uncertain', 'doubt'
      ]
    },
    {
      id: 'earned_preparedness',
      color: '#d49a35',
      undertone: '#b37b1d',
      stroke: 'sweep',
      valence: 0.72,
      arousal: 0.58,
      pt: {
        label: 'Preparo conquistado',
        insight: 'Você colocou trabalho real nisso, e esse esforço transparece na firmeza com que fala do processo.',
        shortInsight: 'Dá para notar o cuidado e o preparo que sustentam o seu passo.'
      },
      en: {
        label: 'Earned preparedness',
        insight: 'You put in real work to get here, and that steady effort shows in how you talk about it.',
        shortInsight: 'Quiet discipline and real preparation sit underneath your words.'
      },
      keywords: [
        'preparei', 'preparado', 'preparada', 'estudei', 'treinei', 'ensaiado', 'ensaiei', 'dediquei',
        'esforço', 'esforco', 'esforcei', 'entreguei', 'terminei', 'concluí', 'conclui', 'finalizei',
        'focado', 'focada', 'foco', 'produtivo', 'produtiva', 'organizei', 'resolvi', 'avanço',
        'avanco', 'progresso', 'cumpri', 'disciplina', 'trabalho duro', 'mandei bem',
        'prepped', 'prepared', 'practiced', 'studied', 'worked hard', 'finished', 'completed',
        'delivered', 'focused', 'productive', 'organized', 'progress', 'ready', 'shipped', 'built'
      ]
    },
    {
      id: 'grounded_confidence',
      color: '#5a9474',
      undertone: '#3d7356',
      stroke: 'sweep',
      valence: 0.78,
      arousal: 0.45,
      pt: {
        label: 'Confiança serena',
        insight: 'Você acredita que vai dar certo, e essa esperança não é vazia — ela tem chão firme onde pisar.',
        shortInsight: 'Uma segurança tranquila de quem confia na própria capacidade.'
      },
      en: {
        label: 'Grounded confidence',
        insight: 'You expect things to go well, and your steadiness gives that hope something solid to stand on.',
        shortInsight: 'A calm certainty anchored beneath the surface.'
      },
      keywords: [
        'vai dar certo', 'vai dar tudo certo', 'confiante', 'confiança', 'confianca', 'seguro',
        'segura', 'capaz', 'orgulho', 'orgulhoso', 'orgulhosa', 'consegui', 'venci', 'acertei',
        'firme', 'certeza', 'pronto', 'pronta', 'dominei', 'funcionou', 'fluiu', 'orgulhar',
        'confident', 'confidence', 'go well', 'got this', 'proud', 'capable', 'steady', 'solid',
        'strong', 'nailed', 'believe', 'trust myself', 'grounded'
      ]
    },
    {
      id: 'warm_joy',
      color: '#e08b36',
      undertone: '#ebae4b',
      stroke: 'petal',
      valence: 0.92,
      arousal: 0.72,
      pt: {
        label: 'Alegria solar',
        insight: 'O seu relato irradia leveza — daquelas alegrias espontâneas que aquecem o dia inteiro.',
        shortInsight: 'Uma luminosidade simples e verdadeira que pede espaço para brilhar.'
      },
      en: {
        label: 'Sunlit joy',
        insight: 'Your words carry genuine warmth — the kind of open brightness that colors the whole day.',
        shortInsight: 'A pure, unhurried warmth glowing right through your words.'
      },
      keywords: [
        'feliz', 'felicidade', 'alegre', 'alegria', 'radiante', 'maravilhoso', 'maravilhosa',
        'ótimo', 'otimo', 'excelente', 'sensacional', 'sorrindo', 'sorriso',
        'ri muito', 'risada', 'risadas', 'divertido', 'divertida', 'leve', 'leveza', 'celebrar',
        'comemorar', 'festa', 'bom demais', 'amei', 'adorei', 'perfeito', 'dia lindo',
        'happy', 'happiness', 'joy', 'joyful', 'wonderful', 'great', 'laughed', 'laughing',
        'smiling', 'smile', 'delighted', 'fun', 'celebrate', 'loved', 'lovely', 'bright', 'awesome'
      ]
    },
    {
      id: 'tender_gratitude',
      color: '#c9888c',
      undertone: '#a8656a',
      stroke: 'petal',
      valence: 0.82,
      arousal: 0.35,
      pt: {
        label: 'Gratidão afetuosa',
        insight: 'Você reparou nas pessoas e nos pequenos gestos que sustentaram o seu dia com carinho.',
        shortInsight: 'Um reconhecimento terno pelo que trouxe aconchego hoje.'
      },
      en: {
        label: 'Tender gratitude',
        insight: 'You noticed the small gestures and warmth that held your day together.',
        shortInsight: 'A gentle appreciation lingering softly in how you tell it.'
      },
      keywords: [
        'grato', 'grata', 'gratidão', 'gratidao', 'obrigado', 'obrigada', 'agradecido', 'agradecida',
        'carinho', 'amor', 'amigos', 'amigo', 'amiga', 'família', 'familia', 'abraço', 'abraco',
        'conversa boa', 'café', 'cafe', 'gentil', 'gentileza', 'apoio', 'acolhido', 'acolhida',
        'sorte', 'sortudo', 'sortuda', 'abençoado', 'abencoado', 'querido', 'querida', 'fofo',
        'grateful', 'gratitude', 'thankful', 'love', 'loved', 'friends', 'family', 'hug', 'kind',
        'kindness', 'warmth', 'support', 'blessed', 'lucky', 'appreciate', 'appreciated', 'sweet'
      ]
    },
    {
      id: 'quiet_relief',
      color: '#6ca3a1',
      undertone: '#497d7b',
      stroke: 'mist',
      valence: 0.65,
      arousal: 0.25,
      pt: {
        label: 'Alívio que respira',
        insight: 'Os ombros finalmente baixaram — a sensação boa de atravessar uma tempestade e poder soltar o ar.',
        shortInsight: 'Um suspiro longo depois de segurar a tensão por tempo demais.'
      },
      en: {
        label: 'Exhaling relief',
        insight: 'Your shoulders finally dropped — the quiet grace of getting through the hard part and breathing again.',
        shortInsight: 'A slow exhale arriving right when you needed it most.'
      },
      keywords: [
        'alívio', 'alivio', 'aliviado', 'aliviada', 'respirei', 'respirar', 'ufa', 'passou',
        'finalmente', 'deu certo', 'sobrevivi', 'acabou', 'soltei', 'descarreguei', 'livrei',
        'aliviou', 'melhorou', 'clareou', 'acalmou',
        'relief', 'relieved', 'finally', 'breathe', 'exhale', 'phew', 'passed', 'survived', 'better now'
      ]
    },
    {
      id: 'serene_calm',
      color: '#739bb5',
      undertone: '#527891',
      stroke: 'mist',
      valence: 0.6,
      arousal: 0.18,
      pt: {
        label: 'Calma mansa',
        insight: 'O ritmo desacelerou o suficiente para você habitar o presente sem pressa e sem ruído.',
        shortInsight: 'Uma quietude limpa, como água parada refletindo o fim da tarde.'
      },
      en: {
        label: 'Unrushed calm',
        insight: 'The pace slowed just enough for you to inhabit the day without hurry or noise.',
        shortInsight: 'A clean stillness settling softly over the canvas.'
      },
      keywords: [
        'calmo', 'calma', 'paz', 'tranquilo', 'tranquila', 'tranquilidade', 'sereno', 'serena',
        'sossego', 'sossegado', 'descansar', 'descansei', 'silêncio bom', 'chuva', 'caminhada',
        'caminhei', 'natureza', 'sol', 'brisa', 'devagar', 'equilíbrio', 'equilibrio', 'presente',
        'meditei', 'leitura', 'li um livro', 'música', 'musica', 'aconchego', 'aconchegante',
        'calm', 'peace', 'peaceful', 'serene', 'still', 'stillness', 'relaxed', 'relaxing', 'rest',
        'rested', 'cozy', 'slow', 'gentle', 'quiet morning', 'walk', 'rain', 'breeze', 'balanced'
      ]
    },
    {
      id: 'bittersweet_nostalgia',
      color: '#8f729c',
      undertone: '#684e75',
      stroke: 'bloom',
      valence: 0.15,
      arousal: 0.3,
      pt: {
        label: 'Saudade agridoce',
        insight: 'Lembranças antigas tocaram o presente com aquela mistura delicada de aperto no peito e doçura.',
        shortInsight: 'Um eco suave de algo querido que continua morando em você.'
      },
      en: {
        label: 'Bittersweet nostalgia',
        insight: 'An older memory brushed against today with that tender mix of ache and sweetness.',
        shortInsight: 'A soft echo of something cherished still living inside the present.'
      },
      keywords: [
        'saudade', 'saudades', 'nostalgia', 'nostálgico', 'nostalgico', 'lembrei', 'lembrança',
        'lembranca', 'foto antiga', 'passado', 'infância', 'infancia', 'antigamente', 'falta',
        'sinto falta', 'saudoso', 'tempo passa', 'memória', 'memoria', 'memórias', 'memorias',
        'miss', 'missing', 'nostalgia', 'nostalgic', 'memory', 'memories', 'remembered', 'old photo',
        'used to', 'bittersweet', 'longing', 'reminiscing', 'childhood', 'past'
      ]
    },
    {
      id: 'simmering_frustration',
      color: '#b84239',
      undertone: '#8a2821',
      stroke: 'drybrush',
      valence: -0.75,
      arousal: 0.85,
      pt: {
        label: 'Frustração contida',
        insight: 'Algo travou ou saiu do trilho de um jeito irritante, deixando um atrito quente difícil de engolir.',
        shortInsight: 'Há uma faísca de incômodo pedindo espaço para não ficar entalada.'
      },
      en: {
        label: 'Simmering frustration',
        insight: 'Something rubbed against the grain today, leaving a hot friction that is hard to brush off.',
        shortInsight: 'A sharp spark of irritation that refuses to stay neatly tucked away.'
      },
      keywords: [
        'raiva', 'irritado', 'irritada', 'irritante', 'frustrado', 'frustrada', 'frustração',
        'frustracao', 'ódio', 'odio', 'estressado', 'estressada', 'estresse', 'saco cheio',
        'injusto', 'injustiça', 'injustica', 'absurdo', 'revoltado', 'revoltada', 'briguei',
        'discussão', 'discussao', 'problema', 'bug', 'travou', 'quebrou', 'atrasou', 'atraso',
        'péssimo', 'droga', 'inferno', 'explodindo', 'paciência', 'paciencia', 'chato', 'chateado',
        'chateada', 'incêndio', 'incendio',
        'angry', 'anger', 'frustrated', 'frustration', 'annoyed', 'annoying', 'mad', 'furious',
        'stressed', 'stress', 'unfair', 'broke', 'broken', 'stuck', 'fight', 'argued', 'hate', 'ugh'
      ]
    },
    {
      id: 'overwhelming_chaos',
      color: '#9e5c42',
      undertone: '#703d2a',
      stroke: 'splatter',
      valence: -0.55,
      arousal: 0.88,
      pt: {
        label: 'Turbulência mental',
        insight: 'Muitas demandas disputaram a sua atenção ao mesmo tempo, deixando o dia com cara de redemoinho.',
        shortInsight: 'Um excesso de estímulos e urgências disputando cada minuto.'
      },
      en: {
        label: 'Swirling overwhelm',
        insight: 'Too many demands pulled at your attention at once, turning the day into a spinning whirlwind.',
        shortInsight: 'Noise and urgency piling up faster than anyone can neatly sort.'
      },
      keywords: [
        'caos', 'caótico', 'caotico', 'loucura', 'correria', 'reuniões', 'reunioes', 'sem fim',
        'mil coisas', 'tudo ao mesmo tempo', 'perdido', 'perdida', 'confuso', 'confusa', 'bagunça',
        'bagunca', 'bagunçado', 'desespero', 'desesperado', 'pânico', 'panico', 'surto', 'surtando',
        'explodir', 'cabeça cheia', 'mente cheia', 'atropelado', 'urgente', 'prazos', 'prazo',
        'chaos', 'chaotic', 'overwhelmed', 'overwhelming', 'crazy', 'hectic', 'meetings', 'nonstop',
        'mess', 'messy', 'confused', 'lost', 'panic', 'spiral', 'too much', 'deadlines', 'rush', 'rushed'
      ]
    },
    {
      id: 'curious_spark',
      color: '#3e8f8c',
      undertone: '#286664',
      stroke: 'splatter',
      valence: 0.72,
      arousal: 0.68,
      pt: {
        label: 'Faísca criativa',
        insight: 'Sua mente acendeu em modo descoberta — ideias conectando rápido e puxando vontade de experimentar.',
        shortInsight: 'Um brilho inquieto de curiosidade abrindo caminhos novos.'
      },
      en: {
        label: 'Curious spark',
        insight: 'Your mind lit up in discovery mode — ideas connecting quickly and pulling you toward making something.',
        shortInsight: 'A restless flicker of curiosity opening new doors.'
      },
      keywords: [
        'ideia', 'ideias', 'criativo', 'criativa', 'criatividade', 'aprendi', 'descobri', 'curioso',
        'curiosa', 'curiosidade', 'inspirado', 'inspirada', 'inspiração', 'inspiracao', 'construí',
        'construi', 'criei', 'inventei', 'fascinante', 'interessante', 'testei', 'explorar', 'arte',
        'pintura', 'código', 'codigo', 'insight', 'descoberta',
        'idea', 'ideas', 'creative', 'creativity', 'learned', 'discovered', 'curious', 'curiosity',
        'inspired', 'inspiration', 'fascinating', 'interesting', 'explore', 'art', 'code', 'spark'
      ]
    },
    {
      id: 'hopeful_resilience',
      color: '#88a862',
      undertone: '#628040',
      stroke: 'bloom',
      valence: 0.68,
      arousal: 0.42,
      pt: {
        label: 'Esperança resiliente',
        insight: 'Mesmo com os tropeços, você ainda enxerga brotos novos no que vem amanhã.',
        shortInsight: 'Uma teimosia gentil em acreditar que o próximo passo será mais leve.'
      },
      en: {
        label: 'Quiet resilience',
        insight: 'Even with the rough edges, you still spot fresh green pushing through toward tomorrow.',
        shortInsight: 'A gentle refusal to give up on what tomorrow can hold.'
      },
      keywords: [
        'esperança', 'esperanca', 'esperançoso', 'esperancoso', 'amanhã', 'amanha', 'recomeçar',
        'recomecar', 'tentar de novo', 'seguir em frente', 'melhorar', 'vai passar', 'fé', 'fe',
        'otimista', 'otimismo', 'superar', 'superei', 'aprendizado', 'crescer', 'crescimento',
        'hope', 'hopeful', 'tomorrow', 'fresh start', 'try again', 'keep going', 'optimistic',
        'resilient', 'overcome', 'growth', 'healing', 'brighter'
      ]
    },
    {
      id: 'reflective_wonder',
      color: '#5c7c9e',
      undertone: '#3c5875',
      stroke: 'mist',
      valence: 0.35,
      arousal: 0.28,
      pt: {
        label: 'Contemplação íntima',
        insight: 'Você observou o próprio dia de um lugar pensativo, deixando perguntas e nuances respirarem sem pressa.',
        shortInsight: 'Um olhar atento voltado para dentro, escutando o ritmo silencioso das coisas.'
      },
      en: {
        label: 'Reflective stillness',
        insight: 'You looked at today from a thoughtful distance, letting questions and subtle shifts breathe without rushing.',
        shortInsight: 'An inward glance listening closely to the quiet undercurrent of the day.'
      },
      keywords: [
        'pensei', 'pensando', 'pensativo', 'pensativa', 'refletindo', 'reflexão', 'reflexao',
        'percebi', 'notei', 'estranho', 'diferente', 'comum', 'normal', 'rotina', 'meio',
        'observando', 'olhando', 'janela', 'noite', 'madrugada', 'céu', 'ceu', 'tempo',
        'thought', 'thinking', 'reflective', 'wondering', 'realized', 'noticed', 'ordinary',
        'normal', 'routine', 'window', 'evening', 'sky', 'quietly'
      ]
    }
  ];

  // Fallback companion emotions when an entry is ultra-short (e.g., "triste" / "sad")
  const SHORT_ENTRY_TRIADS = {
    heavy_sadness: ['heavy_sadness', 'quiet_isolation', 'worn_weariness'],
    worn_weariness: ['worn_weariness', 'quiet_isolation', 'reflective_wonder'],
    warm_joy: ['warm_joy', 'tender_gratitude', 'bright_anticipation'],
    serene_calm: ['serene_calm', 'quiet_relief', 'reflective_wonder'],
    simmering_frustration: ['simmering_frustration', 'overwhelming_chaos', 'worn_weariness'],
    pre_event_jitters: ['pre_event_jitters', 'bright_anticipation', 'reflective_wonder'],
    bittersweet_nostalgia: ['bittersweet_nostalgia', 'tender_gratitude', 'reflective_wonder'],
    bright_anticipation: ['bright_anticipation', 'pre_event_jitters', 'curious_spark'],
    default: ['reflective_wonder', 'serene_calm', 'hopeful_resilience']
  };

  // Curated poetic titles & descriptions keyed by dominant + secondary emotion pair
  const TITLES_PT = {
    'heavy_sadness+quiet_isolation': {
      title: 'Apenas Triste',
      desc: 'Você sentou ao lado de uma tristeza simples demais para disfarçar, e deixou que ela fosse exatamente isso.'
    },
    'bright_anticipation+pre_event_jitters': {
      title: 'Frio na Barriga Antes do Palco',
      desc: 'Você está na beira de algo grande, com os nervos vibrando, mas o seu preparo sustenta firme o chão sob os pés.'
    },
    'overwhelming_chaos+quiet_relief': {
      title: 'Depois da Tempestade, o Café',
      desc: 'O dia correu em redemoinho, mas você atravessou o barulho inteiro até encontrar um pedaço manso de silêncio.'
    },
    'simmering_frustration+quiet_relief': {
      title: 'Atrito que Virou Respiro',
      desc: 'Houve faísca e cansaço no caminho, até o momento em que os ombros finalmente puderam descansar.'
    },
    'bittersweet_nostalgia+tender_gratitude': {
      title: 'Eco Dourado na Memória',
      desc: 'Uma lembrança antiga atravessou a tarde devagar — apertando de leve, mas iluminando tudo o que ficou bonito.'
    },
    'warm_joy+tender_gratitude': {
      title: 'Luz Quente no Cotidiano',
      desc: 'Um dia que coube inteiro num sorriso tranquilo, feito de presenças boas e pequenas alegrias.'
    },
    'earned_preparedness+grounded_confidence': {
      title: 'Passo Firme, Céu Aberto',
      desc: 'O trabalho silencioso apareceu na hora certa, transformando esforço em serenidade.'
    },
    'worn_weariness+serene_calm': {
      title: 'Pausa Merecida',
      desc: 'O cansaço pediu abrigo e encontrou um canto quieto para soltar o peso do dia.'
    },
    'curious_spark+bright_anticipation': {
      title: 'Faíscas em Campo Aberto',
      desc: 'Ideias acendendo uma atrás da outra, pintando o dia com vontade de criar e descobrir.'
    },
    'simmering_frustration+overwhelming_chaos': {
      title: 'Tinta Quente em Dia Turbulento',
      desc: 'Tudo veio junto e com arestas vivas — colocar isso para fora já é o primeiro jeito de aliviar o peso.'
    }
  };

  const TITLES_EN = {
    'heavy_sadness+quiet_isolation': {
      title: 'Just Sad',
      desc: 'You sat with a sadness too plain to dress up, and you let it be exactly that.'
    },
    'bright_anticipation+pre_event_jitters': {
      title: 'Nerves Before Showtime',
      desc: 'You stand at the edge of something big, nerves humming, yet your preparation holds steady beneath your feet.'
    },
    'overwhelming_chaos+quiet_relief': {
      title: 'Quiet After the Whirlwind',
      desc: 'The day spun fast and loud, yet you walked all the way through it until the air finally softened.'
    },
    'simmering_frustration+quiet_relief': {
      title: 'Static Settling Into Breath',
      desc: 'Friction ran high along the way, until the moment your shoulders finally got to drop.'
    },
    'bittersweet_nostalgia+tender_gratitude': {
      title: 'Soft Echoes of Yesterday',
      desc: 'An old memory drifted through the afternoon — a gentle ache braided with quiet gratitude.'
    },
    'warm_joy+tender_gratitude': {
      title: 'Warm Light in Ordinary Hours',
      desc: 'A day held together by easy laughter, kindness, and the glow of being right where you belong.'
    },
    'earned_preparedness+grounded_confidence': {
      title: 'Steady Ground Beneath You',
      desc: 'Quiet work paid off in real time, turning effort into calm conviction.'
    },
    'worn_weariness+serene_calm': {
      title: 'Setting the Weight Down',
      desc: 'Weariness asked for shelter and found a soft corner where nothing more is demanded.'
    },
    'curious_spark+bright_anticipation': {
      title: 'Sparks Across Wet Paper',
      desc: 'Curiosity caught light quickly today, pulling colors outward into something newly imagined.'
    },
    'simmering_frustration+overwhelming_chaos': {
      title: 'Sharp Edges, Loud Weather',
      desc: 'Everything arrived at once with rough corners — letting the pigment hold it is a gentler way to release it.'
    }
  };

  const SINGLE_FALLBACK_TITLES = {
    pt: {
      heavy_sadness: ['Chuva Quieta por Dentro', 'Um peso que não quis se esconder, apenas ser ouvido em silêncio.'],
      quiet_isolation: ['Quarto em Meia-Luz', 'Um dia atravessado em silêncio, guardando sentimentos perto demais do peito.'],
      worn_weariness: ['Fôlego Curto', 'O dia pediu mais do que o corpo tinha para dar — agora só resta descansar.'],
      bright_anticipation: ['Horizonte Aceso', 'Há uma vibração boa puxando o olhar para tudo que está prestes a acontecer.'],
      pre_event_jitters: ['Pulso Acelerado', 'O coração bateu mais rápido hoje, sinal claro de que algo vivo está em jogo.'],
      earned_preparedness: ['Traço Firme', 'Cada pequeno passo feito com cuidado deixou sua marca limpa no dia.'],
      grounded_confidence: ['Raiz Tranquila', 'Uma confiança mansa sustentou o seu ritmo sem precisar fazer barulho.'],
      warm_joy: ['Tarde de Sol Aberto', 'Cores quentes se espalharam fáceis hoje, deixando leveza por onde passaram.'],
      tender_gratitude: ['Aconchego em Aquarela', 'Um dia costurado por afeto, pequenos gestos e vontade de guardar esse instante.'],
      quiet_relief: ['Ar Fresco na Janela', 'Algo apertado finalmente afrouxou, devolvendo espaço para respirar fundo.'],
      serene_calm: ['Água Mansa', 'O dia passou sem pressa, deixando um rastro azulado de tranquilidade.'],
      bittersweet_nostalgia: ['Saudade em Lavagem Suave', 'Passado e presente se misturaram na mesma pincelada delicada.'],
      simmering_frustration: ['Brasa no Papel', 'Havia atrito no ar hoje — pinceladas intensas para dar forma ao incômodo.'],
      overwhelming_chaos: ['Redemoinho de Cores', 'Muita coisa acontecendo ao mesmo tempo, borrando as bordas do dia.'],
      curious_spark: ['Estalo Criativo', 'Perguntas boas e ideias vivas salpicaram o seu dia de cor.'],
      hopeful_resilience: ['Broto Depois da Chuva', 'Mesmo no meio das curvas do dia, a esperança achou espaço para florescer.'],
      reflective_wonder: ['Caderno Aberto ao Entardecer', 'Um dia sentido nas entrelinhas, mais contemplativo do que barulhento.']
    },
    en: {
      heavy_sadness: ['Rain Behind the Glass', 'A heaviness that asked not to be fixed, only witnessed gently.'],
      quiet_isolation: ['Half-Lit Room', 'A day moved through quietly, holding its weight close to the chest.'],
      worn_weariness: ['Thin Breath at Dusk', 'Today asked more than your energy wanted to give — rest is overdue.'],
      bright_anticipation: ['Lit Horizon', 'A bright pull forward toward something alive waiting just ahead.'],
      pre_event_jitters: ['Humming Wire', 'Your pulse ran a little faster today — proof that something meaningful is close.'],
      earned_preparedness: ['Clean Brushwork', 'Quiet effort left a steady line running underneath the whole day.'],
      grounded_confidence: ['Rooted Light', 'A calm self-assurance carried you without needing to raise its voice.'],
      warm_joy: ['Sunlit Afternoon', 'Warm pigments spread easily today, leaving lightness everywhere they touched.'],
      tender_gratitude: ['Held in Warmth', 'A day stitched together by small kindnesses worth keeping close.'],
      quiet_relief: ['Open Window Air', 'Something tight finally loosened, giving you room to breathe again.'],
      serene_calm: ['Still Water', 'The hours moved gently, leaving a soft wash of unhurried peace.'],
      bittersweet_nostalgia: ['Faded Polaroid Wash', 'Memory and today bled together into one tender watercolor layer.'],
      simmering_frustration: ['Ember on Cold Paper', 'Friction ran hot today — textured strokes carrying what felt sharp.'],
      overwhelming_chaos: ['Spinning Weather', 'Everything arrived at once, scattering bright flecks across the page.'],
      curious_spark: ['New Pigment', 'Live questions and fresh ideas dotted today with unexpected energy.'],
      hopeful_resilience: ['Green After Rain', 'Even between the heavy patches, quiet hope kept finding light.'],
      reflective_wonder: ['Open Notebook at Dusk', 'A day felt in the spaces between words, thoughtful and unhurried.']
    }
  };

  const EXAMPLE_DAYS = {
    pt: [
      'triste. é só triste.',
      'Estou animado porque consegui essa oportunidade incrível de apresentar meu projeto hoje. Confesso que estou um pouco nervoso, mas me preparei de verdade para a demo e sinto que vai dar tudo certo.',
      'A manhã inteira foi um caos de reuniões sem fim e um problema irritante que não queria se resolver. Mas no fim da tarde finalmente consegui entregar tudo, fiz um café olhando a chuva cair e respirei aliviado.',
      'Encontrei uma foto antiga no celular enquanto arrumava minhas coisas. Bateu uma saudade boa daquele tempo — aperta um pouquinho o peito, mas deixa a gente tão grato por ter vivido tudo aquilo.'
    ],
    en: [
      'sad. it\'s just sad.',
      'I\'m excited because I got this incredible opportunity to present my project today. I\'m a little nervous, but I really prepped for my demo, and I think it\'s gonna go well.',
      'The whole morning was chaotic with endless meetings and an annoying bug that refused to budge. By late afternoon I finally shipped it, made a cup of coffee watching the rain, and felt such quiet relief.',
      'I stumbled on an old photo while cleaning out my camera roll. A wave of bittersweet nostalgia hit — a gentle ache, mixed with deep gratitude that those days happened at all.'
    ]
  };

  function normalizeText(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function splitClauses(raw) {
    const parts = raw
      .split(/(?<=[.!?;—\n])|\s+(?:mas|porém|porem|contudo|embora|apesar de|e ainda|but|yet|though|although|however)\s+|,\s+/i)
      .map(s => s.trim())
      .filter(s => s.length > 0);
    return parts.length ? parts : [raw.trim()];
  }

  function extractBestQuote(raw, clauses, matchedKeywords) {
    const cleanRaw = raw.trim().replace(/\s+/g, ' ');
    if (cleanRaw.length <= 58) return cleanRaw;

    let bestClause = '';
    let bestHits = -1;
    for (const clause of clauses) {
      const normClause = normalizeText(clause);
      let hits = 0;
      for (const kw of matchedKeywords) {
        if (normClause.includes(normalizeText(kw))) hits += kw.length;
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestClause = clause;
      }
    }

    let quote = (bestClause || clauses[0] || cleanRaw).replace(/^["'“”]+|["'“”]+$/g, '').trim();
    if (quote.length > 86) {
      quote = quote.slice(0, 83).replace(/\s+\S*$/, '') + '…';
    }
    return quote;
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /**
   * Instant local nuanced emotion analyzer (PT-BR & EN)
   */
  function analyzeLocally(rawText, lang) {
    const text = (rawText || '').trim();
    const uiLang = lang === 'en' ? 'en' : 'pt';
    const norm = normalizeText(text);
    const words = norm.split(/\s+/).filter(Boolean);
    const clauses = splitClauses(text);

    // Subtext signals
    const isUltraShort = words.length <= 6;
    const hasContrast = /\b(mas|porem|contudo|embora|apesar|but|yet|though|however)\b/i.test(norm);
    const hasUnderstatement = /\b(so|apenas|um pouco|meio|meia|just|only|a little|kind of|sort of)\b/i.test(norm);
    const hasExclamation = text.includes('!');
    const hasEllipsis = text.includes('...') || text.includes('…');

    // Detect repeated meaningful words (e.g. "triste. é só triste.")
    const wordCounts = {};
    for (const w of words) {
      const cleanW = w.replace(/[^a-z0-9]/g, '');
      if (cleanW.length >= 3) wordCounts[cleanW] = (wordCounts[cleanW] || 0) + 1;
    }
    const hasRepetition = Object.values(wordCounts).some(c => c >= 2);

    // Score every archetype
    const scored = ARCHETYPES.map(arch => {
      let score = 0;
      const matched = [];

      for (const kw of arch.keywords) {
        const nkw = normalizeText(kw);
        const escaped = nkw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = nkw.includes(' ')
          ? new RegExp(escaped, 'g')
          : new RegExp(`\\b${escaped}`, 'g');
        const matches = norm.match(regex);
        if (matches && matches.length > 0) {
          // Longer phrases carry richer nuance
          const weightBonus = nkw.includes(' ') ? 2.4 : 1.35;
          score += matches.length * weightBonus;
          matched.push(kw);
        }
      }

      // Sublinear saturation so a multi-keyword theme doesn't drown out distinct emotions in other clauses
      if (score > 0) {
        score = Math.pow(score, 0.58);
      }

      // Contrast awareness: emotions after "mas/but" carry slightly stronger closing gravity
      if (hasContrast && matched.length > 0) {
        const splitIdx = norm.search(/\b(mas|porem|but|yet|however)\b/i);
        if (splitIdx > -1) {
          const secondHalf = norm.slice(splitIdx);
          if (matched.some(kw => secondHalf.includes(normalizeText(kw)))) {
            score += 0.25;
          }
        }
      }

      return { arch, score, matched };
    }).filter(x => x.score > 0);

    scored.sort((a, b) => b.score - a.score);

    let chosen = [];

    if (scored.length === 0) {
      // No explicit emotion keywords — read cadence, punctuation, and brevity!
      const fallbackIds = hasExclamation
        ? ['curious_spark', 'bright_anticipation', 'warm_joy']
        : hasEllipsis || isUltraShort
          ? ['reflective_wonder', 'quiet_isolation', 'worn_weariness']
          : SHORT_ENTRY_TRIADS.default;

      chosen = fallbackIds.map((id, idx) => {
        const arch = ARCHETYPES.find(a => a.id === id);
        return {
          arch,
          score: 3 - idx * 0.7,
          matched: [],
          quote: clauses[Math.min(idx, clauses.length - 1)] || text
        };
      });
    } else if (scored.length <= 2) {
      // Short or single-theme entry -> enrich with subtle companion nuances (like Candy's "Just Sad")
      const primaryId = scored[0].arch.id;
      const triad = SHORT_ENTRY_TRIADS[primaryId] || [primaryId, 'reflective_wonder', 'serene_calm'];
      chosen = scored.map(item => ({
        arch: item.arch,
        score: item.score * (hasRepetition ? 1.3 : 1.0),
        matched: item.matched,
        quote: extractBestQuote(text, clauses, item.matched)
      }));

      for (const compId of triad) {
        if (chosen.length >= 3) break;
        if (!chosen.some(c => c.arch.id === compId)) {
          const arch = ARCHETYPES.find(a => a.id === compId);
          if (arch) {
            chosen.push({
              arch,
              score: chosen[0].score * (chosen.length === 1 ? 0.56 : 0.36),
              matched: [],
              quote: extractBestQuote(text, clauses, scored[0].matched)
            });
          }
        }
      }
    } else {
      // Rich multi-emotion entry -> take top 3 or 4 distinct emotions
      const limit = scored.length >= 4 && scored[3].score >= 0.8 ? 4 : 3;
      chosen = scored.slice(0, limit).map(item => ({
        arch: item.arch,
        score: item.score,
        matched: item.matched,
        quote: extractBestQuote(text, clauses, item.matched)
      }));
    }

    // Normalize weights cleanly to sum to 1.0
    const totalScore = chosen.reduce((acc, c) => acc + c.score, 0) || 1;
    const emotions = chosen.map((c, idx) => {
      const copy = c.arch[uiLang];
      let insight = (isUltraShort && copy.shortInsight) ? copy.shortInsight : copy.insight;

      // Personalize insight subtly when repetition or understatement is noticed
      if (idx === 0 && isUltraShort && hasRepetition) {
        if (uiLang === 'pt' && c.arch.id === 'heavy_sadness') {
          insight = 'Você nomeou sem rodeios, e a repetição sugere uma tristeza simples e assentada, difícil de afastar com explicações.';
        } else if (uiLang === 'en' && c.arch.id === 'heavy_sadness') {
          insight = 'You named it plainly, and the repetition suggests a sadness that feels simple and settled rather than something you can explain away.';
        }
      } else if (idx === 1 && isUltraShort && hasUnderstatement && c.arch.id === 'quiet_isolation') {
        if (uiLang === 'pt') {
          insight = 'A leveza quase seca de dizer "só" sugere que você pode estar sentindo isso sozinho, sem muito mais a explicar.';
        } else {
          insight = 'The flatness of "just" hints that you may be sitting with this feeling on your own, without much left to say about it.';
        }
      }

      return {
        id: c.arch.id,
        name: copy.label,
        insight,
        quote: c.quote,
        color: c.arch.color,
        undertone: c.arch.undertone,
        stroke: c.arch.stroke,
        weight: Number((c.score / totalScore).toFixed(3)),
        valence: c.arch.valence,
        arousal: c.arch.arousal
      };
    });

    // Pick poetic title & one-sentence description by checking all pairs among detected emotions
    const primary = emotions[0];
    const titleDict = uiLang === 'en' ? TITLES_EN : TITLES_PT;

    let matchedTitle = null;
    for (let i = 0; i < emotions.length && !matchedTitle; i++) {
      for (let j = i + 1; j < emotions.length && !matchedTitle; j++) {
        const k1 = `${emotions[i].id}+${emotions[j].id}`;
        const k2 = `${emotions[j].id}+${emotions[i].id}`;
        if (titleDict[k1]) matchedTitle = titleDict[k1];
        else if (titleDict[k2]) matchedTitle = titleDict[k2];
      }
    }

    let title, description;
    if (matchedTitle) {
      title = matchedTitle.title;
      description = matchedTitle.desc;
    } else {
      const single = SINGLE_FALLBACK_TITLES[uiLang][primary.id] || SINGLE_FALLBACK_TITLES[uiLang].reflective_wonder;
      title = single[0];
      description = single[1];
    }

    // Overall atmospheric energy for painting engine
    const avgArousal = emotions.reduce((s, e) => s + e.arousal * e.weight, 0);
    const avgValence = emotions.reduce((s, e) => s + e.valence * e.weight, 0);

    return {
      title,
      description,
      emotions,
      mood: {
        arousal: Number(avgArousal.toFixed(2)),
        valence: Number(avgValence.toFixed(2))
      },
      seed: hashString(text + '|' + primary.id) || 1337,
      source: 'local'
    };
  }

  /**
   * Optional live LLM analysis (Gemini, Anthropic Claude, or OpenAI)
   */
  async function analyzeWithLLM(rawText, lang, config) {
    const uiLang = lang === 'en' ? 'en' : 'pt';
    const langInstruction = uiLang === 'en'
      ? 'Respond entirely in natural, warm, literary English.'
      : 'Responda inteiramente em Português do Brasil natural, poético e acolhedor.';

    const systemPrompt = [
      'You are an empathetic emotional-watercolor artist listening to a personal journal entry.',
      'Listen beneath the literal words for hidden emotional nuances, brevity, repetition, tension, or understatement.',
      langInstruction,
      'Return ONLY valid JSON (no markdown fences) with this exact schema:',
      '{',
      '  "title": "Short poetic painting title (2 to 5 words)",',
      '  "description": "One evocative, empathetic sentence capturing the emotional arc of the day.",',
      '  "emotions": [',
      '    {',
      '      "name": "Nuanced 2-3 word emotion name (never generic 1-word labels)",',
      '      "insight": "1 to 2 warm, observant sentences on what you heard beneath the surface.",',
      '      "quote": "Short exact verbatim snippet from the user entry that revealed this emotion",',
      '      "color": "#hex watercolor pigment (authentic artistic pigment, not neon)",',
      '      "undertone": "#hex slightly darker harmonious watercolor shade",',
      '      "stroke": "one of: bloom | drip | splatter | sweep | mist | drybrush | petal",',
      '      "weight": 0.4',
      '    }',
      '  ]',
      '}',
      'Include 3 to 4 emotions whose weights sum to 1.0. Choose stroke styles intentionally: drip for sadness/weariness, splatter for nervous energy/chaos/sparks, bloom for warmth/anticipation/nostalgia, sweep for confidence/preparedness, mist for calm/isolation/relief, drybrush for frustration, petal for joy/gratitude.'
    ].join('\n');

    const userPrompt = `Journal entry:\n"""\n${rawText.trim()}\n"""`;

    let content = '';
    const { provider, apiKey, model } = config;

    if (provider === 'gemini') {
      const m = model || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: 'application/json'
          }
        })
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      content = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (provider === 'openai') {
      const m = model || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: m,
          temperature: 0.7,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      content = data?.choices?.[0]?.message?.content || '';
    } else if (provider === 'anthropic') {
      const m = model || 'claude-3-5-sonnet-latest';
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: m,
          max_tokens: 900,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }]
        })
      });
      if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
      const data = await res.json();
      content = data?.content?.[0]?.text || '';
    } else {
      throw new Error('Unknown provider');
    }

    // Extract JSON robustly
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid JSON response');
    const parsed = JSON.parse(jsonMatch[0]);

    if (!parsed.title || !Array.isArray(parsed.emotions) || parsed.emotions.length === 0) {
      throw new Error('Incomplete emotion structure');
    }

    const validStrokes = new Set(['bloom', 'drip', 'splatter', 'sweep', 'mist', 'drybrush', 'petal']);
    const hexRe = /^#[0-9a-fA-F]{6}$/;

    const cleaned = parsed.emotions.slice(0, 4).map((e, i) => ({
      id: `ai_${i}`,
      name: String(e.name || 'Nuance'),
      insight: String(e.insight || ''),
      quote: String(e.quote || rawText.trim().slice(0, 60)),
      color: hexRe.test(e.color || '') ? e.color : '#6c7a96',
      undertone: hexRe.test(e.undertone || '') ? e.undertone : (hexRe.test(e.color || '') ? e.color : '#4d5a73'),
      stroke: validStrokes.has(e.stroke) ? e.stroke : 'bloom',
      weight: Math.max(0.08, Number(e.weight) || 0.25)
    }));

    const sumW = cleaned.reduce((a, b) => a + b.weight, 0) || 1;
    cleaned.forEach(e => { e.weight = Number((e.weight / sumW).toFixed(3)); });

    return {
      title: String(parsed.title),
      description: String(parsed.description || ''),
      emotions: cleaned,
      mood: { arousal: 0.5, valence: 0.1 },
      seed: hashString(rawText + '|' + parsed.title) || 4242,
      source: provider
    };
  }

  /**
   * Stable live-preview analysis while the user types or dictates.
   * Anchors the painting seed to the detected emotion signature + word bucket
   * so the artwork evolves organically without flickering on every keystroke.
   */
  function analyzeLive(rawText, lang) {
    const res = analyzeLocally(rawText, lang);
    const sig = (res.emotions || []).map(e => e.id).join('|');
    const bucket = Math.floor((rawText || '').trim().length / 26);
    res.seed = hashString(sig + '::' + bucket) || res.seed;
    res.isLive = true;
    return res;
  }

  function suggestMedium(analysis) {
    const top = analysis?.emotions?.[0];
    if (!top) return 'watercolor';
    if (top.stroke === 'drybrush' || top.id === 'overwhelming_chaos') return 'oil';
    if (top.id === 'quiet_isolation' || top.id === 'reflective_wonder') return 'ink';
    if (top.id === 'bittersweet_nostalgia' || top.id === 'tender_gratitude') return 'pastel';
    return 'watercolor';
  }

  async function analyze(rawText, lang, aiConfig) {
    if (aiConfig && aiConfig.provider && aiConfig.provider !== 'local' && aiConfig.apiKey && aiConfig.apiKey.trim()) {
      try {
        return await analyzeWithLLM(rawText, lang, aiConfig);
      } catch (err) {
        console.warn('[EmotionEngine] LLM fallback to local:', err.message);
        const fallback = analyzeLocally(rawText, lang);
        fallback.fallbackNotice = err.message;
        return fallback;
      }
    }
    return analyzeLocally(rawText, lang);
  }

  return {
    analyze,
    analyzeLocally,
    analyzeLive,
    suggestMedium,
    EXAMPLE_DAYS,
    hashString
  };
})();
