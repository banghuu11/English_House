import * as THREE from 'three';
import {
  createDirtPixelTexture,
  createGrassPixelTexture,
  createWaterPixelTexture
} from './pixelTextures';
import {
  buildCapybaraCanoe,
  buildFarmField,
  buildLakePier,
  buildVoxelCharacter,
  buildVoxelCloud,
  buildVoxelHouse,
  buildVoxelTree,
  createVoxelPalette,
  type CharacterRig,
  type VoxelPalette
} from './voxelBuilders';
import {
  ACTIVITY_LABELS,
  type CharacterActivity,
  type LootType,
  type TimeOfDay,
  type WorldInventory,
  type WorldMode,
  type WorldSnapshot
} from './types';

interface SkyTheme {
  sky: number;
  fog: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  waterColor: number;
  windowGlow: number;
}

const SKY_THEMES: Record<TimeOfDay, SkyTheme> = {
  morning: {
    sky: 0x8ad8f8,
    fog: 0xbfeaf9,
    sunColor: 0xfff6dc,
    sunIntensity: 1.45,
    hemiSky: 0xdff6ff,
    hemiGround: 0x6ea858,
    hemiIntensity: 0.9,
    waterColor: 0x4dbef2,
    windowGlow: 0.25
  },
  sunset: {
    sky: 0xf4a688,
    fog: 0xf8c9a8,
    sunColor: 0xffb26b,
    sunIntensity: 1.35,
    hemiSky: 0xffd7b5,
    hemiGround: 0x7c5a4f,
    hemiIntensity: 0.8,
    waterColor: 0x6886ba,
    windowGlow: 0.9
  },
  night: {
    sky: 0x182542,
    fog: 0x203154,
    sunColor: 0xa9c8ff,
    sunIntensity: 0.65,
    hemiSky: 0x3b5785,
    hemiGround: 0x1b2b36,
    hemiIntensity: 0.55,
    waterColor: 0x24426e,
    windowGlow: 1.7
  }
};

// 3D World Waypoints for the autonomous character
const WAYPOINTS = {
  homePorch: new THREE.Vector3(-4.2, 0, 2.2),
  farmField: new THREE.Vector3(-9.2, 0, 2.4),
  lakePier: new THREE.Vector3(2.2, 0.28, 2.0),
  forestGrove: new THREE.Vector3(9.4, 0, -1.6)
} as const;

const WORK_SEQUENCE: CharacterActivity[] = [
  'rowing_to_farm',
  'farming',
  'rowing_to_pond',
  'fishing',
  'rowing_to_forest',
  'foraging',
  'returning'
];

/**
 * 3D Voxel Cozy World Engine built on Three.js WebGL:
 * Meadow + Wooden House + Lake (with Pier & Capybara boat) + Farm Field + Forest
 */
export class ThreeCozyWorldEngine {
  private hostEl: HTMLElement;
  private onSnapshot: (snap: WorldSnapshot) => void;
  private destroyed = false;

  private scene = new THREE.Scene();
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private palette!: VoxelPalette;

  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private waterMat!: THREE.MeshLambertMaterial;
  private waterTex!: THREE.CanvasTexture;
  private waterMesh!: THREE.Mesh;
  private readonly pixelScale = 3; // Crisp retro 3D pixel-art render scale

  private charRig!: CharacterRig;
  private capyBoat!: THREE.Group;
  private clouds: { group: THREE.Group; speed: number }[] = [];
  private crops: THREE.Object3D[] = [];
  private fishes: { mesh: THREE.Mesh; angle: number; radius: number; speed: number }[] = [];
  private smokePuffs: { mesh: THREE.Mesh; life: number; origin: THREE.Vector3 }[] = [];

  private mode: WorldMode = 'idle';
  private timeOfDay: TimeOfDay = 'morning';
  private activity: CharacterActivity = 'resting';
  private cycleIdx = 0;
  private actionTimer = 0;
  private inventory: WorldInventory = { fruit: 0, fish: 0, wood: 0, herb: 0 };
  private sessionSeconds = 0;
  private snapshotTimer = 0;
  private worldTime = 0;
  private animId = 0;
  private lastFrame = 0;

  private camTarget = new THREE.Vector3(0, 1.2, 0.5);

  constructor(hostEl: HTMLElement, onSnapshot: (snap: WorldSnapshot) => void) {
    this.hostEl = hostEl;
    this.onSnapshot = onSnapshot;
  }

  public async init() {
    if (this.destroyed) return;
    const width = Math.max(this.hostEl.clientWidth, 1);
    const height = Math.max(this.hostEl.clientHeight, 1);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 160);
    // Framed so the 3D meadow, house, lake, field & forest fill the upper half cleanly above the bottom study UI
    this.camera.position.set(0, 12.5, 22.5);
    this.camera.lookAt(0, -1.2, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance'
    });
    // Render at crisp pixel-art internal resolution & upscale with nearest-neighbor CSS!
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(
      Math.max(1, Math.floor(width / this.pixelScale)),
      Math.max(1, Math.floor(height / this.pixelScale)),
      false
    );
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.hostEl.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.imageRendering = 'pixelated';

    this.palette = createVoxelPalette();
    this.setupLights();
    this.buildWorld();
    this.applyTimeOfDay();

    window.addEventListener('resize', this.onResize);
    this.lastFrame = performance.now();
    this.emitSnapshot();
    this.loop(this.lastFrame);
  }

  public setMode(mode: WorldMode) {
    if (this.mode === mode) return;
    this.mode = mode;
    if (mode === 'working') {
      this.cycleIdx = 0;
      this.activity = WORK_SEQUENCE[0];
      this.actionTimer = 0;
    } else {
      this.activity = 'resting';
      this.actionTimer = 0;
    }
    this.emitSnapshot();
  }

  public setTimeOfDay(tod: TimeOfDay) {
    if (this.timeOfDay === tod) return;
    this.timeOfDay = tod;
    this.applyTimeOfDay();
    this.emitSnapshot();
  }

  public triggerStudyReward(preferred?: LootType) {
    const pool: LootType[] = ['fruit', 'fish', 'wood', 'herb'];
    const type = preferred ?? pool[Math.floor(Math.random() * pool.length)];
    this.inventory[type] += 1;
    this.emitSnapshot();
  }

  public destroy() {
    this.destroyed = true;
    if (this.animId) cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.onResize);

    this.scene.traverse(obj => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(m => {
            if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
            m.dispose();
          });
        } else if (mesh.material) {
          if ('map' in mesh.material && mesh.material.map instanceof THREE.Texture) {
            mesh.material.map.dispose();
          }
          mesh.material.dispose();
        }
      }
    });

    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentElement) {
        this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
      }
    }
  }

  private setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdff6ff, 0x6ea858, 0.9);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6dc, 1.45);
    this.sunLight.position.set(16, 24, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 65;
    const d = 19;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
  }

  private buildWorld() {
    const p = this.palette;

    // 1. VAST MEADOW BASE (Khu đồng cỏ) + Terracotta cliff skirt (crisp pixel textures!)
    const grassTex = createGrassPixelTexture(6, 7);
    const dirtTex = createDirtPixelTexture(8, 2);
    const meadowMat = new THREE.MeshLambertMaterial({ map: grassTex });
    const meadowDarkMat = new THREE.MeshLambertMaterial({ map: grassTex, color: 0xe6f7de });
    const earthMat = new THREE.MeshLambertMaterial({ map: dirtTex });

    // Main grassy plateau (left meadow + back hill + right forest meadow, leaving a carved pocket for the Lake!)
    const leftMeadow = new THREE.Mesh(new THREE.BoxGeometry(15, 2.2, 18), meadowMat);
    leftMeadow.position.set(-7.5, -1.1, 0);
    leftMeadow.receiveShadow = true;
    this.scene.add(leftMeadow);

    const rightMeadow = new THREE.Mesh(new THREE.BoxGeometry(11, 2.2, 18), meadowMat);
    rightMeadow.position.set(11.5, -1.1, 0);
    rightMeadow.receiveShadow = true;
    this.scene.add(rightMeadow);

    const backMeadow = new THREE.Mesh(new THREE.BoxGeometry(8, 2.2, 8), meadowMat);
    backMeadow.position.set(3, -1.1, -5.5);
    backMeadow.receiveShadow = true;
    this.scene.add(backMeadow);

    const frontShore = new THREE.Mesh(new THREE.BoxGeometry(8, 2.2, 4.5), meadowDarkMat);
    frontShore.position.set(3, -1.1, 6.8);
    frontShore.receiveShadow = true;
    this.scene.add(frontShore);

    // Lower earth foundation beneath the island
    const earthBase = new THREE.Mesh(new THREE.BoxGeometry(34, 4.5, 20), earthMat);
    earthBase.position.set(1, -4.4, 0);
    this.scene.add(earthBase);

    // Gentle distant rolling voxel hills behind the meadow
    const hillMat = new THREE.MeshLambertMaterial({ color: 0x62b46b });
    const farHillMat = new THREE.MeshLambertMaterial({ color: 0x74c2a2 });
    const hills: [number, number, number, number, number, number, THREE.Material][] = [
      [-12, 1.4, -12, 11, 3.2, 6, hillMat],
      [-1, 2.2, -14, 14, 4.8, 7, farHillMat],
      [11, 1.8, -12.5, 12, 4.0, 6.5, hillMat],
      [-19, 1.1, -5, 7, 2.6, 12, hillMat],
      [20, 1.4, -4, 7, 3.2, 13, hillMat]
    ];
    for (const [x, y, z, w, h, d, m] of hills) {
      const hm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      hm.position.set(x, y, z);
      hm.receiveShadow = true;
      this.scene.add(hm);
    }

    // Instanced wildflowers & grass tufts across the meadow (1 draw call!)
    const flowerGeom = new THREE.BoxGeometry(0.18, 0.22, 0.18);
    const flowerMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const flowerColors = [0xffffff, 0xffe066, 0xffadad, 0xc8b6ff, 0x9ef01a];
    const flowerCount = 65;
    const flowerInst = new THREE.InstancedMesh(flowerGeom, flowerMat, flowerCount);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < flowerCount; i++) {
      const fx = -14 + ((i * 7.3) % 28);
      const fz = -7 + ((i * 4.7) % 13);
      // Skip lake water pocket (x in 0..6, z in -1.5..4.8)
      if (fx > -0.3 && fx < 6.4 && fz > -1.8 && fz < 5.0) {
        dummy.position.set(-12.5 + (i % 4), 0.11, -5.5 + (i % 3));
      } else {
        dummy.position.set(fx, 0.11, fz);
      }
      dummy.scale.setScalar(0.8 + (i % 3) * 0.25);
      dummy.updateMatrix();
      flowerInst.setMatrixAt(i, dummy.matrix);
      color.setHex(flowerColors[i % flowerColors.length]);
      flowerInst.setColorAt(i, color);
    }
    flowerInst.instanceMatrix.needsUpdate = true;
    if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
    this.scene.add(flowerInst);

    // 2. THE LAKE (1 cái hồ) with translucent shimmering water, sandy bed, pier, lily pads & capybara boat
    const lakeBed = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.4, 7.2),
      new THREE.MeshLambertMaterial({ color: 0xd9c293 })
    );
    lakeBed.position.set(3, -1.2, 1.5);
    lakeBed.receiveShadow = true;
    this.scene.add(lakeBed);

    this.waterTex = createWaterPixelTexture(3, 3);
    this.waterMat = new THREE.MeshLambertMaterial({
      map: this.waterTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    this.waterMesh = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.3, 6.8), this.waterMat);
    this.waterMesh.position.set(3, -0.35, 1.5);
    this.waterMesh.receiveShadow = true;
    this.scene.add(this.waterMesh);

    // Wooden pier jutting into the lake
    const pier = buildLakePier(p);
    pier.position.set(1.4, -0.1, 1.8);
    pier.rotation.y = Math.PI / 2;
    this.scene.add(pier);

    // Lily pads & reeds around the lake shore
    const lilySpots: [number, number][] = [
      [4.7, 3.3],
      [5.2, 2.8],
      [1.2, 3.6],
      [4.9, -0.2]
    ];
    for (const [lx, lz] of lilySpots) {
      const lily = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.62), p.lilyGreen);
      lily.position.set(lx, -0.17, lz);
      this.scene.add(lily);
    }

    const reedSpots: [number, number][] = [
      [0.2, 4.1],
      [0.5, 4.4],
      [5.8, 3.8],
      [5.6, -0.8],
      [0.4, -1.0]
    ];
    for (const [rx, rz] of reedSpots) {
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), p.reedGreen);
      stem.position.set(rx, 0.25, rz);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.16), p.reedTip);
      tip.position.set(rx, 0.82, rz);
      this.scene.add(stem, tip);
    }

    // Swimming koi/fish inside the lake
    const fishColors = [0xff7b54, 0xffe066, 0xffffff, 0xff9f1c];
    for (let i = 0; i < 4; i++) {
      const fMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.12, 0.16),
        new THREE.MeshLambertMaterial({ color: fishColors[i] })
      );
      fMesh.position.set(3, -0.58, 1.5);
      this.scene.add(fMesh);
      this.fishes.push({
        mesh: fMesh,
        angle: i * 1.6,
        radius: 1.2 + (i % 2) * 0.7,
        speed: 0.55 + i * 0.12
      });
    }

    // Capybara canoe chilling in the lake
    this.capyBoat = buildCapybaraCanoe(p);
    this.capyBoat.position.set(4.1, -0.22, 1.1);
    this.scene.add(this.capyBoat);

    // 3. COZY WOODEN HOUSE (Ngôi nhà) overlooking the meadow & lake
    const { group: house, chimneyTop } = buildVoxelHouse(p);
    house.position.set(-4.2, 0, -2.8);
    house.rotation.y = 0.22;
    this.scene.add(house);

    // Stepping stones from house porch to pier & farm field
    const stonePositions: [number, number][] = [
      [-3.7, 0.4],
      [-3.1, 1.2],
      [-2.1, 1.7],
      [-0.9, 1.9],
      [-5.4, 1.4],
      [-6.6, 1.9]
    ];
    for (const [sx, sz] of stonePositions) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.58), p.stone);
      st.position.set(sx, 0.04, sz);
      st.receiveShadow = true;
      this.scene.add(st);
    }

    // Chimney smoke puffs
    const worldChimney = chimneyTop.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.22).add(house.position);
    const smokeMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    for (let i = 0; i < 4; i++) {
      const sm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), smokeMat);
      sm.position.copy(worldChimney);
      this.scene.add(sm);
      this.smokePuffs.push({ mesh: sm, life: i * 0.8, origin: worldChimney.clone() });
    }

    // 4. FARM FIELD (Cánh đồng) on the left meadow
    const farm = buildFarmField(p);
    farm.group.position.set(-10.4, 0, 2.2);
    this.scene.add(farm.group);
    this.crops = farm.crops;

    // 5. COZY FOREST (Khu rừng) on the right & back hills
    const forestTrees: [number, number, 'fruit' | 'pine', number, boolean][] = [
      [8.2, -3.5, 'fruit', 1.15, true],
      [10.8, -4.4, 'pine', 1.3, false],
      [13.0, -2.0, 'fruit', 1.1, true],
      [9.8, -0.6, 'pine', 1.15, false],
      [12.4, 1.8, 'fruit', 1.05, true],
      [8.6, 3.6, 'pine', 1.0, false],
      [14.2, 0.4, 'pine', 1.25, false],
      [11.2, 4.4, 'fruit', 0.95, true],
      // Couple trees behind the house & meadow for natural depth
      [-8.5, -5.2, 'pine', 1.2, false],
      [-12.2, -4.5, 'fruit', 1.05, true],
      [1.8, -6.2, 'fruit', 1.1, true],
      [5.4, -6.4, 'pine', 1.25, false]
    ];
    for (const [tx, tz, kind, sc, fruit] of forestTrees) {
      const tree = buildVoxelTree(p, kind, sc, fruit);
      tree.position.set(tx, 0, tz);
      tree.rotation.y = (tx * 0.7 + tz * 0.3) % Math.PI;
      this.scene.add(tree);
    }

    // Berry bushes & mushrooms in the forest
    const bushSpots: [number, number][] = [
      [8.8, -1.8],
      [11.2, -2.2],
      [10.6, 2.6],
      [7.6, 1.6]
    ];
    for (const [bx, bz] of bushSpots) {
      const bush = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.95), p.leafMid);
      bush.position.set(bx, 0.32, bz);
      bush.castShadow = true;
      const berry = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), p.berryPurple);
      berry.position.set(bx + 0.35, 0.55, bz + 0.35);
      this.scene.add(bush, berry);
    }

    // 6. FLOATING 3D VOXEL CLOUDS in the sky
    const cloudConfigs: [number, number, number, number, number][] = [
      [-13, 9.5, -9, 1.1, 0.55],
      [-2, 11.2, -13, 1.35, 0.4],
      [10, 10.0, -10, 1.05, 0.62],
      [17, 11.5, -14, 1.2, 0.48]
    ];
    for (const [cx, cy, cz, sc, speed] of cloudConfigs) {
      const cl = buildVoxelCloud(p, sc);
      cl.position.set(cx, cy, cz);
      this.scene.add(cl);
      this.clouds.push({ group: cl, speed });
    }

    // 7. AUTONOMOUS 3D CHARACTER
    this.charRig = buildVoxelCharacter(p);
    this.charRig.root.position.copy(WAYPOINTS.homePorch);
    this.scene.add(this.charRig.root);
  }

  private applyTimeOfDay() {
    const t = SKY_THEMES[this.timeOfDay];
    this.scene.background = new THREE.Color(t.sky);
    this.scene.fog = new THREE.Fog(t.fog, 28, 72);

    this.hemiLight.color.setHex(t.hemiSky);
    this.hemiLight.groundColor.setHex(t.hemiGround);
    this.hemiLight.intensity = t.hemiIntensity;

    this.sunLight.color.setHex(t.sunColor);
    this.sunLight.intensity = t.sunIntensity;
    if (this.timeOfDay === 'sunset') {
      this.sunLight.position.set(-18, 12, 10);
    } else if (this.timeOfDay === 'night') {
      this.sunLight.position.set(-10, 22, -12);
    } else {
      this.sunLight.position.set(16, 24, 14);
    }

    this.waterMat.color.setHex(
      this.timeOfDay === 'morning' ? 0xffffff : this.timeOfDay === 'sunset' ? 0xdba7b8 : 0x5674a6
    );
    this.palette.windowGlow.emissiveIntensity = t.windowGlow;
  }

  private onResize = () => {
    if (!this.renderer || !this.camera || this.destroyed) return;
    const width = Math.max(this.hostEl.clientWidth, 1);
    const height = Math.max(this.hostEl.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(
      Math.max(1, Math.floor(width / this.pixelScale)),
      Math.max(1, Math.floor(height / this.pixelScale)),
      false
    );
  };

  private loop = (now: number) => {
    if (this.destroyed) return;
    this.animId = requestAnimationFrame(this.loop);

    if (document.hidden) {
      this.lastFrame = now;
      return;
    }

    const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
    this.lastFrame = now;
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
  };

  private update(dt: number) {
    this.worldTime += dt;

    // 1. Clouds drifting
    for (const c of this.clouds) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 24) c.group.position.x = -24;
    }

    // 2. Water gentle pixel drift & capybara boat bobbing
    this.waterTex.offset.x = (this.worldTime * 0.04) % 1;
    this.waterTex.offset.y = Math.sin(this.worldTime * 0.5) * 0.04;
    this.waterMesh.position.y = -0.35 + Math.sin(this.worldTime * 1.8) * 0.035;
    this.capyBoat.position.y = -0.22 + Math.sin(this.worldTime * 2.2) * 0.04;
    this.capyBoat.position.x = 4.1 + Math.sin(this.worldTime * 0.45) * 0.7;
    this.capyBoat.rotation.y = Math.cos(this.worldTime * 0.45) * 0.4 + 0.3;

    // 3. Swimming fish in lake
    for (const f of this.fishes) {
      f.angle += f.speed * dt;
      const fx = 3.2 + Math.cos(f.angle) * f.radius;
      const fz = 1.6 + Math.sin(f.angle) * f.radius * 0.85;
      f.mesh.position.set(fx, -0.58, fz);
      f.mesh.rotation.y = -f.angle;
    }

    // 4. Crops gentle breeze sway
    for (let i = 0; i < this.crops.length; i++) {
      this.crops[i].rotation.z = Math.sin(this.worldTime * 2.1 + i * 0.4) * 0.07;
    }

    // 5. Chimney smoke rising
    for (const sp of this.smokePuffs) {
      sp.life += dt * 0.65;
      if (sp.life > 3.2) sp.life = 0;
      const t = sp.life / 3.2;
      sp.mesh.position.set(
        sp.origin.x + Math.sin(this.worldTime + sp.life) * 0.25 + t * 0.6,
        sp.origin.y + t * 2.6,
        sp.origin.z - t * 0.3
      );
      const sc = 0.5 + t * 1.1;
      sp.mesh.scale.setScalar(sc);
      (sp.mesh.material as THREE.MeshLambertMaterial).opacity = (1 - t) * 0.65;
    }

    // 6. Autonomous 3D Character AI
    this.updateCharacter(dt);

    // 7. Gentle breathing 3D camera subtly following the character while keeping the whole meadow in view
    const desiredCamX = THREE.MathUtils.clamp(this.charRig.root.position.x * 0.28, -3.5, 3.5);
    this.camera.position.x += (desiredCamX - this.camera.position.x) * Math.min(1, dt * 1.4);
    this.camera.position.y = 12.2 + Math.sin(this.worldTime * 0.35) * 0.25;
    this.camTarget.x += (this.charRig.root.position.x * 0.18 - this.camTarget.x) * Math.min(1, dt * 1.6);
    this.camTarget.y = -1.6; // Keeps meadow, house, lake, farm & forest comfortably in the upper half!
    this.camera.lookAt(this.camTarget);

    // Periodic UI snapshot sync
    if (this.mode === 'working') {
      this.sessionSeconds += dt;
    }
    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.6) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private updateCharacter(dt: number) {
    const pos = this.charRig.root.position;
    let isWalking = false;
    this.charRig.fishingRod.visible = this.activity === 'fishing';

    if (this.activity === 'resting') {
      isWalking = this.moveTowards(pos, WAYPOINTS.homePorch, 2.8, dt);
      if (!isWalking) {
        this.charRig.root.rotation.y = 0.25;
      }
    } else if (
      this.activity === 'rowing_to_farm' ||
      this.activity === 'rowing_to_pond' ||
      this.activity === 'rowing_to_forest' ||
      this.activity === 'returning'
    ) {
      const target =
        this.activity === 'rowing_to_farm'
          ? WAYPOINTS.farmField
          : this.activity === 'rowing_to_pond'
            ? WAYPOINTS.lakePier
            : this.activity === 'rowing_to_forest'
              ? WAYPOINTS.forestGrove
              : WAYPOINTS.homePorch;

      isWalking = this.moveTowards(pos, target, 3.6, dt);
      if (!isWalking) {
        this.advanceWorkCycle();
      }
    } else {
      // Working in place (farming, fishing, foraging)
      this.actionTimer += dt;
      if (this.activity === 'fishing') {
        this.charRig.root.rotation.y = Math.PI / 2;
      } else {
        // Gentle working turn & bounce
        this.charRig.root.rotation.y = Math.sin(this.worldTime * 1.4) * 0.6;
        this.charRig.rightArm.rotation.x = -0.6 + Math.sin(this.worldTime * 6) * 0.4;
      }

      if (this.actionTimer >= 5.5) {
        if (this.activity === 'farming') this.inventory.fruit += 1;
        else if (this.activity === 'fishing') this.inventory.fish += 1;
        else if (this.activity === 'foraging') {
          if (Math.random() > 0.5) this.inventory.wood += 1;
          else this.inventory.herb += 1;
        }
        this.advanceWorkCycle();
        this.emitSnapshot();
      }
    }

    // Walk cycle limb swing
    if (isWalking) {
      const swing = Math.sin(this.worldTime * 10) * 0.55;
      this.charRig.leftLeg.rotation.x = swing;
      this.charRig.rightLeg.rotation.x = -swing;
      this.charRig.leftArm.rotation.x = -swing * 0.8;
      this.charRig.rightArm.rotation.x = swing * 0.8;
      pos.y = (this.activity === 'rowing_to_pond' && pos.x > 0.8 ? 0.22 : 0) + Math.abs(Math.sin(this.worldTime * 10)) * 0.1;
    } else {
      this.charRig.leftLeg.rotation.x = 0;
      this.charRig.rightLeg.rotation.x = 0;
      if (this.activity !== 'farming' && this.activity !== 'foraging') {
        this.charRig.leftArm.rotation.x = 0;
        this.charRig.rightArm.rotation.x = 0;
      }
      pos.y = this.activity === 'fishing' ? 0.24 : 0;
    }
  }

  private moveTowards(pos: THREE.Vector3, target: THREE.Vector3, speed: number, dt: number): boolean {
    const dx = target.x - pos.x;
    const dz = target.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= speed * dt + 0.08) {
      pos.x = target.x;
      pos.z = target.z;
      return false;
    }
    pos.x += (dx / dist) * speed * dt;
    pos.z += (dz / dist) * speed * dt;
    this.charRig.root.rotation.y = Math.atan2(dx, dz);
    return true;
  }

  private advanceWorkCycle() {
    if (this.mode !== 'working') {
      this.activity = 'resting';
      return;
    }
    this.cycleIdx = (this.cycleIdx + 1) % WORK_SEQUENCE.length;
    this.activity = WORK_SEQUENCE[this.cycleIdx];
    this.actionTimer = 0;
  }

  private emitSnapshot() {
    this.onSnapshot({
      mode: this.mode,
      timeOfDay: this.timeOfDay,
      activity: this.activity,
      activityLabel: ACTIVITY_LABELS[this.activity],
      rendererType: 'WebGL',
      inventory: { ...this.inventory },
      sessionSeconds: Math.floor(this.sessionSeconds)
    });
  }
}
