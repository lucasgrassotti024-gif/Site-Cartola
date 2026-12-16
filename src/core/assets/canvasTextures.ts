import * as THREE from 'three';

/**
 * Geradores de texturas procedurais (Canvas 2D) para os cenários.
 * Tudo é desenhado em tempo de execução: nenhum download pesado,
 * texturas leves e com aparência artesanal/pintada.
 */

export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

const cache = new Map<string, THREE.CanvasTexture>();

/** Cria (ou reutiliza) uma CanvasTexture. `redrawOn` permite redesenhar após fontes/imagens carregarem. */
export function canvasTexture(
  key: string,
  w: number,
  h: number,
  draw: Draw,
  opts: { repeat?: [number, number]; srgb?: boolean; redrawOn?: Promise<unknown>[] } = {}
): THREE.CanvasTexture {
  const cached = cache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (opts.repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  if (opts.redrawOn?.length) {
    Promise.all(opts.redrawOn)
      .catch(() => undefined)
      .then(() => {
        ctx.clearRect(0, 0, w, h);
        draw(ctx, w, h);
        tex.needsUpdate = true;
      });
  }
  cache.set(key, tex);
  return tex;
}

// ---------- Fontes e imagens ----------

export const fontsReady = (): Promise<unknown> =>
  Promise.all([
    document.fonts.load('64px "Dancing Script"'),
    document.fonts.load('600 64px "Cormorant Garamond"'),
    document.fonts.load('700 64px "Cormorant Garamond"'),
  ]).catch(() => undefined);

const imageCache = new Map<string, HTMLImageElement>();
export function loadImage(src: string): { img: HTMLImageElement; ready: Promise<void> } {
  let img = imageCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    imageCache.set(src, img);
  }
  const ready = img.complete
    ? Promise.resolve()
    : new Promise<void>((res) => {
        img!.addEventListener('load', () => res(), { once: true });
        img!.addEventListener('error', () => res(), { once: true });
      });
  return { img, ready };
}

// ---------- Utilitários de pintura ----------

function blotches(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  colors: string[],
  count: number,
  rnd: () => number,
  sizeMin = 60,
  sizeMax = 260,
  alpha = 0.55
) {
  ctx.save();
  ctx.filter = 'blur(18px)';
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * (0.4 + rnd() * 0.6);
    ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
    ctx.beginPath();
    const x = rnd() * w;
    const y = rnd() * h;
    const r = sizeMin + rnd() * (sizeMax - sizeMin);
    ctx.ellipse(x, y, r, r * (0.5 + rnd()), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function grain(ctx: CanvasRenderingContext2D, w: number, h: number, rnd: () => number, amount = 9000, alpha = 0.08) {
  ctx.save();
  for (let i = 0; i < amount; i++) {
    const v = rnd() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * rnd()})`;
    const s = 1 + rnd() * 2.5;
    ctx.fillRect(rnd() * w, rnd() * h, s, s);
  }
  ctx.restore();
}

function grime(ctx: CanvasRenderingContext2D, w: number, h: number, rnd: () => number) {
  // Sujeira na base do muro
  const g = ctx.createLinearGradient(0, h * 0.55, 0, h);
  g.addColorStop(0, 'rgba(20,12,8,0)');
  g.addColorStop(1, 'rgba(20,12,8,0.65)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Escorridos verticais
  ctx.save();
  for (let i = 0; i < 60; i++) {
    const x = rnd() * w;
    const y = rnd() * h * 0.4;
    const len = 60 + rnd() * h * 0.5;
    const lg = ctx.createLinearGradient(0, y, 0, y + len);
    lg.addColorStop(0, 'rgba(25,18,12,0.28)');
    lg.addColorStop(1, 'rgba(25,18,12,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(x, y, 2 + rnd() * 6, len);
  }
  ctx.restore();
  // Rachaduras
  ctx.save();
  ctx.strokeStyle = 'rgba(15,10,8,0.45)';
  for (let i = 0; i < 14; i++) {
    ctx.lineWidth = 0.6 + rnd() * 1.2;
    ctx.beginPath();
    let x = rnd() * w;
    let y = rnd() * h;
    ctx.moveTo(x, y);
    for (let j = 0; j < 8; j++) {
      x += (rnd() - 0.5) * 40;
      y += rnd() * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function peel(ctx: CanvasRenderingContext2D, w: number, h: number, rnd: () => number, color: string, count = 40) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = 0.35 + rnd() * 0.5;
    ctx.beginPath();
    const cx = rnd() * w;
    const cy = rnd() * h;
    const n = 7;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const r = (8 + rnd() * 34) * (0.6 + rnd() * 0.8);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * 0.7;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ---------- Superfícies ----------

/** Reboco envelhecido com manchas de tinta verde e rosa (muros da Mangueira). */
export function plasterTexture(
  key: string,
  base: string,
  palette: string[],
  repeat: [number, number] = [1, 1],
  seed = 1
) {
  return canvasTexture(
    `plaster-${key}`,
    1024,
    512,
    (ctx, w, h) => {
      const rnd = seededRandom(seed);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      blotches(ctx, w, h, palette, 46, rnd);
      peel(ctx, w, h, rnd, '#b9a58c', 26);
      peel(ctx, w, h, rnd, '#2a1f19', 12);
      grime(ctx, w, h, rnd);
      grain(ctx, w, h, rnd, 14000, 0.1);
    },
    { repeat }
  );
}

/** Paralelepípedos molhados – textura de cor e mapa de relevo. */
export function cobbleTextures(repeat: [number, number]) {
  const draw = (bump: boolean): Draw => (ctx, w, h) => {
    const rnd = seededRandom(42);
    ctx.fillStyle = bump ? '#000' : '#0f0b09';
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 11;
      const cw = w / cols;
      const off = (r % 2) * cw * 0.5;
      for (let c = -1; c < cols + 1; c++) {
        const x = c * cw + off + (rnd() - 0.5) * 6;
        const y = r * rh + (rnd() - 0.5) * 5;
        const sw = cw - 6 - rnd() * 6;
        const sh = rh - 6 - rnd() * 5;
        const rad = Math.min(sw, sh) * 0.38;
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, sw, sh, rad);
        if (bump) {
          const g = ctx.createRadialGradient(x + sw / 2, y + sh / 2, 2, x + sw / 2, y + sh / 2, sw * 0.65);
          g.addColorStop(0, '#fff');
          g.addColorStop(1, '#555');
          ctx.fillStyle = g;
        } else {
          const l = 22 + rnd() * 18;
          const hue = 20 + rnd() * 15;
          const g = ctx.createLinearGradient(x, y, x + sw, y + sh);
          g.addColorStop(0, `hsl(${hue},14%,${l + 8}%)`);
          g.addColorStop(1, `hsl(${hue},16%,${l - 6}%)`);
          ctx.fillStyle = g;
        }
        ctx.fill();
      }
    }
    if (!bump) grain(ctx, w, h, rnd, 20000, 0.12);
  };
  const map = canvasTexture('cobble-map', 1024, 1024, draw(false), { repeat });
  const bumpMap = canvasTexture('cobble-bump', 1024, 1024, draw(true), { repeat, srgb: false });
  return { map, bumpMap };
}

export function woodTexture(key = 'wood', tint = '#5a3a22') {
  return canvasTexture(`wood-${key}`, 512, 128, (ctx, w, h) => {
    const rnd = seededRandom(7);
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 70; i++) {
      ctx.strokeStyle = rnd() > 0.5 ? '#2b1a0e' : '#7a5636';
      ctx.lineWidth = 0.5 + rnd() * 2;
      ctx.beginPath();
      const y = rnd() * h;
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 + (rnd() - 0.5) * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    grain(ctx, w, h, rnd, 3000, 0.12);
  });
}

export function stoneTexture(key = 'stone', base = '#3a332d') {
  return canvasTexture(`stone-${key}`, 512, 512, (ctx, w, h) => {
    const rnd = seededRandom(99);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, ['#4b443c', '#2a241f', '#5a5048'], 30, rnd, 30, 140, 0.5);
    grain(ctx, w, h, rnd, 16000, 0.18);
  });
}

export function thatchTexture() {
  return canvasTexture(
    'thatch',
    512,
    512,
    (ctx, w, h) => {
      const rnd = seededRandom(5);
      ctx.fillStyle = '#2e261d';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        ctx.strokeStyle = `hsla(${30 + rnd() * 12},${18 + rnd() * 15}%,${14 + rnd() * 22}%,0.8)`;
        ctx.lineWidth = 1 + rnd() * 2;
        const x = rnd() * w;
        const y = rnd() * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rnd() - 0.5) * 6, y + 20 + rnd() * 30);
        ctx.stroke();
      }
    },
    { repeat: [3, 2] }
  );
}

// ---------- Fachadas das casas do morro ----------

export function facadeTextures(variant: number) {
  const layout = (rnd: () => number) => {
    const wins: Array<{ x: number; y: number; w: number; h: number; lit: boolean; warm: number }> = [];
    const cols = 2 + Math.floor(rnd() * 2);
    const rows = 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        wins.push({
          x: 30 + c * (196 / cols) + rnd() * 6,
          y: 40 + r * 100 + rnd() * 6,
          w: 196 / cols - 34,
          h: 52,
          lit: rnd() > 0.45,
          warm: rnd(),
        });
      }
    }
    return wins;
  };
  const map = canvasTexture(`facade-map-${variant}`, 256, 256, (ctx, w, h) => {
    const rnd = seededRandom(300 + variant);
    ctx.fillStyle = '#e8e0d4';
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, rnd, 2500, 0.15);
    for (const win of layout(seededRandom(500 + variant))) {
      ctx.fillStyle = '#1c1612';
      ctx.fillRect(win.x, win.y, win.w, win.h);
    }
    ctx.fillStyle = 'rgba(30,20,15,0.4)';
    ctx.fillRect(0, h - 26, w, 26);
  });
  const emissiveMap = canvasTexture(`facade-emit-${variant}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    for (const win of layout(seededRandom(500 + variant))) {
      if (!win.lit) continue;
      ctx.fillStyle = win.warm > 0.3 ? '#ffb25c' : '#ffe3a8';
      ctx.fillRect(win.x + 2, win.y + 2, win.w - 4, win.h - 4);
    }
  });
  return { map, emissiveMap };
}

// ---------- Céu do entardecer ----------

export function duskSkyTexture() {
  return canvasTexture('dusk-sky', 2048, 1024, (ctx, w, h) => {
    const rnd = seededRandom(11);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#141433');
    g.addColorStop(0.22, '#2d2f63');
    g.addColorStop(0.36, '#5b4f8c');
    g.addColorStop(0.44, '#9a6f9f');
    g.addColorStop(0.49, '#e0939a');
    g.addColorStop(0.52, '#f6b27c');
    g.addColorStop(0.56, '#3a2a35');
    g.addColorStop(1.0, '#120c10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Nuvens suaves rosadas
    ctx.save();
    ctx.filter = 'blur(26px)';
    for (let i = 0; i < 70; i++) {
      const y = h * (0.28 + rnd() * 0.2);
      ctx.globalAlpha = 0.12 + rnd() * 0.2;
      ctx.fillStyle = rnd() > 0.5 ? '#f2a6b8' : '#b48ac0';
      ctx.beginPath();
      ctx.ellipse(rnd() * w, y, 120 + rnd() * 260, 14 + rnd() * 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Estrelas
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(255,255,240,${0.3 + rnd() * 0.6})`;
      const s = rnd() * 1.6 + 0.4;
      ctx.fillRect(rnd() * w, rnd() * h * 0.3, s, s);
    }
  });
}

// ---------- Elementos com fotografia e texto ----------

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
}

/**
 * Mural pintado no muro com fotografia REAL de Cartola (domínio público).
 * Fonte: "Músico Cartola", José Vasco, 1971 – Wikimedia Commons.
 */
export function muralTexture() {
  const photo = loadImage('/archive/cartola-1971.jpg');
  return canvasTexture(
    'mural-cartola',
    1536,
    1244,
    (ctx, w, h) => {
      const rnd = seededRandom(21);
      // Muro de base: carvão com rosa e verde
      ctx.fillStyle = '#2a2624';
      ctx.fillRect(0, 0, w, h);
      blotches(ctx, w, h, ['#b8566f', '#c66a85'], 14, rnd, 120, 320, 0.55);
      blotches(ctx, w, h, ['#2f5a43', '#3c6b52'], 10, rnd, 120, 300, 0.5);
      ctx.fillStyle = 'rgba(25,22,21,0.82)';
      ctx.beginPath();
      ctx.ellipse(w * 0.36, h * 0.45, w * 0.36, h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fotografia em preto e branco, com bordas que se dissolvem no muro
      if (photo.img.complete && photo.img.naturalWidth) {
        const off = document.createElement('canvas');
        off.width = 900;
        off.height = 1050;
        const o = off.getContext('2d')!;
        o.filter = 'grayscale(1) contrast(1.55) brightness(0.92)';
        o.drawImage(photo.img, 40, 40, 480, 560, 0, 0, 900, 1050);
        o.filter = 'none';
        // Escurece o fundo claro da foto para aproximar do muro
        o.globalCompositeOperation = 'multiply';
        const vg = o.createRadialGradient(470, 430, 160, 450, 520, 620);
        vg.addColorStop(0, '#ffffff');
        vg.addColorStop(1, '#3a3a3a');
        o.fillStyle = vg;
        o.fillRect(0, 0, 900, 1050);
        // Máscara de borda suave
        o.globalCompositeOperation = 'destination-in';
        const mg = o.createRadialGradient(450, 480, 260, 450, 520, 560);
        mg.addColorStop(0, 'rgba(0,0,0,1)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        o.fillStyle = mg;
        o.fillRect(0, 0, 900, 1050);
        ctx.drawImage(off, 70, 40);
      }

      // Desgaste do tempo sobre a pintura
      peel(ctx, w, h, rnd, '#b39d84', 30);
      grime(ctx, w, h, rnd);
      grain(ctx, w, h, rnd, 30000, 0.12);

      // Assinatura pintada
      ctx.fillStyle = '#efe2c8';
      ctx.font = '84px "Dancing Script", cursive';
      ctx.fillText('Angenor de Oliveira', 900, 980);
      ctx.font = '70px "Dancing Script", cursive';
      ctx.fillText('1908 – 1980', 1040, 1075);
    },
    { redrawOn: [photo.ready, fontsReady()] }
  );
}

/** Fotografia real emoldurada (preto e branco). */
export function photoTexture(src: string) {
  const photo = loadImage(src);
  return canvasTexture(
    `photo-${src}`,
    960,
    694,
    (ctx, w, h) => {
      ctx.fillStyle = '#1a1612';
      ctx.fillRect(0, 0, w, h);
      if (photo.img.complete && photo.img.naturalWidth) {
        ctx.filter = 'grayscale(1) sepia(0.18) contrast(1.1)';
        const ir = photo.img.naturalWidth / photo.img.naturalHeight;
        const cr = w / h;
        let sw = photo.img.naturalWidth;
        let sh = photo.img.naturalHeight;
        if (ir > cr) sw = sh * cr;
        else sh = sw / cr;
        ctx.drawImage(
          photo.img,
          (photo.img.naturalWidth - sw) / 2,
          (photo.img.naturalHeight - sh) / 2,
          sw,
          sh,
          0,
          0,
          w,
          h
        );
        ctx.filter = 'none';
      }
    },
    { redrawOn: [photo.ready] }
  );
}

/** Frases pintadas à mão no muro verde. */
export function letteringTexture() {
  return canvasTexture(
    'lettering',
    512,
    768,
    (ctx, w, h) => {
      const rnd = seededRandom(33);
      ctx.fillStyle = '#2f4f3c';
      ctx.fillRect(0, 0, w, h);
      blotches(ctx, w, h, ['#3d6650', '#24402f', '#b8566f'], 18, rnd, 40, 160, 0.45);
      grime(ctx, w, h, rnd);
      grain(ctx, w, h, rnd, 9000, 0.12);
      ctx.fillStyle = '#efe2c8';
      ctx.strokeStyle = 'rgba(239,226,200,0.85)';
      ctx.lineWidth = 3;
      ctx.font = '74px "Dancing Script", cursive';
      const lines = ['A música', 'A Mangueira', 'O poeta'];
      lines.forEach((t, i) => {
        const y = 190 + i * 210;
        ctx.fillText(t, 50, y);
        ctx.beginPath();
        ctx.moveTo(60, y + 34);
        ctx.bezierCurveTo(180, y + 22, 300, y + 48, 440, y + 28);
        ctx.stroke();
      });
    },
    { redrawOn: [fontsReady()] }
  );
}

function drawCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx - s, cy + s * 0.5);
  ctx.lineTo(cx - s, cy - s * 0.3);
  ctx.lineTo(cx - s * 0.5, cy + s * 0.05);
  ctx.lineTo(cx, cy - s * 0.6);
  ctx.lineTo(cx + s * 0.5, cy + s * 0.05);
  ctx.lineTo(cx + s, cy - s * 0.3);
  ctx.lineTo(cx + s, cy + s * 0.5);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - s, cy + s * 0.7);
  ctx.lineTo(cx + s, cy + s * 0.7);
  ctx.stroke();
  for (const px of [-s, -s * 0.5, 0, s * 0.5, s]) {
    ctx.beginPath();
    const py = px === 0 ? cy - s * 0.6 : Math.abs(px) === s ? cy - s * 0.3 : cy + s * 0.05;
    ctx.arc(cx + px, py - 8, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Fachada pintada da Estação Primeira de Mangueira. */
export function stationSignTexture() {
  return canvasTexture(
    'station-sign',
    1024,
    720,
    (ctx, w, h) => {
      const rnd = seededRandom(55);
      ctx.fillStyle = '#c4587a';
      ctx.fillRect(0, 0, w, h);
      blotches(ctx, w, h, ['#d46e8e', '#a84463', '#e08aa3'], 30, rnd, 60, 220, 0.5);
      // faixa branca inferior e verde na base
      ctx.fillStyle = '#e9e1d6';
      ctx.fillRect(0, h * 0.78, w, h * 0.1);
      ctx.fillStyle = '#2f5a43';
      ctx.fillRect(0, h * 0.88, w, h * 0.12);
      ctx.strokeStyle = '#f3e7e0';
      ctx.fillStyle = '#f3e7e0';
      ctx.lineWidth = 6;
      drawCrown(ctx, w / 2, 130, 70);
      ctx.textAlign = 'center';
      ctx.font = '700 104px "Cormorant Garamond", serif';
      ctx.fillText('ESTAÇÃO PRIMEIRA', w / 2, 330);
      ctx.font = '700 80px "Cormorant Garamond", serif';
      ctx.fillText('DE', w / 2, 430);
      ctx.font = '700 118px "Cormorant Garamond", serif';
      ctx.fillText('MANGUEIRA', w / 2, 545);
      // desgaste da pintura
      ctx.globalCompositeOperation = 'source-atop';
      peel(ctx, w, h, rnd, '#b6a089', 40);
      ctx.globalCompositeOperation = 'source-over';
      grime(ctx, w, h, rnd);
      grain(ctx, w, h, rnd, 16000, 0.12);
    },
    { redrawOn: [fontsReady()] }
  );
}

/** Placa de pedra com texto gravado (curadoria). */
export function plaqueTexture(key: string, title: string, body: string, withWindmillSketch = false) {
  return canvasTexture(
    `plaque-${key}`,
    768,
    withWindmillSketch ? 1000 : 640,
    (ctx, w, h) => {
      const rnd = seededRandom(key.length * 17);
      ctx.fillStyle = '#2d2722';
      ctx.fillRect(0, 0, w, h);
      blotches(ctx, w, h, ['#3b342d', '#221d19', '#463d35'], 24, rnd, 40, 160, 0.6);
      grain(ctx, w, h, rnd, 20000, 0.16);
      // bisel
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9, w - 18, h - 18);
      ctx.strokeStyle = 'rgba(255,230,190,0.12)';
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 22, w - 44, h - 44);

      ctx.fillStyle = '#f1e4cc';
      ctx.font = 'italic 600 96px "Cormorant Garamond", serif';
      ctx.fillText(title, 56, 130);
      ctx.fillStyle = 'rgba(241,228,204,0.55)';
      ctx.fillRect(56, 156, w * 0.55, 3);

      ctx.fillStyle = '#e8dac0';
      ctx.font = '600 44px "Cormorant Garamond", serif';
      wrapText(ctx, body, 56, 230, w - 112, 54);

      if (withWindmillSketch) {
        // Ilustração (desenho artístico, não fotografia histórica)
        const bx = w - 380;
        const by = h - 340;
        ctx.fillStyle = '#d9ccb2';
        ctx.fillRect(bx, by, 320, 260);
        ctx.strokeStyle = '#2b241d';
        ctx.lineWidth = 4;
        ctx.strokeRect(bx, by, 320, 260);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx + 140, by + 240);
        ctx.lineTo(bx + 150, by + 120);
        ctx.lineTo(bx + 175, by + 120);
        ctx.lineTo(bx + 185, by + 240);
        ctx.stroke();
        const hx = bx + 162;
        const hy = by + 115;
        for (let i = 0; i < 4; i++) {
          const a = Math.PI / 4 + (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(hx + Math.cos(a) * 95, hy + Math.sin(a) * 95);
          ctx.stroke();
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(a);
          ctx.strokeRect(30, -12, 62, 24);
          ctx.restore();
        }
        ctx.beginPath();
        ctx.moveTo(bx + 10, by + 240);
        ctx.lineTo(bx + 310, by + 240);
        ctx.stroke();
      }
    },
    { redrawOn: [fontsReady()] }
  );
}

/** Bandeira verde e rosa da Mangueira. */
export function flagTexture() {
  return canvasTexture(
    'mangueira-flag',
    768,
    1024,
    (ctx, w, h) => {
      const rnd = seededRandom(77);
      const stripes = 6;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b8325f' : '#1f5a3a';
        ctx.fillRect(0, (i * h) / stripes, w, h / stripes);
      }
      ctx.fillStyle = 'rgba(184,50,95,0.92)';
      ctx.fillRect(w * 0.12, h * 0.18, w * 0.76, h * 0.5);
      ctx.strokeStyle = '#e9cf8f';
      ctx.fillStyle = '#e9cf8f';
      ctx.lineWidth = 7;
      drawCrown(ctx, w / 2, h * 0.32, 80);
      // ramos de louro
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.ellipse(w / 2 + side * (130 + i * 6), h * 0.26 + i * 30, 12, 26, side * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.textAlign = 'center';
      ctx.font = '700 120px "Cormorant Garamond", serif';
      ctx.fillText('MANGUEIRA', w / 2, h * 0.6);
      grain(ctx, w, h, rnd, 20000, 0.12);
    },
    { redrawOn: [fontsReady()] }
  );
}

/** Brácteas de buganvília (flor rosa) com transparência. */
export function bougainvilleaTexture() {
  return canvasTexture('bougainvillea', 128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      ctx.rotate(a + Math.PI / 2);
      const g = ctx.createRadialGradient(0, 8, 2, 0, 0, 34);
      g.addColorStop(0, '#ff8fbf');
      g.addColorStop(0.7, '#e2357f');
      g.addColorStop(1, '#a8144f');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.bezierCurveTo(-34, 4, -22, -30, 0, -18);
      ctx.bezierCurveTo(22, -30, 34, 4, 0, 22);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fff2c4';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function leafTexture() {
  return canvasTexture('leaf', 64, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#1d3a1f');
    g.addColorStop(0.5, '#3d6b34');
    g.addColorStop(1, '#1d3a1f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(w / 2, 4);
    ctx.bezierCurveTo(w - 2, h * 0.3, w - 6, h * 0.75, w / 2, h - 4);
    ctx.bezierCurveTo(6, h * 0.75, 2, h * 0.3, w / 2, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,200,120,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2, 8);
    ctx.lineTo(w / 2, h - 8);
    ctx.stroke();
  });
}

/** Textura do "caminho de luz" animado no chão. */
export function lightTrailTexture() {
  return canvasTexture(
    'light-trail',
    256,
    16,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,1)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    { repeat: [6, 1], srgb: false }
  );
}
