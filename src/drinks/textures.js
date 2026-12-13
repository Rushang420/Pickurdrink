import * as THREE from 'three';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { srgb = true, repeatX = 1, repeatY = 1, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function drawBrushedMetal(ctx, w, h, baseColor, highlightColor, streakAlpha = 0.07) {
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0.0, baseColor);
  grad.addColorStop(0.24, highlightColor);
  grad.addColorStop(0.5, baseColor);
  grad.addColorStop(0.76, highlightColor);
  grad.addColorStop(1.0, baseColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 520; i++) {
    const y = Math.random() * h;
    const alpha = Math.random() * streakAlpha;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 0.75})`;
    ctx.fillRect(0, y, w, 1 + Math.random() * 1.4);
  }
}

function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
}

function drawCrown(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-48, 22);
  ctx.lineTo(-56, -18);
  ctx.lineTo(-24, 2);
  ctx.lineTo(0, -32);
  ctx.lineTo(24, 2);
  ctx.lineTo(56, -18);
  ctx.lineTo(48, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-48, 26, 96, 10);
  // Crown jewels
  [[-56, -22], [0, -37], [56, -22]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawSubtleFrostOverlay(ctx, w, h, intensity = 0.14) {
  ctx.save();
  const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.22);
  topGrad.addColorStop(0, `rgba(235, 246, 255, ${intensity * 1.3})`);
  topGrad.addColorStop(1, 'rgba(235, 246, 255, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, h * 0.22);

  for (let i = 0; i < 380; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 0.8 + Math.random() * 3.0;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(245, 252, 255, ${0.05 + Math.random() * intensity})`;
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 1. Asahi Super Dry
 */
export function createAsahiLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  drawBrushedMetal(ctx, w, h, '#bcc5cd', '#e7eef4', 0.06);

  ctx.fillStyle = 'rgba(20, 24, 30, 0.08)';
  ctx.fillRect(0, 206, w, 14);
  ctx.fillRect(0, 826, w, 10);

  ctx.fillStyle = '#ba1d24';
  ctx.fillRect(cx - 250, 242, 500, 6);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0e1014';
  ctx.font = 'italic 900 138px "Playfair Display", Georgia, serif';
  ctx.fillText('Asahi', cx, 334);

  ctx.font = '700 44px "Noto Serif SC", serif';
  ctx.fillText('辛 口', cx, 432);

  const bandGrad = ctx.createLinearGradient(cx - 290, 474, cx + 290, 588);
  bandGrad.addColorStop(0, '#12151a');
  bandGrad.addColorStop(0.5, '#252b34');
  bandGrad.addColorStop(1, '#101318');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(cx - 286, 474, 572, 114);

  ctx.strokeStyle = '#dde5ec';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 278, 482, 556, 98);

  ctx.fillStyle = '#f2f6fa';
  ctx.font = '700 58px "Inter", sans-serif';
  ctx.fillText('SUPER DRY', cx, 524);

  ctx.fillStyle = '#d43a3e';
  ctx.font = '600 20px "Inter", sans-serif';
  ctx.fillText('A S A H I   D R A F T   B E E R', cx, 562);

  ctx.fillStyle = '#151920';
  ctx.font = '600 26px "Noto Serif SC", serif';
  ctx.fillText('アサヒ スーパードライ  〈生〉', cx, 648);

  ctx.beginPath();
  ctx.ellipse(cx, 718, 92, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ba1d24';
  ctx.fill();
  ctx.fillStyle = '#f8f9fa';
  ctx.font = '700 20px "Inter", sans-serif';
  ctx.fillText('KARAKUCHI', cx, 719);

  ctx.fillStyle = '#242933';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('ALC. 5.0% VOL.   ·   500 mL', cx, 874);

  drawSubtleFrostOverlay(ctx, w, h, 0.16);
  return finalizeTexture(canvas);
}

/**
 * 2. Heineken Original
 */
export function createHeinekenLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  drawBrushedMetal(ctx, w, h, '#00682a', '#0c8b3e', 0.055);

  ctx.fillStyle = '#d4dde0';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#00481d';
  ctx.fillRect(0, 34, w, 8);

  ctx.strokeStyle = 'rgba(232, 245, 236, 0.45)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(cx, 500, 275, 295, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  drawStar(ctx, cx, 296, 5, 74, 30);
  ctx.fillStyle = '#e01b24';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e6c97a';
  ctx.font = '700 22px "Inter", sans-serif';
  ctx.fillText('E S T .   1 8 7 3', cx, 404);

  ctx.fillStyle = '#071f11';
  ctx.strokeStyle = '#e8f0eb';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(cx - 295, 444, 590, 126, 63);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 92px "Playfair Display", Georgia, serif';
  ctx.fillText('Heineken', cx, 507);

  ctx.fillStyle = '#eef4f0';
  ctx.beginPath();
  ctx.roundRect(cx - 125, 608, 250, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#005d25';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('O R I G I N A L', cx, 631);

  ctx.fillStyle = '#f2d98c';
  ctx.font = '600 21px "Playfair Display", serif';
  ctx.fillText("★  DIPLOME D'HONNEUR  ·  AMSTERDAM  ★", cx, 712);

  ctx.fillStyle = '#e6f5eb';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('PURE MALT LAGER   ·   5.0% ALC. VOL.   ·   500 mL', cx, 848);

  drawSubtleFrostOverlay(ctx, w, h, 0.14);
  return finalizeTexture(canvas);
}

/**
 * 3. Tsingtao 青岛啤酒 — Iconic green & champagne gold can with Huilan Pavilion emblem!
 */
export function createTsingtaoLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  drawBrushedMetal(ctx, w, h, '#0a5e2f', '#158244', 0.06);

  // Classic diagonal gold/cream ribbon & horizontal metallic gold bands
  ctx.fillStyle = '#d9b561';
  ctx.fillRect(0, 152, w, 14);
  ctx.fillRect(0, 844, w, 14);

  // Iconic gold-rimmed oval crest at top center (Zhanqiao Huilan Pavilion motif)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, 304, 156, 108, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f4ecd8';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#d8b256';
  ctx.stroke();

  // Simplified iconic red-roofed Chinese Pavilion silhouette on wave lines
  ctx.fillStyle = '#b91d24';
  ctx.beginPath();
  ctx.moveTo(cx - 72, 286);
  ctx.lineTo(cx, 240);
  ctx.lineTo(cx + 72, 286);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 56, 310);
  ctx.lineTo(cx, 272);
  ctx.lineTo(cx + 56, 310);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#144c2c';
  ctx.fillRect(cx - 42, 310, 84, 34);
  // Stylized waves below pavilion
  ctx.strokeStyle = '#0d6836';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 90, 356);
  ctx.quadraticCurveTo(cx - 45, 342, cx, 356);
  ctx.quadraticCurveTo(cx + 45, 370, cx + 90, 356);
  ctx.stroke();
  ctx.restore();

  // Bold iconic red-outlined white "青島啤酒"
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 104px "Noto Serif SC", serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#b91d24';
  ctx.strokeText('青島啤酒', cx, 492);
  ctx.fillStyle = '#fff9eb';
  ctx.fillText('青島啤酒', cx, 492);

  // Classic gold-bordered crimson banner "TSINGTAO"
  ctx.fillStyle = '#b91d24';
  ctx.strokeStyle = '#e8c875';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(cx - 260, 568, 520, 88, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff7e6';
  ctx.font = '800 58px "Playfair Display", Georgia, serif';
  ctx.fillText('T S I N G T A O', cx, 614);

  ctx.fillStyle = '#f0d58a';
  ctx.font = '700 28px "Inter", sans-serif';
  ctx.fillText('1903   ·   C L A S S I C   ·   经 典', cx, 718);

  ctx.fillStyle = '#e8f5ec';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('ALC. 4.0% VOL.   ·   500 mL', cx, 788);

  drawSubtleFrostOverlay(ctx, w, h, 0.14);
  return finalizeTexture(canvas);
}

/**
 * 4. Budweiser 百威啤酒 — Unmistakable bold crimson red + white bowtie script!
 */
export function createBudweiserLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  // Iconic Budweiser bright metallic crimson red base
  drawBrushedMetal(ctx, w, h, '#b5121b', '#d91e28', 0.06);

  // Classic cream-white center horizontal heritage band
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 290, w, 444);

  // Gold filigree borders separating red & white
  ctx.fillStyle = '#d4af59';
  ctx.fillRect(0, 282, w, 10);
  ctx.fillRect(0, 732, w, 10);
  ctx.fillStyle = '#182544';
  ctx.fillRect(0, 294, w, 5);
  ctx.fillRect(0, 725, w, 5);

  // Golden Budweiser Anheuser-Busch royal crown at top
  drawCrown(ctx, cx, 178, 0.95, '#ecc86c');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f5dfb0';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('THIS IS THE FAMOUS BUDWEISER BEER', cx, 248);

  // Iconic Red Bowtie Banner right across the center!
  ctx.save();
  ctx.fillStyle = '#c4141d';
  ctx.beginPath();
  ctx.moveTo(cx - 340, 386);
  ctx.lineTo(cx, 424);
  ctx.lineTo(cx + 340, 386);
  ctx.lineTo(cx + 340, 622);
  ctx.lineTo(cx, 584);
  ctx.lineTo(cx - 340, 622);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#d9b55c';
  ctx.stroke();

  // Iconic flowing white script "Budweiser"
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  ctx.font = 'italic 700 108px "Playfair Display", Georgia, serif';
  ctx.fillText('Budweiser', cx, 504);
  ctx.restore();

  // Classic "KING OF BEERS" below bowtie
  ctx.fillStyle = '#182544';
  ctx.font = '800 32px "Playfair Display", Georgia, serif';
  ctx.fillText('K I N G   O F   B E E R S .', cx, 672);

  // Bottom red field heritage text
  ctx.fillStyle = '#f7efe3';
  ctx.font = '700 26px "Noto Serif SC", serif';
  ctx.fillText('百 威 啤 酒   ·   EST. 1876', cx, 816);
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('BREWED BY OUR ORIGINAL PROCESS   ·   500 mL', cx, 872);

  drawSubtleFrostOverlay(ctx, w, h, 0.14);
  return finalizeTexture(canvas);
}

/**
 * 5. Corona Extra 科罗娜 — Transparent silk-screened royal blue & gold crown directly on clear glass!
 */
export function createCoronaLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  // Transparent background so glowing golden beer shines straight through!
  ctx.clearRect(0, 0, w, h);

  // Crisp white & gold painted panel on front of clear bottle (exact real Corona look)
  ctx.save();
  ctx.fillStyle = 'rgba(252, 250, 244, 0.96)';
  ctx.strokeStyle = '#d9ae46';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(cx - 280, 140, 560, 740, 22);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#122959';
  ctx.lineWidth = 5;
  ctx.strokeRect(cx - 258, 162, 516, 696);

  // Iconic Gold Royal Crown
  drawCrown(ctx, cx, 258, 1.15, '#d9a938');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Iconic deep navy-blue gothic/serif "Corona"
  ctx.fillStyle = '#0e2452';
  ctx.font = '900 124px "Playfair Display", Georgia, serif';
  ctx.fillText('Corona', cx, 424);

  // Bold navy "Extra"
  ctx.font = 'italic 700 66px "Playfair Display", Georgia, serif';
  ctx.fillText('Extra', cx, 526);

  // Gold horizontal flourish
  ctx.fillStyle = '#d9a938';
  ctx.fillRect(cx - 190, 588, 380, 5);

  ctx.fillStyle = '#0e2452';
  ctx.font = '700 28px "Inter", sans-serif';
  ctx.fillText('LA CERVEZA MAS FINA', cx, 646);

  ctx.fillStyle = '#9e7418';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('BREWED IN MEXICO SINCE 1925', cx, 712);

  ctx.fillStyle = '#0e2452';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('4.5% ALC./VOL.   ·   330 mL', cx, 792);
  ctx.restore();

  return finalizeTexture(canvas);
}

/**
 * 6. Kronenbourg 1664 Blanc 凯旋白啤 — Iconic crisp white/navy/crimson French badge on cobalt-blue bottle!
 */
export function create1664LabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  ctx.clearRect(0, 0, w, h);

  // Classic crisp white shield-oval label on deep cobalt blue glass
  ctx.save();
  ctx.fillStyle = '#f8f9fc';
  ctx.beginPath();
  ctx.roundRect(cx - 275, 165, 550, 690, 44);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#d4dde8';
  ctx.stroke();

  // French Tricolor Ribbon at top (Blue - White - Red)
  ctx.fillStyle = '#123e94';
  ctx.fillRect(cx - 165, 212, 110, 14);
  ctx.fillStyle = '#e5e9f0';
  ctx.fillRect(cx - 55, 212, 110, 14);
  ctx.fillStyle = '#d1242b';
  ctx.fillRect(cx + 55, 212, 110, 14);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#113a8c';
  ctx.font = '600 26px "Playfair Display", Georgia, serif';
  ctx.fillText('KRONENBOURG', cx, 290);

  // UNMISTAKABLE Huge Bold Navy "1664"
  ctx.fillStyle = '#0e3585';
  ctx.font = '900 176px "Playfair Display", Georgia, serif';
  ctx.fillText('1664', cx, 448);

  // Iconic bright crimson banner "BLANC"
  ctx.fillStyle = '#d1242b';
  ctx.beginPath();
  ctx.roundRect(cx - 180, 562, 360, 82, 41);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 46px "Inter", sans-serif';
  ctx.fillText('B L A N C', cx, 605);

  ctx.fillStyle = '#194294';
  ctx.font = 'italic 600 26px "Playfair Display", Georgia, serif';
  ctx.fillText('Bière Blanche · Citrus & Coriander', cx, 710);

  ctx.fillStyle = '#47597a';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('FRANCE   ·   5.0% VOL.   ·   330 mL', cx, 782);
  ctx.restore();

  return finalizeTexture(canvas);
}

/**
 * 7. Sapporo Premium 札幌生啤 — Iconic gleaming silver & gold can with huge Gold Star!
 */
export function createSapporoLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  drawBrushedMetal(ctx, w, h, '#c9d0d6', '#eef3f7', 0.06);

  // Metallic gold upper & lower bands
  const goldBand = ctx.createLinearGradient(0, 0, w, 0);
  goldBand.addColorStop(0, '#b58d38');
  goldBand.addColorStop(0.5, '#edd07b');
  goldBand.addColorStop(1, '#b58d38');
  ctx.fillStyle = goldBand;
  ctx.fillRect(0, 0, w, 128);
  ctx.fillRect(0, 870, w, 154);

  // Huge Iconic Sapporo Gold Star!
  ctx.save();
  drawStar(ctx, cx, 338, 5, 132, 52);
  const starGrad = ctx.createLinearGradient(cx - 120, 210, cx + 120, 460);
  starGrad.addColorStop(0, '#f5db86');
  starGrad.addColorStop(0.5, '#c99c38');
  starGrad.addColorStop(1, '#f0d27a');
  ctx.fillStyle = starGrad;
  ctx.shadowColor = 'rgba(0,0,0,0.32)';
  ctx.shadowBlur = 16;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#7d5c18';
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Bold black "SAPPORO"
  ctx.fillStyle = '#121418';
  ctx.font = '900 112px "Inter", sans-serif';
  ctx.fillText('SAPPORO', cx, 574);

  // Red banner "PREMIUM BEER"
  ctx.fillStyle = '#b81c22';
  ctx.fillRect(cx - 230, 650, 460, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 30px "Inter", sans-serif';
  ctx.fillText('P R E M I U M   B E E R', cx, 680);

  ctx.fillStyle = '#242930';
  ctx.font = '600 24px "Playfair Display", serif';
  ctx.fillText('JAPAN’S OLDEST BRAND · SINCE 1876', cx, 774);

  ctx.fillStyle = '#1a150a';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('ALC. 5.0% VOL.   ·   500 mL', cx, 938);

  drawSubtleFrostOverlay(ctx, w, h, 0.15);
  return finalizeTexture(canvas);
}

/**
 * 8. Kirin Ichiban 麒麟一番榨 — Warm champagne-gold metallic can + crimson Kirin seal + 一番搾り!
 */
export function createKirinLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  drawBrushedMetal(ctx, w, h, '#e3cfa1', '#f7ecd0', 0.055);

  // Iconic deep crimson horizontal band & gold trim
  ctx.fillStyle = '#9e1920';
  ctx.fillRect(0, 120, w, 64);
  ctx.fillStyle = '#c49940';
  ctx.fillRect(0, 184, w, 8);
  ctx.fillRect(0, 846, w, 10);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8ecd4';
  ctx.font = '700 28px "Inter", sans-serif';
  ctx.fillText('K I R I N   B R E W E R Y   ·   F I R S T   P R E S S', cx, 154);

  // Golden-rimmed crimson Kirin medallion
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, 314, 86, 0, Math.PI * 2);
  ctx.fillStyle = '#a81c22';
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#d4a644';
  ctx.stroke();
  ctx.fillStyle = '#f5da8e';
  ctx.font = '700 58px "Noto Serif SC", serif';
  ctx.fillText('麒', cx, 316);
  ctx.restore();

  // Iconic bold Japanese brush title "一番搾り"
  ctx.fillStyle = '#191410';
  ctx.font = '900 108px "Noto Serif SC", serif';
  ctx.fillText('一番搾り', cx, 502);

  // Bold crimson "KIRIN ICHIBAN"
  ctx.fillStyle = '#a81c22';
  ctx.font = '800 62px "Playfair Display", Georgia, serif';
  ctx.fillText('KIRIN ICHIBAN', cx, 634);

  ctx.fillStyle = '#47361d';
  ctx.font = '600 24px "Inter", sans-serif';
  ctx.fillText('100% MALT   ·   FIRST PRESS BREWING', cx, 718);

  ctx.fillStyle = '#1c1710';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('生ビール   ·   ALC. 5.0% VOL.   ·   500 mL', cx, 898);

  drawSubtleFrostOverlay(ctx, w, h, 0.13);
  return finalizeTexture(canvas);
}

/**
 * 9. Guinness Draught 健力士黑啤 — Matte obsidian black & brushed gold + Irish Harp!
 */
export function createGuinnessLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  // Deep velvety matte black metallic can
  drawBrushedMetal(ctx, w, h, '#0c0c0e', '#1c1d22', 0.05);

  // Iconic brushed gold bottom base band & top trim
  const goldGrad = ctx.createLinearGradient(0, 0, w, 0);
  goldGrad.addColorStop(0, '#9c7830');
  goldGrad.addColorStop(0.5, '#e8c46a');
  goldGrad.addColorStop(1, '#9c7830');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(0, 0, w, 46);
  ctx.fillRect(0, 818, w, 206);

  // Iconic Golden Irish Harp silhouette!
  ctx.save();
  ctx.translate(cx, 280);
  ctx.strokeStyle = '#e5be62';
  ctx.fillStyle = '#e5be62';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-48, -74);
  ctx.quadraticCurveTo(36, -64, 52, 62);
  ctx.lineTo(-26, 78);
  ctx.quadraticCurveTo(-52, 10, -48, -74);
  ctx.stroke();
  // Harp strings
  ctx.lineWidth = 2.5;
  for (let i = -30; i <= 26; i += 11) {
    ctx.beginPath();
    ctx.moveTo(i, -42 + Math.abs(i) * 0.35);
    ctx.lineTo(i - 4, 60 - Math.abs(i) * 0.2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#d9b55c';
  ctx.font = '600 24px "Inter", sans-serif';
  ctx.fillText('E S T D   1 7 5 9', cx, 404);

  // UNMISTAKABLE Crisp White Bold Serif "GUINNESS"
  ctx.fillStyle = '#f8f5ee';
  ctx.font = '900 110px "Playfair Display", Georgia, serif';
  ctx.fillText('GUINNESS', cx, 506);

  // Signature italic Arthur Guinness flourish
  ctx.fillStyle = '#d9b55c';
  ctx.font = 'italic 600 38px "Playfair Display", Georgia, serif';
  ctx.fillText('Arthur Guinness', cx, 594);

  // "DRAUGHT" bold banner
  ctx.fillStyle = '#f5f2eb';
  ctx.font = '800 50px "Inter", sans-serif';
  ctx.fillText('D R A U G H T', cx, 694);

  ctx.fillStyle = '#a89f8e';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText("ST. JAMES'S GATE DUBLIN   ·   NITRO STOUT", cx, 764);

  ctx.fillStyle = '#14110b';
  ctx.font = '800 28px "Inter", sans-serif';
  ctx.fillText('IRISH STOUT   ·   4.2% ALC. VOL.   ·   440 mL', cx, 910);

  drawSubtleFrostOverlay(ctx, w, h, 0.11);
  return finalizeTexture(canvas);
}

/**
 * 10. Carlsberg 嘉士伯 — Rich Danish dark green + silver/gold crown + sweeping Carlsberg script!
 */
export function createCarlsbergLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  drawBrushedMetal(ctx, w, h, '#004d28', '#09733d', 0.06);

  // Crisp metallic silver-white top & bottom architectural bands
  ctx.fillStyle = '#e4ece7';
  ctx.fillRect(0, 0, w, 92);
  ctx.fillStyle = '#d6b45c';
  ctx.fillRect(0, 92, w, 8);

  // Danish Royal Crown in metallic gold
  drawCrown(ctx, cx, 266, 0.9, '#e5c163');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d9e8de';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('COPENHAGEN   ·   1847', cx, 354);

  // Iconic sweeping white "Carlsberg" logo with underline flourish
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 900 124px "Playfair Display", Georgia, serif';
  ctx.fillText('Carlsberg', cx, 488);

  // Signature underline sweep
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 270, 562);
  ctx.quadraticCurveTo(cx, 544, cx + 275, 562);
  ctx.stroke();

  // Hop leaf emblem accent
  ctx.fillStyle = '#e5c163';
  ctx.font = '700 32px "Playfair Display", Georgia, serif';
  ctx.fillText('DANISH PILSNER', cx, 646);

  ctx.fillStyle = '#cce3d4';
  ctx.font = 'italic 24px "Playfair Display", Georgia, serif';
  ctx.fillText('Probably the best beer in the world', cx, 728);

  ctx.fillStyle = '#edf5f0';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('嘉士伯特醇   ·   5.0% VOL.   ·   500 mL', cx, 856);

  drawSubtleFrostOverlay(ctx, w, h, 0.14);
  return finalizeTexture(canvas);
}

/**
 * 11. Hoegaarden 福佳白啤 — Iconic Belgian crisp white, navy & wheat-gold emblem on frosted glass!
 */
export function createHoegaardenLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  ctx.clearRect(0, 0, w, h);

  // Crisp Belgian parchment-white hexagonal-inspired crest panel
  ctx.save();
  ctx.fillStyle = '#faf8f2';
  ctx.strokeStyle = '#1b3d78';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(cx - 280, 155, 560, 710, 26);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#d4a946';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 260, 175, 520, 670);

  // Top wheat-gold sun & ribbon
  ctx.fillStyle = '#1b3d78';
  ctx.fillRect(cx - 220, 214, 440, 56);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7e4ad';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('A N N O   1 4 4 5   ·   B E L G I U M', cx, 243);

  // Iconic bold navy serif "Hoegaarden"
  ctx.fillStyle = '#15346e';
  ctx.font = '900 84px "Playfair Display", Georgia, serif';
  ctx.fillText('Hoegaarden', cx, 404);

  // Wheat-gold crest divider
  ctx.fillStyle = '#d9a93b';
  ctx.beginPath();
  ctx.ellipse(cx, 502, 130, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px "Inter", sans-serif';
  ctx.fillText('WITBIER', cx, 503);

  ctx.fillStyle = '#1b3d78';
  ctx.font = '700 32px "Noto Serif SC", serif';
  ctx.fillText('福 佳 白 啤', cx, 608);

  ctx.fillStyle = '#6e5c3b';
  ctx.font = 'italic 24px "Playfair Display", Georgia, serif';
  ctx.fillText('Naturally Cloudy · Orange Peel & Coriander', cx, 692);

  ctx.fillStyle = '#15346e';
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText('4.9% ALC./VOL.   ·   330 mL', cx, 782);
  ctx.restore();

  return finalizeTexture(canvas);
}

/**
 * 12. Snow superX 雪花勇闯天涯 — Sleek ice-blue & white snow-peak can!
 */
export function createSnowLabelTexture() {
  const w = 1536;
  const h = 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  // Deep vibrant glacier-blue brushed metallic can
  drawBrushedMetal(ctx, w, h, '#0852a8', '#1b82e6', 0.06);

  // Geometric frosty white mountain peaks rising from bottom
  ctx.save();
  ctx.fillStyle = 'rgba(235, 247, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(cx - 320, 620);
  ctx.lineTo(cx - 80, 780);
  ctx.lineTo(cx + 120, 560);
  ctx.lineTo(cx + 380, 740);
  ctx.lineTo(w, 600);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Sharp angular neon-ice X graphic behind typography
  ctx.strokeStyle = 'rgba(130, 224, 255, 0.55)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(cx - 210, 260);
  ctx.lineTo(cx + 210, 680);
  ctx.moveTo(cx + 210, 260);
  ctx.lineTo(cx - 210, 680);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Bold metallic white "SNOW"
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 116px "Inter", sans-serif';
  ctx.fillText('SNOW', cx, 366);

  // Bold "雪花啤酒"
  ctx.fillStyle = '#d9f2ff';
  ctx.font = '700 48px "Noto Serif SC", serif';
  ctx.fillText('雪 花 · 勇 闯 天 涯', cx, 492);

  // Sleek cyan badge "superX"
  ctx.fillStyle = '#062654';
  ctx.strokeStyle = '#6cd4ff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(cx - 190, 564, 380, 96, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7ce0ff';
  ctx.font = 'italic 900 62px "Inter", sans-serif';
  ctx.fillText('superX', cx, 614);

  ctx.fillStyle = '#e8f7ff';
  ctx.font = '600 24px "Inter", sans-serif';
  ctx.fillText('ICE BREWED LAGER   ·   3.3% VOL.   ·   500 mL', cx, 856);

  drawSubtleFrostOverlay(ctx, w, h, 0.17);
  return finalizeTexture(canvas);
}

/**
 * Neutral high-RPM horizontal optical motion-blur texture for the Mystery Spin Vessel!
 * Completely hides brand colors/labels during high-speed spin while looking authentically
 * like a 2000-RPM spinning frosted metallic/glass cylinder under dark bar spotlights.
 */
export function createMysteryMotionBlurTexture() {
  const w = 1024;
  const h = 512;
  const { canvas, ctx } = createCanvas(w, h);

  // Neutral dark-platinum frosted metallic base
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#8e9aa8');
  grad.addColorStop(0.22, '#2d3540');
  grad.addColorStop(0.5, '#596574');
  grad.addColorStop(0.78, '#262d38');
  grad.addColorStop(1.0, '#7c8896');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Long horizontal optical motion-blur streaks (simulating a blurred label spinning at ultra high speed)
  for (let i = 0; i < 260; i++) {
    const y = Math.random() * h;
    const bandH = 2 + Math.random() * 14;
    const isBright = Math.random() > 0.42;
    const alpha = 0.05 + Math.random() * 0.22;
    ctx.fillStyle = isBright
      ? `rgba(225, 240, 255, ${alpha})`
      : `rgba(12, 16, 22, ${alpha * 1.3})`;
    ctx.fillRect(0, y, w, bandH);
  }

  // Subtle warm champagne & icy blue smeared highlight bands (abstract — gives zero clue to brand!)
  const streakColors = [
    'rgba(245, 224, 175, 0.16)',
    'rgba(176, 218, 252, 0.18)',
    'rgba(255, 255, 255, 0.22)'
  ];
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = streakColors[i % streakColors.length];
    ctx.fillRect(0, 50 + Math.random() * (h - 100), w, 4 + Math.random() * 18);
  }

  return finalizeTexture(canvas, { srgb: true, repeatX: 2, repeatY: 1 });
}

/**
 * Procedural Condensation Droplet Bump + Roughness map
 */
export function createCondensationMaps() {
  const size = 512;
  const { canvas: bumpCanvas, ctx: bCtx } = createCanvas(size, size);
  const { canvas: roughCanvas, ctx: rCtx } = createCanvas(size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#5c5c5c';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3000; i++) {
    const v = 115 + Math.floor(Math.random() * 45);
    rCtx.fillStyle = `rgb(${v},${v},${v})`;
    rCtx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  for (let i = 0; i < 380; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1.6 + Math.random() * 5.2;

    const grad = bCtx.createRadialGradient(x - r * 0.25, y - r * 0.25, 0.2, x, y, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, '#c8c8c8');
    grad.addColorStop(1, '#808080');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    rCtx.fillStyle = '#181818';
    rCtx.beginPath();
    rCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    rCtx.fill();
  }

  return {
    bumpMap: finalizeTexture(bumpCanvas, { srgb: false, repeatX: 2, repeatY: 2 }),
    roughnessMap: finalizeTexture(roughCanvas, { srgb: false, repeatX: 2, repeatY: 2 })
  };
}

/**
 * Dark aged walnut bar tabletop textures
 */
export function createBarTableTextures() {
  const size = 1024;
  const { canvas: colorC, ctx: cCtx } = createCanvas(size, size);
  const { canvas: roughC, ctx: rCtx } = createCanvas(size, size);

  cCtx.fillStyle = '#181310';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#8a8a8a';
  rCtx.fillRect(0, 0, size, size);

  const plankCount = 7;
  const plankH = size / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const shade = 16 + Math.floor(Math.random() * 14);
    cCtx.fillStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade - 2})`;
    cCtx.fillRect(0, y0, size, plankH);

    for (let s = 0; s < 140; s++) {
      const gy = y0 + Math.random() * plankH;
      const alpha = 0.04 + Math.random() * 0.08;
      cCtx.fillStyle = Math.random() > 0.45 ? `rgba(52, 34, 22, ${alpha})` : `rgba(8, 5, 3, ${alpha * 1.4})`;
      cCtx.fillRect(0, gy, size, 1 + Math.random() * 3.5);

      const rv = 95 + Math.floor(Math.random() * 70);
      rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.25)`;
      rCtx.fillRect(0, gy, size, 2 + Math.random() * 3);
    }

    cCtx.fillStyle = 'rgba(4, 3, 2, 0.82)';
    cCtx.fillRect(0, y0, size, 2.5);
    rCtx.fillStyle = '#dcdcdc';
    rCtx.fillRect(0, y0, size, 3);
  }

  for (let i = 0; i < 6; i++) {
    const rx = 180 + Math.random() * (size - 360);
    const ry = 180 + Math.random() * (size - 360);
    const rr = 34 + Math.random() * 24;
    rCtx.strokeStyle = 'rgba(35, 35, 35, 0.55)';
    rCtx.lineWidth = 4;
    rCtx.beginPath();
    rCtx.arc(rx, ry, rr, 0, Math.PI * 2);
    rCtx.stroke();
  }

  return {
    map: finalizeTexture(colorC, { srgb: true, repeatX: 2, repeatY: 2 }),
    roughnessMap: finalizeTexture(roughC, { srgb: false, repeatX: 2, repeatY: 2 })
  };
}

/**
 * Crisp 6-pointed crystalline snowflake sprite
 */
export function createSnowflakeTexture() {
  const size = 128;
  const { canvas, ctx } = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.46);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  glow.addColorStop(0.28, 'rgba(226, 242, 255, 0.44)');
  glow.addColorStop(1, 'rgba(200, 230, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -48);
    ctx.stroke();

    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(-10, -30);
    ctx.moveTo(0, -20);
    ctx.lineTo(10, -30);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(-9, -43);
    ctx.moveTo(0, -34);
    ctx.lineTo(9, -43);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial bokeh / mist / bubble sprite
 */
export function createSoftGlowTexture(hardEdge = false) {
  const size = 128;
  const { canvas, ctx } = createCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, size / 2);
  if (hardEdge) {
    grad.addColorStop(0, 'rgba(255,255,255,0.42)');
    grad.addColorStop(0.76, 'rgba(255,255,255,0.62)');
    grad.addColorStop(0.9, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.32, 'rgba(255,255,255,0.52)');
    grad.addColorStop(0.7, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Porous natural wine cork texture (for red wine / corked bottles in user's Home Cellar)
 */
export function createCorkTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = '#c49b6c';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 2 + Math.random() * 14;
    const h = 1.5 + Math.random() * 5;
    ctx.fillStyle = Math.random() > 0.45 ? 'rgba(92, 60, 32, 0.38)' : 'rgba(228, 196, 152, 0.35)';
    ctx.fillRect(x, y, w, h);
  }

  ctx.fillStyle = 'rgba(74, 36, 24, 0.62)';
  ctx.textAlign = 'center';
  ctx.font = '700 28px "Playfair Display", serif';
  ctx.fillText('RESERVE CELLAR', 256, 250);
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText('HOUSE SELECTION', 256, 288);

  return finalizeTexture(canvas);
}

function hexLuminance(hex) {
  const clean = String(hex || '#181818').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function fitText(ctx, text, cx, y, maxWidth, startSize, fontTemplate) {
  let size = startSize;
  ctx.font = fontTemplate.replace('{size}', String(size));
  while (ctx.measureText(text).width > maxWidth && size > 24) {
    size -= 4;
    ctx.font = fontTemplate.replace('{size}', String(size));
  }
  ctx.fillText(text, cx, y);
}

/**
 * Universal Photorealistic Label Generator for ANY custom drink from drinks-db.json or User Home Cellar!
 * Tailors typography, crest, metallic sheen, and framing to the exact containerType:
 * - 'can': Brushed metallic aluminum full-wrap beer can design with chilled condensation
 * - 'beer-bottle': Crisp framed crest badge on transparent glass
 * - 'wine-bottle': Fine textured cotton wine-estate paper label
 * - 'whiskey-bottle': Vintage ornate double-bordered spirits plaque
 * - 'vodka-bottle': Sleek silk-screened / embossed luxury spirits label
 */
export function createDynamicDrinkLabelTexture(drink) {
  const isBottlePlaque = drink.containerType === 'wine-bottle' || drink.containerType === 'whiskey-bottle';
  const w = isBottlePlaque ? 1024 : 1536;
  const h = isBottlePlaque ? 1120 : 1024;
  const { canvas, ctx } = createCanvas(w, h);
  const cx = w * 0.5;

  const primary = drink.primaryColor || '#154d32';
  const secondary = drink.secondaryColor || '#f5efe2';
  const accent = drink.accentColor || '#e2bd68';
  const primaryBright = hexLuminance(primary) > 0.52;
  const textOnPrimary = primaryBright ? '#141518' : '#f8f4ec';

  const mainTitle = drink.brand || drink.cnName || 'HOUSE PICK';
  const subTitle =
    drink.cnName && drink.cnName !== drink.brand ? drink.cnName : drink.taste || drink.style || '';
  const badge = drink.badgeText || `${drink.taste || drink.style || 'HOUSE'} · ${drink.abv || ''}`;
  const footer = `${drink.abv || ''} ALC./VOL.   ·   ${drink.volume || ''}`;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (drink.containerType === 'can') {
    // Full-wrap brushed metallic beer can
    const c1 = new THREE.Color(primary);
    const c2 = c1.clone().offsetHSL(0, 0.04, primaryBright ? 0.08 : 0.1);
    drawBrushedMetal(ctx, w, h, `#${c1.getHexString()}`, `#${c2.getHexString()}`, 0.065);

    // Top & bottom metallic trim bands
    ctx.fillStyle = secondary;
    ctx.globalAlpha = 0.88;
    ctx.fillRect(0, 96, w, 12);
    ctx.fillRect(0, 896, w, 12);
    ctx.globalAlpha = 1;

    // Stylized emblem shield at top
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, 256, 74, 0, Math.PI * 2);
    ctx.fillStyle = primaryBright ? '#15171c' : secondary;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = accent;
    ctx.stroke();

    ctx.fillStyle = primaryBright ? '#f7f2e8' : primary;
    const monogram = (drink.cnName || drink.brand || 'B').trim().slice(0, 1).toUpperCase();
    ctx.font = '800 66px "Playfair Display", "Noto Serif SC", serif';
    ctx.fillText(monogram, cx, 260);
    ctx.restore();

    // Central high-contrast brand band
    ctx.fillStyle = primaryBright ? 'rgba(16, 18, 22, 0.92)' : 'rgba(10, 12, 16, 0.34)';
    ctx.fillRect(cx - 320, 388, 640, 236);
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 308, 400, 616, 212);

    ctx.fillStyle = primaryBright ? '#f8f4eb' : textOnPrimary;
    fitText(ctx, mainTitle, cx, 476, 560, 88, '800 {size}px "Playfair Display", "Noto Serif SC", serif');

    if (subTitle) {
      ctx.fillStyle = accent;
      fitText(ctx, subTitle, cx, 560, 520, 42, '700 {size}px "Noto Serif SC", "Inter", sans-serif');
    }

    // Pill badge
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.roundRect(cx - 210, 676, 420, 56, 28);
    ctx.fill();
    ctx.fillStyle = hexLuminance(secondary) > 0.5 ? '#15171c' : '#ffffff';
    fitText(ctx, badge, cx, 705, 380, 24, '700 {size}px "Inter", "Noto Serif SC", sans-serif');

    // Bottom ABV & Vol
    ctx.fillStyle = textOnPrimary;
    ctx.font = '700 24px "Inter", sans-serif';
    ctx.fillText(footer, cx, 836);

    drawSubtleFrostOverlay(ctx, w, h, 0.15);
  } else if (drink.containerType === 'beer-bottle') {
    // Framed bottle front label on transparent glass
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = secondary;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(cx - 285, 145, 570, 730, 30);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 262, 168, 524, 684);

    // Top banner
    ctx.fillStyle = primary;
    ctx.fillRect(cx - 230, 212, 460, 60);
    ctx.fillStyle = textOnPrimary;
    fitText(ctx, drink.style || 'CRAFT BEER', cx, 244, 420, 26, '700 {size}px "Inter", sans-serif');

    // Star / Crown motif
    drawStar(ctx, cx, 336, 5, 42, 18);
    ctx.fillStyle = accent;
    ctx.fill();

    // Main title (guaranteed high contrast on any secondaryColor background!)
    const secLum = hexLuminance(secondary);
    const primLum = hexLuminance(primary);
    const textOnSec = secLum > 0.52 ? '#12151c' : '#faf6ee';
    ctx.fillStyle = textOnSec;
    fitText(ctx, mainTitle, cx, 456, 480, 82, '900 {size}px "Playfair Display", "Noto Serif SC", serif');

    if (subTitle) {
      // Ensure subtitle always has strong contrast against secondary background
      const contrastDiff = Math.abs(primLum - secLum);
      ctx.fillStyle = contrastDiff > 0.28 ? primary : secLum > 0.52 ? '#23324d' : '#f2d58a';
      fitText(ctx, subTitle, cx, 558, 460, 44, '700 {size}px "Noto Serif SC", serif');
    }

    ctx.fillStyle = Math.abs(hexLuminance(accent) - secLum) > 0.22 ? accent : '#e5c168';
    ctx.fillRect(cx - 180, 624, 360, 4);

    ctx.fillStyle = textOnSec;
    fitText(ctx, badge, cx, 684, 440, 24, '600 {size}px "Inter", "Noto Serif SC", sans-serif');
    ctx.font = '700 24px "Inter", sans-serif';
    ctx.fillText(footer, cx, 782);
  } else if (drink.containerType === 'wine-bottle') {
    // Classic fine wine textured cotton paper label
    ctx.fillStyle = '#f3eee3';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 3600; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.024)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    ctx.strokeStyle = primary;
    ctx.lineWidth = 8;
    ctx.strokeRect(38, 38, w - 76, h - 76);
    ctx.strokeStyle = 'rgba(130, 114, 88, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, w - 116, h - 116);

    ctx.fillStyle = primary;
    ctx.fillRect(180, 118, w - 360, 5);

    ctx.fillStyle = '#5e5344';
    ctx.font = '600 24px "Inter", sans-serif';
    ctx.fillText('PRIVATE CELLAR COLLECTION', cx, 180);

    ctx.fillStyle = primaryBright ? '#8f1a22' : primary;
    fitText(ctx, mainTitle, cx, 355, w - 180, 108, '700 {size}px "Playfair Display", "Noto Serif SC", serif');

    ctx.fillStyle = '#99876e';
    ctx.fillRect(230, 466, w - 460, 2);

    if (subTitle) {
      ctx.fillStyle = '#1b1918';
      fitText(ctx, subTitle, cx, 578, w - 180, 58, '700 {size}px "Noto Serif SC", serif');
    }

    ctx.fillStyle = '#756858';
    fitText(ctx, badge, cx, 704, w - 200, 30, '600 {size}px "Playfair Display", "Inter", serif');

    // Wax crest
    ctx.beginPath();
    ctx.arc(cx, 836, 36, 0, Math.PI * 2);
    ctx.strokeStyle = primaryBright ? '#8f1a22' : primary;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = primaryBright ? '#8f1a22' : primary;
    ctx.font = '700 30px "Playfair Display", serif';
    ctx.fillText((mainTitle[0] || 'W').toUpperCase(), cx, 838);

    ctx.fillStyle = '#2d2925';
    ctx.font = '600 26px "Inter", sans-serif';
    ctx.fillText(footer, cx, 982);
  } else if (drink.containerType === 'whiskey-bottle') {
    // Vintage matte dark spirits filigree plaque
    ctx.fillStyle = '#101013';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = secondary;
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(58, 58, w - 116, h - 116);

    ctx.fillStyle = accent;
    ctx.font = '600 26px "Inter", sans-serif';
    ctx.fillText('R E S E R V E   S P I R I T S', cx, 148);

    ctx.fillStyle = '#f8f4eb';
    fitText(ctx, mainTitle, cx, 300, w - 180, 96, '700 {size}px "Playfair Display", "Noto Serif SC", serif');

    // Classic Oval Cartouche
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx, 496, 220, 96, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = secondary;
    fitText(ctx, subTitle || drink.style || 'SINGLE RESERVE', cx, 496, 380, 48, '700 {size}px "Noto Serif SC", "Playfair Display", serif');

    ctx.fillStyle = '#d4c9b4';
    fitText(ctx, badge, cx, 696, w - 200, 32, '600 {size}px "Inter", "Noto Serif SC", sans-serif');

    ctx.fillStyle = accent;
    ctx.fillRect(220, 780, w - 440, 3);

    ctx.fillStyle = '#f4efe4';
    ctx.font = '700 30px "Inter", sans-serif';
    ctx.fillText(footer, cx, 960);
  } else {
    // 'vodka-bottle' (Vodka, Baijiu, Sake, Liqueur, Gin, Rum, Any House Bottle!)
    ctx.clearRect(0, 0, w, h);

    // Elegant semi-opaque vertical luxury spirits badge on glass
    ctx.fillStyle = primaryBright ? 'rgba(248, 245, 238, 0.94)' : 'rgba(14, 17, 24, 0.88)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(cx - 285, 118, 570, 788, 26);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 262, 140, 524, 744);

    // Top circular medallion
    ctx.beginPath();
    ctx.arc(cx, 232, 50, 0, Math.PI * 2);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = '700 38px "Playfair Display", "Noto Serif SC", serif';
    ctx.fillText((mainTitle[0] || 'S').toUpperCase(), cx, 235);

    const fg = primaryBright ? '#14161a' : '#f7f4ec';
    ctx.fillStyle = fg;
    fitText(ctx, mainTitle, cx, 404, 480, 86, '800 {size}px "Playfair Display", "Noto Serif SC", serif');

    if (subTitle) {
      ctx.fillStyle = primaryBright ? '#9e1c24' : accent;
      fitText(ctx, subTitle, cx, 524, 460, 50, '700 {size}px "Noto Serif SC", serif');
    }

    ctx.fillStyle = accent;
    ctx.fillRect(cx - 170, 608, 340, 3);

    ctx.fillStyle = fg;
    fitText(ctx, badge, cx, 678, 440, 26, '600 {size}px "Inter", "Noto Serif SC", sans-serif');
    ctx.font = '700 26px "Inter", sans-serif';
    ctx.fillText(footer, cx, 816);
  }

  return finalizeTexture(canvas);
}
