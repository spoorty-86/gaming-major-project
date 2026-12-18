import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Subtitles,
  Maximize2,
  Minimize2,
  Sparkles,
  Loader2,
  AlertTriangle,
  Music,
  Globe2,
} from 'lucide-react';
import { LANGUAGES, type LangCode } from '../data/multilingual3DContent';
import { fetchBufferedTtsBlobUrl, prefetchSceneAudios } from './AnimatedExplanationPlayer';

interface IntroSceneStep {
  id: number;
  title: string;
  tagline: string;
  narration: string;
  subtitle: string;
  badge: string;
}

const INTRO_SCRIPTS: Record<LangCode, IntroSceneStep[]> = {
  en: [
    {
      id: 1,
      title: 'Enter the Learning World',
      tagline: 'Step inside a futuristic 3D coding universe',
      badge: 'Scene 1 / 6 • Portal Entry',
      narration:
        'Welcome to Code2Learn! Step through the portal into an interactive 3D world where programming comes alive through adventure and real-life stories.',
      subtitle:
        'Welcome to Code2Learn! Step through the portal into an interactive 3D world where coding comes alive.',
    },
    {
      id: 2,
      title: 'Three Programming Worlds',
      tagline: 'Python Jungle • Java Cyber City • SQL Data Vault',
      badge: 'Scene 2 / 6 • 3 Worlds, 9 Levels',
      narration:
        'Explore three epic programming worlds: Python World, Java World, and SQL World, each with Basic, Intermediate, and Advanced levels.',
      subtitle:
        'Explore Python World, Java World, and SQL World — each with Basic, Intermediate, and Advanced levels.',
    },
    {
      id: 3,
      title: 'Learn Through Real-World Examples',
      tagline: 'Juice Shop Functions • Traffic Signal If-Else • Factory Loops',
      badge: 'Scene 3 / 6 • Visual 3D Lessons',
      narration:
        'Understand tough concepts effortlessly! Watch a 3D fruit juice shop explain functions, traffic signals teach conditions, and factories show loops in action.',
      subtitle:
        '3D Fruit Juice Shop for functions, Traffic Signals for if-else, and Factories for loops make coding crystal clear.',
    },
    {
      id: 4,
      title: 'Gaming Experience',
      tagline: 'Battle Arena • High-Speed Racing • Treasure Hunt • Puzzles',
      badge: 'Scene 4 / 6 • 107 Unique Games',
      narration:
        'Every single lesson unlocks its own unique playable game — battle arenas, high-speed racing, treasure hunts, and code detective missions!',
      subtitle:
        'Every lesson unlocks a unique playable game: Battle Arena, Racing, Treasure Hunts, and Coding Puzzles!',
    },
    {
      id: 5,
      title: 'Coding Challenges & Rewards',
      tagline: 'Write Real Code • Earn XP, Coins & Certificates',
      badge: 'Scene 5 / 6 • Practice & Level Up',
      narration:
        'Solve real Python, Java, and SQL coding challenges, pass assessments, earn XP and coins, and compete with friends on the leaderboard!',
      subtitle:
        'Solve real Python, Java, and SQL coding challenges, earn XP and coins, and climb the leaderboard!',
    },
    {
      id: 6,
      title: 'Welcome to Code2Learn',
      tagline: 'Play the Game. Crack the Code. Become a Legend!',
      badge: 'Scene 6 / 6 • Begin Your Quest',
      narration:
        'Your coding adventure starts right now. Play the game, crack the code, and become a legend with Code2Learn!',
      subtitle: 'Play the Game. Crack the Code. Become a Legend!',
    },
  ],
  kn: [
    {
      id: 1,
      title: 'ಕಲಿಕೆಯ ಜಗತ್ತಿಗೆ ಪ್ರವೇಶಿಸಿ',
      tagline: 'ಭವಿಷ್ಯದ 3D ಕೋಡಿಂಗ್ ಜಗತ್ತಿಗೆ ಸ್ವಾಗತ',
      badge: 'ದೃಶ್ಯ 1 / 6 • ಪೋರ್ಟಲ್ ಪ್ರವೇಶ',
      narration:
        'Code2Learn ಗೆ ಸ್ವಾಗತ! ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಅನ್ನು ಕಥೆಗಳು ಮತ್ತು ಆಟಗಳ ಮೂಲಕ ಜೀವಂತಗೊಳಿಸುವ 3D ಕಲಿಕೆಯ ಜಗತ್ತಿಗೆ ಹೆಜ್ಜೆ ಇಡಿ.',
      subtitle:
        'Code2Learn ಗೆ ಸ್ವಾಗತ! ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಅನ್ನು ಆಟ ಮತ್ತು ದೃಶ್ಯಗಳ ಮೂಲಕ ಕಲಿಯುವ 3D ಜಗತ್ತಿಗೆ ಪ್ರವೇಶಿಸಿ.',
    },
    {
      id: 2,
      title: 'ಮೂರು ಪ್ರೋಗ್ರಾಮಿಂಗ್ ಜಗತ್ತುಗಳು',
      tagline: 'Python ಜಗತ್ತು • Java ಸೈಬರ್ ನಗರ • SQL ಡೇಟಾ ವಾಲ್ಟ್',
      badge: 'ದೃಶ್ಯ 2 / 6 • 3 ಜಗತ್ತುಗಳು, 9 ಹಂತಗಳು',
      narration:
        'ಮೂರು ಅದ್ಭುತ ಜಗತ್ತುಗಳನ್ನು ಅನ್ವೇಷಿಸಿ: Python World, Java World ಮತ್ತು SQL World. ಪ್ರತಿಯೊಂದರಲ್ಲೂ Basic, Intermediate ಮತ್ತು Advanced ಹಂತಗಳಿವೆ.',
      subtitle:
        'Python, Java ಮತ್ತು SQL ಜಗತ್ತುಗಳನ್ನು ಅನ್ವೇಷಿಸಿ — ಪ್ರತಿಯೊಂದರಲ್ಲೂ Basic, Intermediate ಮತ್ತು Advanced ಹಂತಗಳಿವೆ.',
    },
    {
      id: 3,
      title: 'ನಿಜ ಜೀವನದ ಉದಾಹರಣೆಗಳಿಂದ ಕಲಿಯಿರಿ',
      tagline: 'ಜ್ಯೂಸ್ ಅಂಗಡಿ Functions • ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್ If-Else • ಕಾರ್ಖಾನೆ Loops',
      badge: 'ದೃಶ್ಯ 3 / 6 • 3D ದೃಶ್ಯ ಪಾಠಗಳು',
      narration:
        'ಕಠಿಣ ವಿಷಯಗಳನ್ನು ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ! ಹಣ್ಣಿನ ಜ್ಯೂಸ್ ಅಂಗಡಿಯಿಂದ functions, ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್‌ನಿಂದ conditions ಮತ್ತು ಕಾರ್ಖಾನೆಯಿಂದ loops ಕಲಿಯಿರಿ.',
      subtitle:
        'ಜ್ಯೂಸ್ ಅಂಗಡಿಯಿಂದ functions, ಟ್ರಾಫಿಕ್ ಸಿಗ್ನಲ್‌ನಿಂದ if-else ಮತ್ತು ಕಾರ್ಖಾನೆಯಿಂದ loops ಸುಲಭವಾಗಿ ಕಲಿಯಿರಿ.',
    },
    {
      id: 4,
      title: 'ಗೇಮಿಂಗ್ ಅನುಭವ',
      tagline: 'ಬ್ಯಾಟಲ್ ಅರೇನಾ • ರೇಸಿಂಗ್ • ನಿಧಿ ಹುಡುಕಾಟ • ಪಜಲ್ಸ್',
      badge: 'ದೃಶ್ಯ 4 / 6 • 107 ವಿಶೇಷ ಆಟಗಳು',
      narration:
        'ಪ್ರತಿ ಪಾಠಕ್ಕೂ ತನ್ನದೇ ಆದ ವಿಶೇಷ ಆಟವಿದೆ — ಬ್ಯಾಟಲ್ ಅರೇನಾ, ಹೈ-ಸ್ಪೀಡ್ ರೇಸಿಂಗ್, ನಿಧಿ ಹುಡುಕಾಟ ಮತ್ತು ಕೋಡ್ ಡಿಟೆಕ್ಟಿವ್ ಮಿಷನ್‌ಗಳು!',
      subtitle:
        'ಪ್ರತಿ ಪಾಠಕ್ಕೂ ವಿಶೇಷ ಆಟ: ಬ್ಯಾಟಲ್ ಅರೇನಾ, ರೇಸಿಂಗ್, ಟ್ರೆಷರ್ ಹಂಟ್ ಮತ್ತು ಕೋಡಿಂಗ್ ಪಜಲ್ಸ್!',
    },
    {
      id: 5,
      title: 'ಕೋಡಿಂಗ್ ಸವಾಲುಗಳು ಮತ್ತು ಬಹುಮಾನಗಳು',
      tagline: 'ನಿಜವಾದ ಕೋಡ್ ಬರೆಯಿರಿ • XP, ನಾಣ್ಯ ಮತ್ತು ಪ್ರಮಾಣಪತ್ರ ಪಡೆಯಿರಿ',
      badge: 'ದೃಶ್ಯ 5 / 6 • ಅಭ್ಯಾಸ ಮತ್ತು ಪ್ರಗತಿ',
      narration:
        'ನಿಜವಾದ Python, Java ಮತ್ತು SQL ಕೋಡಿಂಗ್ ಸಮಸ್ಯೆಗಳನ್ನು ಬಿಡಿಸಿ, XP ಮತ್ತು ನಾಣ್ಯಗಳನ್ನು ಗಳಿಸಿ, ಮತ್ತು ಲೀಡರ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಸ್ನೇಹಿತರೊಂದಿಗೆ ಸ್ಪರ್ಧಿಸಿ!',
      subtitle:
        'Python, Java ಮತ್ತು SQL ಕೋಡಿಂಗ್ ಸವಾಲುಗಳನ್ನು ಬಿಡಿಸಿ, XP ಹಾಗೂ ನಾಣ್ಯಗಳನ್ನು ಗಳಿಸಿ!',
    },
    {
      id: 6,
      title: 'Code2Learn ಗೆ ಸ್ವಾಗತ',
      tagline: 'Play the Game. Crack the Code. Become a Legend!',
      badge: 'ದೃಶ್ಯ 6 / 6 • ನಿಮ್ಮ ಪಯಣ ಆರಂಭಿಸಿ',
      narration:
        'ನಿಮ್ಮ ಕೋಡಿಂಗ್ ಸಾಹಸ ಈಗಲೇ ಶುರುವಾಗುತ್ತದೆ. ಆಟ ಆಡಿ, ಕೋಡ್ ಭೇದಿಸಿ, ಮತ್ತು Code2Learn ನಲ್ಲಿ ಲೆಜೆಂಡ್ ಆಗಿ!',
      subtitle: 'Play the Game. Crack the Code. Become a Legend!',
    },
  ],
  te: [
    {
      id: 1,
      title: 'లెర్నింగ్ వరల్డ్‌లోకి ప్రవేశించండి',
      tagline: 'భవిష్యత్ 3D కోడింగ్ ప్రపంచానికి స్వాగతం',
      badge: 'దృశ్యం 1 / 6 • పోర్టల్ ప్రవేశం',
      narration:
        'Code2Learn కు స్వాగతం! ప్రోగ్రామింగ్‌ను కథలు మరియు గేమ్‌ల ద్వారా సజీవంగా చూపించే ఇంటరాక్టివ్ 3D ప్రపంచంలోకి అడుగుపెట్టండి.',
      subtitle:
        'Code2Learn కు స్వాగతం! కోడింగ్‌ను ఆటలు మరియు 3D దృశ్యాలతో నేర్చుకునే ప్రపంచంలోకి ప్రవేశించండి.',
    },
    {
      id: 2,
      title: 'మూడు ప్రోగ్రామింగ్ ప్రపంచాలు',
      tagline: 'Python ప్రపంచం • Java సైబర్ సిటీ • SQL డేటా వాల్ట్',
      badge: 'దృశ్యం 2 / 6 • 3 ప్రపంచాలు, 9 స్థాయిలు',
      narration:
        'మూడు అద్భుతమైన ప్రపంచాలను అన్వేషించండి: Python World, Java World మరియు SQL World. ప్రతి దాంట్లో Basic, Intermediate, Advanced స్థాయిలు ఉన్నాయి.',
      subtitle:
        'Python, Java మరియు SQL ప్రపంచాలను అన్వేషించండి — Basic, Intermediate, Advanced స్థాయిలతో!',
    },
    {
      id: 3,
      title: 'నిజ జీవిత ఉదాహరణలతో నేర్చుకోండి',
      tagline: 'జ్యూస్ షాప్ Functions • ట్రాఫిక్ సిగ్నల్ If-Else • ఫ్యాక్టరీ Loops',
      badge: 'దృశ్యం 3 / 6 • 3D దృశ్య పాఠాలు',
      narration:
        'కష్టమైన కాన్సెప్ట్‌లను సులభంగా అర్థం చేసుకోండి! 3D ఫ్రూట్ జ్యూస్ షాప్ ద్వారా functions, ట్రాఫిక్ సిగ్నల్స్ ద్వారా conditions మరియు ఫ్యాక్టరీ ద్వారా loops నేర్చుకోండి.',
      subtitle:
        'జ్యూస్ షాప్ ద్వారా functions, ట్రాఫిక్ సిగ్నల్స్ ద్వారా if-else మరియు ఫ్యాక్టరీ ద్వారా loops సులభంగా నేర్చుకోండి.',
    },
    {
      id: 4,
      title: 'గేమింగ్ అనుభవం',
      tagline: 'బ్యాటిల్ అరేనా • రేసింగ్ • ట్రెజర్ హంట్ • పజిల్స్',
      badge: 'దృశ్యం 4 / 6 • 107 ప్రత్యేక గేమ్స్',
      narration:
        'ప్రతి పాఠానికి ఒక ప్రత్యేకమైన ఆడగలిగే గేమ్ ఉంటుంది — బ్యాటిల్ అరేనాలు, హై-స్పీడ్ రేసింగ్, ట్రెజర్ హంట్స్ మరియు కోడ్ డిటెక్టివ్ మిషన్లు!',
      subtitle:
        'ప్రతి పాఠానికి ప్రత్యేక గేమ్: బ్యాటిల్ అరేనా, రేసింగ్, ట్రెజర్ హంట్ మరియు కోడింగ్ పజిల్స్!',
    },
    {
      id: 5,
      title: 'కోడింగ్ సవాళ్లు & బహుమతులు',
      tagline: 'నిజమైన కోడ్ రాయండి • XP, నాణేలు & సర్టిఫికెట్లు పొందండి',
      badge: 'దృశ్యం 5 / 6 • ప్రాక్టీస్ & లెవల్ అప్',
      narration:
        'నిజమైన Python, Java మరియు SQL కోడింగ్ సమస్యలను పరిష్కరించండి, XP మరియు నాణేలు సంపాదించండి, మరియు లీడర్‌బోర్డ్‌లో స్నేహితులతో పోటీపడండి!',
      subtitle:
        'Python, Java మరియు SQL కోడింగ్ సవాళ్లను పూర్తి చేసి XP, నాణేలు మరియు సర్టిఫికెట్లు పొందండి!',
    },
    {
      id: 6,
      title: 'Code2Learn కు స్వాగతం',
      tagline: 'Play the Game. Crack the Code. Become a Legend!',
      badge: 'దృశ్యం 6 / 6 • మీ ప్రయాణం ప్రారంభించండి',
      narration:
        'మీ కోడింగ్ సాహసం ఇప్పుడే మొదలవుతుంది. గేమ్ ఆడండి, కోడ్ ఛేదించండి, మరియు Code2Learn తో లెజెండ్ అవ్వండి!',
      subtitle: 'Play the Game. Crack the Code. Become a Legend!',
    },
  ],
  hi: [
    {
      id: 1,
      title: 'लर्निंग वर्ल्ड में प्रवेश करें',
      tagline: 'भविष्य की 3D कोडिंग दुनिया में आपका स्वागत है',
      badge: 'दृश्य 1 / 6 • पोर्टल प्रवेश',
      narration:
        'Code2Learn में आपका स्वागत है! एक ऐसी इंटरैक्टिव 3D दुनिया में कदम रखें जहाँ कहानियों और खेलों के ज़रिए प्रोग्रामिंग जीवंत हो उठती है।',
      subtitle:
        'Code2Learn में स्वागत है! खेलों और 3D दृश्यों के साथ कोडिंग सीखने की दुनिया में प्रवेश करें।',
    },
    {
      id: 2,
      title: 'तीन प्रोग्रामिंग दुनिया',
      tagline: 'Python जंगल • Java साइबर सिटी • SQL डेटा वॉल्ट',
      badge: 'दृश्य 2 / 6 • 3 दुनिया, 9 स्तर',
      narration:
        'तीन शानदार प्रोग्रामिंग दुनिया की सैर करें: Python World, Java World और SQL World, जिनमें से हर एक में Basic, Intermediate और Advanced स्तर हैं।',
      subtitle:
        'Python, Java और SQL दुनिया की खोज करें — हर दुनिया में Basic, Intermediate और Advanced स्तर हैं।',
    },
    {
      id: 3,
      title: 'वास्तविक जीवन के उदाहरणों से सीखें',
      tagline: 'जूस शॉप Functions • ट्रैफ़िक सिग्नल If-Else • फ़ैक्टरी Loops',
      badge: 'दृश्य 3 / 6 • विज़ुअल 3D पाठ',
      narration:
        'कठिन कॉन्सेप्ट को आसानी से समझें! 3D फ्रूट जूस शॉप से functions, ट्रैफ़िक सिग्नल से conditions और फ़ैक्टरी से loops को चलते हुए देखें।',
      subtitle:
        'जूस शॉप से functions, ट्रैफ़िक सिग्नल से if-else और फ़ैक्टरी से loops बेहद आसान बन जाते हैं।',
    },
    {
      id: 4,
      title: 'गेमिंग अनुभव',
      tagline: 'बैटल एरीना • हाई-स्पीड रेसिंग • ट्रेज़र हंट • पज़ल्स',
      badge: 'दृश्य 4 / 6 • 107 अनोखे गेम्स',
      narration:
        'हर एक पाठ के साथ एक अलग और मज़ेदार गेम अनलॉक होता है — बैटल एरीना, हाई-स्पीड रेसिंग, खज़ाने की खोज और कोड डिटेक्टिव मिशन!',
      subtitle:
        'हर पाठ का अपना अनोखा गेम: बैटल एरीना, रेसिंग, ट्रेज़र हंट और कोडिंग पहेलियाँ!',
    },
    {
      id: 5,
      title: 'कोडिंग चैलेंज और इनाम',
      tagline: 'असली कोड लिखें • XP, कॉइन्स और सर्टिफिकेट पाएँ',
      badge: 'दृश्य 5 / 6 • अभ्यास और लेवल अप',
      narration:
        'असली Python, Java और SQL कोडिंग सवाल हल करें, XP और कॉइन्स जीतें, और लीडरबोर्ड पर अपने दोस्तों के साथ मुकाबला करें!',
      subtitle:
        'Python, Java और SQL चैलेंज हल करें, XP व कॉइन्स पाएँ और लीडरबोर्ड पर आगे बढ़ें!',
    },
    {
      id: 6,
      title: 'Code2Learn में आपका स्वागत है',
      tagline: 'Play the Game. Crack the Code. Become a Legend!',
      badge: 'दृश्य 6 / 6 • अपना सफ़र शुरू करें',
      narration:
        'आपका कोडिंग रोमांच अभी शुरू होता है। खेल खेलें, कोड क्रैक करें, और Code2Learn के साथ लीजेंड बनें!',
      subtitle: 'Play the Game. Crack the Code. Become a Legend!',
    },
  ],
};

const LANG_ORDER: LangCode[] = ['en', 'kn', 'te', 'hi'];
const SPEEDS = [0.75, 1, 1.25, 1.5];

export const Intro3DCinematicPlayer: React.FC = () => {
  const [lang, setLang] = useState<LangCode>('en');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioNonce, setAudioNonce] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bgmCtxRef = useRef<AudioContext | null>(null);
  const bgmGainRef = useRef<GainNode | null>(null);
  const sceneRef = useRef(sceneIdx);
  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);

  sceneRef.current = sceneIdx;
  playingRef.current = isPlaying;
  speedRef.current = speed;

  const steps = useMemo(() => INTRO_SCRIPTS[lang], [lang]);
  const active = steps[sceneIdx] || steps[0];
  const ui = LANGUAGES[lang];
  const progressPct = Math.round(((sceneIdx + 1) / steps.length) * 100);

  // Three.js 6-scene cinematic stage
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x050914, 0.028);

    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 120);
    camera.position.set(0, 3.2, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xa5f3fc, 0x0f172a, 1.0);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(6, 9, 5);
    scene.add(keyLight);
    const neonPink = new THREE.PointLight(0xa855f7, 1.8, 18);
    neonPink.position.set(-4, 3, 2);
    scene.add(neonPink);

    // Starfield background
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 32;
      starPositions[i * 3 + 1] = Math.random() * 14 - 1;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 26 - 4;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.09, transparent: true, opacity: 0.75 })
    );
    scene.add(stars);

    const floorGrid = new THREE.GridHelper(18, 22, 0x0ea5e9, 0x1e293b);
    floorGrid.position.y = -0.2;
    scene.add(floorGrid);

    // Create 6 scene groups and toggle visibility smoothly
    const groups: THREE.Group[] = [];

    // Scene 0: Portal & Student
    const g0 = new THREE.Group();
    const portalRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.14, 16, 48),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.85 })
    );
    portalRing.position.set(0, 1.7, -0.5);
    const portalCore = new THREE.Mesh(
      new THREE.CircleGeometry(1.55, 36),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    portalCore.position.copy(portalRing.position);
    const student = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 0.85, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
    );
    student.position.set(0, 0.8, 2.2);
    g0.add(portalRing, portalCore, student);
    groups.push(g0);

    // Scene 1: 3 Programming Worlds
    const g1 = new THREE.Group();
    const worldSpecs = [
      { x: -2.6, color: 0x10b981, emissive: 0x047857 }, // Python
      { x: 0, color: 0xf97316, emissive: 0xc2410c }, // Java
      { x: 2.6, color: 0xa855f7, emissive: 0x6b21a8 }, // SQL
    ];
    worldSpecs.forEach((wSpec) => {
      const planet = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.92, 1),
        new THREE.MeshStandardMaterial({
          color: wSpec.color,
          emissive: wSpec.emissive,
          emissiveIntensity: 0.4,
          roughness: 0.3,
        })
      );
      planet.position.set(wSpec.x, 1.4, 0);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.25, 0.05, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
      );
      ring.rotation.x = 1.1;
      ring.position.copy(planet.position);
      g1.add(planet, ring);
    });
    groups.push(g1);

    // Scene 2: Real-world examples (Juice Shop + Signal + Factory)
    const g2 = new THREE.Group();
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.85, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x92400e })
    );
    counter.position.set(-1.8, 0.45, 0);
    const mango = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.35 })
    );
    mango.position.set(-2.1, 1.25, 0.1);
    const juicer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
    );
    juicer.position.set(-1.2, 1.3, 0);
    const signalPole = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 1.7, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    signalPole.position.set(1.8, 1.4, 0);
    const greenOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9 })
    );
    greenOrb.position.set(1.8, 1.2, 0.24);
    g2.add(counter, mango, juicer, signalPole, greenOrb);
    groups.push(g2);

    // Scene 3: Gaming Experience (Arena + Racer + Treasure)
    const g3 = new THREE.Group();
    const racer = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.45, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35 })
    );
    racer.position.set(-1.7, 0.5, 0.4);
    const chest = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.85, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 })
    );
    chest.position.set(1.7, 0.55, 0);
    const arenaRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.5, 0.08, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.6 })
    );
    arenaRing.rotation.x = Math.PI / 2;
    arenaRing.position.y = 0.1;
    g3.add(racer, chest, arenaRing);
    groups.push(g3);

    // Scene 4: Coding Challenges & Rewards
    const g4 = new THREE.Group();
    const terminalBox = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.7, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x10b981, emissiveIntensity: 0.25 })
    );
    terminalBox.position.set(0, 1.4, -0.3);
    g4.add(terminalBox);
    for (let i = 0; i < 5; i++) {
      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4, metalness: 0.7 })
      );
      coin.rotation.x = Math.PI / 2;
      coin.position.set(-1.6 + i * 0.8, 2.6 + (i % 2) * 0.3, 0.4);
      g4.add(coin);
    }
    groups.push(g4);

    // Scene 5: Code2Learn Crest Finale
    const g5 = new THREE.Group();
    const crest = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, metalness: 0.4 })
    );
    crest.position.set(0, 1.55, 0);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.09, 14, 48),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.55 })
    );
    halo.position.set(0, 1.55, 0);
    g5.add(crest, halo);
    groups.push(g5);

    groups.forEach((g) => scene.add(g));

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta() * (playingRef.current ? speedRef.current : 0.4);
      const t = clock.elapsedTime;
      const activeIdx = sceneRef.current;

      stars.rotation.y += dt * 0.05;
      camera.position.x = Math.sin(t * 0.4) * 1.1;
      camera.position.y = 3.0 + Math.cos(t * 0.3) * 0.25;
      camera.lookAt(0, 1.3, 0);

      groups.forEach((g, idx) => {
        g.visible = idx === activeIdx;
      });

      if (activeIdx === 0) {
        portalRing.rotation.z += dt * 1.2;
        student.position.z = 2.2 - ((t * 0.6) % 2.1);
      } else if (activeIdx === 1) {
        g1.children.forEach((c, i) => {
          c.rotation.y += dt * (0.8 + i * 0.1);
        });
      } else if (activeIdx === 2) {
        mango.position.y = 1.25 + Math.sin(t * 4) * 0.18;
        juicer.rotation.y += dt * 5;
      } else if (activeIdx === 3) {
        racer.position.x = Math.sin(t * 2) * 1.6;
        chest.rotation.y += dt * 1.1;
      } else if (activeIdx === 4) {
        g4.children.forEach((c, i) => {
          if (i > 0) {
            c.rotation.z += dt * 2.5;
            c.position.y = 2.4 + Math.sin(t * 3 + i) * 0.25;
          }
        });
      } else if (activeIdx === 5) {
        crest.rotation.y += dt * 1.4;
        halo.rotation.x += dt * 0.9;
        halo.rotation.y -= dt * 0.7;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // Soft background music pad
  useEffect(() => {
    if (!bgmEnabled || !isPlaying || isMuted) {
      if (bgmGainRef.current && bgmCtxRef.current) {
        bgmGainRef.current.gain.setTargetAtTime(0, bgmCtxRef.current.currentTime, 0.2);
      }
      return;
    }
    try {
      if (!bgmCtxRef.current) {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const gain = ctx.createGain();
        o1.type = 'sine';
        o2.type = 'triangle';
        o1.frequency.value = 196; // G3
        o2.frequency.value = 293.66; // D4
        gain.gain.value = 0.025 * volume;
        o1.connect(gain);
        o2.connect(gain);
        gain.connect(ctx.destination);
        o1.start();
        o2.start();
        bgmCtxRef.current = ctx;
        bgmGainRef.current = gain;
      } else if (bgmCtxRef.current.state === 'suspended') {
        void bgmCtxRef.current.resume();
      }
      if (bgmGainRef.current && bgmCtxRef.current) {
        bgmGainRef.current.gain.setTargetAtTime(0.025 * volume, bgmCtxRef.current.currentTime, 0.2);
      }
    } catch {
      // Ignore Web Audio restriction
    }
  }, [bgmEnabled, isPlaying, isMuted, volume]);

  // Real neural MP3 playback per scene
  useEffect(() => {
    if (!isPlaying || !active) {
      if (audioRef.current) audioRef.current.pause();
      return;
    }

    let cancelled = false;
    setAudioError(null);
    setAudioLoading(true);

    prefetchSceneAudios(
      lang,
      steps.slice(sceneIdx + 1).map((s) => s.narration)
    );

    const audio = audioRef.current ?? new Audio();
    audioRef.current = audio;
    audio.pause();

    void (async () => {
      try {
        const blobUrl = await fetchBufferedTtsBlobUrl(lang, active.narration);
        if (cancelled) return;

        audio.src = blobUrl;
        audio.playbackRate = speed;
        audio.volume = isMuted ? 0 : volume;
        audio.muted = isMuted;

        audio.onended = () => {
          if (cancelled) return;
          if (sceneIdx < steps.length - 1) {
            window.setTimeout(() => setSceneIdx((p) => p + 1), 550);
          } else {
            setIsPlaying(false);
          }
        };

        audio.onerror = () => {
          if (cancelled) return;
          setAudioLoading(false);
          setIsPlaying(false);
          setAudioError(`Could not play ${ui.nativeName} (${ui.ttsLang}) narration. Click Retry.`);
        };

        await audio.play();
        if (!cancelled) setAudioLoading(false);
      } catch (err: unknown) {
        if (cancelled) return;
        setAudioLoading(false);
        setIsPlaying(false);
        const msg = err instanceof Error ? err.message : '';
        setAudioError(
          msg || `Click Play to start ${ui.nativeName} audio.`
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isPlaying, sceneIdx, steps, lang, audioNonce, active, ui.nativeName, ui.ttsLang]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.muted = isMuted;
      audioRef.current.playbackRate = speed;
    }
  }, [volume, isMuted, speed]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      if (bgmCtxRef.current) {
        void bgmCtxRef.current.close();
      }
    };
  }, []);

  const toggleFullscreen = async () => {
    if (!rootRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await rootRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <div
      ref={rootRef}
      className={`rounded-2xl border border-cyan-500/30 bg-slate-950/95 shadow-2xl overflow-hidden ${
        isFullscreen ? 'p-4 overflow-y-auto' : ''
      }`}
    >
      {/* Header + 4 Language Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900/90 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Code2Learn 3D Cinematic Introduction (~75s)
            </h3>
            <p className="text-[11px] text-slate-400">
              6 Animated 3D Scenes • Human Neural Voice in Kannada, Telugu, Hindi & English
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <Globe2 className="w-4 h-4 text-cyan-400 mr-1" />
          {LANG_ORDER.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setLang(code);
                setAudioError(null);
                setAudioNonce((n) => n + 1);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                lang === code
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {LANGUAGES[code].nativeName}
            </button>
          ))}
        </div>
      </div>

      {audioLoading && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-200 text-xs flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading {ui.nativeName} ({ui.ttsLang}) neural narration...
        </div>
      )}

      {audioError && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            {audioError}
          </span>
          <button
            type="button"
            onClick={() => {
              setAudioError(null);
              setIsPlaying(true);
              setAudioNonce((n) => n + 1);
            }}
            className="px-3 py-1 rounded-lg bg-rose-500 text-white font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 3D Stage */}
      <div className="p-4 space-y-3">
        <div className="relative">
          <div
            ref={stageRef}
            className="w-full h-[290px] sm:h-[360px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950"
          />
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/85 border border-cyan-500/40 text-xs font-bold text-cyan-300">
            {active.badge}
          </div>
          <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-slate-950/85 backdrop-blur border border-slate-800/80">
            <div className="text-sm sm:text-base font-bold text-white">{active.title}</div>
            <div className="text-xs text-cyan-300">{active.tagline}</div>
            {showSubtitles && (
              <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                {active.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Scene Selector Pills */}
        <div className="flex flex-wrap gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSceneIdx(idx);
                setIsPlaying(true);
                setAudioNonce((n) => n + 1);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                idx === sceneIdx
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {idx + 1}. {s.title}
            </button>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-mono text-slate-400">{progressPct}%</span>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAudioError(null);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              {isPlaying ? ui.ui.pause : `${ui.ui.play} Intro`}
            </button>

            <button
              type="button"
              onClick={() => {
                setSceneIdx(0);
                setIsPlaying(true);
                setAudioNonce((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {ui.ui.restart}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-xl">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="text-slate-300 cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setVolume(v);
                  if (v > 0 && isMuted) setIsMuted(false);
                }}
                className="w-16 accent-cyan-400 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setBgmEnabled((b) => !b)}
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                bgmEnabled
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              Music
            </button>

            <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-xl">
              {SPEEDS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    speed === sp ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowSubtitles((s) => !s)}
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                showSubtitles
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              <Subtitles className="w-4 h-4" />
              CC
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
