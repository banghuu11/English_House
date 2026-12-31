import { Container, Graphics } from 'pixi.js';
import { WEATHER_LABELS, type WeatherType } from '../types';

type SkyCondition = 'clear' | 'rain' | 'storm';

/**
 * 1 in-game hour = 30 real seconds (2 in-game minutes / real second)
 * -> 1 full 24h day-night cycle = 12 real minutes (cozy, unhurried pace for study sessions!)
 */
const GAME_MINUTES_PER_REAL_SEC = 2.0;

interface WeatherPreset {
  r: number;
  g: number;
  b: number;
  alpha: number;
  windMult: number;
}

const PRESETS: Record<WeatherType, WeatherPreset> = {
  day_sunny: { r: 255, g: 244, b: 196, alpha: 0.06, windMult: 1.15 },
  day_rain: { r: 44, g: 72, b: 108, alpha: 0.30, windMult: 2.1 },
  day_storm: { r: 18, g: 30, b: 56, alpha: 0.46, windMult: 3.6 },
  night_clear: { r: 12, g: 22, b: 56, alpha: 0.50, windMult: 1.0 },
  night_storm: { r: 8, g: 14, b: 36, alpha: 0.62, windMult: 3.8 }
};

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  fg: boolean; // foreground (thicker/brighter) vs background depth layer
}

interface RainSplash {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  phase: number;
}

interface BlowingLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  color: number;
}

interface CloudShadow {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
}

interface Star {
  x: number;
  y: number;
  phase: number;
  size: number;
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
}

/**
 * Rich Combined Day/Night Weather System:
 * - Day Sunny + Breeze: warm diagonal sunbeams, floating golden motes, gentle petals
 * - Day Rain + Wind: 2-layer crisp slanted pixel rain, ground splash rings + V-droplets, wind gusts, cloud shadows
 * - Day Storm + Gale: heavy storm rain, fierce wind ribbons, whipping leaves, forked pixel lightning + thunder screen shake
 * - Night Clear: deep starry sky, twinkling stars, glowing golden fireflies
 * - Night Storm: dark storm night with bright silver rain illuminated by lightning flashes & thunder shake
 */
export class WeatherSystem {
  private layer = new Container();
  private tintGfx = new Graphics();
  private cloudGfx = new Graphics();
  private rainGfx = new Graphics();
  private fxGfx = new Graphics();
  private flashGfx = new Graphics();

  private gameMinutes = 7 * 60; // Starts at 07:00 cozy morning!
  private skyCondition: SkyCondition = 'clear';
  private weatherTimer = 75; // Changes naturally every ~75–110 real seconds (2.5–3.5 in-game hours)
  private curR = PRESETS.day_sunny.r;
  private curG = PRESETS.day_sunny.g;
  private curB = PRESETS.day_sunny.b;
  private curAlpha = PRESETS.day_sunny.alpha;
  private curWindMult = PRESETS.day_sunny.windMult;

  private width = 1280;
  private height = 720;

  private rainDrops: RainDrop[] = [];
  private splashes: RainSplash[] = [];
  private windStreaks: WindStreak[] = [];
  private leaves: BlowingLeaf[] = [];
  private cloudShadows: CloudShadow[] = [];
  private stars: Star[] = [];
  private fireflies: Firefly[] = [];

  private sunAlpha = 1;
  private rainAlpha = 0;
  private stormAlpha = 0;
  private windAlpha = 0.25;
  private nightAlpha = 0;

  private lightningTimer = 3.2;
  private lightningFlash = 0;
  private boltX = 500;
  private shakeX = 0;
  private shakeY = 0;
  private onLightning?: () => void;

  public setOnLightning(cb: () => void): void {
    this.onLightning = cb;
  }

  public attach(stage: Container, width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    this.layer.addChild(this.tintGfx, this.cloudGfx, this.rainGfx, this.fxGfx, this.flashGfx);
    stage.addChild(this.layer);

    for (let i = 0; i < 200; i++) {
      const fg = i < 75;
      this.rainDrops.push({
        x: Math.random() * (this.width + 260),
        y: Math.random() * this.height,
        len: fg ? 18 + Math.random() * 14 : 11 + Math.random() * 9,
        speed: fg ? 620 + Math.random() * 240 : 440 + Math.random() * 160,
        fg
      });
    }

    for (let i = 0; i < 28; i++) {
      this.splashes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        life: Math.random() * 0.65,
        maxLife: 0.45 + Math.random() * 0.3
      });
    }

    for (let i = 0; i < 18; i++) {
      this.windStreaks.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        len: 58 + Math.random() * 82,
        speed: 320 + Math.random() * 220,
        phase: Math.random() * Math.PI * 2
      });
    }

    const leafColors = [0x8ee878, 0x64ba66, 0xffb7c5, 0xfff3b0];
    for (let i = 0; i < 32; i++) {
      this.leaves.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: -70 - Math.random() * 75,
        vy: 18 + Math.random() * 26,
        phase: Math.random() * Math.PI * 2,
        color: leafColors[i % leafColors.length]
      });
    }

    for (let i = 0; i < 6; i++) {
      this.cloudShadows.push({
        x: Math.random() * this.width,
        y: 40 + i * (this.height / 6),
        w: 220 + (i % 3) * 90,
        h: 82 + (i % 2) * 34,
        speed: 32 + i * 8
      });
    }

    for (let i = 0; i < 42; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.height * 0.55),
        phase: Math.random() * Math.PI * 2,
        size: i % 4 === 0 ? 3 : 2
      });
    }

    for (let i = 0; i < 34; i++) {
      this.fireflies.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        phase: Math.random() * Math.PI * 2,
        speed: 0.75 + Math.random() * 0.9
      });
    }
  }

  public resize(width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
  }

  public isNightTime(): boolean {
    const hour = this.gameMinutes / 60;
    return hour >= 18 || hour < 6;
  }

  public getFormattedTime(): string {
    const total = Math.floor(this.gameMinutes) % (24 * 60);
    const h = Math.floor(total / 60);
    const m = Math.floor((total % 60) / 5) * 5; // crisp 5-minute steps (07:00, 07:05, 07:10...)
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  public getWeather(): WeatherType {
    const night = this.isNightTime();
    if (night) {
      return this.skyCondition === 'clear' ? 'night_clear' : 'night_storm';
    }
    if (this.skyCondition === 'storm') return 'day_storm';
    if (this.skyCondition === 'rain') return 'day_rain';
    return 'day_sunny';
  }

  public getWeatherLabel(): string {
    return WEATHER_LABELS[this.getWeather()];
  }

  public getWindMultiplier(): number {
    return this.curWindMult;
  }

  public getShakeOffset(): { x: number; y: number } {
    return { x: this.shakeX, y: this.shakeY };
  }

  private rollNextSkyCondition(): void {
    const r = Math.random();
    // Mostly peaceful sunny/clear (~70%) & gentle rain (~25%); storms are rare (~4%) and only build up from rain!
    if (this.skyCondition === 'clear') {
      this.skyCondition = r < 0.72 ? 'clear' : 'rain';
      this.weatherTimer = 85 + Math.random() * 45;
    } else if (this.skyCondition === 'rain') {
      this.skyCondition = r < 0.62 ? 'clear' : r < 0.90 ? 'rain' : 'storm';
      this.weatherTimer = this.skyCondition === 'storm' ? 45 + Math.random() * 20 : 75 + Math.random() * 35;
    } else {
      // Storms always calm down cleanly into rain or clear sky
      this.skyCondition = r < 0.60 ? 'rain' : 'clear';
      this.weatherTimer = 80 + Math.random() * 40;
    }
  }

  public update(dt: number, worldTime: number): void {
    // Advance peaceful 24-hour in-game clock (12 real min = 1 full day)
    this.gameMinutes = (this.gameMinutes + dt * GAME_MINUTES_PER_REAL_SEC) % (24 * 60);

    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.rollNextSkyCondition();
    }

    const cur = this.getWeather();
    const target = PRESETS[cur];
    const blend = Math.min(1, dt * 0.65);

    this.curR += (target.r - this.curR) * blend;
    this.curG += (target.g - this.curG) * blend;
    this.curB += (target.b - this.curB) * blend;
    this.curAlpha += (target.alpha - this.curAlpha) * blend;
    this.curWindMult += (target.windMult - this.curWindMult) * blend;

    const isSunny = cur === 'day_sunny';
    const isRainy = cur === 'day_rain' || cur === 'day_storm' || cur === 'night_storm';
    const isStormy = cur === 'day_storm' || cur === 'night_storm';
    const isNight = cur === 'night_clear' || cur === 'night_storm';
    const targetWind = isStormy ? 1.0 : cur === 'day_rain' ? 0.65 : 0.28;

    this.sunAlpha += ((isSunny ? 1 : 0) - this.sunAlpha) * Math.min(1, dt * 1.6);
    this.rainAlpha += ((isRainy ? 1 : 0) - this.rainAlpha) * Math.min(1, dt * 1.8);
    this.stormAlpha += ((isStormy ? 1 : 0) - this.stormAlpha) * Math.min(1, dt * 1.8);
    this.windAlpha += (targetWind - this.windAlpha) * Math.min(1, dt * 1.5);
    this.nightAlpha += ((isNight ? 1 : 0) - this.nightAlpha) * Math.min(1, dt * 1.3);

    // 1. Atmospheric sky/lighting tint
    const tintHex =
      (Math.round(this.curR) << 16) |
      (Math.round(this.curG) << 8) |
      Math.round(this.curB);
    this.tintGfx.clear();
    if (this.curAlpha > 0.005) {
      this.tintGfx.rect(0, 0, this.width, this.height).fill({ color: tintHex, alpha: this.curAlpha });
    }

    // 2. Rolling dark cloud shadows during Rain & Storm + warm diagonal sunbeams during Sunny
    this.cloudGfx.clear();
    if (this.sunAlpha > 0.03) {
      for (let i = 0; i < 4; i++) {
        const bx = this.width * (0.12 + i * 0.24) + Math.sin(worldTime * 0.3 + i) * 30;
        this.cloudGfx
          .poly([bx, 0, bx + 110, 0, bx - 90, this.height, bx - 220, this.height])
          .fill({ color: 0xfff8d6, alpha: 0.075 * this.sunAlpha });
      }
    }
    if (this.rainAlpha > 0.03) {
      for (const cs of this.cloudShadows) {
        cs.x += cs.speed * (1 + this.stormAlpha * 1.5) * dt;
        if (cs.x > this.width + cs.w) cs.x = -cs.w;
        this.cloudGfx
          .roundRect(cs.x, cs.y, cs.w, cs.h, 40)
          .fill({ color: 0x0f172a, alpha: (0.09 + this.stormAlpha * 0.07) * this.rainAlpha });
      }
    }

    // 3. HIGH-VISIBILITY 2-LAYER SLANTED PIXEL RAIN + GROUND SPLASHES!
    this.rainGfx.clear();
    if (this.rainAlpha > 0.02) {
      const count = this.stormAlpha > 0.25 ? this.rainDrops.length : 130;
      const slant = 0.26 + this.stormAlpha * 0.26; // steeper wind-blown angle during storm
      const speedMult = 1.0 + this.stormAlpha * 0.5;

      for (let i = 0; i < count; i++) {
        const d = this.rainDrops[i];
        const dx = d.speed * slant * speedMult * dt;
        const dy = d.speed * speedMult * dt;
        d.x -= dx;
        d.y += dy;
        if (d.y > this.height + 20) {
          d.y = -d.len - Math.random() * 40;
          d.x = Math.random() * (this.width + 260);
        }
        if (d.x < -40) d.x = this.width + 180;

        const ex = d.x - d.len * slant;
        const ey = d.y + d.len;
        const w = d.fg ? 2.6 : 1.7;
        const a = (d.fg ? 0.78 : 0.48) * this.rainAlpha;
        // Draw crisp filled slanted rain polygon so PixiJS v8 renders it razor-sharp & bright!
        this.rainGfx
          .poly([d.x, d.y, d.x + w, d.y, ex + w, ey, ex, ey])
          .fill({ color: d.fg ? 0xf0f9ff : 0xbae6fd, alpha: a });
      }

      // Ground raindrop splash rings + bouncing pixel V-droplets
      const splashCount = this.stormAlpha > 0.25 ? this.splashes.length : 18;
      for (let i = 0; i < splashCount; i++) {
        const sp = this.splashes[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sp.life = 0;
          sp.x = Math.random() * this.width;
          sp.y = Math.random() * this.height;
        }
        const t = sp.life / sp.maxLife;
        const a = (1 - t) * 0.72 * this.rainAlpha;
        // Expanding splash ring
        this.rainGfx
          .ellipse(sp.x, sp.y, 3 + t * 10, 1.5 + t * 4.5)
          .stroke({ width: 1.5, color: 0xe0f2fe, alpha: a });
        // Tiny bouncing water droplets popping up
        if (t < 0.5) {
          const popY = sp.y - Math.sin(t * Math.PI * 2) * 7;
          this.rainGfx.rect(sp.x - 4 - t * 6, popY, 2.5, 2.5).fill({ color: 0xffffff, alpha: a });
          this.rainGfx.rect(sp.x + 2 + t * 6, popY, 2.5, 2.5).fill({ color: 0xffffff, alpha: a });
        }
      }
    }

    // 4. WIND GUST RIBBONS + WHIPPING LEAVES + NIGHT STARS & FIREFLIES
    this.fxGfx.clear();

    if (this.windAlpha > 0.05) {
      const gustCount = this.stormAlpha > 0.25 ? this.windStreaks.length : Math.floor(this.windStreaks.length * this.windAlpha);
      for (let i = 0; i < gustCount; i++) {
        const ws = this.windStreaks[i];
        ws.x -= ws.speed * (0.7 + this.stormAlpha * 0.9) * dt;
        ws.y += Math.sin(worldTime * 3.5 + ws.phase) * 20 * dt;
        if (ws.x < -ws.len) {
          ws.x = this.width + ws.len;
          ws.y = Math.random() * this.height;
        }
        this.fxGfx
          .roundRect(ws.x, ws.y, ws.len, 2.2, 2)
          .fill({ color: 0xffffff, alpha: 0.36 * this.windAlpha });
      }

      const leafCount = this.stormAlpha > 0.25 ? this.leaves.length : Math.max(8, Math.floor(this.leaves.length * this.windAlpha));
      for (let i = 0; i < leafCount; i++) {
        const lf = this.leaves[i];
        lf.x += (lf.vx * (0.55 + this.stormAlpha * 1.1) + Math.sin(worldTime * 2.4 + lf.phase) * 18) * dt;
        lf.y += (lf.vy + Math.cos(worldTime * 2.0 + lf.phase) * 12) * dt;
        if (lf.x < -14) lf.x = this.width + 14;
        if (lf.y > this.height + 14) {
          lf.y = -14;
          lf.x = Math.random() * this.width;
        }
        this.fxGfx
          .rect(lf.x, lf.y, 5, 3)
          .fill({ color: lf.color, alpha: 0.88 * Math.min(1, this.windAlpha + 0.25) });
      }
    }

    if (this.sunAlpha > 0.05) {
      for (let i = 0; i < 18; i++) {
        const sx = (i * 113 + worldTime * 16) % this.width;
        const sy = (i * 79 + Math.sin(worldTime * 1.2 + i) * 20) % this.height;
        const a = (0.3 + 0.6 * Math.abs(Math.sin(worldTime * 2 + i))) * this.sunAlpha;
        this.fxGfx.circle(sx, sy, 2.8).fill({ color: 0xfff8d6, alpha: a });
      }
    }

    if (this.nightAlpha > 0.05) {
      // Twinkling night stars (dimmed during heavy storm clouds)
      const starVis = this.nightAlpha * (1 - this.stormAlpha * 0.7);
      if (starVis > 0.05) {
        for (const st of this.stars) {
          const twinkle = (0.35 + 0.65 * Math.abs(Math.sin(worldTime * 2.2 + st.phase))) * starVis;
          this.fxGfx.rect(st.x, st.y, st.size, st.size).fill({ color: 0xffffff, alpha: twinkle });
        }
      }
      // Warm glowing golden fireflies
      const flyVis = this.nightAlpha * (1 - this.stormAlpha * 0.55);
      if (flyVis > 0.05) {
        for (const ff of this.fireflies) {
          const fx = ff.x + Math.sin(worldTime * ff.speed + ff.phase) * 30;
          const fy = ff.y + Math.cos(worldTime * ff.speed * 0.85 + ff.phase) * 22;
          const glow = (0.35 + 0.65 * Math.abs(Math.sin(worldTime * 2.6 + ff.phase))) * flyVis;
          this.fxGfx.circle(fx, fy, 6).fill({ color: 0xffe27a, alpha: glow * 0.28 });
          this.fxGfx.rect(fx - 1.5, fy - 1.5, 3, 3).fill({ color: 0xfff3b0, alpha: glow * 0.95 });
        }
      }
    }

    // 5. FORKED LIGHTNING BOLT + SKY FLASH + THUNDER SCREEN SHAKE during Storm!
    this.flashGfx.clear();
    if (this.stormAlpha > 0.35) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 3.0 + Math.random() * 4.2;
        this.lightningFlash = 1.0;
        this.boltX = 160 + Math.random() * Math.max(200, this.width - 320);
        this.onLightning?.();
      }
    }

    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.4);
      this.shakeX = (Math.random() - 0.5) * 8 * this.lightningFlash;
      this.shakeY = (Math.random() - 0.5) * 6 * this.lightningFlash;

      // Full-screen electric blue-white flash
      this.flashGfx
        .rect(0, 0, this.width, this.height)
        .fill({ color: 0xe8f4ff, alpha: this.lightningFlash * 0.44 });

      if (this.lightningFlash > 0.35) {
        const bx = this.boltX;
        // Main jagged lightning bolt + glow halo
        this.flashGfx
          .moveTo(bx, 0)
          .lineTo(bx - 22, 74)
          .lineTo(bx + 14, 138)
          .lineTo(bx - 18, 224)
          .lineTo(bx + 10, 310)
          .stroke({ width: 8, color: 0x93c5fd, alpha: this.lightningFlash * 0.45 });
        this.flashGfx
          .moveTo(bx, 0)
          .lineTo(bx - 22, 74)
          .lineTo(bx + 14, 138)
          .lineTo(bx - 18, 224)
          .lineTo(bx + 10, 310)
          .stroke({ width: 3.5, color: 0xffffff, alpha: this.lightningFlash });
        // Forked secondary branch
        this.flashGfx
          .moveTo(bx + 14, 138)
          .lineTo(bx + 46, 198)
          .lineTo(bx + 34, 248)
          .stroke({ width: 2.2, color: 0xffffff, alpha: this.lightningFlash * 0.85 });
      }
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }
}
