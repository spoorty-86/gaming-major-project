import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { LangCode, RealWorldSceneKind } from '../data/multilingual3DContent';

export interface SceneInteractionEvent {
  objectId: string;
  message: string;
}

interface RealWorld3DSceneProps {
  sceneKind: RealWorldSceneKind;
  topicSlug?: string;
  stepIndex: number;
  actionTag: string;
  isPlaying: boolean;
  speed: number;
  lang: LangCode;
  onInteract?: (event: SceneInteractionEvent) => void;
}

interface InteractiveEntry {
  mesh: THREE.Object3D;
  id: string;
  messages: Record<LangCode, string>;
}

const INTERACT_MESSAGES = {
  mango: {
    en: 'Mango selected! Argument "Mango" passed into parameter fruit -> make_juice("Mango").',
    kn: 'ಮಾವಿನಹಣ್ಣು ಆಯ್ಕೆಯಾಗಿದೆ! fruit ಪ್ಯಾರಾಮೀಟರ್‌ಗೆ "Mango" ಮೌಲ್ಯ ಕಳುಹಿಸಲಾಗಿದೆ.',
    te: 'మామిడి పండు ఎంచుకోబడింది! fruit పారామీటర్‌కు "Mango" విలువ పంపబడింది.',
    hi: 'आम चुना गया! fruit पैरामीटर में "Mango" मान भेजा गया।',
  },
  orange: {
    en: 'Orange selected! Calling make_juice("Orange") produces Orange juice ready!',
    kn: 'ಕಿತ್ತಳೆ ಆಯ್ಕೆಯಾಗಿದೆ! make_juice("Orange") ಕರೆ ಮಾಡಿದರೆ ಕಿತ್ತಳೆ ಜ್ಯೂಸ್ ತಯಾರಾಗುತ್ತದೆ.',
    te: 'నారింజ ఎంచుకోబడింది! make_juice("Orange") పిలిస్తే ఆరెంజ్ జ్యూస్ తయారవుతుంది.',
    hi: 'संतरा चुना गया! make_juice("Orange") चलाने पर संतरे का जूस तैयार होता है।',
  },
  apple: {
    en: 'Apple selected! The same make_juice function works with any fruit you pass.',
    kn: 'ಸೇಬು ಆಯ್ಕೆಯಾಗಿದೆ! ಒಂದೇ make_juice ಫಂಕ್ಷನ್ ಯಾವುದೇ ಹಣ್ಣಿನೊಂದಿಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
    te: 'ఆపిల్ ఎంచుకోబడింది! అదే make_juice ఫంక్షన్ ఏ పండుతోనైనా పని చేస్తుంది.',
    hi: 'सेब चुना गया! वही make_juice फ़ंक्शन किसी भी फल के साथ काम करता है।',
  },
  juicer: {
    en: 'Juicer Machine activated! Inside the function body, the instructions run step by step.',
    kn: 'ಜ್ಯೂಸ್ ಯಂತ್ರ ಚಾಲನೆಯಾಗಿದೆ! ಫಂಕ್ಷನ್ ಒಳಗಿನ ಕೋಡ್ ಹಂತ ಹಂತವಾಗಿ ರನ್ ಆಗುತ್ತಿದೆ.',
    te: 'జ్యూస్ మెషిన్ ఆన్ అయింది! ఫంక్షన్ లోపలి కోడ్ దశలవారీగా అమలవుతోంది.',
    hi: 'जूस मशीन चालू हो गई! फ़ंक्शन के अंदर के निर्देश क्रम से चल रहे हैं।',
  },
  signal_green: {
    en: 'Green Signal clicked! Condition (signal == "green") is True -> Vehicles GO.',
    kn: 'ಹಸಿರು ಸಿಗ್ನಲ್ ಆಯ್ಕೆಯಾಗಿದೆ! ಶರತ್ತು ನಿಜವಾಗಿದ್ದು ವಾಹನಗಳು ಮುಂದೆ ಸಾಗುತ್ತವೆ.',
    te: 'ఆకుపచ్చ సిగ్నల్ ఎంచుకోబడింది! షరతు నిజమై వాహనాలు ముందుకు వెళ్తాయి.',
    hi: 'हरा सिग्नल चुना गया! शर्त सही होने पर गाड़ियाँ आगे बढ़ती हैं।',
  },
  signal_red: {
    en: 'Red Signal clicked! Condition is False -> else branch runs: Vehicles STOP.',
    kn: 'ಕೆಂಪು ಸಿಗ್ನಲ್ ಆಯ್ಕೆಯಾಗಿದೆ! ಶರತ್ತು ಸುಳ್ಳಾಗಿದ್ದು else ಭಾಗದಿಂದ ವಾಹನಗಳು ನಿಲ್ಲುತ್ತವೆ.',
    te: 'ఎరుపు సిగ్నల్ ఎంచుకోబడింది! షరతు తప్పై else భాగం ద్వారా వాహనాలు ఆగుతాయి.',
    hi: 'लाल सिग्नल चुना गया! शर्त गलत होने पर else भाग से गाड़ियाँ रुकती हैं।',
  },
  container: {
    en: 'Labelled Container clicked! A variable stores a value under a clear label name.',
    kn: 'ಲೇಬಲ್ ಡಬ್ಬಿ ಆಯ್ಕೆಯಾಗಿದೆ! ವೇರಿಯೇಬಲ್ ಒಂದು ಹೆಸರಿನೊಂದಿಗೆ ಮೌಲ್ಯವನ್ನು ಸಂಗ್ರಹಿಸುತ್ತದೆ.',
    te: 'లేబుల్ డబ్బా ఎంచుకోబడింది! వేరియబుల్ ఒక పేరుతో విలువను దాచుతుంది.',
    hi: 'लेबल डिब्बा चुना गया! वेरिएबल एक नाम के साथ मान को सुरक्षित रखता है।',
  },
  basket: {
    en: 'School Bag / Basket clicked! Items sit in order at index 0, 1, 2 inside a list.',
    kn: 'ಬ್ಯಾಗ್ / ಬುಟ್ಟಿ ಆಯ್ಕೆಯಾಗಿದೆ! ವಸ್ತುಗಳು index 0, 1, 2 ಕ್ರಮದಲ್ಲಿ ಸಂಗ್ರಹವಾಗುತ್ತವೆ.',
    te: 'బ్యాగ్ / బుట్ట ఎంచుకోబడింది! వస్తువులు index 0, 1, 2 క్రమంలో ఉంటాయి.',
    hi: 'बैग / टोकरी चुनी गई! वस्तुएँ index 0, 1, 2 क्रम में रखी जाती हैं।',
  },
  factory: {
    en: 'Factory Machine clicked! A loop repeats the exact same task for every item.',
    kn: 'ಕಾರ್ಖಾನೆ ಯಂತ್ರ ಆಯ್ಕೆಯಾಗಿದೆ! ಲೂಪ್ ಪ್ರತಿ ವಸ್ತುವಿಗೂ ಅದೇ ಕೆಲಸವನ್ನು ಪುನರಾವರ್ತಿಸುತ್ತದೆ.',
    te: 'ఫ్యాక్టరీ మెషిన్ ఎంచుకోబడింది! లూప్ ప్రతి వస్తువుకు అదే పనిని పునరావృతం చేస్తుంది.',
    hi: 'फ़ैक्टरी मशीन चुनी गई! लूप हर आइटम के लिए वही काम दोहराता है।',
  },
  vault: {
    en: 'Security Vault clicked! Encapsulation and transactions protect critical data.',
    kn: 'ಭದ್ರತಾ ವಾಲ್ಟ್ ಆಯ್ಕೆಯಾಗಿದೆ! ಎನ್‌ಕ್ಯಾಪ್ಸುಲೇಷನ್ ಮತ್ತು ಟ್ರಾನ್ಸಾಕ್ಷನ್ ಡೇಟಾವನ್ನು ರಕ್ಷಿಸುತ್ತವೆ.',
    te: 'సెక్యూరిటీ వాల్ట్ ఎంచుకోబడింది! ఎన్‌క్యాప్సుಲೇషన్ మరియు ట్రాన్సాక్షన్ డేటాను రక్షిస్తాయి.',
    hi: 'सिक्योरिटी वॉल्ट चुना गया! एनकैप्सुलेशन और ट्रांज़ैक्शन डेटा को सुरक्षित रखते हैं।',
  },
  default_prop: {
    en: 'Interactive 3D object triggered! Watch how the real-world action maps to code.',
    kn: '3D ವಸ್ತು ಆಯ್ಕೆಯಾಗಿದೆ! ನಿಜ ಜೀವನದ ಕ್ರಿಯೆ ಕೋಡ್‌ಗೆ ಹೇಗೆ ಸಂಬಂಧಿಸಿದೆ ನೋಡಿ.',
    te: '3D వస్తువు ఎంచుకోబడింది! నిజ జీవిత చర్య కోడ్‌కు ఎలా సరిపోతుందో చూడండి.',
    hi: '3D ऑब्जेक्ट चुना गया! देखें कि वास्तविक क्रिया कोड से कैसे जुड़ती है।',
  },
} as const;

// Multi-angle camera shots per story step (Wide -> Medium -> Pick -> Close-Up -> Code Angle -> Action -> Serve -> Hero Orbit)
const CAMERA_SHOTS: Array<{ pos: [number, number, number]; look: [number, number, number] }> = [
  { pos: [0.0, 4.4, 9.2], look: [0, 1.1, -0.3] },   // 0: Wide establishing shot
  { pos: [-2.4, 2.3, 5.2], look: [-0.8, 1.3, 0.2] }, // 1: Character entrance & dialogue
  { pos: [-1.4, 2.4, 3.8], look: [-0.7, 1.25, -0.2] }, // 2: Object selection
  { pos: [1.1, 2.0, 2.5], look: [0.8, 1.45, -0.3] },  // 3: Close-up on machine / core action
  { pos: [2.6, 2.8, 5.6], look: [0.2, 1.25, -0.2] },  // 4: Code connection side angle
  { pos: [0.6, 2.1, 3.2], look: [0.8, 1.5, -0.2] },   // 5: Function call / execution close-up
  { pos: [-1.9, 2.2, 4.2], look: [-0.4, 1.25, 0.1] }, // 6: Serving output / reward
  { pos: [0.0, 3.5, 7.2], look: [0, 1.2, -0.2] },   // 7: Summary hero orbit
];

function createHumanFigure(shirtColor: number, pantsColor: number, skinColor = 0xf2c6a0): THREE.Group {
  const group = new THREE.Group();

  const legGeo = new THREE.CylinderGeometry(0.11, 0.1, 0.72, 12);
  const legMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.7 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  leftLeg.name = 'leftLeg';
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.14, 0.36, 0);
  rightLeg.name = 'rightLeg';
  rightLeg.castShadow = true;
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.68, 0.28),
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.5 })
  );
  torso.position.y = 1.05;
  torso.castShadow = true;
  group.add(torso);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.62;
  headGroup.name = 'head';

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 18, 18),
    new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.45 })
  );
  head.castShadow = true;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  hair.position.y = 0.04;

  const eyeGeo = new THREE.SphereGeometry(0.03, 8, 8);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.075, 0.02, 0.2);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.075, 0.02, 0.2);

  headGroup.add(head, hair, leftEye, rightEye);
  group.add(headGroup);

  const armGeo = new THREE.CylinderGeometry(0.08, 0.075, 0.58, 10);
  const armMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.5 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.35, 1.05, 0);
  leftArm.name = 'leftArm';
  leftArm.castShadow = true;
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.35, 1.05, 0);
  rightArm.name = 'rightArm';
  rightArm.castShadow = true;
  group.add(leftArm, rightArm);

  return group;
}

function animateHuman(
  actor: THREE.Group,
  elapsed: number,
  options: { walking?: boolean; talking?: boolean; gesturing?: boolean }
) {
  const leftLeg = actor.getObjectByName('leftLeg');
  const rightLeg = actor.getObjectByName('rightLeg');
  const leftArm = actor.getObjectByName('leftArm');
  const rightArm = actor.getObjectByName('rightArm');
  const head = actor.getObjectByName('head');

  if (options.walking) {
    const swing = Math.sin(elapsed * 7) * 0.42;
    if (leftLeg) leftLeg.rotation.x = swing;
    if (rightLeg) rightLeg.rotation.x = -swing;
    if (leftArm) leftArm.rotation.x = -swing * 0.7;
    if (rightArm) rightArm.rotation.x = swing * 0.7;
    actor.position.y = Math.abs(Math.sin(elapsed * 7)) * 0.05;
  } else {
    if (leftLeg) leftLeg.rotation.x = 0;
    if (rightLeg) rightLeg.rotation.x = 0;
    if (leftArm) leftArm.rotation.x = options.talking ? Math.sin(elapsed * 4) * 0.18 - 0.15 : 0;
    if (rightArm) {
      rightArm.rotation.x = options.gesturing
        ? -0.95 + Math.sin(elapsed * 6) * 0.25
        : options.talking
        ? -0.4 + Math.cos(elapsed * 4.5) * 0.2
        : 0;
    }
    actor.position.y = Math.sin(elapsed * 2) * 0.015;
  }

  if (head) {
    head.rotation.y = options.talking ? Math.sin(elapsed * 2.5) * 0.16 : Math.sin(elapsed * 0.9) * 0.06;
    head.rotation.x = options.talking ? Math.sin(elapsed * 5) * 0.06 : 0;
  }
}

export const RealWorld3DScene: React.FC<RealWorld3DSceneProps> = ({
  sceneKind,
  topicSlug = '',
  stepIndex,
  actionTag,
  isPlaying,
  speed,
  lang,
  onInteract,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stepRef = useRef(stepIndex);
  const actionRef = useRef(actionTag);
  const playingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const langRef = useRef(lang);
  const onInteractRef = useRef(onInteract);

  stepRef.current = stepIndex;
  actionRef.current = actionTag;
  playingRef.current = isPlaying;
  speedRef.current = speed;
  langRef.current = lang;
  onInteractRef.current = onInteract;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x93d5f5);
    scene.fog = new THREE.FogExp2(0x93d5f5, 0.016);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(...CAMERA_SHOTS[0].pos);
    camera.lookAt(...CAMERA_SHOTS[0].look);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Bright cheerful daytime 3-point lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(6, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xfef08a, 0.75, 22);
    rimLight.position.set(-4.5, 4.5, 3.0);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0x38bdf8, 0.55, 16);
    warmFill.position.set(3.5, 2.8, 3.0);
    scene.add(warmFill);

    // Daytime street diorama base: sidewalk, striped curb & asphalt road
    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.25, 9),
      new THREE.MeshStandardMaterial({ color: 0xe2d5c1, roughness: 0.9 })
    );
    sidewalk.position.set(0, -0.125, -1.2);
    sidewalk.receiveShadow = true;
    scene.add(sidewalk);

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.16, 4.5),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 })
    );
    road.position.set(0, -0.16, 5.1);
    road.receiveShadow = true;
    scene.add(road);

    // Striped black-and-white bus-stand curb
    for (let i = -7; i <= 7; i++) {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(0.96, 0.22, 0.35),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0x1e293b, roughness: 0.65 })
      );
      curb.position.set(i, 0.02, 2.95);
      curb.receiveShadow = true;
      scene.add(curb);
    }

    // Ambient celebration sparkles (visible on final output / summary scenes)
    const sparkleGroup = new THREE.Group();
    const sparkleColors = [0xfbbf24, 0x38bdf8, 0x10b981, 0xec4899];
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09),
        new THREE.MeshBasicMaterial({ color: sparkleColors[i % sparkleColors.length] })
      );
      sp.position.set((Math.random() - 0.5) * 4.5, 1.5 + Math.random() * 2.2, (Math.random() - 0.5) * 2.5);
      sparkleGroup.add(sp);
    }
    sparkleGroup.visible = false;
    scene.add(sparkleGroup);

    const interactives: InteractiveEntry[] = [];
    const animatedRefs: {
      customer?: THREE.Group;
      shopkeeper?: THREE.Group;
      mango?: THREE.Mesh;
      orange?: THREE.Mesh;
      apple?: THREE.Mesh;
      blade?: THREE.Mesh;
      juiceFill?: THREE.Mesh;
      servedCup?: THREE.Group;
      signalLights?: { red: THREE.Mesh; yellow: THREE.Mesh; green: THREE.Mesh; car: THREE.Group };
      conveyorBoxes?: THREE.Mesh[];
      containers?: THREE.Mesh[];
      basketItems?: THREE.Mesh[];
      vaultDoor?: THREE.Mesh;
      heroActor?: THREE.Group;
      propCluster?: THREE.Group;
    } = {};

    const registerInteractive = (mesh: THREE.Object3D, id: string, messages: Record<LangCode, string>) => {
      interactives.push({ mesh, id, messages });
    };

    if (sceneKind === 'juice_shop') {
      // Reference-inspired Turquoise Juice Shop + Green Tree + Bus Stop Bench
      const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 3.5, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x2ba4b8, roughness: 0.72 })
      );
      backWall.position.set(-0.6, 1.75, -2.45);
      backWall.receiveShadow = true;
      scene.add(backWall);

      // Wooden chalkboard menu behind shopkeeper
      const menuFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 1.45, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
      );
      menuFrame.position.set(-1.35, 2.35, -2.28);
      const menuBoard = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.25, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      menuBoard.position.set(-1.35, 2.35, -2.27);
      scene.add(menuFrame, menuBoard);

      // Wooden syrup shelf + colorful bottles
      const wallShelf = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.1, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
      );
      wallShelf.position.set(1.2, 2.25, -2.18);
      scene.add(wallShelf);
      [0xef4444, 0xfbbf24, 0xf97316].forEach((bCol, idx) => {
        const bottle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 0.42, 12),
          new THREE.MeshStandardMaterial({ color: bCol, roughness: 0.35 })
        );
        bottle.position.set(0.8 + idx * 0.38, 2.52, -2.18);
        scene.add(bottle);
      });

      // Bright yellow-orange shop awning
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.38, 1.75),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
      );
      awning.position.set(-0.6, 3.45, -1.65);
      awning.castShadow = true;
      scene.add(awning);

      // Stylized low-poly green tree behind shop (just like the reference)
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.34, 2.2, 10),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
      );
      trunk.position.set(-4.3, 1.1, -2.3);
      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.75, 1),
        new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 })
      );
      canopy.position.set(-4.1, 3.9, -2.1);
      scene.add(trunk, canopy);

      // Bus-stop shelter & bench next to the juice shop
      const benchSeat = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.14, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x92400e })
      );
      benchSeat.position.set(4.1, 0.55, -1.2);
      const benchLegL = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.55, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x334155 })
      );
      benchLegL.position.set(3.0, 0.275, -1.2);
      const benchLegR = benchLegL.clone();
      benchLegR.position.x = 5.2;
      scene.add(benchSeat, benchLegL, benchLegR);

      // Two seated friends on the bus-stop bench (purple & orange shirts)
      const friendPurple = createHumanFigure(0x9333ea, 0x1e293b);
      friendPurple.position.set(3.55, 0.22, -1.15);
      const friendOrange = createHumanFigure(0xf97316, 0x1e293b);
      friendOrange.position.set(4.55, 0.22, -1.15);
      scene.add(friendPurple, friendOrange);

      // Clean grey/silver shop counter
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 1.05, 1.25),
        new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.55 })
      );
      counter.position.set(-0.5, 0.525, -0.35);
      counter.castShadow = true;
      counter.receiveShadow = true;
      scene.add(counter);

      const counterTop = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 0.1, 1.38),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
      );
      counterTop.position.set(-0.5, 1.08, -0.35);
      counterTop.receiveShadow = true;
      scene.add(counterTop);

      // Shopkeeper in white apron behind counter
      const shopkeeper = createHumanFigure(0xf8fafc, 0x1e293b);
      shopkeeper.position.set(-1.35, 0, -1.35);
      scene.add(shopkeeper);
      animatedRefs.shopkeeper = shopkeeper;

      // Customer in green shirt at counter
      const customer = createHumanFigure(0x22c55e, 0x1e293b);
      customer.position.set(-3.6, 0, 1.35);
      customer.rotation.y = 0.7;
      scene.add(customer);
      animatedRefs.customer = customer;

      // Clickable Fruits
      const mango = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, emissive: 0x78350f, emissiveIntensity: 0.3 })
      );
      mango.scale.set(1.22, 0.95, 0.95);
      mango.position.set(-1.6, 1.35, -0.2);
      mango.castShadow = true;
      scene.add(mango);
      animatedRefs.mango = mango;
      registerInteractive(mango, 'mango', INTERACT_MESSAGES.mango);

      const orange = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
      );
      orange.position.set(-1.0, 1.34, -0.2);
      orange.castShadow = true;
      scene.add(orange);
      animatedRefs.orange = orange;
      registerInteractive(orange, 'orange', INTERACT_MESSAGES.orange);

      const apple = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 20, 20),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
      );
      apple.position.set(-0.45, 1.33, -0.2);
      apple.castShadow = true;
      scene.add(apple);
      animatedRefs.apple = apple;
      registerInteractive(apple, 'apple', INTERACT_MESSAGES.apple);

      // Juicer Machine
      const juicerGroup = new THREE.Group();
      juicerGroup.position.set(0.85, 1.13, -0.35);

      const juicerBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.44, 0.4, 22),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.3 })
      );
      juicerBase.position.y = 0.2;
      juicerBase.castShadow = true;
      juicerGroup.add(juicerBase);

      const juicerJar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.25, 0.76, 22),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, roughness: 0.12 })
      );
      juicerJar.position.y = 0.78;
      juicerGroup.add(juicerJar);

      const juiceFill = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.21, 0.54, 20),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.4 })
      );
      juiceFill.position.y = 0.64;
      juiceFill.scale.y = 0.05;
      juicerGroup.add(juiceFill);
      animatedRefs.juiceFill = juiceFill;

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.04, 0.09),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85 })
      );
      blade.position.y = 0.45;
      juicerGroup.add(blade);
      animatedRefs.blade = blade;

      scene.add(juicerGroup);
      registerInteractive(juicerBase, 'juicer', INTERACT_MESSAGES.juicer);
      registerInteractive(juicerJar, 'juicer', INTERACT_MESSAGES.juicer);

      // Served Juice Cup
      const cupGroup = new THREE.Group();
      const cupGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.12, 0.44, 18),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
      );
      cupGlass.position.y = 0.22;
      const straw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8),
        new THREE.MeshStandardMaterial({ color: 0xec4899 })
      );
      straw.position.set(0.04, 0.46, 0);
      straw.rotation.z = -0.22;
      cupGroup.add(cupGlass, straw);
      cupGroup.position.set(1.85, 1.13, -0.1);
      cupGroup.visible = false;
      scene.add(cupGroup);
      animatedRefs.servedCup = cupGroup;
    } else if (sceneKind === 'traffic_signal') {
      const road = new THREE.Mesh(
        new THREE.BoxGeometry(11.5, 0.08, 2.8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
      );
      road.position.set(0, 0.04, 0.4);
      scene.add(road);

      for (let i = -4; i <= 4; i += 2) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.02, 0.14),
          new THREE.MeshBasicMaterial({ color: 0xf8fafc })
        );
        stripe.position.set(i, 0.09, 0.4);
        scene.add(stripe);
      }

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 3.3, 12),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65 })
      );
      pole.position.set(1.6, 1.65, -1.1);
      scene.add(pole);

      const housing = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 1.65, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      housing.position.set(1.6, 2.9, -1.1);
      scene.add(housing);

      const redLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.8 })
      );
      redLight.position.set(1.6, 3.35, -0.84);
      scene.add(redLight);
      registerInteractive(redLight, 'signal_red', INTERACT_MESSAGES.signal_red);

      const yellowLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.2 })
      );
      yellowLight.position.set(1.6, 2.9, -0.84);
      scene.add(yellowLight);

      const greenLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9 })
      );
      greenLight.position.set(1.6, 2.45, -0.84);
      scene.add(greenLight);
      registerInteractive(greenLight, 'signal_green', INTERACT_MESSAGES.signal_green);

      const car = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.52, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
      );
      body.position.y = 0.45;
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.4, 0.76),
        new THREE.MeshStandardMaterial({ color: 0x0284c7 })
      );
      cabin.position.set(-0.1, 0.88, 0);
      car.add(body, cabin);
      car.position.set(-2.5, 0, 0.4);
      scene.add(car);

      const officer = createHumanFigure(0x2563eb, 0x0f172a);
      officer.position.set(0.4, 0, -1.2);
      scene.add(officer);
      animatedRefs.heroActor = officer;

      animatedRefs.signalLights = { red: redLight, yellow: yellowLight, green: greenLight, car };
    } else if (sceneKind === 'factory_conveyor') {
      const belt = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 0.52, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 })
      );
      belt.position.set(0, 0.55, 0);
      scene.add(belt);
      registerInteractive(belt, 'factory', INTERACT_MESSAGES.factory);

      const boxes: THREE.Mesh[] = [];
      const colors = [0x38bdf8, 0x10b981, 0xf59e0b, 0xa855f7];
      for (let i = 0; i < 4; i++) {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.58, 0.58),
          new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.35 })
        );
        box.position.set(-2.4 + i * 1.5, 1.12, 0);
        box.castShadow = true;
        scene.add(box);
        boxes.push(box);
        registerInteractive(box, 'factory', INTERACT_MESSAGES.factory);
      }
      animatedRefs.conveyorBoxes = boxes;

      const worker = createHumanFigure(0xf59e0b, 0x1e293b);
      worker.position.set(-2.2, 0, -1.4);
      scene.add(worker);
      animatedRefs.heroActor = worker;
    } else if (sceneKind === 'shop_containers' || sceneKind === 'inventory_ledger') {
      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 0.22, 1.6),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
      );
      shelf.position.set(0, 0.9, -0.3);
      scene.add(shelf);

      const containers: THREE.Mesh[] = [];
      const colors = [0x22c55e, 0x3b82f6, 0xf59e0b, 0xec4899];
      for (let i = 0; i < 4; i++) {
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(0.78, 0.78, 0.78),
          new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.35 })
        );
        crate.position.set(-2.1 + i * 1.4, 1.42, -0.3);
        crate.castShadow = true;
        scene.add(crate);
        containers.push(crate);
        registerInteractive(crate, 'container', INTERACT_MESSAGES.container);
      }
      animatedRefs.containers = containers;

      const keeper = createHumanFigure(0x8b5cf6, 0x1e293b);
      keeper.position.set(-0.6, 0, 1.35);
      keeper.rotation.y = Math.PI;
      scene.add(keeper);
      animatedRefs.heroActor = keeper;
    } else if (sceneKind === 'shopping_basket') {
      const basket = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.9, 1.7),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.55, roughness: 0.3 })
      );
      basket.position.set(0, 0.55, 0);
      scene.add(basket);
      registerInteractive(basket, 'basket', INTERACT_MESSAGES.basket);

      const items: THREE.Mesh[] = [];
      const colors = [0xfbbf24, 0xef4444, 0x22c55e];
      for (let i = 0; i < 3; i++) {
        const item = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 18, 18),
          new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.35 })
        );
        item.position.set(-0.75 + i * 0.75, 1.08, 0);
        scene.add(item);
        items.push(item);
        registerInteractive(item, 'basket', INTERACT_MESSAGES.basket);
      }
      animatedRefs.basketItems = items;

      const shopper = createHumanFigure(0x14b8a6, 0x334155);
      shopper.position.set(-2.1, 0, 0.95);
      shopper.rotation.y = 0.7;
      scene.add(shopper);
      animatedRefs.heroActor = shopper;
    } else if (sceneKind === 'bank_vault') {
      const vaultBody = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 2.6, 1.9),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.3 })
      );
      vaultBody.position.set(0, 1.3, -0.5);
      scene.add(vaultBody);

      const vaultDoor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.82, 0.82, 0.2, 24),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 })
      );
      vaultDoor.rotation.x = Math.PI / 2;
      vaultDoor.position.set(0, 1.3, 0.5);
      scene.add(vaultDoor);
      animatedRefs.vaultDoor = vaultDoor;
      registerInteractive(vaultDoor, 'vault', INTERACT_MESSAGES.vault);

      const guard = createHumanFigure(0x2563eb, 0x0f172a);
      guard.position.set(-2.0, 0, 1.0);
      guard.rotation.y = 0.4;
      scene.add(guard);
      animatedRefs.heroActor = guard;
    } else if (sceneKind === 'classroom') {
      const slug = topicSlug.toLowerCase();
      if (slug.includes('feature') || slug.includes('jdk') || slug.includes('install')) {
        // Multi-device platform hub (Laptop + Smartphone + Cloud Server)
        const desk = new THREE.Mesh(
          new THREE.BoxGeometry(6.4, 0.22, 2.2),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 })
        );
        desk.position.set(0, 0.8, -0.3);
        scene.add(desk);

        const cluster = new THREE.Group();
        // Laptop
        const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.9), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
        laptopBase.position.set(-1.9, 0.96, 0);
        const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.4 }));
        laptopScreen.position.set(-1.9, 1.4, -0.4);
        // Server Tower
        const server = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.6, 0.95), new THREE.MeshStandardMaterial({ color: 0x6366f1, emissive: 0x312e81, emissiveIntensity: 0.3 }));
        server.position.set(0, 1.7, -0.2);
        // Smartphone
        const phone = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 0.12), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.35 }));
        phone.position.set(1.9, 1.45, 0);
        cluster.add(laptopBase, laptopScreen, server, phone);
        cluster.children.forEach((c) => registerInteractive(c, 'default_prop', INTERACT_MESSAGES.default_prop));
        scene.add(cluster);
        animatedRefs.propCluster = cluster;

        const engineer = createHumanFigure(0x2563eb, 0x1e293b);
        engineer.position.set(-2.9, 0, 1.1);
        engineer.rotation.y = 0.65;
        scene.add(engineer);
        animatedRefs.heroActor = engineer;
      } else {
        // Smart Classroom with desks + podium + glowing globe
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(4.8, 2.2, 0.2),
          new THREE.MeshStandardMaterial({ color: 0x064e3b, emissive: 0x10b981, emissiveIntensity: 0.15 })
        );
        board.position.set(0, 1.85, -1.8);
        scene.add(board);

        const podium = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 1.0, 0.7),
          new THREE.MeshStandardMaterial({ color: 0x92400e })
        );
        podium.position.set(-1.6, 0.5, -0.2);
        scene.add(podium);

        const cluster = new THREE.Group();
        const globe = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 20, 20),
          new THREE.MeshStandardMaterial({ color: 0x10b981, wireframe: true })
        );
        globe.position.set(0.6, 1.3, 0.1);
        const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.5), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
        book1.position.set(-0.6, 0.9, 0.4);
        const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.5), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
        book2.position.set(1.8, 0.9, 0.4);
        cluster.add(globe, book1, book2);
        cluster.children.forEach((c) => registerInteractive(c, 'default_prop', INTERACT_MESSAGES.default_prop));
        scene.add(cluster);
        animatedRefs.propCluster = cluster;

        const teacher = createHumanFigure(0x10b981, 0x1e293b);
        teacher.position.set(-2.4, 0, 0.85);
        teacher.rotation.y = 0.6;
        scene.add(teacher);
        animatedRefs.heroActor = teacher;
      }
    } else if (sceneKind === 'checkout_counter') {
      // Supermarket Checkout Counter + Cash Register + Scanner Arch
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 1.0, 1.4),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
      );
      counter.position.set(0, 0.5, -0.2);
      scene.add(counter);

      const register = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.65, 0.75),
        new THREE.MeshStandardMaterial({ color: 0x1e293b })
      );
      register.position.set(1.5, 1.32, -0.2);
      scene.add(register);

      const cluster = new THREE.Group();
      [0x22c55e, 0xfbbf24, 0x38bdf8].forEach((col, i) => {
        const item = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.24, 0.55, 14),
          new THREE.MeshStandardMaterial({ color: col })
        );
        item.position.set(-1.6 + i * 0.9, 1.28, 0);
        cluster.add(item);
        registerInteractive(item, 'default_prop', INTERACT_MESSAGES.default_prop);
      });
      scene.add(cluster);
      animatedRefs.propCluster = cluster;

      const cashier = createHumanFigure(0xf97316, 0x1e293b);
      cashier.position.set(0.2, 0, -1.3);
      scene.add(cashier);
      animatedRefs.heroActor = cashier;
    } else if (sceneKind === 'blueprint_workshop') {
      // Vehicle / Robot Blueprint Assembly Pedestal
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.5, 0.35, 24),
        new THREE.MeshStandardMaterial({ color: 0x312e81, metalness: 0.35 })
      );
      pedestal.position.set(0, 0.18, 0);
      scene.add(pedestal);

      const cluster = new THREE.Group();
      const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.6, 1.15),
        new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.3 })
      );
      chassis.position.set(0, 0.9, 0);
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.55, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 })
      );
      cabin.position.set(-0.1, 1.48, 0);
      cluster.add(chassis, cabin);
      cluster.children.forEach((c) => registerInteractive(c, 'default_prop', INTERACT_MESSAGES.default_prop));
      scene.add(cluster);
      animatedRefs.propCluster = cluster;

      const designer = createHumanFigure(0x8b5cf6, 0x1e293b);
      designer.position.set(-2.5, 0, 0.95);
      designer.rotation.y = 0.6;
      scene.add(designer);
      animatedRefs.heroActor = designer;
    } else {
      // Bridge Network: Twin Data Towers + Glowing Connecting Bridge
      const leftTower = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 2.4, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4 })
      );
      leftTower.position.set(-2.4, 1.2, -0.3);
      const rightTower = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 2.4, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xa855f7 })
      );
      rightTower.position.set(2.4, 1.2, -0.3);
      const bridgeDeck = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.22, 0.85),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.25 })
      );
      bridgeDeck.position.set(0, 1.45, -0.3);
      scene.add(leftTower, rightTower, bridgeDeck);

      const cluster = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const packet = new THREE.Mesh(
          new THREE.SphereGeometry(0.26, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.4 })
        );
        packet.position.set(-1.3 + i * 1.3, 1.85, -0.3);
        cluster.add(packet);
        registerInteractive(packet, 'default_prop', INTERACT_MESSAGES.default_prop);
      }
      scene.add(cluster);
      animatedRefs.propCluster = cluster;

      const architect = createHumanFigure(0x06b6d4, 0x1e293b);
      architect.position.set(-2.6, 0, 1.1);
      architect.rotation.y = 0.55;
      scene.add(architect);
      animatedRefs.heroActor = architect;
    }

    // Raycaster for clicks
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handlePointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hits = raycaster.intersectObjects(
        interactives.map((entry) => entry.mesh),
        true
      );
      if (hits.length > 0 && onInteractRef.current) {
        const hitObj = hits[0].object;
        const found = interactives.find(
          (entry) => entry.mesh === hitObj || entry.mesh.children.includes(hitObj)
        );
        if (found) {
          const l = langRef.current;
          onInteractRef.current({
            objectId: found.id,
            message: found.messages[l] || found.messages.en,
          });
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const targetCamPos = new THREE.Vector3(...CAMERA_SHOTS[0].pos);
    const currentLook = new THREE.Vector3(...CAMERA_SHOTS[0].look);
    const targetLook = new THREE.Vector3(...CAMERA_SHOTS[0].look);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta() * (playingRef.current ? speedRef.current : 0.35);
      const elapsed = clock.elapsedTime;
      const step = stepRef.current;
      const action = actionRef.current;

      // Multi-angle smooth camera choreography
      const shot = CAMERA_SHOTS[step % CAMERA_SHOTS.length];
      targetCamPos.set(
        shot.pos[0] + Math.sin(elapsed * 0.45) * 0.25,
        shot.pos[1] + Math.cos(elapsed * 0.35) * 0.1,
        shot.pos[2]
      );
      targetLook.set(...shot.look);
      camera.position.lerp(targetCamPos, Math.min(1, dt * 2.2));
      currentLook.lerp(targetLook, Math.min(1, dt * 2.5));
      camera.lookAt(currentLook);

      // Show celebration sparkles in final scenes (6 & 7)
      sparkleGroup.visible = step >= 6;
      if (sparkleGroup.visible) {
        sparkleGroup.rotation.y += dt * 0.9;
        sparkleGroup.children.forEach((c, idx) => {
          c.position.y = 1.6 + ((elapsed * 0.7 + idx * 0.25) % 2.2);
          c.rotation.x += dt * 2.2;
        });
      }

      if (sceneKind === 'juice_shop') {
        const { customer, shopkeeper, mango, blade, juiceFill, servedCup } = animatedRefs;
        if (customer) {
          const targetX = step === 0 ? -2.2 : -1.25;
          const dist = Math.abs(targetX - customer.position.x);
          customer.position.x += (targetX - customer.position.x) * Math.min(1, dt * 2.2);
          animateHuman(customer, elapsed, {
            walking: dist > 0.12,
            talking: step === 1 || step === 6,
          });
        }
        if (shopkeeper) {
          animateHuman(shopkeeper, elapsed, {
            talking: step === 1 || step === 4 || step === 7,
            gesturing: action === 'blend_juice' || action === 'serve_customer' || step === 2 || step === 3,
          });
        }
        if (mango) {
          if (step >= 2 && step <= 3) {
            mango.position.lerp(new THREE.Vector3(0.85, 1.9 + Math.sin(elapsed * 4) * 0.08, -0.35), Math.min(1, dt * 3));
          } else {
            mango.position.lerp(new THREE.Vector3(-1.6, 1.35 + Math.sin(elapsed * 2) * 0.04, -0.2), Math.min(1, dt * 3));
          }
        }
        if (blade) {
          blade.rotation.y += step === 3 || step === 5 || action === 'blend_juice' ? dt * 22 : dt * 1.5;
        }
        if (juiceFill) {
          const targetScale = step >= 3 ? 1.0 : 0.08;
          juiceFill.scale.y += (targetScale - juiceFill.scale.y) * Math.min(1, dt * 2.5);
        }
        if (servedCup) {
          servedCup.visible = step >= 5;
          if (step >= 6) {
            servedCup.position.lerp(new THREE.Vector3(-0.7, 1.13, 0.18), Math.min(1, dt * 3));
          } else {
            servedCup.position.lerp(new THREE.Vector3(1.85, 1.13, -0.1), Math.min(1, dt * 3));
          }
        }
      } else if (sceneKind === 'traffic_signal' && animatedRefs.signalLights) {
        const isGo = step % 2 === 0;
        const { red, green, car } = animatedRefs.signalLights;
        (red.material as THREE.MeshStandardMaterial).emissiveIntensity = isGo ? 0.12 : 1.25;
        (green.material as THREE.MeshStandardMaterial).emissiveIntensity = isGo ? 1.25 : 0.12;
        if (isGo) {
          car.position.x += dt * 2.1;
          if (car.position.x > 3.8) car.position.x = -3.8;
        }
      } else if (sceneKind === 'factory_conveyor' && animatedRefs.conveyorBoxes) {
        animatedRefs.conveyorBoxes.forEach((box, idx) => {
          box.position.x += dt * 1.35;
          if (box.position.x > 3.3) box.position.x = -3.3;
          box.rotation.y = elapsed * 0.9 + idx;
        });
      } else if (animatedRefs.containers) {
        animatedRefs.containers.forEach((c, idx) => {
          c.position.y = 1.42 + (idx === step % animatedRefs.containers!.length ? Math.sin(elapsed * 4) * 0.18 + 0.16 : 0);
        });
      } else if (animatedRefs.basketItems) {
        animatedRefs.basketItems.forEach((item, idx) => {
          item.position.y = 1.08 + Math.sin(elapsed * 3 + idx) * 0.15;
        });
      } else if (animatedRefs.vaultDoor) {
        animatedRefs.vaultDoor.rotation.z += dt * (step >= 3 ? 1.8 : 0.3);
      } else if (animatedRefs.propCluster) {
        animatedRefs.propCluster.children.forEach((child, idx) => {
          child.rotation.y += dt * 1.1;
          child.position.y = 0.9 + Math.sin(elapsed * 2.5 + idx) * 0.14;
        });
      }

      if (animatedRefs.heroActor) {
        animateHuman(animatedRefs.heroActor, elapsed, {
          talking: true,
          gesturing: step >= 2 && step <= 5,
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.dispose();
    };
  }, [sceneKind, topicSlug]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[320px] sm:h-[380px] rounded-xl overflow-hidden border border-slate-700/70 bg-slate-950 cursor-pointer"
      title="Click 3D objects to interact"
    />
  );
};
