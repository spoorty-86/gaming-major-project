import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Crosshair, Heart, Shield, Volume2, VolumeX } from 'lucide-react';

interface SkinColors {
  primary_color: string;
  secondary_color: string;
  visor_color: string;
}

interface Arena3DProps {
  worldSlug: 'python' | 'java' | 'sql';
  initialEnemyCount: number;
  enemySpeed: number;
  enemyHp: number;
  paused: boolean;
  playerHp: number;
  skinColors: SkinColors;
  onEnemyDefeated: () => void;
  onPlayerDamaged: (damage: number) => void;
  onPlayerHealed: (amount: number) => void;
}

interface BoxObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
}

interface EnemyEntity {
  id: number;
  mesh: THREE.Group;
  hpBarFill: THREE.Mesh;
  hp: number;
  maxHp: number;
  patrolAngle: number;
  fireCooldown: number;
  hitFlash: number;
}

interface Projectile {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  fromPlayer: boolean;
  life: number;
}

interface Particle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
}

interface MedkitEntity {
  mesh: THREE.Group;
  active: boolean;
  respawnTimer: number;
}

export const Arena3D: React.FC<Arena3DProps> = ({
  worldSlug,
  initialEnemyCount,
  enemySpeed,
  enemyHp,
  paused,
  playerHp,
  skinColors,
  onEnemyDefeated,
  onPlayerDamaged,
  onPlayerHealed,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const radarRef = useRef<HTMLCanvasElement>(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hitMarker, setHitMarker] = useState(false);
  const [damageFlash, setDamageFlash] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const callbacksRef = useRef({
    onEnemyDefeated,
    onPlayerDamaged,
    onPlayerHealed,
  });
  callbacksRef.current = { onEnemyDefeated, onPlayerDamaged, onPlayerHealed };

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  // Virtual touch/button input state shared with loop
  const virtualInputRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    fire: false,
    turnLeft: false,
    turnRight: false,
  });

  // Unlock pointer automatically when modal pauses the game
  useEffect(() => {
    if (paused && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Simple WebAudio synth for laser/hit/explosion feedback
    let audioCtx: AudioContext | null = null;
    const playTone = (freq: number, endFreq: number, dur: number, type: OscillatorType = 'sawtooth', vol = 0.08) => {
      if (mutedRef.current) return;
      try {
        if (!audioCtx) {
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          audioCtx = new Ctx();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), audioCtx.currentTime + dur);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + dur);
      } catch {
        // Ignore autoplay restrictions
      }
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      setWebglError('3D WebGL context could not be initialized on this browser.');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // World Theme Palette
    const theme =
      worldSlug === 'python'
        ? {
            bg: 0x041410,
            fog: 0x051b15,
            ground: 0x08231b,
            grid1: 0x10b981,
            grid2: 0x064e3b,
            accent: 0x10b981,
            secondary: 0x22d3ee,
            enemy: 0xf43f5e,
          }
        : worldSlug === 'java'
          ? {
              bg: 0x05091a,
              fog: 0x070d26,
              ground: 0x0b1229,
              grid1: 0x3b82f6,
              grid2: 0x1e1b4b,
              accent: 0x38bdf8,
              secondary: 0xa855f7,
              enemy: 0xf97316,
            }
          : {
              bg: 0x120a06,
              fog: 0x140d09,
              ground: 0x181312,
              grid1: 0xf97316,
              grid2: 0x164e63,
              accent: 0xf97316,
              secondary: 0x06b6d4,
              enemy: 0xec4899,
            };

    scene.background = new THREE.Color(theme.bg);
    scene.fog = new THREE.FogExp2(theme.fog, 0.015);

    const camera = new THREE.PerspectiveCamera(62, container.clientWidth / container.clientHeight, 0.1, 180);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(22, 36, 18);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 5;
    dirLight.shadow.camera.far = 100;
    const d = 38;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    const accentPoint = new THREE.PointLight(theme.accent, 2.2, 45);
    accentPoint.position.set(0, 12, 0);
    scene.add(accentPoint);

    // Arena Floor & Tactical Grid
    const ARENA_HALF = 34;
    const floorGeo = new THREE.PlaneGeometry(ARENA_HALF * 2 + 12, ARENA_HALF * 2 + 12);
    const floorMat = new THREE.MeshStandardMaterial({
      color: theme.ground,
      roughness: 0.85,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(ARENA_HALF * 2, 34, theme.grid1, theme.grid2);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // Battle Royale Closing Energy Ring Perimeter
    const ringGeo = new THREE.RingGeometry(ARENA_HALF - 0.35, ARENA_HALF, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: theme.accent,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.08;
    scene.add(ringMesh);

    const wallGeo = new THREE.CylinderGeometry(ARENA_HALF, ARENA_HALF, 7, 48, 1, true);
    const wallMat = new THREE.MeshBasicMaterial({
      color: theme.accent,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
    });
    const zoneWall = new THREE.Mesh(wallGeo, wallMat);
    zoneWall.position.y = 3.5;
    scene.add(zoneWall);

    // Obstacles & World-Themed Scenery
    const obstacles: BoxObstacle[] = [];
    const addCoverBox = (x: number, z: number, w: number, h: number, dDepth: number, color: number, emissive = 0x000000) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, dDepth),
        new THREE.MeshStandardMaterial({
          color,
          emissive,
          emissiveIntensity: emissive ? 0.35 : 0,
          roughness: 0.55,
          metalness: 0.4,
        })
      );
      mesh.position.set(x, h / 2, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      // Glowing neon trim on top
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.08, 0.12, dDepth + 0.08),
        new THREE.MeshBasicMaterial({ color: theme.accent })
      );
      trim.position.set(x, h + 0.06, z);
      scene.add(trim);

      obstacles.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - dDepth / 2,
        maxZ: z + dDepth / 2,
        topY: h,
      });
    };

    const coverCoords: Array<[number, number, number, number, number]> = [
      [-10, -8, 3.2, 2.4, 3.2],
      [10, -9, 3.6, 2.8, 2.6],
      [-12, 11, 2.8, 2.2, 3.8],
      [12, 10, 3.4, 2.6, 3.0],
      [0, -16, 5.0, 2.2, 2.4],
      [-19, 0, 2.5, 3.2, 5.2],
      [19, 1, 2.5, 3.2, 5.2],
      [0, 14, 4.5, 1.8, 2.4],
    ];

    coverCoords.forEach(([x, z, w, h, dd], idx) => {
      const boxCol =
        worldSlug === 'python'
          ? idx % 2 === 0
            ? 0x134e4a
            : 0x1e3a2f
          : worldSlug === 'java'
            ? idx % 2 === 0
              ? 0x1e293b
              : 0x312e81
            : idx % 2 === 0
              ? 0x292524
              : 0x164e63;
      addCoverBox(x, z, w, h, dd, boxCol, idx % 3 === 0 ? theme.secondary : 0x000000);
    });

    // World-specific ambient structures around perimeter
    if (worldSlug === 'python') {
      // Futuristic Cyber-Jungle Trees & Bioluminescent Crystals
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const r = 27 + (i % 3) * 2.5;
        const tx = Math.cos(angle) * r;
        const tz = Math.sin(angle) * r;

        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.4, 0.65, 6.5, 8),
          new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 })
        );
        trunk.position.set(tx, 3.25, tz);
        trunk.castShadow = true;
        scene.add(trunk);

        const canopy = new THREE.Mesh(
          new THREE.ConeGeometry(2.8, 4.2, 7),
          new THREE.MeshStandardMaterial({
            color: 0x059669,
            emissive: 0x10b981,
            emissiveIntensity: 0.28,
            roughness: 0.6,
          })
        );
        canopy.position.set(tx, 7.2, tz);
        scene.add(canopy);
      }
    } else if (worldSlug === 'java') {
      // Cyber City Neon Skyscrapers around arena
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2;
        const r = 39 + (i % 2) * 5;
        const bx = Math.cos(angle) * r;
        const bz = Math.sin(angle) * r;
        const bh = 14 + (i % 4) * 6;
        const bldg = new THREE.Mesh(
          new THREE.BoxGeometry(6, bh, 6),
          new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            emissive: i % 2 === 0 ? 0x1d4ed8 : 0x6d28d9,
            emissiveIntensity: 0.35,
            roughness: 0.3,
          })
        );
        bldg.position.set(bx, bh / 2, bz);
        scene.add(bldg);
      }
    } else {
      // SQL Underground Database Lab Server Vaults & Overhead Conduits
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * Math.PI * 2;
        const r = 28;
        const sx = Math.cos(angle) * r;
        const sz = Math.sin(angle) * r;
        const rack = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 7.5, 1.8),
          new THREE.MeshStandardMaterial({
            color: 0x1c1917,
            emissive: i % 2 === 0 ? 0xf97316 : 0x06b6d4,
            emissiveIntensity: 0.35,
            metalness: 0.7,
            roughness: 0.25,
          })
        );
        rack.position.set(sx, 3.75, sz);
        rack.lookAt(0, 3.75, 0);
        scene.add(rack);
      }
    }

    // Floating Ambient Particles
    const ambientCount = 90;
    const ambPositions = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      ambPositions[i * 3] = (Math.random() - 0.5) * 62;
      ambPositions[i * 3 + 1] = 1 + Math.random() * 10;
      ambPositions[i * 3 + 2] = (Math.random() - 0.5) * 62;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPositions, 3));
    const ambMat = new THREE.PointsMaterial({ color: theme.accent, size: 0.25, transparent: true, opacity: 0.75 });
    const ambPoints = new THREE.Points(ambGeo, ambMat);
    scene.add(ambPoints);

    // ================= THIRD-PERSON PLAYER CHARACTER RIG =================
    const playerGroup = new THREE.Group();
    const pPrimary = new THREE.Color(skinColors.primary_color || '#0ea5e9');
    const pSecondary = new THREE.Color(skinColors.secondary_color || '#1e293b');
    const pVisor = new THREE.Color(skinColors.visor_color || '#38bdf8');

    const armorMat = new THREE.MeshStandardMaterial({ color: pPrimary, metalness: 0.45, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: pSecondary, metalness: 0.5, roughness: 0.5 });
    const visorMat = new THREE.MeshBasicMaterial({ color: pVisor });

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.75, 0.34), darkMat);
    leftLeg.position.set(-0.2, 0.38, 0);
    leftLeg.castShadow = true;
    playerGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.75, 0.34), darkMat);
    rightLeg.position.set(0.2, 0.38, 0);
    rightLeg.castShadow = true;
    playerGroup.add(rightLeg);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.92, 0.48), armorMat);
    torso.position.set(0, 1.22, 0);
    torso.castShadow = true;
    playerGroup.add(torso);

    const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.65, 0.24), darkMat);
    jetpack.position.set(0, 1.28, 0.34);
    playerGroup.add(jetpack);

    const jetCore = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), visorMat);
    jetCore.position.set(0, 1.28, 0.47);
    playerGroup.add(jetCore);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.5), armorMat);
    head.position.set(0, 1.98, 0);
    head.castShadow = true;
    playerGroup.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.12), visorMat);
    visor.position.set(0, 2.0, -0.25);
    playerGroup.add(visor);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.54, 1.45, 0);
    const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.24), darkMat);
    armMesh.position.set(0, -0.2, -0.1);
    rightArm.add(armMesh);

    const blaster = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.85), darkMat);
    blaster.position.set(0, -0.22, -0.52);
    rightArm.add(blaster);

    const blasterTip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.14), visorMat);
    blasterTip.position.set(0, -0.22, -0.96);
    rightArm.add(blasterTip);
    playerGroup.add(rightArm);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.24), darkMat);
    leftArm.position.set(-0.54, 1.25, 0);
    playerGroup.add(leftArm);

    playerGroup.position.set(0, 0, 18);
    scene.add(playerGroup);

    // ================= MEDKITS =================
    const medkits: MedkitEntity[] = [];
    const medPositions: Array<[number, number]> = [
      [-15, -14],
      [15, -14],
      [0, 0],
    ];
    medPositions.forEach(([mx, mz]) => {
      const mg = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.5, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x064e3b, emissive: 0x10b981, emissiveIntensity: 0.45 })
      );
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.56, 0.18), new THREE.MeshBasicMaterial({ color: 0x6ee7b7 }));
      const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.55), new THREE.MeshBasicMaterial({ color: 0x6ee7b7 }));
      mg.add(box, cross1, cross2);
      mg.position.set(mx, 0.55, mz);
      scene.add(mg);
      medkits.push({ mesh: mg, active: true, respawnTimer: 0 });
    });

    // ================= ENEMIES =================
    const enemies: EnemyEntity[] = [];
    const spawnEnemies = (count: number) => {
      for (let i = 0; i < count; i++) {
        const eg = new THREE.Group();

        const body = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.95, 0),
          new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            emissive: theme.enemy,
            emissiveIntensity: 0.45,
            metalness: 0.6,
            roughness: 0.3,
          })
        );
        body.position.y = 1.65;
        body.castShadow = true;
        eg.add(body);

        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(1.25, 0.08, 8, 24),
          new THREE.MeshBasicMaterial({ color: theme.enemy })
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.y = 1.65;
        eg.add(halo);

        const eye = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        eye.position.set(0, 1.65, 0.78);
        eg.add(eye);

        // Floating HP bar
        const hpBg = new THREE.Mesh(
          new THREE.PlaneGeometry(1.7, 0.22),
          new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
        );
        hpBg.position.set(0, 3.1, 0);
        eg.add(hpBg);

        const hpFill = new THREE.Mesh(
          new THREE.PlaneGeometry(1.6, 0.14),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide })
        );
        hpFill.position.set(0, 3.1, 0.02);
        eg.add(hpFill);

        const angle = (i / Math.max(1, count)) * Math.PI * 2 + 0.5;
        const radius = 15 + (i % 2) * 7;
        eg.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius - 4);
        scene.add(eg);

        enemies.push({
          id: i + 1,
          mesh: eg,
          hpBarFill: hpFill,
          hp: enemyHp,
          maxHp: enemyHp,
          patrolAngle: angle,
          fireCooldown: 1.5 + Math.random() * 1.5,
          hitFlash: 0,
        });
      }
    };

    spawnEnemies(initialEnemyCount);

    // ================= GAMEPLAY STATE & INPUT =================
    const keys: Record<string, boolean> = {};
    let yaw = 0;
    let pitch = 0.22;
    let velocityY = 0;
    let isGrounded = true;
    let walkTime = 0;
    let fireCooldown = 0;
    let isDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let pendingVictoryPause = false;

    const projectiles: Projectile[] = [];
    const particles: Particle[] = [];

    const spawnBurst = (pos: THREE.Vector3, colorHex: number, count = 14) => {
      for (let i = 0; i < count; i++) {
        const pMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.18, 0.18),
          new THREE.MeshBasicMaterial({ color: colorHex })
        );
        pMesh.position.copy(pos);
        scene.add(pMesh);
        particles.push({
          mesh: pMesh,
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 9,
            Math.random() * 6 + 1,
            (Math.random() - 0.5) * 9
          ),
          life: 0.55 + Math.random() * 0.25,
        });
      }
    };

    const firePlayerBolt = () => {
      if (pausedRef.current || pendingVictoryPause || fireCooldown > 0) return;
      fireCooldown = 0.19;

      // Calculate aim target from center crosshair raycast
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      const aimPoint = new THREE.Vector3();
      raycaster.ray.at(45, aimPoint);

      // Snap slightly toward closest enemy near crosshair for crisp arcade shooter feel
      let bestTarget = aimPoint;
      let bestAngle = 0.13; // ~7.5 degrees soft aim-assist cone
      const camDir = raycaster.ray.direction;
      for (const en of enemies) {
        if (en.hp <= 0) continue;
        const enCenter = en.mesh.position.clone().add(new THREE.Vector3(0, 1.65, 0));
        const toEn = enCenter.clone().sub(camera.position).normalize();
        const angle = camDir.angleTo(toEn);
        if (angle < bestAngle) {
          bestAngle = angle;
          bestTarget = enCenter;
        }
      }

      const startPos = new THREE.Vector3();
      blasterTip.getWorldPosition(startPos);

      const dir = bestTarget.clone().sub(startPos).normalize();
      const bolt = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshBasicMaterial({ color: skinColors.visor_color || '#38bdf8' })
      );
      bolt.position.copy(startPos);
      scene.add(bolt);

      projectiles.push({
        mesh: bolt,
        velocity: dir.multiplyScalar(42),
        fromPlayer: true,
        life: 1.8,
      });

      playTone(680, 220, 0.12, 'sawtooth', 0.06);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'KeyF') firePlayerBolt();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onMouseDown = (e: MouseEvent) => {
      if (pausedRef.current) return;
      if (e.button === 0) {
        if (!document.pointerLockElement && e.target === renderer.domElement) {
          renderer.domElement.requestPointerLock?.();
        }
        isDragging = true;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        firePlayerBolt();
      }
    };
    const onMouseUp = () => {
      isDragging = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (pausedRef.current) return;
      if (document.pointerLockElement === renderer.domElement) {
        yaw -= e.movementX * 0.0026;
        pitch = THREE.MathUtils.clamp(pitch + e.movementY * 0.002, -0.15, 0.85);
      } else if (isDragging) {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        yaw -= dx * 0.004;
        pitch = THREE.MathUtils.clamp(pitch + dy * 0.003, -0.15, 0.85);
      }
    };

    const onPointerLockChange = () => {
      setPointerLocked(document.pointerLockElement === renderer.domElement);
    };

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('resize', onResize);

    const resolvePlayerCollisions = (pos: THREE.Vector3) => {
      const r = 0.6;
      // Arena circle boundary
      const dist = Math.hypot(pos.x, pos.z);
      if (dist > ARENA_HALF - 1.2) {
        const scale = (ARENA_HALF - 1.2) / dist;
        pos.x *= scale;
        pos.z *= scale;
      }

      for (const box of obstacles) {
        if (pos.y < box.topY - 0.25) {
          const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
          const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
          const dx = pos.x - closestX;
          const dz = pos.z - closestZ;
          const dSq = dx * dx + dz * dz;
          if (dSq < r * r && dSq > 0.00001) {
            const dLen = Math.sqrt(dSq);
            const push = r - dLen;
            pos.x += (dx / dLen) * push;
            pos.z += (dz / dLen) * push;
          }
        }
      }
    };

    let lastTime = performance.now();
    let animId = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Ambient particles drift
      ambPoints.rotation.y += dt * 0.04;

      if (!pausedRef.current && !pendingVictoryPause) {
        fireCooldown = Math.max(0, fireCooldown - dt);
        const vi = virtualInputRef.current;

        if (keys['KeyQ'] || vi.turnLeft) yaw += dt * 2.1;
        if (keys['KeyE'] || vi.turnRight) yaw -= dt * 2.1;
        if (vi.fire) firePlayerBolt();

        // Player Movement relative to camera yaw
        const moveForward = (keys['KeyW'] || keys['ArrowUp'] || vi.forward ? 1 : 0) -
          (keys['KeyS'] || keys['ArrowDown'] || vi.backward ? 1 : 0);
        const moveStrafe = (keys['KeyD'] || keys['ArrowRight'] || vi.right ? 1 : 0) -
          (keys['KeyA'] || keys['ArrowLeft'] || vi.left ? 1 : 0);

        const forwardVec = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
        const rightVec = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

        const moveDir = new THREE.Vector3()
          .addScaledVector(forwardVec, moveForward)
          .addScaledVector(rightVec, moveStrafe);

        const isMoving = moveDir.lengthSq() > 0.01;
        const speed = keys['ShiftLeft'] || keys['ShiftRight'] ? 12.2 : 8.4;

        if (isMoving) {
          moveDir.normalize();
          playerGroup.position.x += moveDir.x * speed * dt;
          playerGroup.position.z += moveDir.z * speed * dt;
          walkTime += dt * (keys['ShiftLeft'] ? 14 : 10);
          leftLeg.rotation.x = Math.sin(walkTime) * 0.65;
          rightLeg.rotation.x = -Math.sin(walkTime) * 0.65;
          leftArm.rotation.x = -Math.sin(walkTime) * 0.45;
        } else {
          leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, 0.2);
          rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, 0.2);
          leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, 0.2);
        }

        // Smoothly face camera aim direction (third-person shooter style)
        playerGroup.rotation.y = yaw;

        // Jump & Gravity
        if ((keys['Space'] || vi.jump) && isGrounded) {
          velocityY = 9.4;
          isGrounded = false;
          playTone(220, 440, 0.14, 'sine', 0.05);
        }
        velocityY -= 24 * dt;
        playerGroup.position.y += velocityY * dt;

        // Check obstacle tops or ground
        let groundHeight = 0;
        for (const box of obstacles) {
          if (
            playerGroup.position.x >= box.minX - 0.3 &&
            playerGroup.position.x <= box.maxX + 0.3 &&
            playerGroup.position.z >= box.minZ - 0.3 &&
            playerGroup.position.z <= box.maxZ + 0.3 &&
            playerGroup.position.y >= box.topY - 0.3
          ) {
            groundHeight = Math.max(groundHeight, box.topY);
          }
        }

        if (playerGroup.position.y <= groundHeight) {
          playerGroup.position.y = groundHeight;
          velocityY = 0;
          isGrounded = true;
        }

        resolvePlayerCollisions(playerGroup.position);

        // Medkits pickup
        for (const mk of medkits) {
          if (mk.active) {
            mk.mesh.rotation.y += dt * 1.8;
            if (mk.mesh.position.distanceTo(playerGroup.position) < 1.6) {
              mk.active = false;
              mk.mesh.visible = false;
              mk.respawnTimer = 14;
              playTone(440, 880, 0.22, 'triangle', 0.07);
              callbacksRef.current.onPlayerHealed(25);
            }
          } else {
            mk.respawnTimer -= dt;
            if (mk.respawnTimer <= 0) {
              mk.active = true;
              mk.mesh.visible = true;
            }
          }
        }

        // Enemy AI patrol & combat
        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          en.patrolAngle += dt * 0.8;
          const halo = en.mesh.children[1];
          if (halo) halo.rotation.z += dt * 2.5;
          en.mesh.children[0].position.y = 1.65 + Math.sin(now * 0.004 + en.id) * 0.2;

          // Billboard HP bar toward camera
          const hpBg = en.mesh.children[3];
          const hpFill = en.hpBarFill;
          hpBg?.lookAt(camera.position);
          hpFill?.lookAt(camera.position);

          const toPlayer = playerGroup.position.clone().sub(en.mesh.position);
          const distToPlayer = toPlayer.length();

          if (distToPlayer > 6.5 && distToPlayer < 32) {
            toPlayer.y = 0;
            toPlayer.normalize();
            en.mesh.position.addScaledVector(toPlayer, enemySpeed * dt);
          } else {
            // Strafe around player
            en.mesh.position.x += Math.cos(en.patrolAngle) * enemySpeed * 0.55 * dt;
            en.mesh.position.z += Math.sin(en.patrolAngle) * enemySpeed * 0.55 * dt;
          }

          // Keep enemy inside arena
          const eDist = Math.hypot(en.mesh.position.x, en.mesh.position.z);
          if (eDist > ARENA_HALF - 2.2) {
            const sc = (ARENA_HALF - 2.2) / eDist;
            en.mesh.position.x *= sc;
            en.mesh.position.z *= sc;
          }

          en.mesh.lookAt(playerGroup.position.x, en.mesh.position.y, playerGroup.position.z);

          // Enemy shoots slow dodgeable plasma bolt
          en.fireCooldown -= dt;
          if (en.fireCooldown <= 0 && distToPlayer < 26) {
            en.fireCooldown = 2.1 + Math.random() * 1.4;
            const eBolt = new THREE.Mesh(
              new THREE.SphereGeometry(0.22, 8, 8),
              new THREE.MeshBasicMaterial({ color: 0xf43f5e })
            );
            const origin = en.mesh.position.clone().add(new THREE.Vector3(0, 1.65, 0));
            eBolt.position.copy(origin);
            const target = playerGroup.position.clone().add(new THREE.Vector3(0, 1.2, 0));
            const dir = target.sub(origin).normalize();
            scene.add(eBolt);
            projectiles.push({
              mesh: eBolt,
              velocity: dir.multiplyScalar(15.5),
              fromPlayer: false,
              life: 2.8,
            });
          }
        }

        // Projectiles update
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.life -= dt;
          p.mesh.position.addScaledVector(p.velocity, dt);

          let remove = p.life <= 0;

          // Obstacle hit check
          if (!remove) {
            for (const box of obstacles) {
              if (
                p.mesh.position.x >= box.minX &&
                p.mesh.position.x <= box.maxX &&
                p.mesh.position.z >= box.minZ &&
                p.mesh.position.z <= box.maxZ &&
                p.mesh.position.y <= box.topY
              ) {
                spawnBurst(p.mesh.position, p.fromPlayer ? theme.accent : 0xf43f5e, 5);
                remove = true;
                break;
              }
            }
          }

          if (!remove && p.fromPlayer) {
            for (let ei = enemies.length - 1; ei >= 0; ei--) {
              const en = enemies[ei];
              const enCenter = en.mesh.position.clone().add(new THREE.Vector3(0, 1.65, 0));
              if (p.mesh.position.distanceTo(enCenter) < 1.35) {
                remove = true;
                en.hp -= 20;
                setHitMarker(true);
                setTimeout(() => setHitMarker(false), 120);
                playTone(520, 900, 0.08, 'square', 0.05);
                spawnBurst(p.mesh.position, theme.accent, 8);

                const ratio = Math.max(0, en.hp / en.maxHp);
                en.hpBarFill.scale.x = Math.max(0.01, ratio);
                en.hpBarFill.position.x = -(1 - ratio) * 0.8;

                if (en.hp <= 0) {
                  spawnBurst(enCenter, theme.enemy, 24);
                  playTone(180, 45, 0.35, 'sawtooth', 0.12);
                  scene.remove(en.mesh);
                  enemies.splice(ei, 1);
                  pendingVictoryPause = true;
                  if (document.pointerLockElement) document.exitPointerLock();
                  setTimeout(() => {
                    pendingVictoryPause = false;
                    callbacksRef.current.onEnemyDefeated();
                  }, 320);
                }
                break;
              }
            }
          } else if (!remove && !p.fromPlayer) {
            const pCenter = playerGroup.position.clone().add(new THREE.Vector3(0, 1.15, 0));
            if (p.mesh.position.distanceTo(pCenter) < 0.95) {
              remove = true;
              spawnBurst(p.mesh.position, 0xf43f5e, 8);
              playTone(140, 60, 0.18, 'sawtooth', 0.09);
              setDamageFlash(true);
              setTimeout(() => setDamageFlash(false), 180);
              callbacksRef.current.onPlayerDamaged(15);
            }
          }

          if (remove) {
            scene.remove(p.mesh);
            projectiles.splice(i, 1);
          }
        }
      }

      // Particles update even during slow-mo defeat pop
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= dt;
        pt.velocity.y -= 14 * dt;
        pt.mesh.position.addScaledVector(pt.velocity, dt);
        pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 1.4));
        if (pt.life <= 0) {
          scene.remove(pt.mesh);
          particles.splice(i, 1);
        }
      }

      // Third-person over-the-shoulder camera follow
      const camDist = 6.2;
      const camHeight = 2.7 + pitch * 3.0;
      const shoulderOffset = new THREE.Vector3(Math.cos(yaw) * 0.75, 0, -Math.sin(yaw) * 0.75);
      const desiredCamPos = new THREE.Vector3(
        playerGroup.position.x + Math.sin(yaw) * camDist + shoulderOffset.x,
        Math.max(1.2, playerGroup.position.y + camHeight),
        playerGroup.position.z + Math.cos(yaw) * camDist + shoulderOffset.z
      );
      camera.position.lerp(desiredCamPos, 0.22);

      const lookTarget = new THREE.Vector3(
        playerGroup.position.x - Math.sin(yaw) * 6 + shoulderOffset.x,
        playerGroup.position.y + 1.8 - pitch * 1.8,
        playerGroup.position.z - Math.cos(yaw) * 6 + shoulderOffset.z
      );
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);

      // Update 2D Radar Minimap
      const radar = radarRef.current;
      if (radar) {
        const ctx = radar.getContext('2d');
        if (ctx) {
          const size = radar.width;
          const half = size / 2;
          const scale = (half - 8) / ARENA_HALF;
          ctx.clearRect(0, 0, size, size);

          ctx.fillStyle = 'rgba(5, 10, 22, 0.85)';
          ctx.beginPath();
          ctx.arc(half, half, half - 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Obstacles on radar
          ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
          for (const b of obstacles) {
            const rx = half + b.minX * scale;
            const rz = half + b.minZ * scale;
            ctx.fillRect(rx, rz, (b.maxX - b.minX) * scale, (b.maxZ - b.minZ) * scale);
          }

          // Medkits
          ctx.fillStyle = '#10b981';
          for (const mk of medkits) {
            if (!mk.active) continue;
            ctx.beginPath();
            ctx.arc(half + mk.mesh.position.x * scale, half + mk.mesh.position.z * scale, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          // Enemies
          ctx.fillStyle = '#f43f5e';
          for (const en of enemies) {
            ctx.beginPath();
            ctx.arc(half + en.mesh.position.x * scale, half + en.mesh.position.z * scale, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }

          // Player arrow
          ctx.save();
          ctx.translate(half + playerGroup.position.x * scale, half + playerGroup.position.z * scale);
          ctx.rotate(-yaw);
          ctx.fillStyle = '#22d3ee';
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(4.5, 5);
          ctx.lineTo(-4.5, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('resize', onResize);
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [worldSlug, initialEnemyCount, enemySpeed, enemyHp, skinColors.primary_color, skinColors.secondary_color, skinColors.visor_color]);

  if (webglError) {
    return (
      <div className="flex h-full min-h-[460px] flex-col items-center justify-center rounded-2xl border border-rose-500/40 bg-slate-950 p-8 text-center">
        <p className="font-display text-lg font-bold text-rose-300">{webglError}</p>
        <p className="mt-2 text-sm text-slate-400">Use a WebGL-enabled browser to enter the 3D Battle Royale Arena.</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-cyan-500/30 bg-black select-none">
      {/* Three.js Canvas Mount */}
      <div ref={containerRef} className="h-full w-full cursor-crosshair" />

      {/* Damage Screen Flash */}
      {damageFlash && (
        <div className="pointer-events-none absolute inset-0 border-8 border-rose-500/70 bg-rose-500/15" />
      )}

      {/* Center Reticle */}
      {!paused && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className={`relative transition-transform ${hitMarker ? 'scale-125 text-orange-400' : 'text-cyan-300/90'}`}>
            <Crosshair className="h-7 w-7 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
          </div>
        </div>
      )}

      {/* Top-Left Player HP Bar */}
      <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#050814]/85 px-3.5 py-2 backdrop-blur-md">
          <Heart className="h-4 w-4 text-rose-400" />
          <div className="w-36 sm:w-44 h-3 rounded-full bg-slate-800 overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-rose-500 via-orange-400 to-emerald-400 transition-all duration-200"
              style={{ width: `${Math.max(0, Math.min(100, playerHp))}%` }}
            />
          </div>
          <span className="font-display text-xs font-bold text-white">{playerHp} HP</span>
        </div>

        <div className="hidden sm:flex items-center gap-2 rounded-lg border border-slate-800 bg-[#050814]/80 px-3 py-1.5 text-[11px] font-semibold text-slate-300">
          <Shield className="h-3.5 w-3.5 text-cyan-400" />
          <span>{pointerLocked ? 'Mouse Locked (ESC to unlock)' : 'Click Arena to Aim & Shoot • Q/E Turn'}</span>
        </div>
      </div>

      {/* Top-Right Radar Minimap & Sound Toggle */}
      <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
        <div className="relative rounded-full border border-cyan-500/40 bg-[#050814]/80 p-1 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
          <canvas ref={radarRef} width={112} height={112} className="block rounded-full" />
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 font-display text-[9px] font-bold uppercase tracking-widest text-cyan-300">
            RADAR
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMuted(!muted)}
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
        >
          {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-cyan-400" />}
          {muted ? 'Muted' : 'SFX On'}
        </button>
      </div>

      {/* Bottom Controls Hint & Touch / Arcade Action Pad */}
      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between pointer-events-none">
        <div className="hidden md:flex items-center gap-3 rounded-xl border border-slate-800 bg-[#050814]/85 px-4 py-2 text-xs text-slate-300 backdrop-blur-md">
          <span><strong className="text-cyan-300">WASD</strong> Move</span>
          <span><strong className="text-cyan-300">Space</strong> Jump</span>
          <span><strong className="text-cyan-300">Shift</strong> Sprint</span>
          <span><strong className="text-orange-300">Click / F</strong> Fire Blaster</span>
          <span><strong className="text-purple-300">Mouse / Q,E</strong> Aim</span>
        </div>

        {/* Mobile / Quick Action Controls */}
        <div className="flex md:hidden w-full items-center justify-between gap-2 pointer-events-auto">
          <div className="grid grid-cols-3 gap-1">
            <div />
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.forward = true)}
              onPointerUp={() => (virtualInputRef.current.forward = false)}
              onPointerLeave={() => (virtualInputRef.current.forward = false)}
              className="h-10 w-10 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-xs font-bold text-cyan-200"
            >
              W
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.left = true)}
              onPointerUp={() => (virtualInputRef.current.left = false)}
              onPointerLeave={() => (virtualInputRef.current.left = false)}
              className="h-10 w-10 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-xs font-bold text-cyan-200"
            >
              A
            </button>
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.backward = true)}
              onPointerUp={() => (virtualInputRef.current.backward = false)}
              onPointerLeave={() => (virtualInputRef.current.backward = false)}
              className="h-10 w-10 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-xs font-bold text-cyan-200"
            >
              S
            </button>
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.right = true)}
              onPointerUp={() => (virtualInputRef.current.right = false)}
              onPointerLeave={() => (virtualInputRef.current.right = false)}
              className="h-10 w-10 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-xs font-bold text-cyan-200"
            >
              D
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.turnLeft = true)}
              onPointerUp={() => (virtualInputRef.current.turnLeft = false)}
              onPointerLeave={() => (virtualInputRef.current.turnLeft = false)}
              className="h-10 px-3 rounded-lg bg-slate-900/90 border border-purple-500/40 text-xs font-bold text-purple-200"
            >
              ↺
            </button>
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.turnRight = true)}
              onPointerUp={() => (virtualInputRef.current.turnRight = false)}
              onPointerLeave={() => (virtualInputRef.current.turnRight = false)}
              className="h-10 px-3 rounded-lg bg-slate-900/90 border border-purple-500/40 text-xs font-bold text-purple-200"
            >
              ↻
            </button>
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.jump = true)}
              onPointerUp={() => (virtualInputRef.current.jump = false)}
              className="h-10 px-3 rounded-lg bg-slate-900/90 border border-slate-600 text-xs font-bold text-white"
            >
              JUMP
            </button>
            <button
              type="button"
              onPointerDown={() => (virtualInputRef.current.fire = true)}
              onPointerUp={() => (virtualInputRef.current.fire = false)}
              onPointerLeave={() => (virtualInputRef.current.fire = false)}
              className="h-12 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 font-display text-xs font-black text-white shadow-lg"
            >
              FIRE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
