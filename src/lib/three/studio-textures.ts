import * as THREE from 'three';

/**
 * Generates an architectural dark-slate terrazzo tile floor texture
 * with subtle radial tonal variation and hairline brass grout lines.
 */
export function createStudioFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#151924';
    ctx.fillRect(0, 0, size, size);

    const tiles = 4;
    const step = size / tiles;
    for (let gx = 0; gx < tiles; gx++) {
      for (let gz = 0; gz < tiles; gz++) {
        const isEven = (gx + gz) % 2 === 0;
        const grad = ctx.createLinearGradient(
          gx * step,
          gz * step,
          (gx + 1) * step,
          (gz + 1) * step
        );
        if (isEven) {
          grad.addColorStop(0, '#1D2231');
          grad.addColorStop(1, '#171B27');
        } else {
          grad.addColorStop(0, '#191D2A');
          grad.addColorStop(1, '#141822');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(gx * step + 1.5, gz * step + 1.5, step - 3, step - 3);
      }
    }

    // Subtle matte terrazzo micro-grain
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 900; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const a = 0.025 + rand() * 0.045;
      ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Refined architectural grout seams
    ctx.strokeStyle = 'rgba(216, 168, 92, 0.16)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i <= tiles; i++) {
      const pos = i * step;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 3.5);
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Generates warm architectural walnut wood grain for rounded studio desks & paneling.
 */
export function createWoodGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const baseGrad = ctx.createLinearGradient(0, 0, width, height);
    baseGrad.addColorStop(0, '#5A3F2B');
    baseGrad.addColorStop(0.5, '#4F3725');
    baseGrad.addColorStop(1, '#5D422E');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);

    let seed = 7711;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 280; i++) {
      const y = rand() * height;
      const dark = rand() > 0.45;
      ctx.strokeStyle = dark
        ? `rgba(34, 21, 12, ${0.16 + rand() * 0.24})`
        : `rgba(138, 102, 72, ${0.14 + rand() * 0.2})`;
      ctx.lineWidth = 1 + rand() * 2.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        width * 0.33,
        y + (rand() - 0.5) * 9,
        width * 0.66,
        y + (rand() - 0.5) * 9,
        width,
        y
      );
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Generates a cinematic twilight/night city skyline view for the studio's north windows.
 */
export function createSkylineWindowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep twilight indigo to warm golden horizon gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0C1428');
    sky.addColorStop(0.55, '#1A2744');
    sky.addColorStop(0.84, '#3B364B');
    sky.addColorStop(1, '#7A593E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft moon / twilight glow
    const moon = ctx.createRadialGradient(w * 0.78, h * 0.28, 4, w * 0.78, h * 0.28, 56);
    moon.addColorStop(0, 'rgba(255, 232, 188, 0.85)');
    moon.addColorStop(0.4, 'rgba(216, 168, 92, 0.22)');
    moon.addColorStop(1, 'rgba(216, 168, 92, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, w, h);

    // Distant stars
    let seed = 4099;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = `rgba(244, 242, 236, ${0.25 + rand() * 0.65})`;
      const s = 1 + rand() * 1.5;
      ctx.fillRect(rand() * w, rand() * h * 0.55, s, s);
    }

    // Layered architectural skyline silhouettes with warm glowing windows
    const buildings = [
      { x: 10, bw: 54, bh: 112 },
      { x: 70, bw: 44, bh: 146 },
      { x: 120, bw: 62, bh: 96 },
      { x: 190, bw: 48, bh: 164 },
      { x: 244, bw: 70, bh: 124 },
      { x: 320, bw: 52, bh: 152 },
      { x: 378, bw: 60, bh: 104 },
      { x: 444, bw: 58, bh: 132 },
    ];
    for (const b of buildings) {
      const top = h - b.bh;
      ctx.fillStyle = '#0B101D';
      ctx.fillRect(b.x, top, b.bw, b.bh);

      // Tiny lit skyscraper windows
      for (let wy = top + 12; wy < h - 12; wy += 14) {
        for (let wx = b.x + 8; wx < b.x + b.bw - 10; wx += 11) {
          if (rand() > 0.42) {
            ctx.fillStyle =
              rand() > 0.25
                ? `rgba(255, 214, 140, ${0.45 + rand() * 0.45})`
                : `rgba(110, 172, 255, ${0.4 + rand() * 0.4})`;
            ctx.fillRect(wx, wy, 5, 6);
          }
        }
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Generates framed architectural studio poster art for the west cutaway wall.
 */
export function createWallPosterTexture(
  variant: 'blueprint' | 'ai-poster',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = variant === 'blueprint' ? '#10182B' : '#16141D';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(216, 168, 92, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    if (variant === 'blueprint') {
      // Architectural concentric compass schematic
      ctx.strokeStyle = '#D8A85C';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(128, 148, 72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#4F8BFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(128, 148, 44, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(46, 148);
      ctx.lineTo(210, 148);
      ctx.moveTo(128, 66);
      ctx.lineTo(128, 230);
      ctx.stroke();

      ctx.fillStyle = '#E8E3D9';
      ctx.fillRect(46, 260, 120, 10);
      ctx.fillStyle = '#D8A85C';
      ctx.fillRect(46, 280, 74, 8);
    } else {
      // Stylized neural topology artwork
      const layers = [
        [68, 96],
        [68, 152],
        [68, 208],
        [128, 114],
        [128, 190],
        [188, 152],
      ];
      ctx.strokeStyle = 'rgba(79, 139, 255, 0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        for (let j = 3; j < 5; j++) {
          ctx.beginPath();
          ctx.moveTo(layers[i][0], layers[i][1]);
          ctx.lineTo(layers[j][0], layers[j][1]);
          ctx.stroke();
        }
      }
      for (let j = 3; j < 5; j++) {
        ctx.beginPath();
        ctx.moveTo(layers[j][0], layers[j][1]);
        ctx.lineTo(layers[5][0], layers[5][1]);
        ctx.stroke();
      }
      for (const [nx, ny] of layers) {
        ctx.fillStyle = '#D8A85C';
        ctx.beginPath();
        ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#34D399';
      ctx.fillRect(46, 260, 164, 10);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(46, 280, 96, 8);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Generates glowing procedural monitor screen UI textures (code/POS, CNN vision scan, or web graph).
 */
export function createScreenTexture(
  variant: 'code' | 'vision' | 'web',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#0A0F1C';
    ctx.fillRect(0, 0, w, h);

    // Top window chrome bar
    ctx.fillStyle = '#151D31';
    ctx.fillRect(0, 0, w, 28);
    ctx.fillStyle = '#D8A85C';
    ctx.fillRect(14, 10, 8, 8);
    ctx.fillStyle = '#4F8BFF';
    ctx.fillRect(28, 10, 8, 8);
    ctx.fillStyle = '#34D399';
    ctx.fillRect(42, 10, 8, 8);

    if (variant === 'code') {
      // Flutter IDE + POS Mobile UI preview
      ctx.fillStyle = '#11182A';
      ctx.fillRect(18, 44, 260, 256);
      const colors = ['#4F8BFF', '#D8A85C', '#94A3B8', '#34D399', '#E2E8F0'];
      for (let i = 0; i < 12; i++) {
        const indent = (i % 3) * 18;
        const barW = 72 + ((i * 47) % 130);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(34 + indent, 62 + i * 19, barW, 8);
      }
      ctx.fillStyle = '#17233E';
      ctx.fillRect(300, 44, 192, 256);
      ctx.fillStyle = '#D8A85C';
      ctx.fillRect(318, 64, 156, 48);
      ctx.fillStyle = '#4F8BFF';
      ctx.fillRect(318, 128, 72, 64);
      ctx.fillStyle = '#253456';
      ctx.fillRect(402, 128, 72, 64);
      ctx.fillStyle = '#34D399';
      ctx.fillRect(318, 210, 156, 68);
    } else if (variant === 'vision') {
      // CNN Computer Vision eye scan matrix + accuracy bars
      ctx.strokeStyle = '#D8A85C';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(150, 174, 86, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#4F8BFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(150, 174, 52, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(216, 168, 92, 0.26)';
      ctx.beginPath();
      ctx.arc(150, 174, 30, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(280, 74 + i * 42, 200, 22);
        ctx.fillStyle = i === 0 ? '#D8A85C' : '#4F8BFF';
        ctx.fillRect(280, 74 + i * 42, 175 - i * 24, 22);
      }
    } else {
      // Web architecture & data scraping node graph
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2.5;
      const nodes = [
        [90, 110],
        [220, 88],
        [370, 120],
        [150, 225],
        [310, 240],
        [430, 195],
      ];
      ctx.beginPath();
      ctx.moveTo(90, 110);
      ctx.lineTo(220, 88);
      ctx.lineTo(370, 120);
      ctx.lineTo(430, 195);
      ctx.lineTo(310, 240);
      ctx.lineTo(150, 225);
      ctx.lineTo(90, 110);
      ctx.stroke();

      for (const [nx, ny] of nodes) {
        ctx.fillStyle = '#D8A85C';
        ctx.beginPath();
        ctx.arc(nx, ny, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Generates an architectural studio whiteboard diagram texture.
 */
export function createWhiteboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#EFECE4';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 66, 112, 68);
    ctx.strokeRect(200, 66, 112, 68);
    ctx.strokeRect(356, 66, 112, 68);

    ctx.fillStyle = '#D8A85C';
    ctx.fillRect(58, 86, 84, 10);
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(214, 86, 84, 10);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(370, 86, 84, 10);

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(156, 100);
    ctx.lineTo(200, 100);
    ctx.moveTo(312, 100);
    ctx.lineTo(356, 100);
    ctx.stroke();

    ctx.fillStyle = '#FCD34D';
    ctx.fillRect(60, 184, 68, 68);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(148, 184, 68, 68);
    ctx.fillStyle = '#6EE7B7';
    ctx.fillRect(236, 184, 68, 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  return texture;
}

/**
 * Generates a soft radial shadow disc texture placed under the walking character & drone.
 */
export function createActorShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const c = size / 2;
    const grad = ctx.createRadialGradient(c, c, 4, c, c, c);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.3)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a soft glowing radial sprite texture for ambient studio light motes & step puffs.
 */
export function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const c = size / 2;
    const grad = ctx.createRadialGradient(c, c, 1, c, c, c);
    grad.addColorStop(0, 'rgba(255, 240, 212, 1)');
    grad.addColorStop(0.4, 'rgba(216, 168, 92, 0.55)');
    grad.addColorStop(1, 'rgba(216, 168, 92, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
