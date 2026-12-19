import type { TopicDetail } from '../types';

export type LangCode = 'en' | 'kn' | 'te' | 'hi';

export interface LanguageMeta {
  code: LangCode;
  name: string;
  nativeName: string;
  ttsLang: string;
  ui: {
    chooseLang: string;
    startVideo: string;
    play: string;
    pause: string;
    replay: string;
    restart: string;
    subtitlesOn: string;
    subtitlesOff: string;
    fullscreen: string;
    speed: string;
    volume: string;
    nextLesson: string;
    clickToInteract: string;
    codeSync: string;
    outputLabel: string;
    quizTitle: string;
    quizPass: string;
    quizRetry: string;
    sectionsLabel: string;
    markComplete: string;
    completedLabel: string;
  };
}

export const LANGUAGES: Record<LangCode, LanguageMeta> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    ttsLang: 'en-IN',
    ui: {
      chooseLang: 'Select Explanation Language',
      startVideo: 'Start 3D Real-World Explanation',
      play: 'Play',
      pause: 'Pause',
      replay: 'Replay',
      restart: 'Restart',
      subtitlesOn: 'Subtitles: ON',
      subtitlesOff: 'Subtitles: OFF',
      fullscreen: 'Fullscreen',
      speed: 'Speed',
      volume: 'Volume',
      nextLesson: 'Next Lesson',
      clickToInteract: 'Interactive 3D: Click highlighted objects in the 3D scene!',
      codeSync: 'Synchronized Code',
      outputLabel: 'Output',
      quizTitle: 'Quick Understanding Check',
      quizPass: 'Great! You understood this 3D concept.',
      quizRetry: 'Try again! Watch the highlighted step once more.',
      sectionsLabel: 'Jump / Replay Section',
      markComplete: 'Mark 3D Video Complete',
      completedLabel: '3D Explanation Completed',
    },
  },
  kn: {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    ttsLang: 'kn-IN',
    ui: {
      chooseLang: 'ವಿವರಣೆಯ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      startVideo: '3D ನೈಜ-ಪ್ರಪಂಚದ ವಿವರಣೆ ಪ್ರಾರಂಭಿಸಿ',
      play: 'ಪ್ಲೇ',
      pause: 'ವಿರಾಮ',
      replay: 'ಮತ್ತೆ ಪ್ಲೇ ಮಾಡಿ',
      restart: 'ಮರುಪ್ರಾರಂಭಿಸಿ',
      subtitlesOn: 'ಉಪಶೀರ್ಷಿಕೆ: ಆನ್',
      subtitlesOff: 'ಉಪಶೀರ್ಷಿಕೆ: ಆಫ್',
      fullscreen: 'ಪೂರ್ಣ ಪರದೆ',
      speed: 'ವೇಗ',
      volume: 'ಧ್ವನಿ',
      nextLesson: 'ಮುಂದಿನ ಪಾಠ',
      clickToInteract: '3D ಸಂವಾದ: ದೃಶ್ಯದಲ್ಲಿರುವ ವಸ್ತುಗಳ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!',
      codeSync: 'ಸಮಕಾಲೀನ ಕೋಡ್ (Code)',
      outputLabel: 'ಔಟ್‌ಪುಟ್ (Output)',
      quizTitle: 'ತ್ವರಿತ ತಿಳುವಳಿಕೆ ಪರೀಕ್ಷೆ',
      quizPass: 'ಅದ್ಭುತ! ನೀವು ಈ ಪರಿಕಲ್ಪನೆಯನ್ನು ಚೆನ್ನಾಗಿ ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೀರಿ.',
      quizRetry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ! ಮೇಲಿನ 3D ಹಂತವನ್ನು ಗಮನಿಸಿ.',
      sectionsLabel: 'ವಿಭಾಗವನ್ನು ಮರುಪ್ಲೇ ಮಾಡಿ',
      markComplete: '3D ವೀಡಿಯೊ ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      completedLabel: '3D ವಿವರಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ',
    },
  },
  te: {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    ttsLang: 'te-IN',
    ui: {
      chooseLang: 'వివరణ భాషను ఎంచుకోండి',
      startVideo: '3D రియల్-వరల్డ్ వివరణ ప్రారంభించండి',
      play: 'ప్లే',
      pause: 'పాజ్',
      replay: 'మళ్లీ ప్లే చేయండి',
      restart: 'మళ్లీ ప్రారంభించు',
      subtitlesOn: 'సబ్‌టైటిల్స్: ఆన్',
      subtitlesOff: 'సబ్‌టైటిల్స్: ఆఫ్',
      fullscreen: 'ఫుల్ స్క్రీన్',
      speed: 'వేగం',
      volume: 'వాల్యూమ్',
      nextLesson: 'తరువాతి పాఠం',
      clickToInteract: '3D ఇంటరాక్షన్: 3D దృశ్యంలోని వస్తువులపై క్లిక్ చేయండి!',
      codeSync: 'సింక్రొనైజ్డ్ కోడ్ (Code)',
      outputLabel: 'అవుట్‌పుట్ (Output)',
      quizTitle: 'త్వరిత అవగాహన పరీక్ష',
      quizPass: 'అద్భుతం! మీరు ఈ కాన్సెప్ట్‌ను బాగా అర్థం చేసుకున్నారు.',
      quizRetry: 'మళ్లీ ప్రయత్నించండి! 3D స్టెప్‌ను మళ్లీ చూడండి.',
      sectionsLabel: 'విభాగాన్ని రీప్లే చేయండి',
      markComplete: '3D వీడియో పూర్తయినట్లు గుర్తించండి',
      completedLabel: '3D వివరణ పూర్తయింది',
    },
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    ttsLang: 'hi-IN',
    ui: {
      chooseLang: 'समझाने की भाषा चुनें',
      startVideo: '3D रियल-वर्ल्ड एक्सप्लेनेशन शुरू करें',
      play: 'चलाएं',
      pause: 'रोकें',
      replay: 'फिर से देखें',
      restart: 'शुरू से चलाएं',
      subtitlesOn: 'सबटाइटल: चालू',
      subtitlesOff: 'सबटाइटल: बंद',
      fullscreen: 'फुल स्क्रीन',
      speed: 'गति',
      volume: 'आवाज़',
      nextLesson: 'अगला पाठ',
      clickToInteract: '3D इंटरैक्शन: 3D सीन में वस्तुओं पर क्लिक करें!',
      codeSync: 'सिंक्रोनाइज़्ड कोड (Code)',
      outputLabel: 'आउटपुट (Output)',
      quizTitle: 'त्वरित समझ जांच',
      quizPass: 'बहुत बढ़िया! आपने यह कॉन्सेप्ट अच्छी तरह समझ लिया।',
      quizRetry: 'फिर से कोशिश करें! 3D स्टेप को दोबारा देखें।',
      sectionsLabel: 'सेक्शन दोबारा चलाएं',
      markComplete: '3D वीडियो पूर्ण चिह्नित करें',
      completedLabel: '3D एक्सप्लेनेशन पूर्ण',
    },
  },
};

export type RealWorldSceneKind =
  | 'juice_shop'
  | 'classroom'
  | 'shop_containers'
  | 'checkout_counter'
  | 'traffic_signal'
  | 'factory_conveyor'
  | 'shopping_basket'
  | 'inventory_ledger'
  | 'bank_vault'
  | 'blueprint_workshop'
  | 'bridge_network';

export interface SceneStep3D {
  id: number;
  label: string;
  narration: string;
  subtitle: string;
  codeHighlight: string;
  outputText?: string;
  actionTag: string;
  pillText?: string;
}

export interface RealWorld3DScript {
  sceneKind: RealWorldSceneKind;
  sceneTitle: string;
  codeBlock: string;
  interactiveHint: string;
  steps: SceneStep3D[];
  quiz: {
    question: string;
    options: string[];
    correct: string;
    explanation: string;
  };
}

export function resolveSceneKind(slug: string): RealWorldSceneKind {
  if (slug.startsWith('apt-')) {
    if (slug.includes('profit') || slug.includes('percent') || slug.includes('interest') || slug.includes('simplification') || slug.includes('average') || slug.includes('partnership') || slug.includes('ratio')) {
      return 'checkout_counter';
    }
    if (slug.includes('time-work') || slug.includes('pipes') || slug.includes('clocks')) {
      return 'factory_conveyor';
    }
    if (slug.includes('speed') || slug.includes('train') || slug.includes('boat') || slug.includes('direction')) {
      return 'traffic_signal';
    }
    if (slug.includes('di-') || slug.includes('series') || slug.includes('ranking') || slug.includes('seating') || slug.includes('puzzles')) {
      return 'inventory_ledger';
    }
    if (slug.includes('coding-decoding') || slug.includes('blood') || slug.includes('probability') || slug.includes('permutations')) {
      return 'bank_vault';
    }
    if (slug.includes('vocabulary') || slug.includes('synonym') || slug.includes('antonym') || slug.includes('grammar') || slug.includes('error') || slug.includes('sentence') || slug.includes('fill') || slug.includes('para') || slug.includes('reading') || slug.includes('active') || slug.includes('direct')) {
      return 'classroom';
    }
    return 'bridge_network';
  }
  if (slug === 'py-functions' || slug === 'java-methods' || slug === 'java-overloading' || slug === 'sql-procedures') {
    return 'juice_shop';
  }
  if (slug.includes('intro') || slug.includes('features') || slug.includes('install') || slug.includes('jdk') || slug.includes('packages') || slug.includes('modules')) {
    return 'classroom';
  }
  if (slug.includes('variable') || slug.includes('datatype') || slug.includes('string') || slug.includes('static')) {
    return 'shop_containers';
  }
  if (slug.includes('operator') || slug.includes('problem') || slug.includes('aggregate') || slug.includes('io')) {
    return 'checkout_counter';
  }
  if (slug.includes('condition') || slug.includes('break') || slug.includes('where')) {
    return 'traffic_signal';
  }
  if (slug.includes('loop') || slug.includes('iterator') || slug.includes('generator') || slug.includes('thread') || slug.includes('stream') || slug.includes('lambda') || slug.includes('comprehension') || slug.includes('recursion')) {
    return 'factory_conveyor';
  }
  if (slug.includes('list') || slug.includes('tuple') || slug.includes('set') || slug.includes('array') || slug.includes('collection')) {
    return 'shopping_basket';
  }
  if (slug.includes('dict') || slug.includes('hashmap') || slug.includes('select') || slug.includes('insert') || slug.includes('update') || slug.includes('delete') || slug.includes('create') || slug.includes('table') || slug.includes('distinct') || slug.includes('order') || slug.includes('group') || slug.includes('having') || slug.includes('view')) {
    return 'inventory_ledger';
  }
  if (slug.includes('exception') || slug.includes('encap') || slug.includes('access') || slug.includes('transaction') || slug.includes('constraint') || slug.includes('trigger') || slug.includes('sync') || slug.includes('file')) {
    return 'bank_vault';
  }
  if (slug.includes('oop') || slug.includes('class') || slug.includes('inherit') || slug.includes('poly') || slug.includes('abstract') || slug.includes('interface') || slug.includes('generic') || slug.includes('constructor') || slug.includes('overrid') || slug.includes('decorator')) {
    return 'blueprint_workshop';
  }
  return 'bridge_network';
}

const JUICE_SHOP_SCRIPTS: Record<LangCode, RealWorld3DScript> = {
  en: {
    sceneKind: 'juice_shop',
    sceneTitle: '3D Fruit Juice Shop — Functions in Action',
    codeBlock: `def make_juice(fruit):\n    print(fruit + " juice ready!")\n\nmake_juice("Mango")`,
    interactiveHint: 'Click Mango, Orange, or Apple on the counter, or click the Juice Machine!',
    steps: [
      {
        id: 1,
        label: '1. Customer Enters',
        actionTag: 'customer_enter',
        narration: 'A customer walks into the 3D fruit juice shop. In Python, a function waits like this shopkeeper until it is called.',
        subtitle: 'Customer enters the juice shop. `def make_juice(fruit):` defines our reusable machine.',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 2,
        label: '2. Request Mango',
        actionTag: 'request_fruit',
        narration: 'The customer asks for Mango juice! Calling make_juice("Mango") passes "Mango" as the argument into the fruit parameter.',
        subtitle: 'Customer orders Mango juice → calling `make_juice("Mango")` passes `"Mango"` to `fruit`.',
        codeHighlight: 'make_juice("Mango")',
      },
      {
        id: 3,
        label: '3. Select Mango',
        actionTag: 'select_fruit',
        narration: 'The shopkeeper picks up the fresh Mango. Now the parameter variable fruit holds the value "Mango".',
        subtitle: 'Shopkeeper selects Mango → parameter `fruit` now stores `"Mango"`.',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 4,
        label: '4. Activate Machine',
        actionTag: 'activate_machine',
        narration: 'The shopkeeper places the Mango into the juice machine and turns it on. The function body starts executing!',
        subtitle: 'Juice machine turns on → function body begins running.',
        codeHighlight: 'print(fruit + " juice ready!")',
      },
      {
        id: 5,
        label: '5. Prepare Juice',
        actionTag: 'blend_juice',
        narration: 'The machine blends the Mango and prints: Mango juice ready!',
        subtitle: 'Machine blends Mango → prints `"Mango juice ready!"`.',
        codeHighlight: 'print(fruit + " juice ready!")',
        outputText: 'Mango juice ready!',
      },
      {
        id: 6,
        label: '6. Serve Customer',
        actionTag: 'serve_customer',
        narration: 'The shopkeeper serves the Mango juice cup! You can call make_juice again with Orange or Apple anytime.',
        subtitle: 'Juice served! Output: `Mango juice ready!`. Reuse `make_juice()` for any fruit.',
        codeHighlight: 'make_juice("Mango")',
        outputText: 'Mango juice ready!',
      },
    ],
    quiz: {
      question: 'In `make_juice("Mango")`, what is `"Mango"` called?',
      options: ['Argument passed to parameter fruit', 'Loop counter', 'Database table', 'Syntax error'],
      correct: 'Argument passed to parameter fruit',
      explanation: '`def make_juice(fruit):` defines parameter `fruit`, and `make_juice("Mango")` passes `"Mango"` as the argument.',
    },
  },
  kn: {
    sceneKind: 'juice_shop',
    sceneTitle: '3D ಹಣ್ಣಿನ ಜ್ಯೂಸ್ ಅಂಗಡಿ — Python Functions',
    codeBlock: `def make_juice(fruit):\n    print(fruit + " juice ready!")\n\nmake_juice("Mango")`,
    interactiveHint: 'ಕೌಂಟರ್ ಮೇಲಿರುವ Mango, Orange ಅಥವಾ Apple ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ, ಅಥವಾ ಜ್ಯೂಸ್ ಮಷೀನ್ ಒತ್ತಿ!',
    steps: [
      {
        id: 1,
        label: '1. ಗ್ರಾಹಕರ ಆಗಮನ',
        actionTag: 'customer_enter',
        narration: 'ಒಬ್ಬ ಗ್ರಾಹಕ 3D ಹಣ್ಣಿನ ಜ್ಯೂಸ್ ಅಂಗಡಿಗೆ ಬರುತ್ತಾನೆ. Python ನಲ್ಲಿ def ಕೀವರ್ಡ್ ಬಳಸಿ make_juice ಎಂಬ function ತಯಾರಿಸಿದ್ದೇವೆ.',
        subtitle: 'ಗ್ರಾಹಕ ಜ್ಯೂಸ್ ಅಂಗಡಿಗೆ ಬರುತ್ತಾನೆ. `def make_juice(fruit):` ನಮ್ಮ function ಅನ್ನು ರಚಿಸುತ್ತದೆ.',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 2,
        label: '2. Mango ಜ್ಯೂಸ್ ಕೇಳುವುದು',
        actionTag: 'request_fruit',
        narration: 'ಗ್ರಾಹಕ Mango ಜ್ಯೂಸ್ ಕೇಳುತ್ತಾನೆ. ನಾವು make_juice("Mango") ಎಂದು call ಮಾಡಿದಾಗ "Mango" ಎಂಬ ಮೌಲ್ಯ fruit parameter ಗೆ ಹೋಗುತ್ತದೆ.',
        subtitle: 'ಗ್ರಾಹಕ Mango ಜ್ಯೂಸ್ ಕೇಳುತ್ತಾನೆ → `make_juice("Mango")` ಕರೆ `fruit` ಗೆ `"Mango"` ನೀಡುತ್ತದೆ.',
        codeHighlight: 'make_juice("Mango")',
      },
      {
        id: 3,
        label: '3. Mango ಹಣ್ಣು ಆಯ್ಕೆ',
        actionTag: 'select_fruit',
        narration: 'ಅಂಗಡಿಯವನು ತಾಜಾ Mango ಹಣ್ಣನ್ನು ಎತ್ತಿಕೊಳ್ಳುತ್ತಾನೆ. ಈಗ fruit ಎಂಬ parameter ಒಳಗೆ "Mango" ಇದೆ.',
        subtitle: 'ಅಂಗಡಿಯವನು Mango ಆರಿಸುತ್ತಾನೆ → `fruit` ಈಗ `"Mango"` ಆಗಿದೆ.',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 4,
        label: '4. ಮಷೀನ್ ಚಾಲನೆ',
        actionTag: 'activate_machine',
        narration: 'ಅಂಗಡಿಯವನು Mango ಹಣ್ಣನ್ನು ಜ್ಯೂಸ್ ಮಷೀನ್ ಒಳಗೆ ಹಾಕಿ ಆನ್ ಮಾಡುತ್ತಾನೆ. ಈಗ function ಒಳಗಿನ ಕೋಡ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
        subtitle: 'ಜ್ಯೂಸ್ ಮಷೀನ್ ಚಾಲನೆಯಾಗುತ್ತದೆ → function ಒಳಗಿನ `print(...)` ರನ್ ಆಗುತ್ತದೆ.',
        codeHighlight: 'print(fruit + " juice ready!")',
      },
      {
        id: 5,
        label: '5. ಜ್ಯೂಸ್ ತಯಾರಿ',
        actionTag: 'blend_juice',
        narration: 'ಮಷೀನ್ ಜ್ಯೂಸ್ ತಯಾರಿಸಿ ಸ್ಕ್ರೀನ್ ಮೇಲೆ Mango juice ready! ಎಂದು output ನೀಡುತ್ತದೆ.',
        subtitle: 'ಮಷೀನ್ ಜ್ಯೂಸ್ ತಯಾರಿಸುತ್ತದೆ → ಔಟ್‌ಪುಟ್: `Mango juice ready!`',
        codeHighlight: 'print(fruit + " juice ready!")',
        outputText: 'Mango juice ready!',
      },
      {
        id: 6,
        label: '6. ಗ್ರಾಹಕರಿಗೆ ನೀಡುವುದು',
        actionTag: 'serve_customer',
        narration: 'ಅಂಗಡಿಯವನು ಜ್ಯೂಸ್ ಕಪ್ ಅನ್ನು ಗ್ರಾಹಕನಿಗೆ ಕೊಡುತ್ತಾನೆ! ಇದೇ make_juice function ಅನ್ನು Orange ಅಥವಾ Apple ಗೂ ಮತ್ತೆ ಬಳಸಬಹುದು.',
        subtitle: 'ಜ್ಯೂಸ್ ನೀಡಲಾಗಿದೆ! `make_juice()` ಅನ್ನು ಯಾವುದೇ ಹಣ್ಣಿಗೆ ಮತ್ತೆ call ಮಾಡಬಹುದು.',
        codeHighlight: 'make_juice("Mango")',
        outputText: 'Mango juice ready!',
      },
    ],
    quiz: {
      question: '`make_juice("Mango")` ನಲ್ಲಿ `"Mango"` ಯಾವುದಕ್ಕೆ ಹೋಗುತ್ತದೆ?',
      options: ['fruit ಎಂಬ parameter ಗೆ', 'print ಕೀವರ್ಡ್‌ಗೆ', 'int ಡೇಟಾ ಟೈಪ್‌ಗೆ', 'while loop ಗೆ'],
      correct: 'fruit ಎಂಬ parameter ಗೆ',
      explanation: '`def make_juice(fruit):` ನಲ್ಲಿರುವ `fruit` parameter ಗೆ `"Mango"` argument ಆಗಿ ಹೋಗುತ್ತದೆ.',
    },
  },
  te: {
    sceneKind: 'juice_shop',
    sceneTitle: '3D ఫ్రూట్ జ్యూస్ షాప్ — Python Functions',
    codeBlock: `def make_juice(fruit):\n    print(fruit + " juice ready!")\n\nmake_juice("Mango")`,
    interactiveHint: 'కౌంటర్‌పై ఉన్న Mango, Orange లేదా Apple పై క్లిక్ చేయండి, లేదా జ్యూస్ మెషీన్ నొక్కండి!',
    steps: [
      {
        id: 1,
        label: '1. కస్టమర్ రాక',
        actionTag: 'customer_enter',
        narration: 'ఒక కస్టమర్ 3D ఫ్రూట్ జ్యూస్ షాప్‌లోకి వస్తాడు. Python లో def కీవర్డ్‌తో make_juice అనే function ను తయారు చేస్తాము.',
        subtitle: 'కస్టమర్ షాప్‌లోకి వస్తాడు. `def make_juice(fruit):` మన function ను నిర్వచిస్తుంది.',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 2,
        label: '2. Mango జ్యూస్ ఆర్డర్',
        actionTag: 'request_fruit',
        narration: 'కస్టమర్ Mango జ్యూస్ అడుగుతాడు. make_juice("Mango") అని call చేసినప్పుడు "Mango" అనే విలువ fruit parameter లోకి వెళ్తుంది.',
        subtitle: 'కస్టమర్ Mango అడుగుతాడు → `make_juice("Mango")` ద్వారా `fruit` లోకి `"Mango"` వెళ్తుంది.',
        codeHighlight: 'make_juice("Mango")',
      },
      {
        id: 3,
        label: '3. Mango ఎంపిక',
        actionTag: 'select_fruit',
        narration: 'షాప్‌కీపర్ తాజా Mango ను తీసుకుంటాడు. ఇప్పుడు fruit parameter లో "Mango" స్టోర్ అయింది.',
        subtitle: 'షాప్‌కీపర్ Mango తీసుకుంటాడు → `fruit` విలువ `"Mango"` అవుతుంది.',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 4,
        label: '4. మెషీన్ ఆన్ చేయడం',
        actionTag: 'activate_machine',
        narration: 'షాప్‌కీపర్ Mango ను జ్యూస్ మెషీన్‌లో వేసి ఆన్ చేస్తాడు. ఇప్పుడు function లోపలి కోడ్ రన్ అవుతుంది.',
        subtitle: 'జ్యూస్ మెషీన్ ఆన్ అవుతుంది → function లోపలి `print(...)` అమలవుతుంది.',
        codeHighlight: 'print(fruit + " juice ready!")',
      },
      {
        id: 5,
        label: '5. జ్యూస్ తయారీ',
        actionTag: 'blend_juice',
        narration: 'మెషీన్ జ్యూస్ తయారు చేసి స్క్రీన్‌పై Mango juice ready! అని అవుట్‌పుట్ ఇస్తుంది.',
        subtitle: 'మెషీన్ జ్యూస్ తయారు చేస్తుంది → అవుట్‌పుట్: `Mango juice ready!`',
        codeHighlight: 'print(fruit + " juice ready!")',
        outputText: 'Mango juice ready!',
      },
      {
        id: 6,
        label: '6. కస్టమర్‌కు ఇవ్వడం',
        actionTag: 'serve_customer',
        narration: 'షాప్‌కీపర్ జ్యూస్ కప్పును కస్టమర్‌కు ఇస్తాడు! ఇదే make_juice function ను Orange లేదా Apple తో కూడా మళ్లీ వాడుకోవచ్చు.',
        subtitle: 'జ్యూస్ సిద్ధం! `make_juice()` ను ఏ పండుతోనైనా మళ్లీ call చేయవచ్చు.',
        codeHighlight: 'make_juice("Mango")',
        outputText: 'Mango juice ready!',
      },
    ],
    quiz: {
      question: '`make_juice("Mango")` లో `"Mango"` అనేది దేనిలోకి వెళ్తుంది?',
      options: ['fruit అనే parameter లోకి', 'while loop లోకి', 'int వేరియబుల్ లోకి', 'Syntax error లోకి'],
      correct: 'fruit అనే parameter లోకి',
      explanation: '`def make_juice(fruit):` లో `fruit` parameter, మరియు `"Mango"` argument.',
    },
  },
  hi: {
    sceneKind: 'juice_shop',
    sceneTitle: '3D फ्रूट जूस शॉप — Python Functions',
    codeBlock: `def make_juice(fruit):\n    print(fruit + " juice ready!")\n\nmake_juice("Mango")`,
    interactiveHint: 'काउंटर पर Mango, Orange या Apple पर क्लिक करें, या जूस मशीन दबाएं!',
    steps: [
      {
        id: 1,
        label: '1. ग्राहक का आना',
        actionTag: 'customer_enter',
        narration: 'एक ग्राहक 3D फ्रूट जूस की दुकान में आता है। Python में def कीवर्ड से make_juice नाम का function बनाया गया है।',
        subtitle: 'ग्राहक दुकान में आता है। `def make_juice(fruit):` हमारा function बनाता है।',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 2,
        label: '2. Mango जूस का ऑर्डर',
        actionTag: 'request_fruit',
        narration: 'ग्राहक Mango जूस मांगता है। जब हम make_juice("Mango") call करते हैं, तो "Mango" value fruit parameter में जाती है।',
        subtitle: 'ग्राहक Mango मांगता है → `make_juice("Mango")` से `fruit` में `"Mango"` जाता है।',
        codeHighlight: 'make_juice("Mango")',
      },
      {
        id: 3,
        label: '3. Mango चुनना',
        actionTag: 'select_fruit',
        narration: 'दुकानदार ताज़ा Mango उठाता है। अब fruit parameter के अंदर "Mango" स्टोर है।',
        subtitle: 'दुकानदार Mango चुनता है → `fruit` में `"Mango"` सेव हो गया।',
        codeHighlight: 'def make_juice(fruit):',
      },
      {
        id: 4,
        label: '4. मशीन चालू करना',
        actionTag: 'activate_machine',
        narration: 'दुकानदार Mango को जूस मशीन में डालकर चालू करता है। अब function के अंदर का कोड चलना शुरू होता है।',
        subtitle: 'जूस मशीन चालू होती है → function के अंदर `print(...)` चलता है।',
        codeHighlight: 'print(fruit + " juice ready!")',
      },
      {
        id: 5,
        label: '5. जूस तैयार होना',
        actionTag: 'blend_juice',
        narration: 'मशीन जूस तैयार करती है और स्क्रीन पर आउटपुट आता है: Mango juice ready!',
        subtitle: 'मशीन जूस बनाती है → आउटपुट: `Mango juice ready!`',
        codeHighlight: 'print(fruit + " juice ready!")',
        outputText: 'Mango juice ready!',
      },
      {
        id: 6,
        label: '6. ग्राहक को देना',
        actionTag: 'serve_customer',
        narration: 'दुकानदार ग्राहक को Mango जूस देता है! इसी make_juice function को आप Orange या Apple के लिए भी बार-बार चला सकते हैं।',
        subtitle: 'जूस परोसा गया! `make_juice()` को किसी भी फल के साथ दोबारा उपयोग करें।',
        codeHighlight: 'make_juice("Mango")',
        outputText: 'Mango juice ready!',
      },
    ],
    quiz: {
      question: '`make_juice("Mango")` में `"Mango"` कहाँ जाता है?',
      options: ['fruit parameter में', 'if condition में', 'list index में', 'error में'],
      correct: 'fruit parameter में',
      explanation: '`def make_juice(fruit):` में `fruit` parameter है और `"Mango"` argument है।',
    },
  },
};

const SCENE_LABELS: Record<RealWorldSceneKind, Record<LangCode, { title: string; hint: string }>> = {
  juice_shop: {
    en: { title: '3D Fruit Juice Shop', hint: 'Click a 3D Fruit or the Juice Machine!' },
    kn: { title: '3D ಹಣ್ಣಿನ ಜ್ಯೂಸ್ ಅಂಗಡಿ', hint: '3D ಹಣ್ಣು ಅಥವಾ ಜ್ಯೂಸ್ ಮಷೀನ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D ఫ్రూట్ జ్యూస్ షాప్', hint: '3D పండు లేదా జ్యూస్ మెషీన్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D फ्रूट जूस शॉप', hint: '3D फल या जूस मशीन पर क्लिक करें!' },
  },
  classroom: {
    en: { title: '3D Smart Programming Classroom', hint: 'Click the 3D Blackboard to run the lesson demo!' },
    kn: { title: '3D ಸ್ಮಾರ್ಟ್ ಪ್ರೋಗ್ರಾಮಿಂಗ್ ತರಗತಿ', hint: '3D ಬ್ಲ್ಯಾಕ್‌ಬೋರ್ಡ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D స్మార్ట్ ప్రోగ్రామింగ్ క్లాస్‌రూమ్', hint: '3D బ్లాక్‌బోర్డ్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D स्मार्ट प्रोग्रामिंग क्लासरूम', hint: '3D ब्लैकबोर्ड पर क्लिक करें!' },
  },
  shop_containers: {
    en: { title: '3D Labeled Storage Shop', hint: 'Click any labeled container jar to inspect its value!' },
    kn: { title: '3D ಲೇಬಲ್ ಡಬ್ಬಿಗಳ ಅಂಗಡಿ', hint: 'ಲೇಬಲ್ ಮಾಡಿದ ಡಬ್ಬಿಯ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D లేబుల్ కంటైనర్ల షాప్', hint: 'లేబుల్ చేసిన కంటైనర్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D लेबल कंटेनर शॉप', hint: 'लेबल वाले कंटेनर पर क्लिक करें!' },
  },
  checkout_counter: {
    en: { title: '3D Supermarket Checkout Counter', hint: 'Click items on the counter to calculate totals!' },
    kn: { title: '3D ಸೂಪರ್‌ಮಾರ್ಕೆಟ್ ಬಿಲ್ಲಿಂಗ್ ಕೌಂಟರ್', hint: 'ಕೌಂಟರ್ ಮೇಲಿನ ವಸ್ತುಗಳ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D సూపర్‌మార్కెట్ కౌంటర్', hint: 'కౌంటర్‌పై ఉన్న వస్తువులపై క్లిక్ చేయండి!' },
    hi: { title: '3D सुपरमार्केट चेकआउट काउंटर', hint: 'काउंटर की वस्तुओं पर क्लिक करें!' },
  },
  traffic_signal: {
    en: { title: '3D Smart Traffic Intersection', hint: 'Click the 3D Traffic Signal to switch conditions!' },
    kn: { title: '3D ಸ್ಮಾರ್ಟ್ ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್', hint: '3D ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D స్మార్ట్ ట్రాఫిక్ సిగ్నల్', hint: '3D ట్రాఫిక్ సిగ్నల్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D स्मार्ट ट्रैफिक सिग्नल', hint: '3D ट्रैफिक सिग्नल पर क्लिक करें!' },
  },
  factory_conveyor: {
    en: { title: '3D Automated Factory Belt', hint: 'Click the Factory Machine to trigger another cycle!' },
    kn: { title: '3D ಸ್ವಯಂಚಾಲಿತ ಫ್ಯಾಕ್ಟರಿ ಯಂತ್ರ', hint: 'ಫ್ಯಾಕ್ಟರಿ ಯಂತ್ರದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D ఆటోమేటెడ్ ఫ్యాక్టరీ మెషీన్', hint: 'ఫ్యాక్టరీ మెషీన్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D ऑटोमेटेड फैक्ट्री मशीन', hint: 'फैक्ट्री मशीन पर क्लिक करें!' },
  },
  shopping_basket: {
    en: { title: '3D Market Basket Stall', hint: 'Click fruits on the shelf to add them to the basket!' },
    kn: { title: '3D ಮಾರುಕಟ್ಟೆ ಬುಟ್ಟಿ ಅಂಗಡಿ', hint: 'ಬುಟ್ಟಿಗೆ ಸೇರಿಸಲು ವಸ್ತುಗಳ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D మార్కెట్ బాస్కెట్ స్టాల్', hint: 'బుట్టలో వేయడానికి వస్తువులపై క్లిక్ చేయండి!' },
    hi: { title: '3D मार्केट बास्केट स्टॉल', hint: 'बास्केट में जोड़ने के लिए वस्तुओं पर क्लिक करें!' },
  },
  inventory_ledger: {
    en: { title: '3D Warehouse Inventory Desk', hint: 'Click an Inventory Locker to read/query its record!' },
    kn: { title: '3D ಗೋದಾಮು ಇನ್ವೆಂಟರಿ ಡೆಸ್ಕ್', hint: 'ರೆಕಾರ್ಡ್ ನೋಡಲು ಲಾಕರ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D వేర్‌హౌస్ ఇన్వెంటరీ డెస్క్', hint: 'రికార్డ్ చూడటానికి లాకర్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D वेयरहाउस इन्वेंटरी डेस्क', hint: 'रिकॉर्ड देखने के लिए लॉकर पर क्लिक करें!' },
  },
  bank_vault: {
    en: { title: '3D Cyber Security Bank Vault', hint: 'Click the Vault Shield to test protection!' },
    kn: { title: '3D ಸೈಬರ್ ಬ್ಯಾಂಕ್ ವಾಲ್ಟ್', hint: 'ಸುರಕ್ಷತೆಯನ್ನು ಪರೀಕ್ಷಿಸಲು ಶೀಲ್ಡ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D సైబర్ బ్యాంక్ వాల్ట్', hint: 'రక్షణను పరీక్షించడానికి షీల్డ్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D साइबर बैंक वॉल्ट', hint: 'सुरक्षा जांचने के लिए शील्ड पर क्लिक करें!' },
  },
  blueprint_workshop: {
    en: { title: '3D Robotics Blueprint Workshop', hint: 'Click the Blueprint Projector to spawn a 3D unit!' },
    kn: { title: '3D ರೋಬೋಟಿಕ್ಸ್ ಬ್ಲೂಪ್ರಿಂಟ್ ವರ್ಕ್‌ಶಾಪ್', hint: 'ಹೊಸ 3D ಘಟಕವನ್ನು ರಚಿಸಲು ಪ್ರೊಜೆಕ್ಟರ್ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D రోబోటిక్స్ బ్లూప్రింట్ వర్క్‌షాప్', hint: 'కొత్త 3D యూనిట్ కోసం ప్రొజెక్టర్ క్లిక్ చేయండి!' },
    hi: { title: '3D रोबोटिक्स ब्लूप्रिंट वर्कशॉप', hint: 'नया 3D मॉडल बनाने के लिए प्रोजेक्टर क्लिक करें!' },
  },
  bridge_network: {
    en: { title: '3D Connected Data Warehouse', hint: 'Click the Data Bridge to link matching records!' },
    kn: { title: '3D ಡೇಟಾ ಸೇತುವೆ ಗೋದಾಮು', hint: 'ಸಂಬಂಧಿತ ಡೇಟಾ ಸೇರಿಸಲು ಸೇತುವೆ ಕ್ಲಿಕ್ ಮಾಡಿ!' },
    te: { title: '3D డేటా బ్రిడ్జ్ వేర్‌హౌస్', hint: 'డేటాను కలపడానికి బ్రిడ్జ్‌పై క్లిక్ చేయండి!' },
    hi: { title: '3D डेटा ब्रिज वेयरहाउस', hint: 'डेटा जोड़ने के लिए ब्रिज पर क्लिक करें!' },
  },
};

interface SceneStoryStepTemplate {
  label: string;
  actionTag: string;
  narration: string;
  subtitle: string;
  pillText?: string;
}

const SCENE_STORIES: Record<RealWorldSceneKind, Record<LangCode, SceneStoryStepTemplate[]>> = {
  juice_shop: {
    en: [
      { label: 'Juice Machine Hook', actionTag: 'activate_machine', pillText: 'juice() Machine ⚙️', narration: 'Near the bus stand there is a fresh juice shop! Put Mango in, you get Mango juice. Put Orange in, you get Orange juice — all from one machine!', subtitle: 'One juice() machine handles Mango, Orange, or any fruit!' },
      { label: 'Welcome to Python', actionTag: 'customer_enter', pillText: 'function = machine ⚙️', narration: 'Just like that single juice machine, a function lets you build steps once and reuse them anytime you want.', subtitle: 'function = machine — Make once, use many times!' },
      { label: 'Bus Stand Street', actionTag: 'request_fruit', pillText: 'Fresh Juice Shop 🥭', narration: 'Look at the busy shop by the bus stand. Every customer who walks up places an order at the same counter.', subtitle: 'Customers arrive at the bus-stand juice counter.' },
      { label: 'Picking the Fruit', actionTag: 'select_fruit', pillText: 'fruit = "Mango" 🥭', narration: 'The customer asks for Mango juice, so the shopkeeper picks a fresh mango. That fruit becomes the input parameter.', subtitle: 'Input parameter fruit receives "Mango".' },
      { label: 'Define Once with def', actionTag: 'blend_juice', pillText: 'def make_juice(fruit):', narration: 'Look at the code card. Using def, we define make_juice once with fruit as the input placeholder.', subtitle: 'Define the function once using def.' },
      { label: 'Mango Drops In!', actionTag: 'blend_juice', pillText: 'Mango → Mango juice ✓', narration: 'When we call make_juice("Mango"), the mango drops into the blender, spins fast, and makes Mango juice ready!', subtitle: 'Mango → Mango juice ✓' },
      { label: 'Same Machine, Orange!', actionTag: 'serve_customer', pillText: 'Orange → Orange juice ✓', narration: 'Now pass "Orange" to the exact same function! Without rewriting any code, you instantly get Orange juice ready!', subtitle: 'Orange → Orange juice ✓' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', pillText: 'Write once, reuse anywhere! ✓', narration: 'That is the power of functions: define your logic once, pass any value, and keep your code clean and reusable.', subtitle: 'Functions: Write once, reuse anywhere!' },
    ],
    kn: [
      { label: 'ಜ್ಯೂಸ್ ಮಷೀನ್ ಹುಕ್', actionTag: 'activate_machine', pillText: 'juice() ಮಷೀನ್ ⚙️', narration: 'ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ತಿರ ಒಂದು ಫ್ರೆಶ್ ಜ್ಯೂಸ್ ಅಂಗಡಿ ಇದೆ! ಮಾವಿನಹಣ್ಣು ಹಾಕಿದರೆ ಮಾವಿನ ಜ್ಯೂಸ್, ಕಿತ್ತಳೆ ಹಾಕಿದರೆ ಕಿತ್ತಳೆ ಜ್ಯೂಸ್ — ಆದರೆ ಮಷೀನ್ ಒಂದೇ!', subtitle: 'ಒಂದೇ juice() ಮಷೀನ್ ಮಾವು, ಕಿತ್ತಳೆ ಎಲ್ಲವನ್ನೂ ಮಾಡುತ್ತದೆ!' },
      { label: 'ಫಂಕ್ಷನ್ ಪರಿಚಯ', actionTag: 'customer_enter', pillText: 'function = machine ⚙️', narration: 'ಈ ಒಂದೇ ಜ್ಯೂಸ್ ಮಷೀನ್ ತರಹವೇ, ಪ್ರೋಗ್ರಾಮಿಂಗ್‌ನಲ್ಲಿ function ಅನ್ನು ಒಮ್ಮೆ ಬರೆದು ಬೇಕಾದಷ್ಟು ಸಲ ಬಳಸಬಹುದು.', subtitle: 'function = machine — ಒಮ್ಮೆ ತಯಾರಿಸಿ, ಹಲವು ಬಾರಿ ಬಳಸಿ!' },
      { label: 'ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ರಸ್ತೆ', actionTag: 'request_fruit', pillText: 'ಫ್ರೆಶ್ ಜ್ಯೂಸ್ ಅಂಗಡಿ 🥭', narration: 'ರಸ್ತೆ ಬದಿಯ ಈ ಅಂಗಡಿಯನ್ನು ನೋಡಿ. ಪ್ರತಿಯೊಬ್ಬ ಗ್ರಾಹಕನೂ ಇದೇ ಕೌಂಟರ್ ಹತ್ತಿರ ಬಂದು ಜ್ಯೂಸ್ ಕೇಳುತ್ತಾನೆ.', subtitle: 'ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಪಕ್ಕದ ಜ್ಯೂಸ್ ಕೌಂಟರ್.' },
      { label: 'ಹಣ್ಣಿನ ಆಯ್ಕೆ', actionTag: 'select_fruit', pillText: 'fruit = "Mango" 🥭', narration: 'ಗ್ರಾಹಕ ಮಾವಿನ ಜ್ಯೂಸ್ ಕೇಳಿದಾಗ ಅಂಗಡಿಯವನು ತಾಜಾ ಮಾವಿನಹಣ್ಣನ್ನು ಎತ್ತಿಕೊಳ್ಳುತ್ತಾನೆ. ಇದೇ ನಮ್ಮ ಇನ್‌ಪುಟ್ ಪ್ಯಾರಾಮೀಟರ್.', subtitle: 'ಇನ್‌ಪುಟ್ parameter ಗೆ "Mango" ಸಿಗುತ್ತದೆ.' },
      { label: 'def ಮೂಲಕ ರಚನೆ', actionTag: 'blend_juice', pillText: 'def make_juice(fruit):', narration: 'ಕೋಡ್ ಕಾರ್ಡ್ ನೋಡಿ. def ಬಳಸಿ ನಾವು make_juice ಮಷೀನ್ ಅನ್ನು ಒಮ್ಮೆ ರಚಿಸಿ fruit ಎಂಬ ಜಾಗ ಇಡುತ್ತೇವೆ.', subtitle: 'def ಬಳಸಿ ಒಮ್ಮೆ function ರಚಿಸಿ.' },
      { label: 'ಮಾವಿನಹಣ್ಣು ಮಷೀನ್ ಒಳಗೆ', actionTag: 'blend_juice', pillText: 'Mango → Mango juice ✓', narration: 'ನಾವು make_juice("Mango") ಕರೆ ಮಾಡಿದಾಗ ಮಾವಿನಹಣ್ಣು ಮಷೀನ್ ಒಳಗೆ ಬಿದ್ದು ತಕ್ಷಣ ಮಾವಿನ ಜ್ಯೂಸ್ ಸಿದ್ಧವಾಗುತ್ತದೆ!', subtitle: 'Mango → Mango juice ✓' },
      { label: 'ಅದೇ ಮಷೀನ್, ಕಿತ್ತಳೆ!', actionTag: 'serve_customer', pillText: 'Orange → Orange juice ✓', narration: 'ಈಗ ಅದೇ ಫಂಕ್ಷನ್‌ಗೆ "Orange" ಕಳುಹಿಸಿ! ಹೊಸ ಕೋಡ್ ಬರೆಯದೆಯೇ ಕಿತ್ತಳೆ ಜ್ಯೂಸ್ ತಕ್ಷಣ ತಯಾರಾಗುತ್ತದೆ!', subtitle: 'Orange → Orange juice ✓' },
      { label: 'ಮುಖ್ಯ ಸಾರಾಂಶ', actionTag: 'serve_customer', pillText: 'ಒಮ್ಮೆ ಬರೆಯಿರಿ, ಮತ್ತೆ ಬಳಸಿ! ✓', narration: 'ಇದೇ functions ನ ಶಕ್ತಿ: ಒಮ್ಮೆ ಕೋಡ್ ಬರೆಯಿರಿ, ಬೇರೆ ಬೇರೆ ಮೌಲ್ಯಗಳನ್ನು ಕಳುಹಿಸಿ, ಮತ್ತು ಸಮಯ ಉಳಿಸಿ!', subtitle: 'Functions: ಒಮ್ಮೆ ಬರೆಯಿರಿ, ಎಲ್ಲಿ ಬೇಕಾದರೂ ಬಳಸಿ!' },
    ],
    te: [
      { label: 'జ్యూస్ మెషిన్ హుక్', actionTag: 'activate_machine', pillText: 'juice() మెషిన్ ⚙️', narration: 'బస్టాండ్ దగ్గర ఒక ఫ్రెష్ జ్యూస్ అన్న ఉన్నాడు! మామిడి వేస్తే మామిడి జ్యూస్, నారింజ వేస్తే నారింజ జ్యూస్ — కానీ మెషిన్ ఒక్కటే!', subtitle: 'ఒక్క juice() మెషిన్ మామిడి, నారింజ ఏదైనా చేస్తుంది!' },
      { label: 'ఫంక్షన్ పరిచయం', actionTag: 'customer_enter', pillText: 'function = machine ⚙️', narration: 'ఆ ఒక్క జ్యూస్ మెషిన్ లాగే, ప్రోగ్రామింగ్‌లో function ను ఒకసారి రాసి ఎన్నోసార్లు వాడుకోవచ్చు.', subtitle: 'function = machine — ఒకసారి తయారు చేసి, ఎన్నోసార్లు వాడండి!' },
      { label: 'బస్టాండ్ వీధి', actionTag: 'request_fruit', pillText: 'ఫ్రెష్ జ్యూస్ షాప్ 🥭', narration: 'బస్టాండ్ పక్కనున్న ఈ షాప్ చూడండి. ప్రతి కస్టమర్ ఇదే కౌంటర్ దగ్గరికి వచ్చి ఆర్డర్ ఇస్తాడు.', subtitle: 'బస్టాండ్ పక్కన ఉన్న జ్యూస్ కౌంటర్.' },
      { label: 'పండు ఎంపిక', actionTag: 'select_fruit', pillText: 'fruit = "Mango" 🥭', narration: 'కస్టమర్ మామిడి జ్యూస్ అడగ్గానే యజమాని తాజా మామిడి పండును తీసుకుంటాడు. ఇదే మన ఇన్‌పుట్ పారామీటర్.', subtitle: 'ఇన్‌పుట్ parameter కు "Mango" వెళ్తుంది.' },
      { label: 'def తో తయారీ', actionTag: 'blend_juice', pillText: 'def make_juice(fruit):', narration: 'కోడ్ కార్డ్ చూడండి. def ఉపయోగించి make_juice మెషిన్‌ను ఒకసారి తయారు చేసి fruit అనే పేరు ఇస్తాము.', subtitle: 'def తో ఒకసారి function తయారు చేస్తాము.' },
      { label: 'మామిడి మెషిన్‌లోకి!', actionTag: 'blend_juice', pillText: 'Mango → Mango juice ✓', narration: 'మనం make_juice("Mango") అని పిలవగానే మామిడి పండు జ్యూసర్‌లో పడి వెంటనే మామిడి జ్యూస్ తయారవుతుంది!', subtitle: 'Mango → Mango juice ✓' },
      { label: 'అదే మెషిన్, నారింజ!', actionTag: 'serve_customer', pillText: 'Orange → Orange juice ✓', narration: 'ఇప్పుడు అదే ఫంక్షన్‌కు "Orange" పంపండి! మళ్ళీ కోడ్ రాయకుండానే ఆరెంజ్ జ్యూస్ వెంటనే వస్తుంది!', subtitle: 'Orange → Orange juice ✓' },
      { label: 'ముఖ్య సారాంశం', actionTag: 'serve_customer', pillText: 'ఒకసారి రాయండి, మళ్ళీ వాడండి! ✓', narration: 'ఇదే functions యొక్క గొప్పతనం: ఒకసారి కోడ్ రాయండి, ఏ విలువనైనా పంపండి, కోడ్‌ను శుభ్రంగా ఉంచండి!', subtitle: 'Functions: ఒకసారి రాయండి, ఎప్పుడైనా వాడండి!' },
    ],
    hi: [
      { label: 'जूस मशीन हुक', actionTag: 'activate_machine', pillText: 'juice() मशीन ⚙️', narration: 'बस स्टैंड के पास एक जूस वाले भैया हैं! आम डालो तो आम का जूस, संतरा डालो तो संतरे का जूस — लेकिन मशीन सिर्फ़ एक!', subtitle: 'एक ही juice() मशीन आम, संतरा सब बनाती है!' },
      { label: 'फ़ंक्शन का परिचय', actionTag: 'customer_enter', pillText: 'function = machine ⚙️', narration: 'बिल्कुल इसी एक मशीन की तरह, प्रोग्रामिंग में function को एक बार बनाकर आप बार-बार इस्तेमाल कर सकते हैं।', subtitle: 'function = machine — एक बार बनाएँ, बार-बार चलाएँ!' },
      { label: 'बस स्टैंड की सड़क', actionTag: 'request_fruit', pillText: 'फ्रेश जूस शॉप 🥭', narration: 'बस स्टैंड के पास की यह दुकान देखें। हर ग्राहक इसी काउंटर पर आकर अपना ऑर्डर देता है।', subtitle: 'बस स्टैंड के पास जूस काउंटर।' },
      { label: 'फल चुनना', actionTag: 'select_fruit', pillText: 'fruit = "Mango" 🥭', narration: 'ग्राहक आम का जूस माँगता है, तो दुकानदार ताज़ा आम उठाता है। यही फल हमारा इनपुट पैरामीटर बनता है।', subtitle: 'इनपुट parameter को "Mango" मिलता है।' },
      { label: 'def से निर्माण', actionTag: 'blend_juice', pillText: 'def make_juice(fruit):', narration: 'कोड कार्ड देखें। def की मदद से हम एक बार make_juice मशीन बनाते हैं और fruit इनपुट रखते हैं।', subtitle: 'def से एक बार function परिभाषित करें।' },
      { label: 'आम मशीन के अंदर!', actionTag: 'blend_juice', pillText: 'Mango → Mango juice ✓', narration: 'जैसे ही हम make_juice("Mango") कॉल करते हैं, आम ब्लेंडर में गिरता है और तुरंत आम का जूस तैयार हो जाता है!', subtitle: 'Mango → Mango juice ✓' },
      { label: 'वही मशीन, संतरा!', actionTag: 'serve_customer', pillText: 'Orange → Orange juice ✓', narration: 'अब उसी फ़ंक्शन को "Orange" देकर देखिए! बिना नया कोड लिखे तुरंत संतरे का जूस मिल जाता है!', subtitle: 'Orange → Orange juice ✓' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', pillText: 'एक बार लिखें, बार-बार चलाएँ! ✓', narration: 'यही functions की असली ताकत है: एक बार लॉजिक लिखें, कोई भी मान भेजें, और कोड को साफ़ रखें!', subtitle: 'Functions: एक बार लिखें, कहीं भी इस्तेमाल करें!' },
    ],
  },
  classroom: {
    en: [
      { label: 'Welcome to the Academy', actionTag: 'customer_enter', narration: 'Step inside our bright 3D coding academy, where every big software idea starts with simple building blocks.', subtitle: 'Welcome to the 3D Coding Academy.' },
      { label: 'Meet Your Mentor', actionTag: 'request_fruit', narration: 'The instructor greets you at the smart board and breaks down today’s concept into clear, visual steps.', subtitle: 'Breaking the concept into clear steps.' },
      { label: 'Interactive Concept Blocks', actionTag: 'select_fruit', narration: 'Watch the glowing 3D blocks on the stage. Each block represents one key part of the language structure.', subtitle: 'Each 3D block represents a core building block.' },
      { label: 'Close-Up Inspection', actionTag: 'activate_machine', narration: 'Zooming in closer reveals how the computer reads instructions from top to bottom without skipping a line.', subtitle: 'Computers read instructions step by step.' },
      { label: 'Live Syntax Link', actionTag: 'blend_juice', narration: 'Notice how the highlighted code on the right matches the exact rules shown on the academy board.', subtitle: 'Clean syntax tells the computer what to do.' },
      { label: 'Putting It Together', actionTag: 'blend_juice', narration: 'When all blocks connect in proper order, your program runs smoothly and reliably every single time.', subtitle: 'Ordered blocks run cleanly.' },
      { label: 'Program Output', actionTag: 'serve_customer', narration: 'The code executes and displays the expected result on the terminal right away.', subtitle: 'Output appears cleanly on the terminal.' },
      { label: 'Lesson Summary', actionTag: 'serve_customer', narration: 'Mastering these foundational building blocks prepares you for every game and coding challenge ahead.', subtitle: 'Summary: Strong fundamentals power every program.' },
    ],
    kn: [
      { label: 'ಕೋಡಿಂಗ್ ಅಕಾಡೆಮಿ', actionTag: 'customer_enter', narration: 'ನಮ್ಮ ಸುಂದರವಾದ 3D ಕೋಡಿಂಗ್ ಅಕಾಡೆಮಿಗೆ ಸ್ವಾಗತ. ಪ್ರತಿಯೊಂದು ದೊಡ್ಡ ಸಾಫ್ಟ್‌ವೇರ್ ಕೂಡ ಸರಳ ನಿಯಮಗಳಿಂದಲೇ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.', subtitle: '3D ಕೋಡಿಂಗ್ ಅಕಾಡೆಮಿಗೆ ಸ್ವಾಗತ.' },
      { label: 'ಶಿಕ್ಷಕರ ಮಾರ್ಗದರ್ಶನ', actionTag: 'request_fruit', narration: 'ಶಿಕ್ಷಕರು ಸ್ಮಾರ್ಟ್ ಬೋರ್ಡ್ ಬಳಿ ನಿಂತು ಇಂದಿನ ವಿಷಯವನ್ನು ಅತ್ಯಂತ ಸುಲಭವಾದ ಉದಾಹರಣೆಗಳೊಂದಿಗೆ ವಿವರಿಸುತ್ತಾರೆ.', subtitle: 'ವಿಷಯವನ್ನು ಸರಳ ಹಂತಗಳಲ್ಲಿ ವಿವರಿಸಲಾಗುತ್ತಿದೆ.' },
      { label: '3D ಪರಿಕಲ್ಪನೆ ಬ್ಲಾಕ್‌ಗಳು', actionTag: 'select_fruit', narration: 'ವೇದಿಕೆಯ ಮೇಲಿರುವ ಪ್ರಕಾಶಮಾನವಾದ 3D ಬ್ಲಾಕ್‌ಗಳನ್ನು ನೋಡಿ. ಪ್ರತಿಯೊಂದು ಬ್ಲಾಕ್ ಪ್ರೋಗ್ರಾಮಿಂಗ್‌ನ ಪ್ರಮುಖ ಭಾಗವನ್ನು ತೋರಿಸುತ್ತದೆ.', subtitle: 'ಪ್ರತಿ 3D ಬ್ಲಾಕ್ ಕೋಡ್‌ನ ಪ್ರಮುಖ ಅಂಶವಾಗಿದೆ.' },
      { label: 'ಹತ್ತಿರದ ನೋಟ', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿದಾಗ, ಕಂಪ್ಯೂಟರ್ ಕೋಡ್ ಅನ್ನು ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಒಂದೊಂದೇ ಸಾಲಾಗಿ ಹೇಗೆ ಓದುತ್ತದೆ ಎಂಬುದು ತಿಳಿಯುತ್ತದೆ.', subtitle: 'ಕಂಪ್ಯೂಟರ್ ಸೂಚನೆಗಳನ್ನು ಕ್ರಮವಾಗಿ ಓದುತ್ತದೆ.' },
      { label: 'ಸಿಂಟ್ಯಾಕ್ಸ್ ಸಂಪರ್ಕ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದಲ್ಲಿ ಹೈಲೈಟ್ ಆಗಿರುವ ಕೋಡ್ ಬೋರ್ಡ್ ಮೇಲಿನ ನಿಯಮಗಳಿಗೆ ಹೇಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ಗಮನಿಸಿ.', subtitle: 'ಸರಿಯಾದ syntax ಕಂಪ್ಯೂಟರ್‌ಗೆ ಸ್ಪಷ್ಟ ಆದೇಶ ನೀಡುತ್ತದೆ.' },
      { label: 'ಎಲ್ಲವನ್ನೂ ಜೋಡಿಸುವುದು', actionTag: 'blend_juice', narration: 'ಎಲ್ಲಾ ಹಂತಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿದಾಗ ಪ್ರೋಗ್ರಾಂ ಯಾವುದೇ ದೋಷವಿಲ್ಲದೆ ಚಲಿಸುತ್ತದೆ.', subtitle: 'ಸರಿಯಾದ ಕ್ರಮದಿಂದ ದೋಷರಹಿತ ರನ್ ಸಾಧ್ಯ.' },
      { label: 'ಫಲಿತಾಂಶ ಪ್ರದರ್ಶನ', actionTag: 'serve_customer', narration: 'ಈಗ ಕೋಡ್ ರನ್ ಆಗಿ ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ ನಿಖರವಾದ ಔಟ್‌ಪುಟ್ ತೋರಿಸುತ್ತದೆ.', subtitle: 'ನಿಖರವಾದ ಔಟ್‌ಪುಟ್ ಪರದೆಯ ಮೇಲೆ ಬರುತ್ತದೆ.' },
      { label: 'ಪಾಠದ ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'ಈ ಮೂಲಭೂತ ಅಂಶಗಳನ್ನು ಚೆನ್ನಾಗಿ ಅರ್ಥಮಾಡಿಕೊಂಡರೆ ಮುಂದಿನ ಎಲ್ಲಾ ಆಟಗಳು ಮತ್ತು ಕೋಡಿಂಗ್ ಸವಾಲುಗಳು ಸುಲಭವಾಗುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: ಬಲವಾದ ಮೂಲಭೂತ ಜ್ಞಾನವೇ ಯಶಸ್ಸಿನ ಕೀಲಿ.' },
    ],
    te: [
      { label: 'కోడింగ్ అకాడమీ', actionTag: 'customer_enter', narration: 'మన 3D కోడింగ్ అకాడమీకి స్వాగతం. ప్రతి పెద్ద సాఫ్ట్‌వేర్ కూడా సులభమైన ప్రాథమిక నియమాలతోనే మొదలవుతుంది.', subtitle: '3D కోడింగ్ అకాడమీకి స్వాగతం.' },
      { label: 'టీచర్ మార్గదర్శనం', actionTag: 'request_fruit', narration: 'ఉపాధ్యాయులు స్మార్ట్ బోర్డు వద్ద నిలబడి ఈరోజు అంశాన్ని సులభమైన దశల్లో వివరిస్తారు.', subtitle: 'అంశాన్ని సులభమైన దశల్లో వివరిస్తున్నారు.' },
      { label: '3D కాన్సెప్ట్ బ్లాక్స్', actionTag: 'select_fruit', narration: 'వేదికపై మెరుస్తున్న 3D బ్లాకులను చూడండి. ప్రతి బ్లాక్ ప్రోగ్రామింగ్‌లోని ఒక ముఖ్యమైన భాగాన్ని సూచిస్తుంది.', subtitle: 'ప్రతి 3D బ్లాక్ కోడ్ యొక్క ముఖ్య భాగం.' },
      { label: 'దగ్గరి పరిశీలన', actionTag: 'activate_machine', narration: 'దగ్గరగా గమనిస్తే, కంప్యూటర్ ప్రతి సూచనను పైనుండి క్రిందికి వరుసగా ఎలా చదువుతుందో స్పష్టంగా కనిపిస్తుంది.', subtitle: 'కంప్యూటర్ కోడ్‌ను వరుసగా అమలు చేస్తుంది.' },
      { label: 'సింటాక్స్ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున హైలైట్ అయిన కోడ్ బోర్డుపై ఉన్న నియమాలతో ఎలా సరిపోతుందో చూడండి.', subtitle: 'సరైన syntax కంప్యూటర్‌కు స్పష్టమైన ఆదేశం ఇస్తుంది.' },
      { label: 'భాగాలను కలపడం', actionTag: 'blend_juice', narration: 'అన్ని భాగాలను సరైన క్రమంలో కలిపినప్పుడు ప్రోగ్రామ్ ఎటువంటి లోపం లేకుండా పనిచేస్తుంది.', subtitle: 'సరైన క్రమంతో ప్రోగ్రామ్ సజావుగా నడుస్తుంది.' },
      { label: 'అవుట్‌పుట్ ప్రదర్శన', actionTag: 'serve_customer', narration: 'కోడ్ అమలై టెర్మినల్‌లో మనం ఆశించిన ఫలితాన్ని వెంటనే చూపిస్తుంది.', subtitle: 'ఆశించిన అవుట్‌పుట్ టెర్మినల్‌లో కనిపిస్తుంది.' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'ఈ ప్రాథమిక సూత్రాలను నేర్చుకోవడం ద్వారా మీరు తర్వాతి గేమ్స్ మరియు కోడింగ్ సవాళ్లను సులభంగా గెలవగలరు.', subtitle: 'సారాంశం: బలమైన పునాది ప్రతి ప్రోగ్రామ్‌కు అవసరం.' },
    ],
    hi: [
      { label: 'कोडिंग अकादमी में प्रवेश', actionTag: 'customer_enter', narration: 'हमारी 3D कोडिंग अकादमी में आपका स्वागत है। हर बड़ा सॉफ़्टवेयर हमेशा आसान बुनियादी नियमों से ही शुरू होता है।', subtitle: '3D कोडिंग अकादमी में आपका स्वागत है।' },
      { label: 'शिक्षक का मार्गदर्शन', actionTag: 'request_fruit', narration: 'शिक्षक स्मार्ट बोर्ड के पास खड़े होकर आज के विषय को बिल्कुल सरल चरणों में समझाते हैं।', subtitle: 'विषय को सरल चरणों में समझाया जा रहा है।' },
      { label: '3D कॉन्सेप्ट ब्लॉक्स', actionTag: 'select_fruit', narration: 'मंच पर चमकते हुए 3D ब्लॉक्स को देखें। हर ब्लॉक प्रोग्रामिंग के एक ज़रूरी हिस्से को दर्शाता है।', subtitle: 'हर 3D ब्लॉक कोड के एक मुख्य भाग को दिखाता है।' },
      { label: 'करीबी दृश्य', actionTag: 'activate_machine', narration: 'पास से देखने पर पता चलता है कि कंप्यूटर ऊपर से नीचे एक-एक लाइन को क्रम से कैसे पढ़ता है।', subtitle: 'कंप्यूटर हर निर्देश को क्रम से पढ़ता है।' },
      { label: 'सिंटैक्स से जुड़ाव', actionTag: 'blend_juice', narration: 'दाईं ओर हाइलाइट किए गए कोड को देखें कि वह बोर्ड के नियमों से कैसे मेल खाता है।', subtitle: 'सही syntax कंप्यूटर को स्पष्ट निर्देश देता है।' },
      { label: 'सब कुछ जोड़ना', actionTag: 'blend_juice', narration: 'जब सभी हिस्से सही क्रम में जुड़ते हैं, तो पूरा प्रोग्राम बिना किसी त्रुटि के आसानी से चलता है।', subtitle: 'सही क्रम से प्रोग्राम बिना रुके चलता है।' },
      { label: 'आउटपुट प्रदर्शन', actionTag: 'serve_customer', narration: 'कोड पूरा होकर टर्मिनल पर तुरंत सही परिणाम दिखाता है।', subtitle: 'टर्मिनल पर सही आउटपुट दिखाई देता है।' },
      { label: 'पाठ का सारांश', actionTag: 'serve_customer', narration: 'इन बुनियादी बातों को समझ लेने के बाद आगे के सभी गेम और कोडिंग चैलेंज आपके लिए आसान हो जाएँगे।', subtitle: 'सारांश: मज़बूत नींव हर प्रोग्राम को बेहतर बनाती है।' },
    ],
  },
  traffic_signal: {
    en: [
      { label: 'City Intersection', actionTag: 'customer_enter', narration: 'Look at this busy 3D city road with a smart traffic signal guiding every vehicle safely.', subtitle: 'Smart 3D traffic signal controlling the road.' },
      { label: 'The Decision Point', actionTag: 'request_fruit', narration: 'A blue car approaches the signal. Should it keep driving or stop? A decision condition answers this question.', subtitle: 'Car approaches: Go or Stop?' },
      { label: 'Checking the Light', actionTag: 'select_fruit', narration: 'The signal sensor checks the current light color and compares it inside an if condition.', subtitle: 'Checking the condition: is light green?' },
      { label: 'Green Signal Close-Up', actionTag: 'activate_machine', narration: 'When the green light turns on, the condition evaluates to True, so the car drives forward smoothly.', subtitle: 'Condition is True -> Vehicles GO!' },
      { label: 'Red Signal Branch', actionTag: 'blend_juice', narration: 'If the light turns red instead, the condition is False and the else block tells the car to stop safely.', subtitle: 'Condition is False -> else branch stops the car.' },
      { label: 'Code Synchronization', actionTag: 'blend_juice', narration: 'Look at the code panel. Indented lines belong inside each branch and only run when that branch wins.', subtitle: 'Only the matching branch executes.' },
      { label: 'Safe Traffic Flow', actionTag: 'serve_customer', narration: 'Because decisions are checked accurately, the intersection runs smoothly without any collision.', subtitle: 'Accurate conditions keep traffic flowing safely.' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Conditional statements give your programs the power to choose smart actions based on live situations.', subtitle: 'Summary: Conditions let code make smart choices.' },
    ],
    kn: [
      { label: 'ನಗರದ ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್', actionTag: 'customer_enter', narration: 'ವಾಹನಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ನಿಯಂತ್ರಿಸುತ್ತಿರುವ ನಮ್ಮ 3D ನಗರದ ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್ ರಸ್ತೆಯನ್ನು ನೋಡಿ.', subtitle: 'ರಸ್ತೆಯನ್ನು ನಿಯಂತ್ರಿಸುವ 3D ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್.' },
      { label: 'ನಿರ್ಧಾರದ ಕ್ಷಣ', actionTag: 'request_fruit', narration: 'ನೀಲಿ ಕಾರು ಸಿಗ್ನಲ್ ಹತ್ತಿರ ಬರುತ್ತದೆ. ಅದು ಮುಂದೆ ಹೋಗಬೇಕೋ ಅಥವಾ ನಿಲ್ಲಬೇಕೋ ಎಂಬುದನ್ನು ಶರತ್ತು ನಿರ್ಧರಿಸುತ್ತದೆ.', subtitle: 'ಕಾರು ಬರುತ್ತಿದೆ: ಮುಂದೆ ಹೋಗಬೇಕೇ ಅಥವಾ ನಿಲ್ಲಬೇಕೇ?' },
      { label: 'ದೀಪದ ಪರಿಶೀಲನೆ', actionTag: 'select_fruit', narration: 'ಸಿಗ್ನಲ್ ದೀಪ ಯಾವ ಬಣ್ಣದಲ್ಲಿದೆ ಎಂಬುದನ್ನು if ಶರತ್ತು ತಕ್ಷಣ ಪರಿಶೀಲಿಸುತ್ತದೆ.', subtitle: 'ಶರತ್ತು ಪರಿಶೀಲನೆ: ಹಸಿರು ದೀಪ ಉರಿಯುತ್ತಿದೆಯೇ?' },
      { label: 'ಹಸಿರು ಸಿಗ್ನಲ್', actionTag: 'activate_machine', narration: 'ಹಸಿರು ದೀಪ ಆನ್ ಆದಾಗ ಶರತ್ತು ನಿಜವಾಗುತ್ತದೆ, ಆದ್ದರಿಂದ ಕಾರು ಸುರಕ್ಷಿತವಾಗಿ ಮುಂದೆ ಸಾಗುತ್ತದೆ.', subtitle: 'ಶರತ್ತು ನಿಜ -> ವಾಹನಗಳು ಮುಂದೆ ಹೋಗುತ್ತವೆ!' },
      { label: 'ಕೆಂಪು ಸಿಗ್ನಲ್', actionTag: 'blend_juice', narration: 'ಒಂದು ವೇಳೆ ಕೆಂಪು ದೀಪ ಉರಿದರೆ ಶರತ್ತು ಸುಳ್ಳಾಗುತ್ತದೆ, ಮತ್ತು else ಭಾಗವು ಕಾರನ್ನು ತಕ್ಷಣ ನಿಲ್ಲಿಸುತ್ತದೆ.', subtitle: 'ಶರತ್ತು ಸುಳ್ಳು -> else ಭಾಗ ಕಾರನ್ನು ನಿಲ್ಲಿಸುತ್ತದೆ.' },
      { label: 'ಕೋಡ್ ವಿವರಣೆ', actionTag: 'blend_juice', narration: 'ಕೋಡ್‌ನಲ್ಲಿ ಒಳಗೆ ಬರೆದ ಸಾಲುಗಳು ಆಯಾ ಶರತ್ತು ನಿಜವಾದಾಗ ಮಾತ್ರ ರನ್ ಆಗುತ್ತವೆ.', subtitle: 'ಹೊಂದಿಕೆಯಾಗುವ ಭಾಗ ಮಾತ್ರ ರನ್ ಆಗುತ್ತದೆ.' },
      { label: 'ಸುರಕ್ಷಿತ ಸಂಚಾರ', actionTag: 'serve_customer', narration: 'ಸರಿಯಾದ ನಿರ್ಧಾರಗಳಿಂದ ರಸ್ತೆಯಲ್ಲಿ ಎಲ್ಲಾ ವಾಹನಗಳು ಯಾವುದೇ ಅಪಘಾತವಿಲ್ಲದೆ ಚಲಿಸುತ್ತವೆ.', subtitle: 'ಸರಿಯಾದ ನಿರ್ಧಾರಗಳು ಸುರಕ್ಷತೆ ನೀಡುತ್ತವೆ.' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'ಹೀಗೆ, ಪರಿಸ್ಥಿತಿಗೆ ತಕ್ಕಂತೆ ಸ್ಮಾರ್ಟ್ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಲು conditional statements ಸಹಾಯ ಮಾಡುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: Conditions ಕೋಡ್‌ಗೆ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳುವ ಶಕ್ತಿ ನೀಡುತ್ತವೆ.' },
    ],
    te: [
      { label: 'ట్రాఫిక్ సిగ్నల్ కూడలి', actionTag: 'customer_enter', narration: 'వాహనాలను సురక్షితంగా నడిపిస్తున్న 3D నగరంలోని స్మార్ట్ ట్రాఫిక్ సిగ్నల్‌ను చూడండి.', subtitle: 'వాహనాలను నియంత్రించే 3D ట్రాఫిక్ సిగ్నల్.' },
      { label: 'నిర్ణయ సమయం', actionTag: 'request_fruit', narration: 'నీలం కారు సిగ్నల్ వద్దకు వస్తుంది. అది ముందుకు వెళ్లాలా లేక ఆగాలా అనేది ఒక షరతు నిర్ణయిస్తుంది.', subtitle: 'కారు వస్తోంది: వెళ్లాలా లేక ఆగాలా?' },
      { label: 'లైట్ తనిఖీ', actionTag: 'select_fruit', narration: 'ఇప్పుడు సిగ్నల్ ఏ రంగులో ఉందో if షరతు పరిశీలిస్తుంది.', subtitle: 'షరతు తనిఖీ: ఆకుపచ్చ లైట్ ఉందా?' },
      { label: 'ఆకుపచ్చ సిగ్నల్', actionTag: 'activate_machine', narration: 'ఆకుపచ్చ లైట్ వెలిగినప్పుడు షరతు నిజమవుతుంది, కాబట్టి కారు ముందుకు సాగుతుంది.', subtitle: 'షరతు నిజం -> వాహనాలు ముందుకు వెళ్తాయి!' },
      { label: 'ఎరుపు సిగ్నల్', actionTag: 'blend_juice', narration: 'ఎరుపు లైట్ వెలిగితే షరతు అబద్ధమవుతుంది, అప్పుడు else భాగం కారును సురక్షితంగా ఆపుతుంది.', subtitle: 'షరతు తప్పు -> else భాగం కారును ఆపుతుంది.' },
      { label: 'కోడ్ అనుసంధానం', actionTag: 'blend_juice', narration: 'కోడ్‌లో లోపల ఉన్న లైన్లు ఆ షరతు సరిపోయినప్పుడు మాత్రమే అమలవుతాయి.', subtitle: 'సరిపోయిన భాగం మాత్రమే రన్ అవుతుంది.' },
      { label: 'సురక్షిత ప్రయాణం', actionTag: 'serve_customer', narration: 'సరైన నిర్ణయాల వల్ల రోడ్డుపై ట్రాఫిక్ ఎలాంటి ప్రమాదం లేకుండా సాగుతుంది.', subtitle: 'సరైన షరతులు సురక్షిత ఫలితాన్ని ఇస్తాయి.' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'పరిస్థితిని బట్టి సరైన నిర్ణయాలు తీసుకోవడానికి conditional statements ఎంతో అవసరం.', subtitle: 'సారాంశం: Conditions కోడ్‌కు ఆలోచించే శక్తిని ఇస్తాయి.' },
    ],
    hi: [
      { label: 'शहर का ट्रैफ़िक सिग्नल', actionTag: 'customer_enter', narration: 'इस 3D सड़क को देखें जहाँ एक स्मार्ट ट्रैफ़िक सिग्नल सभी गाड़ियों को सुरक्षित राह दिखा रहा है।', subtitle: 'सड़क को नियंत्रित करता 3D ट्रैफ़िक सिग्नल।' },
      { label: 'निर्णय का पल', actionTag: 'request_fruit', narration: 'एक नीली कार सिग्नल के पास आती है। उसे आगे बढ़ना है या रुकना, इसका फैसला एक शर्त करेगी।', subtitle: 'कार आ रही है: चलें या रुकें?' },
      { label: 'लाइट की जाँच', actionTag: 'select_fruit', narration: 'सिग्नल सेंसर जाँचता है कि अभी कौन-सी लाइट जल रही है और उसे if शर्त में परखता है।', subtitle: 'शर्त की जाँच: क्या हरी लाइट है?' },
      { label: 'हरा सिग्नल', actionTag: 'activate_machine', narration: 'हरी लाइट जलते ही शर्त सही हो जाती है और कार बिना रुके आगे बढ़ जाती है।', subtitle: 'शर्त सही -> गाड़ियाँ आगे बढ़ती हैं!' },
      { label: 'लाल सिग्नल', actionTag: 'blend_juice', narration: 'यदि लाल लाइट जले, तो शर्त गलत हो जाती है और else हिस्सा कार को सुरक्षित रोक देता है।', subtitle: 'शर्त गलत -> else हिस्सा कार को रोकता है।' },
      { label: 'कोड का तालमेल', actionTag: 'blend_juice', narration: 'कोड पैनल में देखें कि केवल वही हिस्सा चलता है जिसकी शर्त पूरी होती है।', subtitle: 'केवल मेल खाने वाला कोड ही चलता है।' },
      { label: 'सुरक्षित यातायात', actionTag: 'serve_customer', narration: 'सही निर्णय लेने से पूरा चौराहा बिना किसी टक्कर के सुचारू रूप से चलता रहता है।', subtitle: 'सही शर्तें सुरक्षित परिणाम देती हैं।' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'इस प्रकार conditional statements आपके प्रोग्राम को स्थिति के अनुसार सही निर्णय लेने की शक्ति देते हैं।', subtitle: 'सारांश: Conditions कोड को स्मार्ट फैसले लेने देते हैं।' },
    ],
  },
  factory_conveyor: {
    en: [
      { label: 'Automated Factory', actionTag: 'customer_enter', narration: 'Welcome to our busy 3D automated factory, where boxes move smoothly along a conveyor belt.', subtitle: 'Boxes moving on the 3D factory conveyor belt.' },
      { label: 'Repetitive Task', actionTag: 'request_fruit', narration: 'The worker needs to inspect and stamp every single box without writing separate instructions for each one.', subtitle: 'Same inspection needed for every box.' },
      { label: 'Starting the Loop', actionTag: 'select_fruit', narration: 'Instead of repeating code manually, we activate a loop that processes each item automatically.', subtitle: 'A loop automates repetitive steps.' },
      { label: 'Conveyor Close-Up', actionTag: 'activate_machine', narration: 'Watch the first box pass the scanner, rotate, and move forward—and then the second box follows.', subtitle: 'Each iteration handles one item in order.' },
      { label: 'Code Behind Repetition', actionTag: 'blend_juice', narration: 'Look at the code block. Just a couple of lines handle dozens or even thousands of items effortlessly.', subtitle: 'Few lines of code process many items.' },
      { label: 'Next Iteration', actionTag: 'blend_juice', narration: 'As long as items remain or the loop condition holds true, the conveyor keeps running.', subtitle: 'Loop continues until all items finish.' },
      { label: 'Batch Completed', actionTag: 'serve_customer', narration: 'All boxes are processed accurately and the final result is printed cleanly.', subtitle: 'All items processed with zero manual repetition!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Loops save time, prevent copy-paste mistakes, and make your programs scalable.', subtitle: 'Summary: Loops repeat tasks cleanly and accurately.' },
    ],
    kn: [
      { label: 'ಸ್ವಯಂಚಾಲಿತ ಕಾರ್ಖಾನೆ', actionTag: 'customer_enter', narration: 'ನಮ್ಮ 3D ಸ್ವಯಂಚಾಲಿತ ಕಾರ್ಖಾನೆಗೆ ಸ್ವಾಗತ. ಇಲ್ಲಿ ಕನ್ವೇಯರ್ ಬೆಲ್ಟ್ ಮೇಲೆ ಪೆಟ್ಟಿಗೆಗಳು ನಿರಂತರವಾಗಿ ಸಾಗುತ್ತಿವೆ.', subtitle: 'ಕನ್ವೇಯರ್ ಬೆಲ್ಟ್ ಮೇಲೆ ಸಾಗುತ್ತಿರುವ ಪೆಟ್ಟಿಗೆಗಳು.' },
      { label: 'ಪುನರಾವರ್ತಿತ ಕೆಲಸ', actionTag: 'request_fruit', narration: 'ಪ್ರತಿಯೊಂದು ಪೆಟ್ಟಿಗೆಯನ್ನೂ ಪರಿಶೀಲಿಸಬೇಕಾಗಿದೆ. ಪ್ರತಿ ಬಾರಿ ಅದೇ ಕೋಡ್ ಅನ್ನು ಕೈಯಿಂದ ಬರೆಯುವುದು ಕಷ್ಟ.', subtitle: 'ಪ್ರತಿ ಪೆಟ್ಟಿಗೆಗೂ ಒಂದೇ ರೀತಿಯ ಕೆಲಸ ಬೇಕು.' },
      { label: 'ಲೂಪ್ ಆರಂಭ', actionTag: 'select_fruit', narration: 'ಆದ್ದರಿಂದ ನಾವು ಲೂಪ್ ಬಳಸುತ್ತೇವೆ. ಅದು ಪ್ರತಿಯೊಂದು ವಸ್ತುವಿಗೂ ತಾನಾಗಿಯೇ ಅದೇ ಕೆಲಸವನ್ನು ಮಾಡುತ್ತದೆ.', subtitle: 'ಲೂಪ್ ಪುನರಾವರ್ತಿತ ಕೆಲಸವನ್ನು ಸ್ವಯಂಚಾಲಿತಗೊಳಿಸುತ್ತದೆ.' },
      { label: 'ಯಂತ್ರದ ಕ್ಲೋಸ್-ಅಪ್', actionTag: 'activate_machine', narration: 'ಮೊದಲ ಪೆಟ್ಟಿಗೆ ಸ್ಕ್ಯಾನ್ ಆಗಿ ಮುಂದೆ ಹೋದ ತಕ್ಷಣ, ಎರಡನೇ ಪೆಟ್ಟಿಗೆಯೂ ಅದೇ ರೀತಿ ಪ್ರಕ್ರಿಯೆಯಾಗುವುದನ್ನು ನೋಡಿ.', subtitle: 'ಪ್ರತಿ ಸುತ್ತಿನಲ್ಲಿ ಒಂದು ವಸ್ತು ಪ್ರಕ್ರಿಯೆಯಾಗುತ್ತದೆ.' },
      { label: 'ಕೋಡ್ ವಿವರಣೆ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೆಲವೇ ಸಾಲುಗಳ ಕೋಡ್ ನೂರಾರು ಪೆಟ್ಟಿಗೆಗಳನ್ನು ಸುಲಭವಾಗಿ ನಿಭಾಯಿಸುವುದನ್ನು ಗಮನಿಸಿ.', subtitle: 'ಕೆಲವೇ ಸಾಲುಗಳಲ್ಲಿ ದೊಡ್ಡ ಕೆಲಸ ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.' },
      { label: 'ಮುಂದಿನ ಸುತ್ತು', actionTag: 'blend_juice', narration: 'ಶರತ್ತು ನಿಜವಾಗಿರುವವರೆಗೆ ಅಥವಾ ಎಲ್ಲಾ ವಸ್ತುಗಳು ಮುಗಿಯುವವರೆಗೆ ಬೆಲ್ಟ್ ಚಲಿಸುತ್ತಲೇ ಇರುತ್ತದೆ.', subtitle: 'ಎಲ್ಲಾ ವಸ್ತುಗಳು ಮುಗಿಯುವವರೆಗೆ ಲೂಪ್ ನಡೆಯುತ್ತದೆ.' },
      { label: 'ಕೆಲಸ ಪೂರ್ಣ', actionTag: 'serve_customer', narration: 'ಎಲ್ಲಾ ಪೆಟ್ಟಿಗೆಗಳ ಕೆಲಸ ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡು ಅಂತಿಮ ಔಟ್‌ಪುಟ್ ಪರದೆಯ ಮೇಲೆ ಬರುತ್ತದೆ.', subtitle: 'ಎಲ್ಲಾ ವಸ್ತುಗಳ ಪ್ರಕ್ರಿಯೆ ಯಶಸ್ವಿಯಾಗಿದೆ!' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'ಲೂಪ್‌ಗಳು ಸಮಯವನ್ನು ಉಳಿಸುತ್ತವೆ ಮತ್ತು ಕೋಡ್ ಅನ್ನು ಚಿಕ್ಕದಾಗಿ, ಸ್ವಚ್ಛವಾಗಿಡಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: Loops ಕೆಲಸವನ್ನು ವೇಗವಾಗಿ ಮತ್ತು ಸ್ವಚ್ಛವಾಗಿ ಮಾಡುತ್ತವೆ.' },
    ],
    te: [
      { label: 'ఆటోమేటెడ్ ఫ్యాక్టరీ', actionTag: 'customer_enter', narration: 'మన 3D ఆటోమేటెడ్ ఫ్యాక్టరీకి స్వాగతం. కన్వేయర్ బెల్ట్‌పై పెట్టెలు వరుసగా ముందుకు కదులుతున్నాయి.', subtitle: 'కన్వేయర్ బెల్ట్‌పై కదులుతున్న పెట్టెలు.' },
      { label: 'పునరావృత పని', actionTag: 'request_fruit', narration: 'ప్రతి పెట్టెను తనిఖీ చేయాలి. ప్రతి ఒక్కదానికి మళ్ళీ మళ్ళీ అదే కోడ్ రాయడం చాలా కష్టం.', subtitle: 'ప్రతి పెట్టెకు ఒకే పని చేయాల్సి ఉంది.' },
      { label: 'లూప్ ప్రారంభం', actionTag: 'select_fruit', narration: 'అందుకే మనం లూప్ వాడతాము. ఇది ప్రతి వస్తువుకు అదే పనిని దానంతట అదే చేస్తుంది.', subtitle: 'లూప్ పునరావృత పనిని ఆటోమేట్ చేస్తుంది.' },
      { label: 'బెల్ట్ క్లోజ్-అప్', actionTag: 'activate_machine', narration: 'మొదటి పెట్టె స్కాన్ అయి ముందుకు వెళ్ళగానే, రెండో పెట్టె కూడా అదే విధంగా ప్రాసెస్ అవుతుంది.', subtitle: 'ప్రతి రౌండ్‌లో ఒక వస్తువు ప్రాసెస్ అవుతుంది.' },
      { label: 'కోడ్ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కొన్ని కోడ్ లైన్లే వందలాది వస్తువులను సులభంగా పూర్తి చేస్తాయి.', subtitle: 'తక్కువ కోడ్‌తో ఎక్కువ పని జరుగుతుంది.' },
      { label: 'తదుపరి రౌండ్', actionTag: 'blend_juice', narration: 'అన్ని వస్తువులు పూర్తయ్యే వరకు లేదా షరతు నిజమైనంత వరకు ఈ లూప్ కొనసాగుతుంది.', subtitle: 'అన్ని వస్తువులు అయ్యేవరకు లూప్ నడుస్తుంది.' },
      { label: 'బ్యాచ్ పూర్తి', actionTag: 'serve_customer', narration: 'అన్ని పెట్టెలు సరిగ్గా ప్రాసెస్ అయి తుది అవుట్‌పుట్ తెరపై కనిపిస్తుంది.', subtitle: 'అన్ని వస్తువులు విజయవంతంగా పూర్తయ్యాయి!' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'లూప్స్ సమయాన్ని ఆదా చేస్తాయి మరియు కోడ్‌ను చిన్నగా, సమర్థవంతంగా ఉంచుతాయి.', subtitle: 'సారాంశం: Loops పనులను వేగంగా పునరావృతం చేస్తాయి.' },
    ],
    hi: [
      { label: 'ऑटोमेटेड फ़ैक्टरी', actionTag: 'customer_enter', narration: 'हमारी 3D ऑटोमेटेड फ़ैक्टरी में आपका स्वागत है, जहाँ कन्वेयर बेल्ट पर डिब्बे लगातार आगे बढ़ रहे हैं।', subtitle: 'कन्वेयर बेल्ट पर चलते हुए डिब्बे।' },
      { label: 'दोहराया जाने वाला काम', actionTag: 'request_fruit', narration: 'हर डिब्बे की जाँच करनी है, लेकिन हर डिब्बे के लिए अलग-अलग कोड लिखना बहुत कठिन होगा।', subtitle: 'हर डिब्बे पर एक ही काम करना है।' },
      { label: 'लूप की शुरुआत', actionTag: 'select_fruit', narration: 'इसलिए हम एक लूप चालू करते हैं जो हर आइटम के लिए वही काम अपने आप दोहराता है।', subtitle: 'लूप बार-बार होने वाले काम को आसान बनाता है।' },
      { label: 'मशीन का क्लोज़-अप', actionTag: 'activate_machine', narration: 'देखिए पहला डिब्बा स्कैन होकर आगे बढ़ता है और तुरंत दूसरा डिब्बा उसकी जगह ले लेता है।', subtitle: 'हर चक्कर में एक आइटम पूरा होता है।' },
      { label: 'कोड की ताकत', actionTag: 'blend_juice', narration: 'दाईं ओर कोड देखें। बस कुछ ही लाइनें सैकड़ों वस्तुओं को आसानी से संभाल लेती हैं।', subtitle: 'कम कोड में बहुत सारा काम पूरा होता है।' },
      { label: 'अगला चक्कर', actionTag: 'blend_juice', narration: 'जब तक शर्त सही रहती है या सारे डिब्बे पूरे नहीं हो जाते, यह लूप चलता रहता है।', subtitle: 'सभी आइटम पूरे होने तक लूप जारी रहता है।' },
      { label: 'काम पूरा हुआ', actionTag: 'serve_customer', narration: 'सभी डिब्बे सफलतापूर्वक पूरे हो गए हैं और अंतिम आउटपुट स्क्रीन पर आ गया है।', subtitle: 'सभी वस्तुएँ बिना दोहराव के पूरी हो गईं!' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'लूप समय बचाते हैं, गलतियों को रोकते हैं और आपके प्रोग्राम को तेज़ व साफ़ बनाते हैं।', subtitle: 'सारांश: Loops काम को तेज़ और साफ़ बनाते हैं।' },
    ],
  },
  shop_containers: {
    en: [
      { label: 'Storage Room', actionTag: 'customer_enter', narration: 'Welcome to our organized storehouse, filled with brightly colored containers waiting to hold values.', subtitle: 'Organized storehouse with labelled containers.' },
      { label: 'Need for Labels', actionTag: 'request_fruit', narration: 'Without clear names on boxes, nobody can remember what is stored inside. Variables solve this problem.', subtitle: 'Clear labels help us find stored data.' },
      { label: 'Choosing a Container', actionTag: 'select_fruit', narration: 'The storekeeper selects a container and gives it a meaningful name on the front label.', subtitle: 'Variable name = container label.' },
      { label: 'Storing the Value', actionTag: 'activate_machine', narration: 'Up close, we place a value inside the container. In memory, the variable now points to that exact value.', subtitle: 'Assigning a value stores it inside.' },
      { label: 'Code Representation', actionTag: 'blend_juice', narration: 'Look at the assignment line on the right. The left side is the label name, and the right side is the value.', subtitle: 'name = value stores data in memory.' },
      { label: 'Updating Contents', actionTag: 'blend_juice', narration: 'Whenever needed, we can swap the value inside the box or read it out without losing track.', subtitle: 'Values can be read or updated anytime.' },
      { label: 'Reading Output', actionTag: 'serve_customer', narration: 'When the program prints or uses that label, the stored value is retrieved instantly.', subtitle: 'Using the label retrieves the stored value!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Variables and clear data types keep every piece of information neat, searchable, and ready to use.', subtitle: 'Summary: Variables label and store program data.' },
    ],
    kn: [
      { label: 'ವಸ್ತುಗಳ ಗೋದಾಮು', actionTag: 'customer_enter', narration: 'ಬಣ್ಣಬಣ್ಣದ ಡಬ್ಬಿಗಳಿಂದ ತುಂಬಿರುವ ನಮ್ಮ ವ್ಯವಸ್ಥಿತ 3D ಗೋದಾಮಿಗೆ ಸ್ವಾಗತ.', subtitle: 'ಲೇಬಲ್ ಡಬ್ಬಿಗಳಿರುವ 3D ಗೋದಾಮು.' },
      { label: 'ಲೇಬಲ್ ಮಹತ್ವ', actionTag: 'request_fruit', narration: 'ಡಬ್ಬಿಗಳ ಮೇಲೆ ಹೆಸರಿಲ್ಲದಿದ್ದರೆ ಒಳಗೆ ಏನಿದೆ ಎಂದು ತಿಳಿಯುವುದಿಲ್ಲ. ಪ್ರೋಗ್ರಾಮಿಂಗ್‌ನಲ್ಲಿ variables ಇದೇ ಕೆಲಸ ಮಾಡುತ್ತವೆ.', subtitle: 'ಡೇಟಾ ಹುಡುಕಲು ಸ್ಪಷ್ಟ ಹೆಸರು ಬೇಕು.' },
      { label: 'ಡಬ್ಬಿಯ ಆಯ್ಕೆ', actionTag: 'select_fruit', narration: 'ಅಂಗಡಿಯವನು ಒಂದು ಡಬ್ಬಿಯನ್ನು ಆರಿಸಿ ಅದರ ಮೇಲೆ ಸ್ಪಷ್ಟವಾದ ಹೆಸರನ್ನು ಅಂಟಿಸುತ್ತಾನೆ.', subtitle: 'ವೇರಿಯೇಬಲ್ ಹೆಸರು = ಡಬ್ಬಿಯ ಮೇಲಿನ ಲೇಬಲ್.' },
      { label: 'ಮೌಲ್ಯ ಸಂಗ್ರಹಣೆ', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿ, ನಾವು ಡಬ್ಬಿಯ ಒಳಗೆ ಒಂದು ಮೌಲ್ಯವನ್ನು ಇಡುತ್ತಿದ್ದೇವೆ. ಮೆಮೊರಿಯಲ್ಲಿ ಡೇಟಾ ಹೀಗೆಯೇ ಉಳಿಯುತ್ತದೆ.', subtitle: 'ಮೌಲ್ಯವನ್ನು ಡಬ್ಬಿಯಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಇಡಲಾಗುತ್ತದೆ.' },
      { label: 'ಕೋಡ್ ಸಂಪರ್ಕ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೋಡ್ ಗಮನಿಸಿ. ಎಡಭಾಗದಲ್ಲಿ ಹೆಸರು ಮತ್ತು ಬಲಭಾಗದಲ್ಲಿ ಸಂಗ್ರಹಿಸುವ ಮೌಲ್ಯವಿರುತ್ತದೆ.', subtitle: 'ಹೆಸರು = ಮೌಲ್ಯ ರೂಪದಲ್ಲಿ ಡೇಟಾ ಉಳಿಯುತ್ತದೆ.' },
      { label: 'ಮೌಲ್ಯ ಬದಲಾವಣೆ', actionTag: 'blend_juice', narration: 'ಅಗತ್ಯವಿದ್ದಾಗ ನಾವು ಡಬ್ಬಿಯ ಒಳಗಿನ ಮೌಲ್ಯವನ್ನು ಸುಲಭವಾಗಿ ಓದಬಹುದು ಅಥವಾ ಬದಲಾಯಿಸಬಹುದು.', subtitle: 'ಬೇಕಾದಾಗ ಮೌಲ್ಯವನ್ನು ಬದಲಾಯಿಸಬಹುದು.' },
      { label: 'ಔಟ್‌ಪುಟ್ ಪಡೆಯುವುದು', actionTag: 'serve_customer', narration: 'ಪ್ರೋಗ್ರಾಂ ಆ ಲೇಬಲ್ ಹೆಸರನ್ನು ಕರೆದ ತಕ್ಷಣ ಒಳಗಿನ ಮೌಲ್ಯ ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುತ್ತದೆ.', subtitle: 'ಲೇಬಲ್ ಕರೆದಾಗ ಸಂಗ್ರಹಿಸಿದ ಮೌಲ್ಯ ಸಿಗುತ್ತದೆ.' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'variables ಮತ್ತು data types ನಿಮ್ಮ ಪ್ರೋಗ್ರಾಂನ ಎಲ್ಲಾ ಮಾಹಿತಿಯನ್ನು ಅಚ್ಚುಕಟ್ಟಾಗಿ ಸಂಗ್ರಹಿಸಿಡುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: Variables ಡೇಟಾವನ್ನು ಹೆಸರಿನೊಂದಿಗೆ ಸಂಗ್ರಹಿಸುತ್ತವೆ.' },
    ],
    te: [
      { label: 'స్టోర్ రూమ్', actionTag: 'customer_enter', narration: 'రంగురంగుల డబ్బాలతో చక్కగా సర్దబడిన మన 3D స్టోర్ రూమ్‌కు స్వాగతం.', subtitle: 'లేబుల్ డబ్బాలు ఉన్న 3D స్టోర్ రూమ్.' },
      { label: 'లేబుల్ అవసరం', actionTag: 'request_fruit', narration: 'డబ్బాలపై పేర్లు లేకపోతే లోపల ఏముందో గుర్తుపట్టలేము. ప్రోగ్రామింగ్‌లో variables ఇదే పని చేస్తాయి.', subtitle: 'సమాచారం గుర్తుండటానికి స్పష్టమైన లేబుల్ అవసరం.' },
      { label: 'డబ్బా ఎంపిక', actionTag: 'select_fruit', narration: 'షాప్ యజమాని ఒక డబ్బాను తీసుకుని దాని ముందు స్పష్టమైన పేరు రాస్తాడు.', subtitle: 'వేరియబుల్ పేరు = డబ్బాపై ఉన్న లేబుల్.' },
      { label: 'విలువను దాచడం', actionTag: 'activate_machine', narration: 'దగ్గరగా చూడండి, మనం ఆ డబ్బా లోపల ఒక విలువను పెడుతున్నాము. మెమరీలో డేటా ఇలాగే భద్రమవుతుంది.', subtitle: 'విలువను డబ్బా లోపల భద్రపరుస్తున్నాము.' },
      { label: 'కోడ్ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కోడ్ చూడండి. ఎడమ వైపు పేరు, కుడి వైపు దాచే విలువ ఉంటాయి.', subtitle: 'పేరు = విలువ రూపంలో డేటా నిల్వ అవుతుంది.' },
      { label: 'విలువ మార్పు', actionTag: 'blend_juice', narration: 'అవసరమైనప్పుడు ఆ డబ్బాలోని విలువను మనం సులభంగా చదవవచ్చు లేదా మార్చవచ్చు.', subtitle: 'ఎప్పుడైనా విలువను చదవవచ్చు లేదా మార్చవచ్చు.' },
      { label: 'అవుట్‌పుట్ చూపడం', actionTag: 'serve_customer', narration: 'ప్రోగ్రామ్ ఆ లేబుల్ పేరును పిలిచిన వెంటనే లోపల ఉన్న విలువ బయటకు వస్తుంది.', subtitle: 'లేబుల్ పిలవగానే దాచిన విలువ వస్తుంది.' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'variables మరియు data types ప్రోగ్రామ్‌లోని ప్రతి సమాచారాన్ని క్రమపద్ధతిలో ఉంచుతాయి.', subtitle: 'సారాంశం: Variables డేటాను పేరుతో దాచి ఉంచుతాయి.' },
    ],
    hi: [
      { label: 'स्टोर रूम की सैर', actionTag: 'customer_enter', narration: 'रंग-बिरंगे डिब्बों से सजे हमारे व्यवस्थित 3D स्टोर रूम में आपका स्वागत है।', subtitle: 'लेबल वाले डिब्बों से सजा 3D स्टोर रूम।' },
      { label: 'लेबल की ज़रूरत', actionTag: 'request_fruit', narration: 'अगर डिब्बों पर नाम न लिखा हो, तो अंदर क्या रखा है यह पता नहीं चलेगा। प्रोग्राम में variables यही काम करते हैं।', subtitle: 'डेटा पहचानने के लिए साफ़ नाम ज़रूरी है।' },
      { label: 'डिब्बा चुनना', actionTag: 'select_fruit', narration: 'दुकानदार एक डिब्बा उठाता है और उस पर एक साफ़ पहचान वाला लेबल लगाता है।', subtitle: 'वेरिएबल का नाम = डिब्बे का लेबल।' },
      { label: 'मान सुरक्षित करना', actionTag: 'activate_machine', narration: 'पास से देखें, डिब्बे के भीतर एक मान रखा जा रहा है। कंप्यूटर की मेमोरी में डेटा इसी तरह सहेजा जाता है।', subtitle: 'मान को डिब्बे के अंदर सहेजा जाता है।' },
      { label: 'कोड से जुड़ाव', actionTag: 'blend_juice', narration: 'दाईं ओर कोड देखें। बाईं तरफ नाम होता है और दाईं तरफ वह मान जिसे हम सहेज रहे हैं।', subtitle: 'नाम = मान से डेटा मेमोरी में सहेजा जाता है।' },
      { label: 'मान बदलना', actionTag: 'blend_juice', narration: 'ज़रूरत पड़ने पर हम कभी भी इस डिब्बे के मान को पढ़ सकते हैं या नया मान रख सकते हैं।', subtitle: 'मान को कभी भी पढ़ा या बदला जा सकता है।' },
      { label: 'आउटपुट दिखाना', actionTag: 'serve_customer', narration: 'जैसे ही प्रोग्राम उस लेबल को पुकारता है, अंदर सहेजा गया मान तुरंत स्क्रीन पर आ जाता है।', subtitle: 'लेबल पुकारते ही सहेजा गया मान मिलता है।' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'इस तरह variables और data types हर जानकारी को साफ़ और उपयोग के लिए तैयार रखते हैं।', subtitle: 'सारांश: Variables डेटा को नाम के साथ सुरक्षित रखते हैं।' },
    ],
  },
  shopping_basket: {
    en: [
      { label: 'Organizing Items', actionTag: 'customer_enter', narration: 'Imagine packing items into a single carrying basket instead of holding every item separately in your hands.', subtitle: 'One basket holds multiple items together.' },
      { label: 'Adding to Collection', actionTag: 'request_fruit', narration: 'We place three colorful items inside the basket in order, each sitting in its own numbered slot.', subtitle: 'Items sit in order inside the collection.' },
      { label: 'Index Positions', actionTag: 'select_fruit', narration: 'In programming, counting starts from zero! The first item sits at index 0, then 1, then 2.', subtitle: 'First item is at index 0.' },
      { label: 'Close-Up on Slots', actionTag: 'activate_machine', narration: 'Zooming in on the basket shows how easy it is to reach any item directly by its index number.', subtitle: 'Access any element directly by index.' },
      { label: 'Code Structure', actionTag: 'blend_juice', narration: 'On the right, square brackets or collection methods group all items neatly under one variable name.', subtitle: 'One variable holds the entire list.' },
      { label: 'Updating the Basket', actionTag: 'blend_juice', narration: 'You can add a new item, remove one, or loop through every item inside the collection effortlessly.', subtitle: 'Add, remove, or iterate items easily.' },
      { label: 'Final Output', actionTag: 'serve_customer', narration: 'Printing the selected item or full collection displays the exact organized result.', subtitle: 'Organized output printed cleanly.' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Collections like lists, arrays, tuples, and sets let you manage groups of related data with ease.', subtitle: 'Summary: Collections group related data neatly.' },
    ],
    kn: [
      { label: 'ವಸ್ತುಗಳ ಸಂಗ್ರಹ', actionTag: 'customer_enter', narration: 'ಪ್ರತಿ ವಸ್ತುವನ್ನು ಬೇರೆ ಬೇರೆಯಾಗಿ ಹಿಡಿಯುವ ಬದಲು ಒಂದೇ ಬುಟ್ಟಿಯಲ್ಲಿ ಜೋಡಿಸಿ ಇಡುವ ದೃಶ್ಯವನ್ನು ನೋಡಿ.', subtitle: 'ಒಂದೇ ಬುಟ್ಟಿಯಲ್ಲಿ ಹಲವು ವಸ್ತುಗಳ ಸಂಗ್ರಹ.' },
      { label: 'ಕ್ರಮಬದ್ಧ ಜೋಡಣೆ', actionTag: 'request_fruit', narration: 'ಬುಟ್ಟಿಯೊಳಗೆ ಮೂರು ಬಣ್ಣಬಣ್ಣದ ವಸ್ತುಗಳನ್ನು ಕ್ರಮವಾಗಿ ಇಡಲಾಗಿದೆ.', subtitle: 'ವಸ್ತುಗಳು ಕ್ರಮಬದ್ಧ ಸ್ಥಾನಗಳಲ್ಲಿ ಕುಳಿತಿವೆ.' },
      { label: 'ಇಂಡೆಕ್ಸ್ ಸಂಖ್ಯೆಗಳು', actionTag: 'select_fruit', narration: 'ಪ್ರೋಗ್ರಾಮಿಂಗ್‌ನಲ್ಲಿ ಎಣಿಕೆ ಸೊನ್ನೆಯಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ! ಮೊದಲ ವಸ್ತು index 0, ನಂತರ 1 ಮತ್ತು 2.', subtitle: 'ಮೊದಲ ವಸ್ತುವಿನ ಸ್ಥಾನ index 0.' },
      { label: 'ಹತ್ತಿರದ ನೋಟ', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿದಾಗ, ಯಾವುದೇ ವಸ್ತುವನ್ನು ಅದರ index ಸಂಖ್ಯೆಯಿಂದ ನೇರವಾಗಿ ಪಡೆಯುವುದು ಎಷ್ಟು ಸುಲಭ ಎಂದು ತಿಳಿಯುತ್ತದೆ.', subtitle: 'index ಮೂಲಕ ಯಾವುದೇ ವಸ್ತುವನ್ನು ಪಡೆಯಬಹುದು.' },
      { label: 'ಕೋಡ್ ವಿವರಣೆ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೋಡ್ ಎಲ್ಲಾ ವಸ್ತುಗಳನ್ನು ಒಂದೇ ಹೆಸರಿನ ಅಡಿಯಲ್ಲಿ ಹೇಗೆ ಜೋಡಿಸಿದೆ ಎಂಬುದನ್ನು ನೋಡಿ.', subtitle: 'ಒಂದೇ ವೇರಿಯೇಬಲ್ ಇಡೀ ಪಟ್ಟಿಯನ್ನು ಹಿಡಿದಿರುತ್ತದೆ.' },
      { label: 'ಬುಟ್ಟಿ ನವೀಕರಣ', actionTag: 'blend_juice', narration: 'ನಾವು ಹೊಸ ವಸ್ತುವನ್ನು ಸೇರಿಸಬಹುದು, ತೆಗೆಯಬಹುದು ಅಥವಾ ಲೂಪ್ ಬಳಸಿ ಎಲ್ಲವನ್ನೂ ಪರಿಶೀಲಿಸಬಹುದು.', subtitle: 'ಸೇರಿಸುವುದು ಮತ್ತು ತೆಗೆಯುವುದು ಬಹಳ ಸುಲಭ.' },
      { label: 'ಅಂತಿಮ ಔಟ್‌ಪುಟ್', actionTag: 'serve_customer', narration: 'ಆಯ್ಕೆ ಮಾಡಿದ ವಸ್ತು ಅಥವಾ ಸಂಪೂರ್ಣ ಪಟ್ಟಿಯ ಫಲಿತಾಂಶ ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುತ್ತದೆ.', subtitle: 'ಸಂಘಟಿತ ಔಟ್‌ಪುಟ್ ಪರದೆಯ ಮೇಲೆ ಬರುತ್ತದೆ.' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'lists, arrays ಮತ್ತು collections ಒಂದೇ ಗುಂಪಿನ ಹಲವು ಡೇಟಾವನ್ನು ಸುಲಭವಾಗಿ ನಿರ್ವಹಿಸಲು ನೆರವಾಗುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: Collections ಸಂಬಂಧಿತ ಡೇಟಾವನ್ನು ಒಟ್ಟಾಗಿ ಇಡುತ್ತವೆ.' },
    ],
    te: [
      { label: 'వస్తువుల సేకరణ', actionTag: 'customer_enter', narration: 'ప్రతి వస్తువును విడివిడిగా పట్టుకునే బదులు ఒకే బుట్టలో అమర్చిన 3D దృశ్యాన్ని చూడండి.', subtitle: 'ఒకే బుట్టలో అనేక వస్తువులు అమర్చబడ్డాయి.' },
      { label: 'వరుస క్రమం', actionTag: 'request_fruit', narration: 'బుట్ట లోపల మూడు రంగురంగుల వస్తువులను ఒక వరుసలో ఉంచాము.', subtitle: 'వస్తువులు క్రమమైన స్థానాల్లో ఉన్నాయి.' },
      { label: 'ఇండెక్స్ సంఖ్యలు', actionTag: 'select_fruit', narration: 'ప్రోగ్రామింగ్‌లో లెక్కింపు సున్నా నుండి మొదలవుతుంది! మొదటి వస్తువు index 0, తర్వాత 1, ఆపై 2.', subtitle: 'మొదటి వస్తువు స్థానం index 0.' },
      { label: 'దగ్గరి పరిశీలన', actionTag: 'activate_machine', narration: 'దగ్గరగా చూస్తే, ఇండెక్స్ నంబర్ ద్వారా ఏ వస్తువునైనా వెంటనే తీసుకోవడం ఎంత సులభమో తెలుస్తుంది.', subtitle: 'index ద్వారా ఏ వస్తువునైనా నేరుగా పొందవచ్చు.' },
      { label: 'కోడ్ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కోడ్ ఈ వస్తువులన్నింటినీ ఒకే వేరియబుల్ పేరులో ఎలా కలుపుతుందో చూడండి.', subtitle: 'ఒకే వేరియబుల్ మొత్తం లిస్ట్‌ను కలిగి ఉంటుంది.' },
      { label: 'బుట్ట మార్పులు', actionTag: 'blend_juice', narration: 'మనం కొత్త వస్తువును చేర్చవచ్చు, తీసివేయవచ్చు లేదా అన్నింటినీ లూప్ ద్వారా చూడవచ్చు.', subtitle: 'చేర్చడం మరియు మార్చడం చాలా సులభం.' },
      { label: 'తుది అవుట్‌పుట్', actionTag: 'serve_customer', narration: 'ఎంచుకున్న వస్తువు లేదా మొత్తం కలెక్షన్ యొక్క ఫలితం తెరపై కనిపిస్తుంది.', subtitle: 'సరైన అవుట్‌పుట్ తెరపై వస్తుంది.' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'lists, arrays మరియు collections ఒకే రకమైన డేటాను సులభంగా నిర్వహించడానికి ఉపయోగపడతాయి.', subtitle: 'సారాంశం: Collections డేటాను ఒకే చోట క్రమంగా ఉంచుతాయి.' },
    ],
    hi: [
      { label: 'वस्तुओं का संग्रह', actionTag: 'customer_enter', narration: 'हर चीज़ को अलग-अलग पकड़ने के बजाय एक ही टोकरी में सजाकर रखने का यह 3D दृश्य देखें।', subtitle: 'एक ही टोकरी में कई वस्तुएँ सजी हैं।' },
      { label: 'क्रमबद्ध जोड़', actionTag: 'request_fruit', narration: 'टोकरी के अंदर तीन रंग-बिरंगी वस्तुओं को एक निश्चित क्रम में रखा गया है।', subtitle: 'वस्तुएँ एक क्रम में रखी गई हैं।' },
      { label: 'इंडेक्स नंबर', actionTag: 'select_fruit', narration: 'प्रोग्रामिंग में गिनती शून्य से शुरू होती है! पहली वस्तु index 0 पर, फिर 1 और 2 पर होती है।', subtitle: 'पहली वस्तु index 0 पर होती है।' },
      { label: 'करीबी निरीक्षण', actionTag: 'activate_machine', narration: 'पास से देखने पर समझ आता है कि किसी भी वस्तु को उसके इंडेक्स नंबर से सीधे पाना कितना आसान है।', subtitle: 'इंडेक्स से किसी भी वस्तु को सीधे प्राप्त करें।' },
      { label: 'कोड की संरचना', actionTag: 'blend_juice', narration: 'दाईं ओर कोड देखें कि कैसे एक ही वेरिएबल नाम पूरे समूह को एक साथ संभाल लेता है।', subtitle: 'एक ही वेरिएबल पूरी सूची को रखता है।' },
      { label: 'टोकरी में बदलाव', actionTag: 'blend_juice', narration: 'हम इसमें नई वस्तु जोड़ सकते हैं, हटा सकते हैं या लूप से हर वस्तु पर काम कर सकते हैं।', subtitle: 'आसानी से जोड़ें, हटाएँ या जांचें।' },
      { label: 'अंतिम आउटपुट', actionTag: 'serve_customer', narration: 'चुनी हुई वस्तु या पूरा संग्रह अब साफ़ आउटपुट के रूप में स्क्रीन पर दिखाई देता है।', subtitle: 'व्यवस्थित आउटपुट स्क्रीन पर दिखता है।' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'lists, arrays और collections संबंधित डेटा के बड़े समूहों को आसानी से संभालने में मदद करते हैं।', subtitle: 'सारांश: Collections डेटा को सुव्यवस्थित रखते हैं।' },
    ],
  },
  inventory_ledger: {
    en: [
      { label: '3D Data Warehouse', actionTag: 'customer_enter', narration: 'Welcome to our 3D data warehouse, where records and key-value pairs sit neatly on organized shelves.', subtitle: 'Organized 3D shelves holding structured records.' },
      { label: 'Finding Exact Data', actionTag: 'request_fruit', narration: 'When a student asks for a specific record, searching randomly takes forever. Structured lookups solve this instantly.', subtitle: 'Structured lookups find records fast.' },
      { label: 'Selecting a Key or Column', actionTag: 'select_fruit', narration: 'The keeper points directly to the matching shelf label or table column to locate the target item.', subtitle: 'Matching keys or columns pinpoint data.' },
      { label: 'Record Inspection', actionTag: 'activate_machine', narration: 'Up close, every row or key holds exact details that stay cleanly separated from other records.', subtitle: 'Each row or key maps to exact values.' },
      { label: 'Query & Code Link', actionTag: 'blend_juice', narration: 'Look at the code or SQL query on the right. Clear clauses ask for only the exact data needed.', subtitle: 'Clear queries fetch only what is needed.' },
      { label: 'Filtering & Sorting', actionTag: 'blend_juice', narration: 'Records can be filtered, grouped, or ordered cleanly without changing the rest of the warehouse.', subtitle: 'Filter, sort, and group data cleanly.' },
      { label: 'Result Returned', actionTag: 'serve_customer', narration: 'The matching record or table result is returned accurately to the screen.', subtitle: 'Accurate matching records returned!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Dictionaries and SQL queries turn huge collections of information into fast, searchable knowledge.', subtitle: 'Summary: Structured keys and queries unlock fast data.' },
    ],
    kn: [
      { label: '3D ಡೇಟಾ ಗೋದಾಮು', actionTag: 'customer_enter', narration: 'ದಾಖಲೆಗಳು ಮತ್ತು ಕೀ-ಮೌಲ್ಯಗಳು ಅಚ್ಚುಕಟ್ಟಾಗಿ ಜೋಡಿಸಿಟ್ಟಿರುವ ನಮ್ಮ 3D ಡೇಟಾ ಗೋದಾಮಿಗೆ ಸ್ವಾಗತ.', subtitle: 'ವ್ಯವಸ್ಥಿತ 3D ಡೇಟಾ ಗೋದಾಮು.' },
      { label: 'ನಿಖರ ಮಾಹಿತಿ ಹುಡುಕಾಟ', actionTag: 'request_fruit', narration: 'ಒಂದು ನಿರ್ದಿಷ್ಟ ದಾಖಲೆ ಬೇಕಾದಾಗ ಎಲ್ಲಾ ಕಡೆ ಹುಡುಕುವ ಬದಲು ಕೀ ಅಥವಾ ಕಾಲಂ ಹೆಸರಿನಿಂದ ತಕ್ಷಣ ಹುಡುಕಬಹುದು.', subtitle: 'ನಿಖರ ಹುಡುಕಾಟ ಸಮಯ ಉಳಿಸುತ್ತದೆ.' },
      { label: 'ಕೀ ಅಥವಾ ಕಾಲಂ ಆಯ್ಕೆ', actionTag: 'select_fruit', narration: 'ಅಂಗಡಿಯವನು ಸರಿಯಾದ ಕೀ ಲೇಬಲ್ ತೋರಿಸಿ ಬೇಕಾದ ದಾಖಲೆಯನ್ನು ತಕ್ಷಣವೇ ಗುರುತಿಸುತ್ತಾನೆ.', subtitle: 'ಸರಿಯಾದ ಕೀ ಡೇಟಾವನ್ನು ಗುರುತಿಸುತ್ತದೆ.' },
      { label: 'ದಾಖಲೆಯ ಪರಿಶೀಲನೆ', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿದಾಗ ಪ್ರತಿಯೊಂದು ಸಾಲೂ ತನ್ನದೇ ಆದ ಸ್ಪಷ್ಟ ಮಾಹಿತಿಯನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಉಳಿಸಿಕೊಂಡಿದೆ.', subtitle: 'ಪ್ರತಿ ಸಾಲು ನಿಖರ ವಿವರಗಳನ್ನು ಹೊಂದಿರುತ್ತದೆ.' },
      { label: 'ಕೋಡ್ ಮತ್ತು ಕ್ವೆರಿ ಸಂಪರ್ಕ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೋಡ್ ಅಥವಾ SQL ಕ್ವೆರಿ ನೋಡಿ. ನಮಗೆ ಬೇಕಾದಷ್ಟೇ ಮಾಹಿತಿಯನ್ನು ಕೇಳಲು ಇದು ಸಹಾಯ ಮಾಡುತ್ತದೆ.', subtitle: 'ಸ್ಪಷ್ಟ ಕ್ವೆರಿ ಬೇಕಾದ ಡೇಟಾವನ್ನೇ ತರುತ್ತದೆ.' },
      { label: 'ಫಿಲ್ಟರ್ ಮತ್ತು ವಿಂಗಡಣೆ', actionTag: 'blend_juice', narration: 'ಗೋದಾಮಿನ ಉಳಿದ ವಸ್ತುಗಳಿಗೆ ತೊಂದರೆಯಾಗದಂತೆ ನಾವು ಡೇಟಾವನ್ನು ಸುಲಭವಾಗಿ ಫಿಲ್ಟರ್ ಅಥವಾ ಸಾರ್ಟ್ ಮಾಡಬಹುದು.', subtitle: 'ಡೇಟಾವನ್ನು ಸುಲಭವಾಗಿ ಫಿಲ್ಟರ್ ಮಾಡಬಹುದು.' },
      { label: 'ಫಲಿತಾಂಶ ಲಭ್ಯ', actionTag: 'serve_customer', narration: 'ಹುಡುಕಿದ ನಿಖರವಾದ ದಾಖಲೆ ಅಥವಾ ಟೇಬಲ್ ಫಲಿತಾಂಶ ಪರದೆಯ ಮೇಲೆ ತಕ್ಷಣವೇ ಕಾಣಿಸುತ್ತದೆ.', subtitle: 'ನಿಖರವಾದ ಫಲಿತಾಂಶ ಪರದೆಯ ಮೇಲೆ ಬರುತ್ತದೆ.' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'dictionaries ಮತ್ತು SQL ಕ್ವೆರಿಗಳು ದೊಡ್ಡ ಮಾಹಿತಿಯನ್ನು ವೇಗವಾಗಿ ಹುಡುಕಲು ನಮಗೆ ಶಕ್ತಿ ನೀಡುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: ಕೀಗಳು ಮತ್ತು ಕ್ವೆರಿಗಳು ಡೇಟಾವನ್ನು ವೇಗವಾಗಿಸುತ್ತವೆ.' },
    ],
    te: [
      { label: '3D డేటా వేర్‌హౌస్', actionTag: 'customer_enter', narration: 'రికార్డులు మరియు కీ-విలువలు క్రమంగా అమర్చబడిన మన 3D డేటా వేర్‌హౌస్‌కు స్వాగతం.', subtitle: 'క్రమంగా అమర్చిన 3D డేటా వేర్‌హౌస్.' },
      { label: 'సరైన డేటా వెతకడం', actionTag: 'request_fruit', narration: 'ఒక నిర్దిష్టమైన రికార్డు కావాలంటే అంతా వెతకకుండా కీ లేదా కాలమ్ పేరుతో వెంటనే కనుగొనవచ్చు.', subtitle: 'సరైన కీతో డేటాను వేగంగా పొందవచ్చు.' },
      { label: 'కీ లేదా కాలమ్ ఎంపిక', actionTag: 'select_fruit', narration: 'షాప్ యజమాని సరైన లేబుల్‌ను చూపించి అవసరమైన రికార్డును తక్షణమే గుర్తిస్తాడు.', subtitle: 'కీ ద్వారా సరైన రికార్డు గుర్తించబడుతుంది.' },
      { label: 'రికార్డు పరిశీలన', actionTag: 'activate_machine', narration: 'దగ్గరగా చూస్తే ప్రతి వరుస లేదా కీ తన విలువను స్పష్టంగా విడిగా ఉంచుకుంటుంది.', subtitle: 'ప్రతి వరుస ఖచ్చితమైన వివరాలను కలిగి ఉంటుంది.' },
      { label: 'కోడ్ & క్వెరీ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కోడ్ లేదా SQL క్వెరీ చూడండి. ఇది మనకు కావాల్సిన సమాచారాన్ని మాత్రమే తెస్తుంది.', subtitle: 'స్పష్టమైన క్వెరీలు సరైన డేటాను తెస్తాయి.' },
      { label: 'ఫిల్టర్ & సార్టింగ్', actionTag: 'blend_juice', narration: 'మిగిలిన డేటాకు ఇబ్బంది కలగకుండా మనం రికార్డులను సులభంగా ఫిల్టర్ లేదా సార్ట్ చేయవచ్చు.', subtitle: 'డేటాను సులభంగా ఫిల్టర్ మరియు సార్ట్ చేయవచ్చు.' },
      { label: 'ఫలితం సిద్ధం', actionTag: 'serve_customer', narration: 'మనం కోరిన ఖచ్చితమైన రికార్డు లేదా టేబుల్ అవుట్‌పుట్ వెంటనే తెరపై కనిపిస్తుంది.', subtitle: 'సరైన రికార్డులు తెరపై కనిపిస్తాయి.' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'dictionaries మరియు SQL క్వెరీలు పెద్ద సమాచారాన్ని వేగంగా ఉపయోగించుకోవడానికి తోడ్పడతాయి.', subtitle: 'సారాంశం: కీలు మరియు క్వెరీలు డేటా శోధనను వేగవంతం చేస్తాయి.' },
    ],
    hi: [
      { label: '3D डेटा गोदाम', actionTag: 'customer_enter', narration: 'हमारे 3D डेटा गोदाम में आपका स्वागत है, जहाँ हर रिकॉर्ड और की-वैल्यू जोड़ी क्रम से सजी हुई है।', subtitle: 'व्यवस्थित 3D डेटा गोदाम।' },
      { label: 'सटीक डेटा खोजना', actionTag: 'request_fruit', narration: 'किसी खास रिकॉर्ड को पाने के लिए पूरा गोदाम छानने के बजाय हम सीधे उसकी की या कॉलम से उसे खोज सकते हैं।', subtitle: 'सही की से डेटा तुरंत मिल जाता है।' },
      { label: 'की या कॉलम चुनना', actionTag: 'select_fruit', narration: 'दुकानदार सही लेबल दिखाकर तुरंत ज़रूरी रिकॉर्ड की पहचान कर लेता है।', subtitle: 'सही की रिकॉर्ड तक पहुँचाती है।' },
      { label: 'रिकॉर्ड की जाँच', actionTag: 'activate_machine', narration: 'पास से देखने पर हर पंक्ति या की अपना सटीक विवरण अलग और साफ़ रखती है।', subtitle: 'हर पंक्ति सटीक जानकारी रखती है।' },
      { label: 'कोड और क्वेरी जुड़ाव', actionTag: 'blend_juice', narration: 'दाईं ओर कोड या SQL क्वेरी देखें। यह केवल वही डेटा माँगती है जिसकी हमें सच में ज़रूरत है।', subtitle: 'साफ़ क्वेरी केवल ज़रूरी डेटा लाती है।' },
      { label: 'फ़िल्टर और क्रमबद्धता', actionTag: 'blend_juice', narration: 'बाकी रिकॉर्ड को छेड़े बिना हम डेटा को आसानी से फ़िल्टर, ग्रुप या क्रमबद्ध कर सकते हैं।', subtitle: 'डेटा को आसानी से फ़िल्टर और सॉर्ट करें।' },
      { label: 'परिणाम प्राप्त', actionTag: 'serve_customer', narration: 'खोजा गया सटीक रिकॉर्ड या टेबल परिणाम तुरंत स्क्रीन पर लौट आता है।', subtitle: 'सटीक परिणाम स्क्रीन पर आ गया है!' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'dictionaries और SQL क्वेरीज़ बड़े डेटा को तेज़ और उपयोगी जानकारी में बदल देती हैं।', subtitle: 'सारांश: की और क्वेरीज़ डेटा को तेज़ी से खोजती हैं।' },
    ],
  },
  checkout_counter: {
    en: [
      { label: 'Smart Checkout Counter', actionTag: 'customer_enter', narration: 'Welcome to our smart checkout counter, where numbers, calculations, and comparisons happen in real time.', subtitle: 'Real-time calculations at the 3D checkout.' },
      { label: 'Calculating Totals', actionTag: 'request_fruit', narration: 'Just like adding item prices or applying discounts, operators compute new values step by step.', subtitle: 'Operators calculate and compare values.' },
      { label: 'Combining Inputs', actionTag: 'select_fruit', narration: 'Two values enter the calculation block, ready to be added, compared, or evaluated.', subtitle: 'Two inputs enter the operation.' },
      { label: 'Close-Up Evaluation', actionTag: 'activate_machine', narration: 'Up close, arithmetic and comparison rules follow strict order so the result is always exact.', subtitle: 'Strict operator precedence ensures accuracy.' },
      { label: 'Code Behind the Math', actionTag: 'blend_juice', narration: 'Look at the code panel. Symbols like plus, multiply, or greater-than express logic in one short line.', subtitle: 'Concise operators perform exact math.' },
      { label: 'Checking Comparisons', actionTag: 'blend_juice', narration: 'Comparisons return a clear True or False answer, helping the checkout verify discounts or limits.', subtitle: 'Comparisons produce True or False.' },
      { label: 'Final Calculation', actionTag: 'serve_customer', narration: 'The computed total or aggregated result is displayed immediately on the screen.', subtitle: 'Computed result appears immediately!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Operators and expressions form the math and logic engine behind every smart application.', subtitle: 'Summary: Operators power calculations and logic.' },
    ],
    kn: [
      { label: 'ಸ್ಮಾರ್ಟ್ ಕೌಂಟರ್', actionTag: 'customer_enter', narration: 'ಸಂಖ್ಯೆಗಳ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಹೋಲಿಕೆಗಳು ನಡೆಯುವ ನಮ್ಮ 3D ಸ್ಮಾರ್ಟ್ ಚೆಕ್‌ಔಟ್ ಕೌಂಟರ್‌ಗೆ ಸ್ವಾಗತ.', subtitle: '3D ಕೌಂಟರ್‌ನಲ್ಲಿ ನಿಖರ ಲೆಕ್ಕಾಚಾರ.' },
      { label: 'ಒಟ್ಟು ಲೆಕ್ಕಾಚಾರ', actionTag: 'request_fruit', narration: 'ವಸ್ತುಗಳ ಬೆಲೆಗಳನ್ನು ಕೂಡಿಸುವಂತೆ, ಪ್ರೋಗ್ರಾಮಿಂಗ್‌ನಲ್ಲಿ operators ಹಂತ ಹಂತವಾಗಿ ಲೆಕ್ಕಾಚಾರ ಮಾಡುತ್ತವೆ.', subtitle: 'Operators ಮೌಲ್ಯಗಳನ್ನು ಲೆಕ್ಕಾಚಾರ ಮಾಡುತ್ತವೆ.' },
      { label: 'ಮೌಲ್ಯಗಳ ಜೋಡಣೆ', actionTag: 'select_fruit', narration: 'ಎರಡು ಮೌಲ್ಯಗಳು ಲೆಕ್ಕಾಚಾರದ ಘಟಕಕ್ಕೆ ಬಂದು ಸೇರಲು ಸಿದ್ಧವಾಗಿವೆ.', subtitle: 'ಎರಡು ಇನ್‌ಪುಟ್‌ಗಳು ಕಾರ್ಯಾಚರಣೆಗೆ ಸಿದ್ಧ.' },
      { label: 'ಹತ್ತಿರದ ಪರಿಶೀಲನೆ', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿ, ಗಣಿತದ ನಿಯಮಗಳ ಪ್ರಕಾರವೇ ಗುಣಾಕಾರ ಮತ್ತು ಸಂಕಲನಗಳು ನಿಖರವಾಗಿ ನಡೆಯುತ್ತವೆ.', subtitle: 'ಸರಿಯಾದ ಕ್ರಮದಿಂದ ನಿಖರ ಉತ್ತರ ಸಿಗುತ್ತದೆ.' },
      { label: 'ಕೋಡ್ ವಿವರಣೆ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೋಡ್ ಗಮನಿಸಿ. ಚಿಕ್ಕ ಚಿಹ್ನೆಗಳೇ ದೊಡ್ಡ ಲೆಕ್ಕಾಚಾರಗಳನ್ನು ಒಂದೇ ಸಾಲಿನಲ್ಲಿ ಮುಗಿಸುತ್ತವೆ.', subtitle: 'ಚಿಕ್ಕ ಚಿಹ್ನೆಗಳು ನಿಖರ ಲೆಕ್ಕಾಚಾರ ಮಾಡುತ್ತವೆ.' },
      { label: 'ಹೋಲಿಕೆ ಪರಿಶೀಲನೆ', actionTag: 'blend_juice', narration: 'ಹೋಲಿಕೆಯ ಚಿಹ್ನೆಗಳು ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂಬ ಸ್ಪಷ್ಟ ಉತ್ತರವನ್ನು ನೀಡುತ್ತವೆ.', subtitle: 'ಹೋಲಿಕೆಗಳು True ಅಥವಾ False ನೀಡುತ್ತವೆ.' },
      { label: 'ಅಂತಿಮ ಫಲಿತಾಂಶ', actionTag: 'serve_customer', narration: 'ಲೆಕ್ಕಾಚಾರದ ಅಂತಿಮ ಉತ್ತರ ತಕ್ಷಣವೇ ಪರದೆಯ ಮೇಲೆ ಪ್ರದರ್ಶನವಾಗುತ್ತದೆ.', subtitle: 'ಲೆಕ್ಕಾಚಾರದ ಫಲಿತಾಂಶ ಪರದೆಯ ಮೇಲೆ ಬಂದಿದೆ.' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'operators ಪ್ರತಿಯೊಂದು ಪ್ರೋಗ್ರಾಂನ ಗಣಿತ ಮತ್ತು ತರ್ಕದ ಎಂಜಿನ್ ಆಗಿ ಕೆಲಸ ಮಾಡುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: Operators ಗಣಿತ ಮತ್ತು ತರ್ಕವನ್ನು ನಡೆಸುತ್ತವೆ.' },
    ],
    te: [
      { label: 'స్మార్ట్ కౌంటర్', actionTag: 'customer_enter', narration: 'సంఖ్యల లెక్కలు మరియు పోలికలు జరిగే మన 3D స్మార్ట్ చెక్‌అవుట్ కౌంటర్‌కు స్వాగతం.', subtitle: '3D కౌంటర్‌లో ఖచ్చితమైన లెక్కింపు.' },
      { label: 'మొత్తం లెక్కింపు', actionTag: 'request_fruit', narration: 'వస్తువుల ధరలను కూడినట్లే, ప్రోగ్రామింగ్‌లో operators దశలవారీగా లెక్కలు చేస్తాయి.', subtitle: 'Operators విలువలను లెక్కిస్తాయి.' },
      { label: 'ఇన్‌పుట్‌లను కలపడం', actionTag: 'select_fruit', narration: 'రెండు విలువలు లెక్కింపు కోసం సిద్ధంగా ఉన్నాయి.', subtitle: 'రెండు ఇన్‌పుట్‌లు ఆపరేషన్‌లోకి వస్తాయి.' },
      { label: 'దగ్గరి పరిశీలన', actionTag: 'activate_machine', narration: 'దగ్గరగా చూస్తే, గణిత నియమాల ప్రకారమే గుణకారం మరియు కూడికలు ఖచ్చితంగా జరుగుతాయి.', subtitle: 'సరైన క్రమం ఖచ్చితమైన ఫలితాన్ని ఇస్తుంది.' },
      { label: 'కోడ్ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కోడ్ చూడండి. చిన్న గుర్తులే పెద్ద లెక్కలను ఒక్క లైన్‌లో పూర్తి చేస్తాయి.', subtitle: 'చిన్న గుర్తులు ఖచ్చితమైన గణితం చేస్తాయి.' },
      { label: 'పోలికల తనిఖీ', actionTag: 'blend_juice', narration: 'పోలిక గుర్తులు అవును లేదా కాదు అనే స్పష్టమైన సమాధానాన్ని ఇస్తాయి.', subtitle: 'పోలికలు True లేదా False ఇస్తాయి.' },
      { label: 'తుది ఫలితం', actionTag: 'serve_customer', narration: 'లెక్కించిన తుది సమాధానం వెంటనే తెరపై కనిపిస్తుంది.', subtitle: 'లెక్కింపు ఫలితం తెరపై కనిపిస్తుంది!' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'ప్రతి స్మార్ట్ యాప్ వెనుక ఉన్న గణిత మరియు తర్క శక్తి operators ద్వారానే వస్తుంది.', subtitle: 'సారాంశం: Operators గణితం మరియు తర్కాన్ని నడిపిస్తాయి.' },
    ],
    hi: [
      { label: 'स्मार्ट चेकआउट काउंटर', actionTag: 'customer_enter', narration: 'हमारे 3D स्मार्ट चेकआउट काउंटर में आपका स्वागत है, जहाँ गिनती और तुलना तुरंत होती है।', subtitle: '3D काउंटर पर सटीक गणना।' },
      { label: 'कुल जोड़ निकालना', actionTag: 'request_fruit', narration: 'सामान की कीमतें जोड़ने की तरह ही प्रोग्राम में operators क्रम से गणना करते हैं।', subtitle: 'Operators मानों की गणना और तुलना करते हैं।' },
      { label: 'इनपुट जोड़ना', actionTag: 'select_fruit', narration: 'दो मान गणना खंड में प्रवेश करते हैं ताकि उन्हें जोड़ा या जाँचा जा सके।', subtitle: 'दो इनपुट गणना के लिए तैयार हैं।' },
      { label: 'करीबी मूल्यांकन', actionTag: 'activate_machine', narration: 'पास से देखें, गणित के नियमों के अनुसार ही गुणा और जोड़ बिल्कुल सही क्रम में होते हैं।', subtitle: 'सही क्रम हमेशा सटीक उत्तर देता है।' },
      { label: 'कोड का गणित', actionTag: 'blend_juice', narration: 'दाईं ओर कोड देखें। छोटे चिह्न ही एक लाइन में पूरा गणित हल कर देते हैं।', subtitle: 'छोटे चिह्न सटीक गणना करते हैं।' },
      { label: 'तुलना की जाँच', actionTag: 'blend_juice', narration: 'तुलना करने वाले चिह्न साफ़ तौर पर सही या गलत का उत्तर देते हैं।', subtitle: 'तुलना से True या False परिणाम मिलता है।' },
      { label: 'अंतिम गणना', actionTag: 'serve_customer', narration: 'गणना का अंतिम परिणाम तुरंत स्क्रीन पर प्रदर्शित हो जाता है।', subtitle: 'अंतिम परिणाम स्क्रीन पर आ गया है!' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'operators हर स्मार्ट एप्लिकेशन के पीछे काम करने वाला गणित और तर्क इंजन हैं।', subtitle: 'सारांश: Operators गणना और तर्क की शक्ति देते हैं।' },
    ],
  },
  bank_vault: {
    en: [
      { label: 'High-Security Vault', actionTag: 'customer_enter', narration: 'Welcome to our 3D security vault, built to protect sensitive data and handle unexpected faults safely.', subtitle: '3D security vault protecting critical data.' },
      { label: 'Guarding Access', actionTag: 'request_fruit', narration: 'Only authorized methods or safe transactions are allowed past the steel vault door.', subtitle: 'Controlled access prevents accidental damage.' },
      { label: 'Checking Safety Rules', actionTag: 'select_fruit', narration: 'Before opening the lock, the guard verifies every safety rule and boundary condition.', subtitle: 'Safety checks run before critical actions.' },
      { label: 'Vault Lock Close-Up', actionTag: 'activate_machine', narration: 'Up close, the heavy golden lock turns smoothly only when valid permissions or inputs are provided.', subtitle: 'Valid checks unlock the mechanism safely.' },
      { label: 'Code Protection', actionTag: 'blend_juice', narration: 'Look at the code panel. Structured blocks catch errors gracefully instead of letting the app crash.', subtitle: 'Graceful protection stops sudden crashes.' },
      { label: 'Safe Fallback', actionTag: 'blend_juice', narration: 'Even if something unexpected happens, the vault rolls back safely and keeps all data intact.', subtitle: 'Fallback handlers keep data safe.' },
      { label: 'Verified Output', actionTag: 'serve_customer', narration: 'The protected operation succeeds and outputs a clean, verified confirmation.', subtitle: 'Protected action completed safely!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Encapsulation, exception handling, and transactions keep real-world software dependable and secure.', subtitle: 'Summary: Safety mechanisms protect real software.' },
    ],
    kn: [
      { label: 'ಭದ್ರತಾ ವಾಲ್ಟ್', actionTag: 'customer_enter', narration: 'ಪ್ರಮುಖ ಡೇಟಾವನ್ನು ರಕ್ಷಿಸಲು ಮತ್ತು ಅನಿರೀಕ್ಷಿತ ದೋಷಗಳನ್ನು ತಡೆಯಲು ನಿರ್ಮಿಸಿದ ನಮ್ಮ 3D ಭದ್ರತಾ ವಾಲ್ಟ್‌ಗೆ ಸ್ವಾಗತ.', subtitle: 'ಡೇಟಾ ರಕ್ಷಿಸುವ 3D ಭದ್ರತಾ ವಾಲ್ಟ್.' },
      { label: 'ಸುರಕ್ಷಿತ ಪ್ರವೇಶ', actionTag: 'request_fruit', narration: 'ಕೇವಲ ಅನುಮತಿ ಇರುವ ಕ್ರಿಯೆಗಳಿಗೆ ಮಾತ್ರ ಈ ಭದ್ರತಾ ಬಾಗಿಲಿನ ಒಳಗೆ ಪ್ರವೇಶ ನೀಡಲಾಗುತ್ತದೆ.', subtitle: 'ನಿಯಂತ್ರಿತ ಪ್ರವೇಶ ದೋಷಗಳನ್ನು ತಡೆಯುತ್ತದೆ.' },
      { label: 'ನಿಯಮಗಳ ಪರಿಶೀಲನೆ', actionTag: 'select_fruit', narration: 'ಬೀಗ ತೆರೆಯುವ ಮೊದಲು ಕಾವಲುಗಾರ ಎಲ್ಲಾ ಸುರಕ್ಷತಾ ನಿಯಮಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸುತ್ತಾನೆ.', subtitle: 'ಮುಖ್ಯ ಕ್ರಿಯೆಗೂ ಮುನ್ನ ಸುರಕ್ಷತಾ ತಪಾಸಣೆ.' },
      { label: 'ವಾಲ್ಟ್ ಬೀಗದ ಕ್ಲೋಸ್-ಅಪ್', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿ, ಸರಿಯಾದ ಅನುಮತಿ ಸಿಕ್ಕಾಗ ಮಾತ್ರ ಚಿನ್ನದ ಬೀಗ ಸುಗಮವಾಗಿ ತಿರುಗುತ್ತದೆ.', subtitle: 'ಸರಿಯಾದ ಪರಿಶೀಲನೆಯಿಂದ ಸುರಕ್ಷಿತವಾಗಿ ತೆರೆಯುತ್ತದೆ.' },
      { label: 'ಕೋಡ್ ರಕ್ಷಣೆ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೋಡ್ ಗಮನಿಸಿ. ಅನಿರೀಕ್ಷಿತ ದೋಷ ಬಂದರೂ ಪ್ರೋಗ್ರಾಂ ಕ್ರ್ಯಾಶ್ ಆಗದಂತೆ ತಡೆಯುತ್ತದೆ.', subtitle: 'ಸುರಕ್ಷಿತ ಕೋಡ್ ಪ್ರೋಗ್ರಾಂ ಕ್ರ್ಯಾಶ್ ತಡೆಯುತ್ತದೆ.' },
      { label: 'ಸುರಕ್ಷಿತ ಮರುಸ್ಥಿತಿ', actionTag: 'blend_juice', narration: 'ಯಾವುದೇ ತೊಂದರೆ ಎದುರಾದರೂ ಡೇಟಾ ಹಾಳಾಗದಂತೆ ವ್ಯವಸ್ಥೆ ಸುರಕ್ಷಿತವಾಗಿ ನಿಭಾಯಿಸುತ್ತದೆ.', subtitle: 'ತೊಂದರೆ ಬಂದರೂ ಡೇಟಾ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.' },
      { label: 'ದೃಢೀಕೃತ ಔಟ್‌ಪುಟ್', actionTag: 'serve_customer', narration: 'ರಕ್ಷಿತ ಕಾರ್ಯವು ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡು ಸ್ಪಷ್ಟವಾದ ಫಲಿತಾಂಶವನ್ನು ನೀಡುತ್ತದೆ.', subtitle: 'ರಕ್ಷಿತ ಕಾರ್ಯ ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ!' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'encapsulation, exception handling ಮತ್ತು transactions ಸಾಫ್ಟ್‌ವೇರ್ ಅನ್ನು ವಿಶ್ವಾಸಾರ್ಹವಾಗಿಡುತ್ತವೆ.', subtitle: 'ಸಾರಾಂಶ: ಭದ್ರತಾ ನಿಯಮಗಳು ಸಾಫ್ಟ್‌ವೇರ್ ಅನ್ನು ರಕ್ಷಿಸುತ್ತವೆ.' },
    ],
    te: [
      { label: 'సెక్యూరిటీ వాల్ట్', actionTag: 'customer_enter', narration: 'ముఖ్యమైన డేటాను రక్షించడానికి మరియు ఊహించని లోపాలను ఆపడానికి నిర్మించిన మన 3D సెక్యూరిటీ వాల్ట్‌కు స్వాగతం.', subtitle: 'డేటాను రక్షించే 3D సెక్యూరిటీ వాల్ట్.' },
      { label: 'నియంత్రిత ప్రవేశం', actionTag: 'request_fruit', narration: 'అనుమతి ఉన్న సురక్షిత పనులకు మాత్రమే ఈ వాల్ట్ లోపలికి అనుమతి లభిస్తుంది.', subtitle: 'నియంత్రిత ప్రవేశం నష్టాన్ని ఆపుతుంది.' },
      { label: 'భద్రతా నియమాల తనిఖీ', actionTag: 'select_fruit', narration: 'తాళం తెరిచే ముందు గార్డు ప్రతి భద్రతా నియమాన్ని క్షుణ్ణంగా తనిఖీ చేస్తాడు.', subtitle: 'ప్రధాన పని ముందు భద్రతా తనిఖీ జరుగుతుంది.' },
      { label: 'వాల్ట్ తాళం క్లోజ్-అప్', actionTag: 'activate_machine', narration: 'దగ్గరగా చూడండి, సరైన అనుమతి ఉన్నప్పుడు మాత్రమే బంగారు తాళం సురక్షితంగా తిరుగుతుంది.', subtitle: 'సరైన తనిఖీతోనే తాళం తెరుచుకుంటుంది.' },
      { label: 'కోడ్ రక్షణ', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కోడ్ చూడండి. ఏదైనా లోపం వచ్చినా ప్రోగ్రామ్ ఆగిపోకుండా ఇది కాపాడుతుంది.', subtitle: 'సురక్షిత కోడ్ ప్రోగ్రామ్ క్రాష్ కాకుండా ఆపుతుంది.' },
      { label: 'సురక్షిత బ్యాకప్', actionTag: 'blend_juice', narration: 'ఏదైనా సమస్య వచ్చినా డేటా పాడవకుండా సిస్టమ్ సురక్షితంగా వెనక్కి తిరుగుతుంది.', subtitle: 'సమస్య వచ్చినా డేటా సురక్షితంగా ఉంటుంది.' },
      { label: 'ధృవీకరించిన ఫలితం', actionTag: 'serve_customer', narration: 'రక్షిత ప్రక్రియ విజయవంతంగా పూర్తయి స్పష్టమైన అవుట్‌పుట్‌ను చూపిస్తుంది.', subtitle: 'రక్షిత పని సురక్షితంగా పూర్తయింది!' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'encapsulation, exception handling మరియు transactions సాఫ్ట్‌వేర్‌ను నమ్మకమైనవిగా ఉంచుతాయి.', subtitle: 'సారాంశం: భద్రతా నియమాలు సాఫ్ట్‌వేర్‌ను కాపాడతాయి.' },
    ],
    hi: [
      { label: 'हाई-सिक्योरिटी वॉल्ट', actionTag: 'customer_enter', narration: 'हमारे 3D सिक्योरिटी वॉल्ट में आपका स्वागत है, जिसे संवेदनशील डेटा को सुरक्षित रखने के लिए बनाया गया है।', subtitle: 'डेटा की रक्षा करता 3D सिक्योरिटी वॉल्ट।' },
      { label: 'नियंत्रित प्रवेश', actionTag: 'request_fruit', narration: 'इस मज़बूत दरवाज़े के भीतर केवल मान्य और सुरक्षित प्रक्रियाओं को ही प्रवेश मिलता है।', subtitle: 'नियंत्रित प्रवेश नुकसान से बचाता है।' },
      { label: 'सुरक्षा नियमों की जाँच', actionTag: 'select_fruit', narration: 'ताला खोलने से पहले सुरक्षा रक्षक हर नियम और सीमा की पूरी तरह जाँच करता है।', subtitle: 'महत्वपूर्ण काम से पहले सुरक्षा जाँच होती है।' },
      { label: 'वॉल्ट लॉक का क्लोज़-अप', actionTag: 'activate_machine', narration: 'पास से देखें, सही अनुमति मिलने पर ही सुनहरा लॉक सुरक्षित तरीके से घूमता है।', subtitle: 'मान्य जाँच पर ही लॉक खुलता है।' },
      { label: 'कोड सुरक्षा', actionTag: 'blend_juice', narration: 'दाईं ओर कोड देखें। यह किसी अनपेक्षित त्रुटि आने पर भी प्रोग्राम को अचानक बंद होने से बचाता है।', subtitle: 'सुरक्षित कोड प्रोग्राम को क्रैश होने से रोकता है।' },
      { label: 'सुरक्षित वापसी', actionTag: 'blend_juice', narration: 'यदि कोई गड़बड़ी हो भी जाए, तो सिस्टम डेटा को सुरक्षित रखते हुए सही स्थिति में लौट आता है।', subtitle: 'गड़बड़ी होने पर भी डेटा सुरक्षित रहता है।' },
      { label: 'सत्यापित आउटपुट', actionTag: 'serve_customer', narration: 'सुरक्षित प्रक्रिया सफलतापूर्वक पूरी होती है और साफ़ परिणाम स्क्रीन पर आता है।', subtitle: 'सुरक्षित कार्य सफलतापूर्वक पूरा हुआ!' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'encapsulation, exception handling और transactions रियल-वर्ल्ड सॉफ़्टवेयर को भरोसेमंद बनाते हैं।', subtitle: 'सारांश: सुरक्षा नियम सॉफ़्टवेयर को मज़बूत रखते हैं।' },
    ],
  },
  blueprint_workshop: {
    en: [
      { label: 'Blueprint Design Studio', actionTag: 'customer_enter', narration: 'Welcome to our 3D blueprint workshop, where one master design creates many real working objects.', subtitle: 'One blueprint creates many working objects.' },
      { label: 'The Master Blueprint', actionTag: 'request_fruit', narration: 'A class or interface acts like a master blueprint, defining properties and shared behaviors once.', subtitle: 'A class is a reusable blueprint.' },
      { label: 'Building Objects', actionTag: 'select_fruit', narration: 'Using that blueprint, the workshop builds individual objects—each with its own unique state.', subtitle: 'Each object has its own properties.' },
      { label: 'Workshop Close-Up', actionTag: 'activate_machine', narration: 'Up close, we see how inheritance and polymorphism let specialized models reuse and extend core features.', subtitle: 'Specialized objects reuse shared designs.' },
      { label: 'Code Blueprint Link', actionTag: 'blend_juice', narration: 'Look at the code panel. Defining methods inside the blueprint keeps behavior tightly paired with data.', subtitle: 'Methods and data live cleanly together.' },
      { label: 'Customizing Behavior', actionTag: 'blend_juice', narration: 'Child objects can override or decorate behavior while keeping the same clean interface.', subtitle: 'Objects can customize shared behaviors.' },
      { label: 'Working Prototype', actionTag: 'serve_customer', narration: 'The newly created object runs its method and produces the expected result on screen.', subtitle: 'Created object runs cleanly!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Object-oriented design helps you model real-world systems cleanly and scale large projects easily.', subtitle: 'Summary: Blueprints and objects model the real world.' },
    ],
    kn: [
      { label: 'ಬ್ಲೂಪ್ರಿಂಟ್ ವರ್ಕ್‌ಶಾಪ್', actionTag: 'customer_enter', narration: 'ಒಂದೇ ಮುಖ್ಯ ವಿನ್ಯಾಸದಿಂದ ಅನೇಕ ವಸ್ತುಗಳನ್ನು ನಿರ್ಮಿಸುವ ನಮ್ಮ 3D ಬ್ಲೂಪ್ರಿಂಟ್ ವರ್ಕ್‌ಶಾಪ್‌ಗೆ ಸ್ವಾಗತ.', subtitle: 'ಒಂದೇ ಬ್ಲೂಪ್ರಿಂಟ್‌ನಿಂದ ಅನೇಕ ವಸ್ತುಗಳ ನಿರ್ಮಾಣ.' },
      { label: 'ಮುಖ್ಯ ಬ್ಲೂಪ್ರಿಂಟ್', actionTag: 'request_fruit', narration: 'class ಎಂಬುದು ಒಂದು ಮುಖ್ಯ ನಕ್ಷೆಯಂತೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ; ಅದು ಗುಣಲಕ್ಷಣಗಳು ಮತ್ತು ಕೆಲಸಗಳನ್ನು ಒಮ್ಮೆಯೇ ನಿರ್ಧರಿಸುತ್ತದೆ.', subtitle: 'Class ಎಂದರೆ ಮರುಬಳಕೆ ಮಾಡಬಹುದಾದ ನಕ್ಷೆ.' },
      { label: 'ವಸ್ತುಗಳ ನಿರ್ಮಾಣ', actionTag: 'select_fruit', narration: 'ಆ ನಕ್ಷೆಯನ್ನು ಬಳಸಿ ವರ್ಕ್‌ಶಾಪ್‌ನಲ್ಲಿ ಪ್ರತ್ಯೇಕ ವಸ್ತುಗಳನ್ನು ನಿರ್ಮಿಸಲಾಗುತ್ತದೆ.', subtitle: 'ಪ್ರತಿ ವಸ್ತುವಿಗೂ ತನ್ನದೇ ಆದ ಗುಣಗಳಿರುತ್ತವೆ.' },
      { label: 'ಹತ್ತಿರದ ನೋಟ', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿ, inheritance ಮತ್ತು polymorphism ಹೇಗೆ ಹಳೆಯ ವಿನ್ಯಾಸದ ಗುಣಗಳನ್ನು ಹೊಸ ಮಾದರಿಗಳಿಗೆ ನೀಡುತ್ತವೆ.', subtitle: 'ಹೊಸ ಮಾದರಿಗಳು ಹಳೆಯ ಗುಣಗಳನ್ನು ಬಳಸಿಕೊಳ್ಳುತ್ತವೆ.' },
      { label: 'ಕೋಡ್ ಸಂಪರ್ಕ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೋಡ್ ಗಮನಿಸಿ. ಡೇಟಾ ಮತ್ತು ಕೆಲಸಗಳು ಒಂದೇ ವರ್ಗದ ಒಳಗೆ ಅಚ್ಚುಕಟ್ಟಾಗಿ ಸೇರಿರುತ್ತವೆ.', subtitle: 'ಡೇಟಾ ಮತ್ತು ಮೆಥಡ್‌ಗಳು ಒಟ್ಟಾಗಿರುತ್ತವೆ.' },
      { label: 'ವಿಶೇಷ ಬದಲಾವಣೆ', actionTag: 'blend_juice', narration: 'ಹೊಸ ವಸ್ತುಗಳು ಮೂಲ ವಿನ್ಯಾಸವನ್ನು ಉಳಿಸಿಕೊಂಡೇ ತಮಗೆ ಬೇಕಾದಂತೆ ವರ್ತನೆಯನ್ನು ಬದಲಿಸಿಕೊಳ್ಳಬಹುದು.', subtitle: 'ಅಗತ್ಯಕ್ಕೆ ತಕ್ಕಂತೆ ವರ್ತನೆಯನ್ನು ಬದಲಿಸಬಹುದು.' },
      { label: 'ಕಾರ್ಯರೂಪದ ಫಲಿತಾಂಶ', actionTag: 'serve_customer', narration: 'ನಿರ್ಮಿಸಿದ ವಸ್ತುವು ತನ್ನ ಕೆಲಸವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ ಪರದೆಯ ಮೇಲೆ ಸರಿಯಾದ ಔಟ್‌ಪುಟ್ ನೀಡುತ್ತದೆ.', subtitle: 'ನಿರ್ಮಿಸಿದ ವಸ್ತು ಯಶಸ್ವಿಯಾಗಿ ರನ್ ಆಗಿದೆ!' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'object-oriented ವಿನ್ಯಾಸವು ನಿಜ ಜೀವನದ ವ್ಯವಸ್ಥೆಗಳನ್ನು ದೊಡ್ಡ ಪ್ರಾಜೆಕ್ಟ್‌ಗಳಲ್ಲಿ ಸುಲಭವಾಗಿ ನಿರ್ಮಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.', subtitle: 'ಸಾರಾಂಶ: Blueprints ನಿಜ ಜೀವನದ ವಸ್ತುಗಳನ್ನು ರೂಪಿಸುತ್ತವೆ.' },
    ],
    te: [
      { label: 'బ్లూప్రింట్ వర్క్‌షాప్', actionTag: 'customer_enter', narration: 'ఒకే ప్రధాన డిజైన్ నుండి ఎన్నో వస్తువులను తయారు చేసే మన 3D బ్లూప్రింట్ వర్క్‌షాప్‌కు స్వాగతం.', subtitle: 'ఒకే బ్లూప్రింట్ నుండి ఎన్నో వస్తువులు.' },
      { label: 'ప్రధాన బ్లూప్రింట్', actionTag: 'request_fruit', narration: 'ఒక class లేదా interface మాస్టర్ బ్లూప్రింట్ లాగా పనిచేస్తూ లక్షణాలను ఒకేసారి నిర్వచిస్తుంది.', subtitle: 'Class అనేది తిరిగి వాడుకునే బ్లూప్రింట్.' },
      { label: 'ఆబ్జెక్ట్‌ల తయారీ', actionTag: 'select_fruit', narration: 'ఆ బ్లూప్రింట్ ఆధారంగా వేర్వేరు ప్రత్యేకమైన ఆబ్జెక్ట్‌లను సులభంగా నిర్మిస్తాము.', subtitle: 'ప్రతి ఆబ్జెక్ట్‌కు దాని స్వంత విలువలు ఉంటాయి.' },
      { label: 'దగ్గరి పరిశీలన', actionTag: 'activate_machine', narration: 'దగ్గరగా చూస్తే inheritance మరియు polymorphism ద్వారా కొత్త ఆబ్జెక్ట్‌లు పాత లక్షణాలను ఎలా పొందుతాయో కనిపిస్తుంది.', subtitle: 'కొత్త మోడల్స్ పాత డిజైన్‌ను వాడుకుంటాయి.' },
      { label: 'కోడ్ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కోడ్ చూడండి. డేటా మరియు పద్ధతులు ఒకే బ్లూప్రింట్‌లో చక్కగా ఉంటాయి.', subtitle: 'డేటా మరియు మెథడ్స్ కలిసి ఉంటాయి.' },
      { label: 'ప్రత్యేక మార్పులు', actionTag: 'blend_juice', narration: 'అవసరాన్ని బట్టి కొత్త ఆబ్జెక్ట్‌లు తమ ప్రవర్తనను సులభంగా మార్చుకోగలవు.', subtitle: 'ప్రవర్తనను అవసరానికి తగినట్లు మార్చవచ్చు.' },
      { label: 'పనిచేసే ఫలితం', actionTag: 'serve_customer', narration: 'తయారైన ఆబ్జెక్ట్ తన మెథడ్‌ను రన్ చేసి తెరపై సరైన అవుట్‌పుట్‌ను ఇస్తుంది.', subtitle: 'ఆబ్జెక్ట్ విజయవంతంగా పనిచేసింది!' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'object-oriented డిజైన్ పెద్ద ప్రాజెక్ట్‌లను క్రమపద్ధతిలో నిర్మించడానికి ఎంతో సహాయపడుతుంది.', subtitle: 'సారాంశం: Blueprints నిజ జీవిత వస్తువులను రూపొందిస్తాయి.' },
    ],
    hi: [
      { label: 'ब्लूप्रिंट डिज़ाइन स्टूडियो', actionTag: 'customer_enter', narration: 'हमारे 3D ब्लूप्रिंट वर्कशॉप में आपका स्वागत है, जहाँ एक मुख्य डिज़ाइन से कई असली ऑब्जेक्ट तैयार होते हैं।', subtitle: 'एक ब्लूप्रिंट से कई ऑब्जेक्ट बनते हैं।' },
      { label: 'मास्टर ब्लूप्रिंट', actionTag: 'request_fruit', narration: 'एक class मास्टर ब्लूप्रिंट की तरह होती है, जो गुणों और व्यवहार को एक ही बार में तय कर देती है।', subtitle: 'Class एक दोबारा उपयोग होने वाला ब्लूप्रिंट है।' },
      { label: 'ऑब्जेक्ट बनाना', actionTag: 'select_fruit', narration: 'इसी ब्लूप्रिंट की मदद से अलग-अलग विशेषताओं वाले नए ऑब्जेक्ट बनाए जाते हैं।', subtitle: 'हर ऑब्जेक्ट के अपने अलग गुण होते हैं।' },
      { label: 'करीबी निरीक्षण', actionTag: 'activate_machine', narration: 'पास से देखने पर दिखता है कि inheritance और polymorphism कैसे पुराने गुणों को नए मॉडल में जोड़ते हैं।', subtitle: 'नए मॉडल साझा डिज़ाइन का उपयोग करते हैं।' },
      { label: 'कोड का तालमेल', actionTag: 'blend_juice', narration: 'दाईं ओर कोड देखें। डेटा और मेथड्स एक ही ढाँचे में साफ़-सुथरे जुड़े रहते हैं।', subtitle: 'डेटा और मेथड्स एक साथ व्यवस्थित रहते हैं।' },
      { label: 'व्यवहार बदलना', actionTag: 'blend_juice', narration: 'ज़रूरत पड़ने पर नए ऑब्जेक्ट मुख्य ढाँचे को बनाए रखते हुए अपना व्यवहार बदल भी सकते हैं।', subtitle: 'साझा व्यवहार को ज़रूरत के अनुसार बदलें।' },
      { label: 'सफल परिणाम', actionTag: 'serve_customer', narration: 'तैयार किया गया ऑब्जेक्ट अपना काम पूरा करके स्क्रीन पर सही आउटपुट दिखाता है।', subtitle: 'नया ऑब्जेक्ट सफलतापूर्वक चल गया!' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'object-oriented डिज़ाइन वास्तविक दुनिया की प्रणालियों को बड़े प्रोजेक्ट में आसानी से बनाने में मदद करता है।', subtitle: 'सारांश: Blueprints और objects असली दुनिया का मॉडल बनाते हैं।' },
    ],
  },
  bridge_network: {
    en: [
      { label: 'Connected Data Hub', actionTag: 'customer_enter', narration: 'Welcome to our 3D connected data hub, where separate tables and modules link together like bridges.', subtitle: '3D data hub linking separate sources.' },
      { label: 'Bridging Two Worlds', actionTag: 'request_fruit', narration: 'Information often lives in multiple places. Joining them cleanly gives us the complete picture.', subtitle: 'Connecting matching records across tables.' },
      { label: 'Matching Keys', actionTag: 'select_fruit', narration: 'The system finds matching IDs or shared keys across both sides of the bridge.', subtitle: 'Matching keys align related records.' },
      { label: 'Connection Close-Up', actionTag: 'activate_machine', narration: 'Up close, only matching pairs cross the bridge cleanly, leaving no broken links behind.', subtitle: 'Clean joins align related data accurately.' },
      { label: 'Query & Logic Link', actionTag: 'blend_juice', narration: 'Look at the code panel. Combining joins, subqueries, or indexes retrieves complex insights rapidly.', subtitle: 'Combined queries unlock deep insights.' },
      { label: 'Performance Optimization', actionTag: 'blend_juice', narration: 'Smart indexing and structured execution ensure even massive datasets respond in milliseconds.', subtitle: 'Indexes speed up complex lookups.' },
      { label: 'Combined Output', actionTag: 'serve_customer', narration: 'The unified result appears clearly on the screen with all connected details aligned.', subtitle: 'Unified connected output is ready!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', narration: 'Connecting and optimizing data sources is the secret behind fast, intelligent real-world databases.', subtitle: 'Summary: Connected data powers real applications.' },
    ],
    kn: [
      { label: 'ಸಂಪರ್ಕಿತ ಡೇಟಾ ಕೇಂದ್ರ', actionTag: 'customer_enter', narration: 'ಪ್ರತ್ಯೇಕ ಟೇಬಲ್‌ಗಳು ಮತ್ತು ಮಾಡ್ಯೂಲ್‌ಗಳು ಸೇತುವೆಯಂತೆ ಒಂದಾಗುವ ನಮ್ಮ 3D ಡೇಟಾ ಕೇಂದ್ರಕ್ಕೆ ಸ್ವಾಗತ.', subtitle: 'ಪ್ರತ್ಯೇಕ ಡೇಟಾ ಮೂಲಗಳನ್ನು ಸೇರಿಸುವ 3D ಕೇಂದ್ರ.' },
      { label: 'ಎರಡು ಭಾಗಗಳ ಜೋಡಣೆ', actionTag: 'request_fruit', narration: 'ಮಾಹಿತಿ ಬೇರೆ ಬೇರೆ ಕಡೆ ಹಂಚಿಹೋಗಿದ್ದಾಗ, ಅವುಗಳನ್ನು ಸೇರಿಸುವುದರಿಂದ ಸಂಪೂರ್ಣ ಚಿತ್ರಣ ಸಿಗುತ್ತದೆ.', subtitle: 'ಬೇರೆ ಟೇಬಲ್‌ಗಳ ದಾಖಲೆಗಳನ್ನು ಸೇರಿಸುವುದು.' },
      { label: 'ಹೊಂದಾಣಿಕೆ ಕೀಗಳು', actionTag: 'select_fruit', narration: 'ಸೇತುವೆಯ ಎರಡೂ ಬದಿಗಳಲ್ಲಿರುವ ಒಂದೇ ರೀತಿಯ ಕೀ ಅಥವಾ ಐಡಿಗಳನ್ನು ವ್ಯವಸ್ಥೆ ಗುರುತಿಸುತ್ತದೆ.', subtitle: 'ಒಂದೇ ರೀತಿಯ ಕೀಗಳು ದಾಖಲೆಗಳನ್ನು ಸೇರಿಸುತ್ತವೆ.' },
      { label: 'ಹತ್ತಿರದ ನೋಟ', actionTag: 'activate_machine', narration: 'ಹತ್ತಿರದಿಂದ ನೋಡಿ, ಹೊಂದಿಕೆಯಾಗುವ ದಾಖಲೆಗಳು ಮಾತ್ರ ಸೇತುವೆಯನ್ನು ದಾಟಿ ನಿಖರವಾಗಿ ಸೇರುತ್ತವೆ.', subtitle: 'ಸರಿಯಾದ ಜೋಡಣೆ ನಿಖರ ಫಲಿತಾಂಶ ನೀಡುತ್ತದೆ.' },
      { label: 'ಕ್ವೆರಿ ಸಂಪರ್ಕ', actionTag: 'blend_juice', narration: 'ಬಲಭಾಗದ ಕೋಡ್ ಗಮನಿಸಿ. joins ಮತ್ತು subqueries ದೊಡ್ಡ ಪ್ರಶ್ನೆಗಳಿಗೆ ವೇಗವಾಗಿ ಉತ್ತರ ತರುತ್ತವೆ.', subtitle: 'ಸಂಯೋಜಿತ ಕ್ವೆರಿಗಳು ಆಳವಾದ ಮಾಹಿತಿ ನೀಡುತ್ತವೆ.' },
      { label: 'ವೇಗದ ಸುಧಾರಣೆ', actionTag: 'blend_juice', narration: 'ಸರಿಯಾದ indexing ಬಳಸುವುದರಿಂದ ದೊಡ್ಡ ಡೇಟಾಬೇಸ್‌ಗಳು ಕೂಡ ಕ್ಷಣಾರ್ಧದಲ್ಲಿ ಉತ್ತರ ನೀಡುತ್ತವೆ.', subtitle: 'Indexes ಹುಡುಕಾಟವನ್ನು ಅತ್ಯಂತ ವೇಗವಾಗಿಸುತ್ತವೆ.' },
      { label: 'ಒಟ್ಟುಗೂಡಿದ ಔಟ್‌ಪುಟ್', actionTag: 'serve_customer', narration: 'ಎಲ್ಲಾ ಸಂಪರ್ಕಿತ ವಿವರಗಳು ಒಂದೇ ಟೇಬಲ್ ರೂಪದಲ್ಲಿ ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುತ್ತವೆ.', subtitle: 'ಒಟ್ಟುಗೂಡಿದ ಔಟ್‌ಪುಟ್ ಸಿದ್ಧವಾಗಿದೆ!' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', narration: 'ಡೇಟಾವನ್ನು ಸರಿಯಾಗಿ ಜೋಡಿಸುವುದು ಮತ್ತು ವೇಗಗೊಳಿಸುವುದು ಉತ್ತಮ ಡೇಟಾಬೇಸ್‌ಗಳ ಗುಟ್ಟಾಗಿದೆ.', subtitle: 'ಸಾರಾಂಶ: ಸಂಪರ್ಕಿತ ಡೇಟಾ ಅಪ್ಲಿಕೇಶನ್‌ಗಳಿಗೆ ಶಕ್ತಿ ನೀಡುತ್ತದೆ.' },
    ],
    te: [
      { label: 'కనెక్టెడ్ డేటా హబ్', actionTag: 'customer_enter', narration: 'వేర్వేరు టేబుల్స్ మరియు మాడ్యూల్స్ ఒక వంతెనలా కలిసే మన 3D డేటా హబ్‌కు స్వాగతం.', subtitle: 'వేర్వేరు డేటాను కలిపే 3D హబ్.' },
      { label: 'రెండు భాగాలను కలపడం', actionTag: 'request_fruit', narration: 'సమాచారం వేర్వేరు చోట్ల ఉన్నప్పుడు, వాటిని కలపడం ద్వారా పూర్తి వివరాలు తెలుస్తాయి.', subtitle: 'వేర్వేరు టేబుల్స్ నుండి రికార్డులను కలపడం.' },
      { label: 'సరిపోయే కీలు', actionTag: 'select_fruit', narration: 'వంతెనకు రెండు వైపులా ఉన్న ఒకే రకమైన ఐడీలు లేదా కీలను సిస్టమ్ గుర్తిస్తుంది.', subtitle: 'సరిపోయే కీలు రికార్డులను జతచేస్తాయి.' },
      { label: 'దగ్గరి పరిశీలన', actionTag: 'activate_machine', narration: 'దగ్గరగా చూస్తే సరిపోయిన రికార్డులు మాత్రమే వంతెన దాటి ఖచ్చితంగా కలుస్తాయి.', subtitle: 'సరైన జాయిన్స్ ఖచ్చితమైన డేటాను ఇస్తాయి.' },
      { label: 'కోడ్ & క్వెరీ అనుసంధానం', actionTag: 'blend_juice', narration: 'కుడి వైపున ఉన్న కోడ్ చూడండి. joins మరియు subqueries క్లిష్టమైన ప్రశ్నలకు వేగంగా సమాధానం ఇస్తాయి.', subtitle: 'కలిపిన క్వెరీలు లోతైన సమాచారాన్ని తెస్తాయి.' },
      { label: 'వేగం పెంపు', actionTag: 'blend_juice', narration: 'స్మార్ట్ indexing వాడటం వల్ల భారీ డేటాబేస్‌లు కూడా మిల్లీసెకన్లలో స్పందిస్తాయి.', subtitle: 'Indexes పెద్ద డేటా శోధనను వేగవంతం చేస్తాయి.' },
      { label: 'కలిపిన అవుట్‌పుట్', actionTag: 'serve_customer', narration: 'అన్ని జతచేసిన వివరాలు ఒకే స్పష్టమైన ఫలితంగా తెరపై కనిపిస్తాయి.', subtitle: 'కలిపిన అవుట్‌పుట్ సిద్ధంగా ఉంది!' },
      { label: 'సారాంశం', actionTag: 'serve_customer', narration: 'డేటాను సరిగ్గా అనుసంధానించడం మరియు వేగవంతం చేయడం ఆధునిక డేటాబేస్‌ల ప్రధాన బలం.', subtitle: 'సారాంశం: కనెక్టెడ్ డేటా శక్తివంతమైన యాప్స్‌ను నడిపిస్తుంది.' },
    ],
    hi: [
      { label: 'कनेक्टेड डेटा हब', actionTag: 'customer_enter', narration: 'हमारे 3D डेटा हब में आपका स्वागत है, जहाँ अलग-अलग टेबल्स और मॉड्यूल एक पुल की तरह जुड़ते हैं।', subtitle: 'अलग-अलग डेटा को जोड़ने वाला 3D हब।' },
      { label: 'दो स्रोतों को जोड़ना', actionTag: 'request_fruit', narration: 'जब जानकारी अलग-अलग जगह बंटी हो, तो उन्हें जोड़ने से पूरी तस्वीर साफ़ हो जाती है।', subtitle: 'अलग टेबल्स के रिकॉर्ड को जोड़ना।' },
      { label: 'मिलती हुई कीज़', actionTag: 'select_fruit', narration: 'सिस्टम पुल के दोनों तरफ मौजूद समान आईडी या कीज़ को तुरंत पहचान लेता है।', subtitle: 'समान कीज़ संबंधित रिकॉर्ड को मिलाती हैं।' },
      { label: 'करीबी जुड़ाव', actionTag: 'activate_machine', narration: 'पास से देखें, केवल मेल खाने वाले रिकॉर्ड ही पुल पार करके सटीक रूप से जुड़ते हैं।', subtitle: 'सही joins सटीक डेटा मिलाते हैं।' },
      { label: 'क्वेरी और लॉजिक', actionTag: 'blend_juice', narration: 'दाईं ओर कोड देखें। joins और subqueries मिलकर जटिल सवालों के जवाब तेज़ी से निकालते हैं।', subtitle: 'संयुक्त क्वेरीज़ गहरी जानकारी लाती हैं।' },
      { label: 'गति में सुधार', actionTag: 'blend_juice', narration: 'स्मार्ट indexing के कारण बड़े से बड़ा डेटाबेस भी पलक झपकते ही उत्तर दे देता है।', subtitle: 'Indexes डेटा खोज को बहुत तेज़ बनाते हैं।' },
      { label: 'संयुक्त आउटपुट', actionTag: 'serve_customer', narration: 'सभी जुड़े हुए विवरण एक साफ़ और व्यवस्थित परिणाम के रूप में स्क्रीन पर आ जाते हैं।', subtitle: 'संयुक्त आउटपुट स्क्रीन पर तैयार है!' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', narration: 'डेटा को सही ढंग से जोड़ना और ऑप्टिमाइज़ करना ही तेज़, स्मार्ट डेटाबेस की असली ताकत है।', subtitle: 'सारांश: जुड़ा हुआ डेटा स्मार्ट ऐप्स को शक्ति देता है।' },
    ],
  },
};

const TOPIC_SPECIFIC_STORIES: Record<string, Record<LangCode, SceneStoryStepTemplate[]>> = {
  'java-features': {
    en: [
      { label: 'One Code, Three Devices', actionTag: 'customer_enter', pillText: 'Write Once, Run Anywhere 💻📱☁️', narration: 'Look at this tech hub! A single Java program can run on a laptop, a cloud server, and a smartphone without rewriting it.', subtitle: 'Java runs on Laptop, Server, and Mobile!' },
      { label: 'Platform Independence', actionTag: 'request_fruit', pillText: 'Bytecode (.class) ⚡', narration: 'Java compiles your code into universal bytecode, so any operating system with a JVM understands it.', subtitle: 'Universal bytecode works on any OS.' },
      { label: 'Object-Oriented Design', actionTag: 'select_fruit', pillText: 'Clean Objects & Classes 🧱', narration: 'Everything in Java is organized into clean objects and classes, making large apps easy to build.', subtitle: 'Objects keep big Java apps modular.' },
      { label: 'Built-In Security', actionTag: 'activate_machine', pillText: 'Secure Sandbox 🛡️', narration: 'Java protects memory automatically and checks code before running, keeping applications safe and reliable.', subtitle: 'Automatic memory & security checks.' },
      { label: 'Simple & Familiar Syntax', actionTag: 'blend_juice', pillText: 'System.out.println(...) ⌨️', narration: 'Look at the code card. Clear structure and strong typing catch mistakes early before your program runs.', subtitle: 'Strong typing catches errors early.' },
      { label: 'Multithreaded Power', actionTag: 'blend_juice', pillText: 'Fast Multitasking 🚀', narration: 'Java can handle many tasks at the same time smoothly, which is why banks and games rely on it.', subtitle: 'Multithreading powers fast apps.' },
      { label: 'Output on Every Screen', actionTag: 'serve_customer', pillText: 'Robust + Secure + Portable! ✓', narration: 'The program runs cleanly and prints Robust + Secure + Portable across every device.', subtitle: 'Output: Robust + Secure + Portable!' },
      { label: 'Key Takeaway', actionTag: 'serve_customer', pillText: 'Java: Write Once, Run Anywhere ✓', narration: 'Simple, secure, object-oriented, and portable—those features make Java a top language worldwide.', subtitle: 'Summary: Java is portable, secure, and object-oriented.' },
    ],
    kn: [
      { label: 'ಒಂದೇ ಕೋಡ್, ಮೂರು ಸಾಧನಗಳು', actionTag: 'customer_enter', pillText: 'Write Once, Run Anywhere 💻📱☁️', narration: 'ಈ ಟೆಕ್ ಹಬ್ ನೋಡಿ! ಒಂದೇ Java ಪ್ರೋಗ್ರಾಂ ಲ್ಯಾಪ್‌ಟಾಪ್, ಸರ್ವರ್ ಮತ್ತು ಫೋನ್ ಎಲ್ಲದರಲ್ಲೂ ಚಲಿಸುತ್ತದೆ.', subtitle: 'Java ಲ್ಯಾಪ್‌ಟಾಪ್, ಸರ್ವರ್ ಮತ್ತು ಮೊಬೈಲ್‌ನಲ್ಲಿ ರನ್ ಆಗುತ್ತದೆ!' },
      { label: 'ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸ್ವಾತಂತ್ರ್ಯ', actionTag: 'request_fruit', pillText: 'Bytecode (.class) ⚡', narration: 'Java ಕೋಡ್ ಯುನಿವರ್ಸಲ್ ಬೈಟ್‌ಕೋಡ್ ಆಗಿ ಬದಲಾಗುತ್ತದೆ, ಆದ್ದರಿಂದ ಯಾವುದೇ ಕಂಪ್ಯೂಟರ್‌ನಲ್ಲಿ ರನ್ ಆಗುತ್ತದೆ.', subtitle: 'ಬೈಟ್‌ಕೋಡ್ ಎಲ್ಲಾ ಆಪರೇಟಿಂಗ್ ಸಿಸ್ಟಮ್‌ಗಳಲ್ಲಿ ನಡೆಯುತ್ತದೆ.' },
      { label: 'ಆಬ್ಜೆಕ್ಟ್ ಆಧಾರಿತ ರಚನೆ', actionTag: 'select_fruit', pillText: 'Objects ಮತ್ತು Classes 🧱', narration: 'Java ದಲ್ಲಿ ಎಲ್ಲವೂ ಆಬ್ಜೆಕ್ಟ್‌ಗಳಾಗಿ ಜೋಡಿಸಲ್ಪಡುತ್ತವೆ, ಇದರಿಂದ ದೊಡ್ಡ ಪ್ರಾಜೆಕ್ಟ್‌ಗಳು ಸುಲಭವಾಗುತ್ತವೆ.', subtitle: 'ಆಬ್ಜೆಕ್ಟ್‌ಗಳು ದೊಡ್ಡ ಕೋಡ್ ಅನ್ನು ಸ್ವಚ್ಛವಾಗಿಡುತ್ತವೆ.' },
      { label: 'ಬಲವಾದ ಭದ್ರತೆ', actionTag: 'activate_machine', pillText: 'ಸುರಕ್ಷಿತ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್ 🛡️', narration: 'Java ಮೆಮೊರಿಯನ್ನು ತಾನಾಗಿಯೇ ನಿರ್ವಹಿಸುತ್ತದೆ ಮತ್ತು ರನ್ ಆಗುವ ಮೊದಲು ಸುರಕ್ಷತೆಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.', subtitle: 'ಸ್ವಯಂಚಾಲಿತ ಮೆಮೊರಿ ಮತ್ತು ಭದ್ರತಾ ರಕ್ಷಣೆ.' },
      { label: 'ಸ್ಪಷ್ಟ ಸಿಂಟ್ಯಾಕ್ಸ್', actionTag: 'blend_juice', pillText: 'System.out.println(...) ⌨️', narration: 'ಕೋಡ್ ಕಾರ್ಡ್ ನೋಡಿ. ಬಲವಾದ ನಿಯಮಗಳು ತಪ್ಪುಗಳನ್ನು ಮೊದಲೇ ಹಿಡಿಯಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.', subtitle: 'ಸ್ಪಷ್ಟ ನಿಯಮಗಳು ದೋಷಗಳನ್ನು ತಡೆಯುತ್ತವೆ.' },
      { label: 'ಮಲ್ಟಿಥ್ರೆಡಿಂಗ್ ವೇಗ', actionTag: 'blend_juice', pillText: 'ವೇಗದ ಮಲ್ಟಿಟಾಸ್ಕಿಂಗ್ 🚀', narration: 'Java ಒಂದೇ ಸಮಯದಲ್ಲಿ ಅನೇಕ ಕೆಲಸಗಳನ್ನು ವೇಗವಾಗಿ ನಿಭಾಯಿಸಬಲ್ಲದು.', subtitle: 'ಮಲ್ಟಿಥ್ರೆಡಿಂಗ್ ವೇಗವಾದ ಕಾರ್ಯನಿರ್ವಹಣೆ ನೀಡುತ್ತದೆ.' },
      { label: 'ಎಲ್ಲಾ ಸಾಧನಗಳಲ್ಲಿ ಔಟ್‌ಪುಟ್', actionTag: 'serve_customer', pillText: 'Robust + Secure + Portable! ✓', narration: 'ಪ್ರೋಗ್ರಾಂ ಯಶಸ್ವಿಯಾಗಿ ರನ್ ಆಗಿ Robust + Secure + Portable ಎಂಬ ಔಟ್‌ಪುಟ್ ತೋರಿಸುತ್ತದೆ.', subtitle: 'ಔಟ್‌ಪುಟ್: Robust + Secure + Portable!' },
      { label: 'ಸಾರಾಂಶ', actionTag: 'serve_customer', pillText: 'Java: ಒಮ್ಮೆ ಬರೆಯಿರಿ, ಎಲ್ಲೆಡೆ ಬಳಸಿ ✓', narration: 'ಸರಳತೆ, ಭದ್ರತೆ ಮತ್ತು ಪೋರ್ಟಬಿಲಿಟಿ ಗುಣಗಳು Java ವನ್ನು ವಿಶ್ವದ ಅತ್ಯುತ್ತಮ ಭಾಷೆಗಳಲ್ಲಿ ಒಂದನ್ನಾಗಿ ಮಾಡಿವೆ.', subtitle: 'ಸಾರಾಂಶ: Java ಸುರಕ್ಷಿತ ಮತ್ತು ಪೋರ್ಟಬಲ್ ಭಾಷೆಯಾಗಿದೆ.' },
    ],
    te: [
      { label: 'ఒకే కోడ్, మూడు డివైజ్‌లు', actionTag: 'customer_enter', pillText: 'Write Once, Run Anywhere 💻📱☁️', narration: 'ఈ టెక్ హబ్ చూడండి! ఒకే Java ప్రోగ్రామ్ ల్యాప్‌టాప్, సర్వర్ మరియు ఫోన్ అన్నింటిలోనూ నడుస్తుంది.', subtitle: 'Java ల్యాప్‌టాప్, సర్వర్ మరియు మొబైల్‌లో రన్ అవుతుంది!' },
      { label: 'ప్లాట్‌ఫారమ్ స్వేచ్ఛ', actionTag: 'request_fruit', pillText: 'Bytecode (.class) ⚡', narration: 'Java కోడ్ బైట్‌ಕೋడ్‌గా మారుతుంది, కాబట్టి ఏ ఆపరేటింగ్ సిస్టమ్‌లోనైనా సులభంగా నడుస్తుంది.', subtitle: 'బైట్‌ಕೋడ్ ఏ సిస్టమ్‌లోనైనా పనిచేస్తుంది.' },
      { label: 'ఆబ్జెక్ట్ ఆధారిత డిజైన్', actionTag: 'select_fruit', pillText: 'Objects & Classes 🧱', narration: 'Java లో ప్రతిదీ ఆబ్జెక్ట్‌లుగా విభజించబడుతుంది, అందువల్ల పెద్ద యాప్స్ నిర్మించడం సులభం.', subtitle: 'ఆబ్జెక్ట్స్ పెద్ద కోడ్‌ను క్రమంగా ఉంచుతాయి.' },
      { label: 'బలమైన భద్రత', actionTag: 'activate_machine', pillText: 'సురక్షిత శాండ్‌బాక్స్ 🛡️', narration: 'Java మెమరీని దానంతట అదే నిర్వహిస్తూ రన్ అయ్యే ముందు భద్రతను తనిఖీ చేస్తుంది.', subtitle: 'ఆటోమేటిక్ మెమరీ మరియు భద్రతా తనిఖీ.' },
      { label: 'స్పష్టమైన సింటాక్స్', actionTag: 'blend_juice', pillText: 'System.out.println(...) ⌨️', narration: 'కోడ్ కార్డ్ చూడండి. బలమైన టైపింగ్ వల్ల తప్పులు ముందే తెలుస్తాయి.', subtitle: 'స్పష్టమైన నియమాలు లోపాలను ముందే ఆపుతాయి.' },
      { label: 'మల్టీథ్రెడింగ్ వేగం', actionTag: 'blend_juice', pillText: 'వేగవంతమైన మల్టీటాస్కింగ్ 🚀', narration: 'Java ఒకే సమయంలో ఎన్నో పనులను వేగంగా పూర్తి చేయగలదు.', subtitle: 'మల్టీథ్రెడింగ్ వేగాన్ని ఇస్తుంది.' },
      { label: 'అన్ని స్క్రీన్‌లపై అవుట్‌పుట్', actionTag: 'serve_customer', pillText: 'Robust + Secure + Portable! ✓', narration: 'ప్రోగ్రామ్ రన్ అయి Robust + Secure + Portable అనే అవుట్‌పుట్‌ను చూపిస్తుంది.', subtitle: 'అవుట్‌పుట్: Robust + Secure + Portable!' },
      { label: 'ముఖ్య సారాంశం', actionTag: 'serve_customer', pillText: 'Java: ఒకసారి రాయండి, ఎక్కడైనా వాడండి ✓', narration: 'సురక్షితమైన, ఆబ్జెక్ట్-ఓరియెంటెడ్ మరియు పోర్టబుల్ లక్షణాలే Java ను ప్రత్యేకంగా నిలుపుతాయి.', subtitle: 'సారాంశం: Java సురక్షితమైన మరియు పోర్టబుల్ భాష.' },
    ],
    hi: [
      { label: 'एक कोड, तीन डिवाइस', actionTag: 'customer_enter', pillText: 'Write Once, Run Anywhere 💻📱☁️', narration: 'इस टेक हब को देखें! एक ही Java प्रोग्राम लैपटॉप, सर्वर और मोबाइल फ़ोन तीनों पर आसानी से चलता है।', subtitle: 'Java लैपटॉप, सर्वर और मोबाइल पर चलता है!' },
      { label: 'प्लेटफ़ॉर्म स्वतंत्रता', actionTag: 'request_fruit', pillText: 'Bytecode (.class) ⚡', narration: 'Java कोड यूनिवर्सल बाइटकोड में बदलता है, जिससे यह किसी भी ऑपरेटिंग सिस्टम पर चल सकता है।', subtitle: 'बाइटकोड हर ऑपरेटिंग सिस्टम पर चलता है।' },
      { label: 'ऑब्जेक्ट-ओरिएंटेड ढाँचा', actionTag: 'select_fruit', pillText: 'Objects और Classes 🧱', narration: 'Java में सब कुछ साफ़ ऑब्जेक्ट और क्लास में बँटा होता है, जिससे बड़े प्रोजेक्ट बनाना आसान होता है।', subtitle: 'ऑब्जेक्ट बड़े कोड को व्यवस्थित रखते हैं।' },
      { label: 'मज़बूत सुरक्षा', actionTag: 'activate_machine', pillText: 'सुरक्षित सैंडबॉक्स 🛡️', narration: 'Java मेमोरी को खुद संभालता है और कोड चलने से पहले सुरक्षा नियमों की पूरी जाँच करता है।', subtitle: 'स्वचालित मेमोरी और सुरक्षा जाँच।' },
      { label: 'साफ़ सिंटैक्स', actionTag: 'blend_juice', pillText: 'System.out.println(...) ⌨️', narration: 'कोड कार्ड देखें। सख्त नियम प्रोग्राम चलाने से पहले ही गलतियों को पकड़ लेते हैं।', subtitle: 'साफ़ नियम त्रुटियों को पहले ही रोकते हैं।' },
      { label: 'मल्टीथ्रेडिंग शक्ति', actionTag: 'blend_juice', pillText: 'तेज़ मल्टीटास्किंग 🚀', narration: 'Java एक साथ कई काम तेज़ी से कर सकता है, इसलिए बैंक और बड़े ऐप इस पर भरोसा करते हैं।', subtitle: 'मल्टीथ्रेडिंग तेज़ प्रदर्शन देती है।' },
      { label: 'हर स्क्रीन पर आउटपुट', actionTag: 'serve_customer', pillText: 'Robust + Secure + Portable! ✓', narration: 'प्रोग्राम सफलतापूर्वक चलकर Robust + Secure + Portable आउटपुट स्क्रीन पर दिखाता है।', subtitle: 'आउटपुट: Robust + Secure + Portable!' },
      { label: 'मुख्य सारांश', actionTag: 'serve_customer', pillText: 'Java: एक बार लिखें, हर जगह चलाएँ ✓', narration: 'सरलता, सुरक्षा और पोर्टेबिलिटी जैसी खूबियाँ Java को दुनिया की प्रमुख भाषा बनाती हैं।', subtitle: 'सारांश: Java सुरक्षित, पोर्टेबल और ऑब्जेक्ट-ओरिएंटेड है।' },
    ],
  },
};

function buildAptitudeMotionScript(topic: TopicDetail, lang: LangCode): RealWorld3DScript {
  const formulaLine =
    topic.lesson.syntax.split('\n').find((l) => l.trim() && !l.endsWith(':')) || topic.lesson.definition;
  const exTitle = topic.lesson.practical_examples[0]?.title || topic.name;
  const exSteps = topic.lesson.practical_examples[0]?.code || formulaLine;
  const exOut = topic.lesson.practical_examples[0]?.output || 'OK';
  const isNumSys = topic.slug === 'apt-number-system';

  const stepsByLang: Record<LangCode, SceneStep3D[]> = {
    en: [
      {
        id: 1,
        label: 'Problem Hook',
        actionTag: 'hook',
        pillText: isNumSys ? '4³¹ + 4³² → Unit Digit?' : exTitle,
        narration: isNumSys
          ? 'Look at 4 to the power 31 plus 4 to the power 32 on screen. A normal calculator overflows, but our placement trick solves it in 2 seconds!'
          : `Look at this problem on screen: ${exTitle}. Instead of slow manual calculation, watch how a simple visual trick solves it in seconds!`,
        subtitle: isNumSys ? '4³¹ + 4³²: Calculator fails, shortcut solves in 2s!' : `${exTitle} — 2-Second Placement Trick!`,
        codeHighlight: formulaLine,
      },
      {
        id: 2,
        label: 'Core Formula',
        actionTag: 'formula',
        pillText: formulaLine.slice(0, 42),
        narration: `Here is the core formula highlighted on screen: ${formulaLine}. Keeping this rule in mind makes every calculation clean.`,
        subtitle: `Core Formula: ${formulaLine}`,
        codeHighlight: formulaLine,
      },
      {
        id: 3,
        label: 'Step-by-Step Pattern',
        actionTag: 'pattern',
        pillText: isNumSys ? 'Last digits: 4, 6, 4, 6' : 'Step-by-Step Breakdown',
        narration: isNumSys
          ? 'Watch the powers of 4 appear step by step: 4 power 1 ends in 4, 4 power 2 ends in 6, 4 power 3 ends in 4, and 4 power 4 ends in 6!'
          : `Watch each calculation step appear on screen: ${exSteps}`,
        subtitle: isNumSys ? 'Powers of 4 always end in 4 or 6!' : exSteps.split('\n')[0] || exTitle,
        codeHighlight: formulaLine,
      },
      {
        id: 4,
        label: 'Why It Works',
        actionTag: 'cycle',
        pillText: isNumSys ? '4 ↔ 6 Cycle (×4)' : 'IN → Formula → OUT',
        narration: isNumSys
          ? 'Why do only 4 and 6 repeat? Because multiplying 4 by 4 gives 16 ending in 6, and 6 by 4 gives 24 ending in 4. The cycle repeats forever!'
          : `Notice the visual flow on screen: your given input passes directly through the formula to produce the exact output.`,
        subtitle: isNumSys ? '4 × 4 = 16 (6), 6 × 4 = 24 (4) — endless cycle!' : 'Input passes through the Formula to give Output.',
        codeHighlight: formulaLine,
      },
      {
        id: 5,
        label: 'Speed Rule',
        actionTag: 'rule',
        pillText: isNumSys ? 'Odd → 4 | Even → 6' : 'Speed Shortcut Rule',
        narration: isNumSys
          ? 'The rule on screen is super simple: if the power of 4 is odd, the unit digit is 4; if the power is even, the unit digit is 6!'
          : `Remember the shortcut rule shown on screen so you can eliminate wrong options rapidly.`,
        subtitle: isNumSys ? 'Odd power → 4 | Even power → 6' : formulaLine,
        codeHighlight: formulaLine,
      },
      {
        id: 6,
        label: 'Solved Example',
        actionTag: 'example',
        pillText: exOut,
        narration: isNumSys
          ? 'Now apply the rule to our question: 31 is odd so unit digit is 4, and 32 is even so unit digit is 6.'
          : `Applying this method to our example ${exTitle} gives us the result ${exOut}.`,
        subtitle: isNumSys ? '4³¹ (odd) → 4, 4³² (even) → 6' : `${exTitle} → ${exOut}`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 7,
        label: 'Final Answer',
        actionTag: 'answer',
        pillText: isNumSys ? '4 + 6 = 10 → 0 ✓' : `Answer: ${exOut} ✓`,
        narration: isNumSys
          ? 'Adding 4 plus 6 gives 10, so the final unit digit is 0! Verified in just two seconds.'
          : `That gives our verified final answer: ${exOut}!`,
        subtitle: isNumSys ? '4 + 6 = 10 → Unit Digit = 0 ✓' : `Verified Answer: ${exOut} ✓`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 8,
        label: 'Summary & Shortcut',
        actionTag: 'summary',
        pillText: 'Ready for Practice! ✓',
        narration: `Great job! Review the takeaway on screen and test your speed in the ${topic.name} game and practice questions next.`,
        subtitle: `Summary: Master ${topic.name} with visual shortcuts!`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
    ],
    kn: [
      {
        id: 1,
        label: 'ಪ್ರಶ್ನೆ ಮತ್ತು ತಂತ್ರ',
        actionTag: 'hook',
        pillText: isNumSys ? '4³¹ + 4³² → Unit Digit?' : exTitle,
        narration: isNumSys
          ? 'ಪರದೆಯ ಮೇಲಿರುವ 4 ಘಾತ 31 ಪ್ಲಸ್ 4 ಘಾತ 32 ನೋಡಿ. ಸಾಮಾನ್ಯ ಕ್ಯಾಲ್ಕುಲೇಟರ್ ವಿಫಲವಾಗುತ್ತದೆ, ಆದರೆ ನಮ್ಮ ಶಾರ್ಟ್‌ಕಟ್ ಕೇವಲ 2 ಸೆಕೆಂಡಿನಲ್ಲಿ ಉತ್ತರ ನೀಡುತ್ತದೆ!'
          : `ಪರದೆಯ ಮೇಲಿರುವ ಈ ಪ್ರಶ್ನೆಯನ್ನು ನೋಡಿ. ಉದ್ದದ ಲೆಕ್ಕದ ಬದಲು ಸರಳ ದೃಶ್ಯ ತಂತ್ರದಿಂದ ಕೆಲವೇ ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಉತ್ತರ ಕಂಡುಹಿಡಿಯುವುದು ಹೇಗೆಂದು ನೋಡೋಣ!`,
        subtitle: isNumSys ? '4³¹ + 4³²: ಕ್ಯಾಲ್ಕುಲೇಟರ್ ಬದಲಿಗೆ 2 ಸೆಕೆಂಡಿನ ಶಾರ್ಟ್‌ಕಟ್!' : `${exTitle} — 2 ಸೆಕೆಂಡಿನ ಶಾರ್ಟ್‌ಕಟ್!`,
        codeHighlight: formulaLine,
      },
      {
        id: 2,
        label: 'ಮುಖ್ಯ ಸೂತ್ರ',
        actionTag: 'formula',
        pillText: formulaLine.slice(0, 42),
        narration: `ಪರದೆಯ ಮೇಲೆ ಹೈಲೈಟ್ ಆಗಿರುವ ಮುಖ್ಯ ಸೂತ್ರವನ್ನು ಗಮನಿಸಿ. ಈ ನಿಯಮವನ್ನು ನೆನಪಿಟ್ಟರೆ ಪ್ರತಿಯೊಂದು ಲೆಕ್ಕವೂ ಸುಲಭವಾಗುತ್ತದೆ.`,
        subtitle: `ಸೂತ್ರ: ${formulaLine}`,
        codeHighlight: formulaLine,
      },
      {
        id: 3,
        label: 'ಹಂತ ಹಂತದ ಮಾದರಿ',
        actionTag: 'pattern',
        pillText: isNumSys ? 'ಕೊನೆಯ ಅಂಕೆಗಳು: 4, 6, 4, 6' : 'ಹಂತ ಹಂತದ ಲೆಕ್ಕಾಚಾರ',
        narration: isNumSys
          ? '4 ರ ಘಾತಗಳನ್ನು ಹಂತ ಹಂತವಾಗಿ ನೋಡಿ: 4 ಘಾತ 1 ರಲ್ಲಿ ಕೊನೆಯ ಅಂಕೆ 4, 4 ಘಾತ 2 ರಲ್ಲಿ 6, 4 ಘಾತ 3 ರಲ್ಲಿ 4, ಮತ್ತು 4 ಘಾತ 4 ರಲ್ಲಿ 6 ಬರುತ್ತದೆ!'
          : `ಪರದೆಯ ಮೇಲೆ ಒಂದೊಂದಾಗಿ ಕಾಣಿಸುವ ಲೆಕ್ಕಾಚಾರದ ಹಂತಗಳನ್ನು ಗಮನಿಸಿ.`,
        subtitle: isNumSys ? '4 ರ ಘಾತಗಳು ಯಾವಾಗಲೂ 4 ಅಥವಾ 6 ರಲ್ಲಿ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ!' : 'ಹಂತ ಹಂತದ ವಿವರಣೆ ಪರದೆಯ ಮೇಲಿದೆ.',
        codeHighlight: formulaLine,
      },
      {
        id: 4,
        label: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
        actionTag: 'cycle',
        pillText: isNumSys ? '4 ↔ 6 ಚಕ್ರ (×4)' : 'IN → Formula → OUT',
        narration: isNumSys
          ? 'ಏಕೆ ಕೇವಲ 4 ಮತ್ತು 6 ಮಾತ್ರ ಪುನರಾವರ್ತನೆಯಾಗುತ್ತವೆ? ಏಕೆಂದರೆ 4 ಗುಣಿಸು 4 ಎಂದರೆ 16, ಮತ್ತು 6 ಗುಣಿಸು 4 ಎಂದರೆ 24! ಈ ಚಕ್ರ ನಿರಂತರವಾಗಿ ನಡೆಯುತ್ತದೆ.'
          : `ಪರದೆಯ ಮೇಲಿನ ಚಿತ್ರವನ್ನು ನೋಡಿ: ನೀಡಿದ ಮೌಲ್ಯವು ಸೂತ್ರದ ಮೂಲಕ ಹಾದು ನಿಖರವಾದ ಉತ್ತರವನ್ನು ನೀಡುತ್ತದೆ.`,
        subtitle: isNumSys ? '4 × 4 = 16 (6), 6 × 4 = 24 (4) — ನಿರಂತರ ಚಕ್ರ!' : 'ನೀಡಿದ ಮೌಲ್ಯದಿಂದ ಸೂತ್ರದ ಮೂಲಕ ನಿಖರ ಉತ್ತರ.',
        codeHighlight: formulaLine,
      },
      {
        id: 5,
        label: 'ವೇಗದ ನಿಯಮ',
        actionTag: 'rule',
        pillText: isNumSys ? 'Odd → 4 | Even → 6' : 'ವೇಗದ ಶಾರ್ಟ್‌ಕಟ್ ನಿಯಮ',
        narration: isNumSys
          ? 'ಪರದೆಯ ಮೇಲಿರುವ ನಿಯಮ ಬಹಳ ಸರಳವಾಗಿದೆ: ಘಾತವು ಬೆಸ ಸಂಖ್ಯೆಯಾಗಿದ್ದರೆ ಕೊನೆಯ ಅಂಕೆ 4, ಮತ್ತು ಸಮ ಸಂಖ್ಯೆಯಾಗಿದ್ದರೆ ಕೊನೆಯ ಅಂಕೆ 6!'
          : `ಪರದೆಯ ಮೇಲಿರುವ ಶಾರ್ಟ್‌ಕಟ್ ನಿಯಮವನ್ನು ಬಳಸಿ ಪರೀಕ್ಷೆಯಲ್ಲಿ ವೇಗವಾಗಿ ಉತ್ತರಿಸಬಹುದು.`,
        subtitle: isNumSys ? 'ಬೆಸ ಘಾತ → 4 | ಸಮ ಘಾತ → 6' : formulaLine,
        codeHighlight: formulaLine,
      },
      {
        id: 6,
        label: 'ಉದಾಹರಣೆ ಲೆಕ್ಕ',
        actionTag: 'example',
        pillText: exOut,
        narration: isNumSys
          ? 'ಈಗ ನಮ್ಮ ಪ್ರಶ್ನೆಗೆ ನಿಯಮವನ್ನು ಅನ್ವಯಿಸೋಣ: 31 ಬೆಸ ಸಂಖ್ಯೆ ಆದ್ದರಿಂದ 4, ಮತ್ತು 32 ಸಮ ಸಂಖ್ಯೆ ಆದ್ದರಿಂದ 6 ಬರುತ್ತದೆ.'
          : `ಈ ವಿಧಾನವನ್ನು ನಮ್ಮ ಉದಾಹರಣೆಗೆ ಅನ್ವಯಿಸಿದಾಗ ನಮಗೆ ${exOut} ಎಂಬ ಉತ್ತರ ಸಿಗುತ್ತದೆ.`,
        subtitle: isNumSys ? '4³¹ (ಬೆಸ) → 4, 4³² (ಸಮ) → 6' : `ಉತ್ತರ: ${exOut}`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 7,
        label: 'ಅಂತಿಮ ಉತ್ತರ',
        actionTag: 'answer',
        pillText: isNumSys ? '4 + 6 = 10 → 0 ✓' : `ಉತ್ತರ: ${exOut} ✓`,
        narration: isNumSys
          ? '4 ಪ್ಲಸ್ 6 ಎಂದರೆ 10, ಆದ್ದರಿಂದ ಅಂತಿಮ ಘಟಕದ ಅಂಕೆ 0 ಆಗಿರುತ್ತದೆ! ಕೇವಲ ಎರಡು ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಉತ್ತರ ಸಿದ್ಧವಾಗಿದೆ.'
          : `ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುವಂತೆ ನಮ್ಮ ದೃಢೀಕೃತ ಅಂತಿಮ ಉತ್ತರ ${exOut} ಆಗಿದೆ!`,
        subtitle: isNumSys ? '4 + 6 = 10 → Unit Digit = 0 ✓' : `ದೃಢೀಕೃತ ಉತ್ತರ: ${exOut} ✓`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 8,
        label: 'ಸಾರಾಂಶ',
        actionTag: 'summary',
        pillText: 'ಅಭ್ಯಾಸಕ್ಕೆ ಸಿದ್ಧ! ✓',
        narration: `ಅದ್ಭುತ! ಪರದೆಯ ಮೇಲಿನ ಸಾರಾಂಶವನ್ನು ನೋಡಿ ಮತ್ತು ಮುಂದಿನ ಆಟ ಹಾಗೂ ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ನಿಮ್ಮ ವೇಗವನ್ನು ಪರೀಕ್ಷಿಸಿ.`,
        subtitle: 'ಸಾರಾಂಶ: ದೃಶ್ಯ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳೊಂದಿಗೆ ವೇಗವಾಗಿ ಬಿಡಿಸಿ!',
        codeHighlight: formulaLine,
        outputText: exOut,
      },
    ],
    te: [
      {
        id: 1,
        label: 'ప్రశ్న & ట్రిక్',
        actionTag: 'hook',
        pillText: isNumSys ? '4³¹ + 4³² → Unit Digit?' : exTitle,
        narration: isNumSys
          ? 'తెరపై ఉన్న 4 పవర్ 31 ప్లస్ 4 పవర్ 32 చూడండి. సాధారణ క్యాలిక్యులేటర్ ఆగిపోతుంది, కానీ మన షార్ట్‌కట్ కేవలం 2 సెకన్లలో సమాధానం ఇస్తుంది!'
          : `తెరపై ఉన్న ఈ ప్రశ్నను చూడండి. పెద్ద లెక్కల బదులు సులభమైన విజువల్ ట్రిక్‌తో క్షణాల్లో ఎలా సాధించాలో చూద్దాం!`,
        subtitle: isNumSys ? '4³¹ + 4³²: 2 సెకన్ల ప్లేస్‌మెంట్ ట్రిక్!' : `${exTitle} — 2 సెకన్ల ట్రిక్!`,
        codeHighlight: formulaLine,
      },
      {
        id: 2,
        label: 'ప్రధాన సూత్రం',
        actionTag: 'formula',
        pillText: formulaLine.slice(0, 42),
        narration: `తెరపై హైలైట్ అయిన ప్రధాన సూత్రాన్ని చూడండి. ఈ నియమాన్ని గుర్తుంచుకుంటే ప్రతి లెక్క సులభమవుతుంది.`,
        subtitle: `సూత్రం: ${formulaLine}`,
        codeHighlight: formulaLine,
      },
      {
        id: 3,
        label: 'దశలవారీ ప్యాటర్న్',
        actionTag: 'pattern',
        pillText: isNumSys ? 'చివరి అంకెలు: 4, 6, 4, 6' : 'దశలవారీ లెక్కింపు',
        narration: isNumSys
          ? '4 యొక్క పవర్స్ వరుసగా చూడండి: 4 పవర్ 1 లో చివరి అంకె 4, 4 పవర్ 2 లో 6, 4 పవర్ 3 లో 4, మరియు 4 పవర్ 4 లో 6 వస్తుంది!'
          : `తెరపై ఒకదాని తర్వాత ఒకటిగా వస్తున్న లెక్కింపు దశలను గమనించండి.`,
        subtitle: isNumSys ? '4 పవర్స్ ఎల్లప్పుడూ 4 లేదా 6 తో ముగుస్తాయి!' : 'దశలవారీ వివరణ తెరపై ఉంది.',
        codeHighlight: formulaLine,
      },
      {
        id: 4,
        label: 'ఇది ఎలా పనిచేస్తుంది',
        actionTag: 'cycle',
        pillText: isNumSys ? '4 ↔ 6 చక్రం (×4)' : 'IN → Formula → OUT',
        narration: isNumSys
          ? '4 మరియు 6 మాత్రమే ఎందుకు మళ్ళీ వస్తాయి? ఎందుకంటే 4 గుణకారం 4 అంటే 16, మరియు 6 గుణకారం 4 అంటే 24! ఈ చక్రం ఎప్పటికీ కొనసాగుతుంది.'
          : `తెరపై ఉన్న చిత్రాన్ని చూడండి: ఇచ్చిన ఇన్‌పుట్ సూత్రం ద్వారా వెళ్లి ఖచ్చితమైన అవుట్‌పుట్ ఇస్తుంది.`,
        subtitle: isNumSys ? '4 × 4 = 16 (6), 6 × 4 = 24 (4) — నిరంతర చక్రం!' : 'సూత్రం ద్వారా ఖచ్చితమైన సమాధానం.',
        codeHighlight: formulaLine,
      },
      {
        id: 5,
        label: 'వేగవంతమైన నియమం',
        actionTag: 'rule',
        pillText: isNumSys ? 'Odd → 4 | Even → 6' : 'స్పీడ్ షార్ట్‌కట్ నియమం',
        narration: isNumSys
          ? 'తెరపై ఉన్న నియమం చాలా సులభం: పవర్ బేసి సంఖ్య అయితే చివరి అంకె 4, సరి సంఖ్య అయితే చివరి అంకె 6!'
          : `తెరపై ఉన్న ఈ షార్ట్‌కట్ నియమంతో పరీక్షల్లో చాలా వేగంగా సమాధానం గుర్తించవచ్చు.`,
        subtitle: isNumSys ? 'బేసి పవర్ → 4 | సరి పవర్ → 6' : formulaLine,
        codeHighlight: formulaLine,
      },
      {
        id: 6,
        label: 'ఉదాహరణ సాధన',
        actionTag: 'example',
        pillText: exOut,
        narration: isNumSys
          ? 'ఇప్పుడు మన ప్రశ్నకు ఈ నియమాన్ని వాడుదాం: 31 బేసి సంఖ్య కాబట్టి 4, మరియు 32 సరి సంఖ్య కాబట్టి 6 వస్తుంది.'
          : `ఈ పద్ధతిని మన ఉదాహరణపై ఉపయోగిస్తే ${exOut} అనే సమాధానం వస్తుంది.`,
        subtitle: isNumSys ? '4³¹ (బేసి) → 4, 4³² (సరి) → 6' : `సమాధానం: ${exOut}`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 7,
        label: 'తుది సమాధానం',
        actionTag: 'answer',
        pillText: isNumSys ? '4 + 6 = 10 → 0 ✓' : `సమాధానం: ${exOut} ✓`,
        narration: isNumSys
          ? '4 ప్లస్ 6 కలిపితే 10 అవుతుంది, కాబట్టి చివరి యూనిట్ డిజిట్ 0! కేవలం రెండు సెకన్లలో సమాధానం సిద్ధమైంది.'
          : `తెరపై చూపినట్లుగా మన ఖచ్చితమైన తుది సమాధానం ${exOut}!`,
        subtitle: isNumSys ? '4 + 6 = 10 → Unit Digit = 0 ✓' : `ధృవీకరించిన సమాధానం: ${exOut} ✓`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 8,
        label: 'సారాంశం',
        actionTag: 'summary',
        pillText: 'ప్రాక్టీస్‌కు సిద్ధం! ✓',
        narration: `చాలా బాగుంది! తెరపై ఉన్న సారాంశాన్ని చూసి, తర్వాతి గేమ్ మరియు ప్రాక్టీస్ ప్రశ్నలలో మీ వేగాన్ని పరీక్షించుకోండి.`,
        subtitle: 'సారాంశం: విజువల్ షార్ట్‌కట్‌లతో వేగంగా సాధించండి!',
        codeHighlight: formulaLine,
        outputText: exOut,
      },
    ],
    hi: [
      {
        id: 1,
        label: 'सवाल और ट्रिक',
        actionTag: 'hook',
        pillText: isNumSys ? '4³¹ + 4³² → Unit Digit?' : exTitle,
        narration: isNumSys
          ? 'स्क्रीन पर 4 की पावर 31 प्लस 4 की पावर 32 देखें। आम कैलकुलेटर यहाँ फेल हो जाता है, लेकिन हमारी ट्रिक से जवाब सिर्फ़ 2 सेकंड में आता है!'
          : `स्क्रीन पर दिया गया यह सवाल देखें। लंबे तरीके के बजाय आसान विज़ुअल ट्रिक से सेकंडों में हल निकालना सीखें!`,
        subtitle: isNumSys ? '4³¹ + 4³²: कैलकुलेटर फेल, ट्रिक से 2 सेकंड में हल!' : `${exTitle} — 2 सेकंड की ट्रिक!`,
        codeHighlight: formulaLine,
      },
      {
        id: 2,
        label: 'मुख्य सूत्र',
        actionTag: 'formula',
        pillText: formulaLine.slice(0, 42),
        narration: `स्क्रीन पर हाइलाइट किया गया मुख्य सूत्र देखें। इस नियम को याद रखने से हर सवाल बेहद आसान हो जाता है।`,
        subtitle: `सूत्र: ${formulaLine}`,
        codeHighlight: formulaLine,
      },
      {
        id: 3,
        label: 'क्रमबद्ध पैटर्न',
        actionTag: 'pattern',
        pillText: isNumSys ? 'आखिरी अंक: 4, 6, 4, 6' : 'स्टेप-बाय-स्टेप हल',
        narration: isNumSys
          ? '4 की पावर्स को ध्यान से देखें: 4 की पावर 1 में आखिरी अंक 4, पावर 2 में 6, पावर 3 में 4, और पावर 4 में 6 आता है!'
          : `स्क्रीन पर एक-एक करके दिख रहे गणना के चरणों को ध्यान से देखें।`,
        subtitle: isNumSys ? '4 की पावर हमेशा 4 या 6 पर खत्म होती है!' : 'चरणबद्ध हल स्क्रीन पर दिखाया गया है।',
        codeHighlight: formulaLine,
      },
      {
        id: 4,
        label: 'यह कैसे काम करता है',
        actionTag: 'cycle',
        pillText: isNumSys ? '4 ↔ 6 चक्र (×4)' : 'IN → Formula → OUT',
        narration: isNumSys
          ? 'सिर्फ़ 4 और 6 ही क्यों दोहराते हैं? क्योंकि 4 गुना 4 बराबर 16 और 6 गुना 4 बराबर 24 होता है! यह झूला ऐसे ही चलता रहता है।'
          : `स्क्रीन पर दिख रहे डायग्राम में आपका इनपुट सीधे सूत्र से गुज़रकर सटीक उत्तर देता है।`,
        subtitle: isNumSys ? '4 × 4 = 16 (6), 6 × 4 = 24 (4) — निरंतर चक्र!' : 'सूत्र के माध्यम से सटीक उत्तर प्राप्त होता है।',
        codeHighlight: formulaLine,
      },
      {
        id: 5,
        label: 'स्पीड नियम',
        actionTag: 'rule',
        pillText: isNumSys ? 'Odd → 4 | Even → 6' : 'स्पीड शॉर्टकट नियम',
        narration: isNumSys
          ? 'स्क्रीन पर नियम बिल्कुल आसान है: अगर 4 की पावर ऑड है तो यूनिट डिजिट 4, और अगर ईवन है तो यूनिट डिजिट 6 होगा!'
          : `स्क्रीन पर दिखाए गए शॉर्टकट नियम से आप परीक्षा में गलत विकल्प तुरंत हटा सकते हैं।`,
        subtitle: isNumSys ? 'ऑड पावर → 4 | ईवन पावर → 6' : formulaLine,
        codeHighlight: formulaLine,
      },
      {
        id: 6,
        label: 'उदाहरण हल',
        actionTag: 'example',
        pillText: exOut,
        narration: isNumSys
          ? 'अब यही नियम अपने सवाल पर लगाएँ: 31 ऑड है इसलिए 4, और 32 ईवन है इसलिए 6 मिलेगा।'
          : `इस तरीके को उदाहरण पर लागू करने से हमें ${exOut} परिणाम मिलता है।`,
        subtitle: isNumSys ? '4³¹ (odd) → 4, 4³² (even) → 6' : `उत्तर: ${exOut}`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 7,
        label: 'अंतिम उत्तर',
        actionTag: 'answer',
        pillText: isNumSys ? '4 + 6 = 10 → 0 ✓' : `उत्तर: ${exOut} ✓`,
        narration: isNumSys
          ? '4 प्लस 6 बराबर 10 होता है, इसलिए आखिरी यूनिट डिजिट 0 होगा! सिर्फ़ दो सेकंड में सटीक उत्तर तैयार है।'
          : `स्क्रीन पर दिख रहा हमारा सत्यापित अंतिम उत्तर ${exOut} है!`,
        subtitle: isNumSys ? '4 + 6 = 10 → Unit Digit = 0 ✓' : `सत्यापित उत्तर: ${exOut} ✓`,
        codeHighlight: formulaLine,
        outputText: exOut,
      },
      {
        id: 8,
        label: 'सारांश',
        actionTag: 'summary',
        pillText: 'अभ्यास के लिए तैयार! ✓',
        narration: `बहुत बढ़िया! स्क्रीन पर सारांश देखें और अब अगले गेम तथा अभ्यास प्रश्नों में अपनी गति परखें।`,
        subtitle: 'सारांश: विज़ुअल शॉर्टकट से तेज़ी से हल करें!',
        codeHighlight: formulaLine,
        outputText: exOut,
      },
    ],
  };

  const quizPromptByLang: Record<LangCode, { q: string; exp: string }> = {
    en: { q: `Based on this animated explanation of ${topic.name}, what is the verified result?`, exp: `The correct result is "${exOut}".` },
    kn: { q: `ಈ ${topic.name} ಅನಿಮೇಟೆಡ್ ವಿವರಣೆಯ ಪ್ರಕಾರ, ಸರಿಯಾದ ಉತ್ತರ ಯಾವುದು?`, exp: `ಸರಿಯಾದ ಉತ್ತರ "${exOut}".` },
    te: { q: `ఈ ${topic.name} యానిమేటెడ్ వివరణ ప్రకారం, సరైన సమాధానం ఏమిటి?`, exp: `సరైన సమాధానం "${exOut}".` },
    hi: { q: `इस ${topic.name} एनिमेटेड व्याख्या के अनुसार सही उत्तर क्या है?`, exp: `सही उत्तर "${exOut}" है।` },
  };

  return {
    sceneKind: 'checkout_counter',
    sceneTitle: `${topic.name} — Animated Visual Explanation`,
    codeBlock: exSteps,
    interactiveHint: 'Watch the step-by-step animated formula & visual calculation!',
    steps: stepsByLang[lang],
    quiz: {
      question: quizPromptByLang[lang].q,
      options: [exOut, 'Cannot be determined', 'None of these', '0'].filter((v, i, a) => a.indexOf(v) === i),
      correct: exOut,
      explanation: quizPromptByLang[lang].exp,
    },
  };
}

export function getRealWorld3DScript(topic: TopicDetail, lang: LangCode): RealWorld3DScript {
  if (topic.slug.startsWith('apt-')) {
    return buildAptitudeMotionScript(topic, lang);
  }
  const sceneKind = topic.slug === 'py-functions' ? 'juice_shop' : resolveSceneKind(topic.slug);
  const sceneMeta = SCENE_LABELS[sceneKind][lang];
  const codeBlock =
    topic.slug === 'py-functions'
      ? `def make_juice(fruit):\n    print(fruit + " juice ready!")\n\nmake_juice("Mango")`
      : topic.lesson.practical_examples[0]?.code || topic.lesson.syntax;
  const codeLines = codeBlock.split('\n').filter((l) => l.trim().length > 0);
  const output =
    topic.slug === 'py-functions'
      ? 'Mango juice ready!'
      : topic.lesson.practical_examples[0]?.output?.split('\n')[0] || 'OK';

  const storyTemplates = TOPIC_SPECIFIC_STORIES[topic.slug]?.[lang] || SCENE_STORIES[sceneKind][lang];
  const animSteps = topic.animation?.steps || [];
  const steps: SceneStep3D[] = storyTemplates.map((tpl, idx) => {
    const customEnLabel =
      lang === 'en' && !TOPIC_SPECIFIC_STORIES[topic.slug] && topic.slug !== 'py-functions' && animSteps[idx]?.label
        ? animSteps[idx].label
        : idx === 0 && !TOPIC_SPECIFIC_STORIES[topic.slug] && topic.slug !== 'py-functions'
        ? topic.name
        : tpl.label;
    const codeLine = codeLines[idx % Math.max(1, codeLines.length)] || codeBlock.split('\n')[0] || '';
    const customPill =
      tpl.pillText ||
      (idx === 0 ? `${topic.name}` : idx >= storyTemplates.length - 2 ? `${output} ✓` : codeLine.slice(0, 34));
    return {
      id: idx + 1,
      label: customEnLabel,
      actionTag: tpl.actionTag,
      pillText: customPill,
      narration: tpl.narration,
      subtitle: tpl.subtitle,
      codeHighlight: codeLine,
      outputText: idx >= storyTemplates.length - 2 ? output : undefined,
    };
  });

  const quizPromptByLang: Record<LangCode, { q: string; exp: string }> = {
    en: {
      q: `Based on the 3D scene for ${topic.name}, what output does this code produce?`,
      exp: `When this ${topic.name} example runs, it produces "${output}".`,
    },
    kn: {
      q: `ಈ 3D ದೃಶ್ಯದ ಪ್ರಕಾರ, ${topic.name} ಕೋಡ್ ಯಾವ ಔಟ್‌ಪುಟ್ ನೀಡುತ್ತದೆ?`,
      exp: `ಈ ${topic.name} ಕೋಡ್ ಸರಿಯಾಗಿ ರನ್ ಆಗಿ "${output}" ಎಂಬ ಔಟ್‌ಪುಟ್ ನೀಡುತ್ತದೆ.`,
    },
    te: {
      q: `ఈ 3D దృశ్యం ప్రకారం, ${topic.name} కోడ్ ఏ అవుట్‌పుట్ ఇస్తుంది?`,
      exp: `ఈ ${topic.name} కోడ్ రన్ అయినప్పుడు "${output}" అనే అవుట్‌పుట్ వస్తుంది.`,
    },
    hi: {
      q: `इस 3D दृश्य के अनुसार, ${topic.name} कोड क्या आउटपुट देगा?`,
      exp: `यह ${topic.name} कोड चलने पर "${output}" आउटपुट देता है।`,
    },
  };

  return {
    sceneKind,
    sceneTitle: `${topic.name} — ${sceneMeta.title}`,
    codeBlock,
    interactiveHint: sceneMeta.hint,
    steps,
    quiz: {
      question: quizPromptByLang[lang].q,
      options: [output, 'SyntaxError', 'None / Null', '0'].filter((v, i, a) => a.indexOf(v) === i),
      correct: output,
      explanation: quizPromptByLang[lang].exp,
    },
  };
}
