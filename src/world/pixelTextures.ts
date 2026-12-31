import * as THREE from 'three';

/**
 * Generates crisp procedural pixel-art CanvasTextures with NearestFilter
 * so 3D surfaces have authentic retro pixel detail instead of flat plastic colors.
 */
function makePixelTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export function createGrassPixelTexture(repeatX = 8, repeatY = 8): THREE.CanvasTexture {
  return makePixelTexture(
    16,
    (ctx, s) => {
      ctx.fillStyle = '#78c850';
      ctx.fillRect(0, 0, s, s);
      const light = [
        [2, 2], [9, 4], [13, 1], [5, 10], [11, 13], [1, 14], [7, 7]
      ];
      ctx.fillStyle = '#9be564';
      for (const [x, y] of light) ctx.fillRect(x, y, 2, 1);

      const dark = [
        [4, 5], [12, 8], [1, 9], [10, 11], [14, 14], [6, 2]
      ];
      ctx.fillStyle = '#5ea63e';
      for (const [x, y] of dark) ctx.fillRect(x, y, 1, 2);
    },
    repeatX,
    repeatY
  );
}

export function createDirtPixelTexture(repeatX = 6, repeatY = 2): THREE.CanvasTexture {
  return makePixelTexture(
    16,
    (ctx, s) => {
      ctx.fillStyle = '#9a4b32';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#b85f3f';
      ctx.fillRect(0, 0, s, 2);
      ctx.fillStyle = '#7c3926';
      ctx.fillRect(2, 5, 4, 2);
      ctx.fillRect(10, 8, 4, 2);
      ctx.fillRect(5, 12, 5, 2);
      ctx.fillStyle = '#692e1d';
      ctx.fillRect(11, 3, 2, 2);
      ctx.fillRect(1, 11, 2, 2);
    },
    repeatX,
    repeatY
  );
}

export function createWaterPixelTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  return makePixelTexture(
    16,
    (ctx, s) => {
      ctx.fillStyle = '#4fb5f6';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#7fd8fa';
      ctx.fillRect(2, 3, 5, 1);
      ctx.fillRect(9, 10, 5, 1);
      ctx.fillStyle = '#d8f4ff';
      ctx.fillRect(3, 3, 2, 1);
      ctx.fillRect(10, 10, 2, 1);
      ctx.fillStyle = '#3b9be0';
      ctx.fillRect(6, 7, 4, 1);
      ctx.fillRect(1, 14, 4, 1);
    },
    repeatX,
    repeatY
  );
}

export function createWoodPlankTexture(): THREE.CanvasTexture {
  return makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = '#e2b67e';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#c4945c';
    for (let y = 3; y < s; y += 4) ctx.fillRect(0, y, s, 1);
    ctx.fillStyle = '#edd0a4';
    ctx.fillRect(2, 1, 5, 1);
    ctx.fillRect(9, 9, 5, 1);
  });
}

export function createRoofTileTexture(): THREE.CanvasTexture {
  return makePixelTexture(16, (ctx, s) => {
    ctx.fillStyle = '#b45a42';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#92422e';
    for (let y = 3; y < s; y += 4) ctx.fillRect(0, y, s, 1);
    ctx.fillStyle = '#cf7258';
    ctx.fillRect(1, 1, 3, 1);
    ctx.fillRect(9, 5, 3, 1);
    ctx.fillRect(5, 13, 3, 1);
  });
}

export function createFoliagePixelTexture(base: string, hi: string, lo: string): THREE.CanvasTexture {
  return makePixelTexture(8, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = hi;
    ctx.fillRect(1, 1, 2, 1);
    ctx.fillRect(5, 4, 2, 1);
    ctx.fillStyle = lo;
    ctx.fillRect(3, 5, 2, 2);
    ctx.fillRect(6, 1, 1, 2);
  });
}
