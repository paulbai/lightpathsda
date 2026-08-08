// lib/utils/verseImage.ts — render a verse as a shareable dawn-scene PNG.
//
// Draws the home scene (sky, stars, sun glow, mountains) on a 1080×1350 canvas
// (4:5 — ideal for WhatsApp/Instagram) with the verse and reference, then
// shares via the Web Share API (falls back to a download). No dependencies.

interface ShareResult {
  ok: boolean;
  method: "share" | "download" | "none";
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const attempt = line ? `${line} ${word}` : word;
    if (ctx.measureText(attempt).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = attempt;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number) {
  // Sky — the same sunrise stops as components/home/VerseScene.tsx. Keep the
  // two in step; this canvas is what people actually share.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#2F6B80");
  sky.addColorStop(0.2, "#4E8DA0");
  sky.addColorStop(0.48, "#96C7B3");
  sky.addColorStop(0.68, "#F9CFA0");
  sky.addColorStop(0.84, "#F6C46B");
  sky.addColorStop(1, "#F0B95C");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // The last stars, high in the zenith only
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 14; i++) {
    const x = (((i * 173 + 41) % 100) / 100) * W;
    const y = (((i * 97 + 13) % 20) / 100) * H;
    const r = i % 4 === 0 ? 2.2 : 1.4;
    ctx.globalAlpha = 0.25 + ((i * 31) % 40) / 100;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The sun, breaking over the ridge
  const gx = W / 2;
  const gy = H * 0.7;
  const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, W * 0.34);
  glow.addColorStop(0, "rgba(255,250,236,0.95)");
  glow.addColorStop(0.38, "rgba(250,206,128,0.55)");
  glow.addColorStop(0.62, "rgba(249,185,92,0.18)");
  glow.addColorStop(1, "rgba(249,185,92,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Dawn haze — the contrast pocket the ink verse reads against. Mirrors the
  // radial in VerseScene; without it the verse drops below 4.5:1 up top.
  const hy0 = H * 0.06;
  const hh = H * 0.74;
  const hcx = W / 2;
  const hcy = hy0 + hh * 0.48;
  const hr = W * 0.68;
  ctx.save();
  ctx.translate(hcx, hcy);
  ctx.scale(1, (hh * 0.66) / hr);
  ctx.translate(-hcx, -hcy);
  const haze = ctx.createRadialGradient(hcx, hcy, 0, hcx, hcy, hr);
  haze.addColorStop(0, "rgba(255,252,245,0.72)");
  haze.addColorStop(0.45, "rgba(255,252,245,0.48)");
  haze.addColorStop(0.78, "rgba(255,252,245,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.restore();

  // Mountains (three layers, scaled from the home scene paths)
  const layer = (points: [number, number][], fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (const [px, py] of points) ctx.lineTo((px / 400) * W, H - ((120 - py) / 120) * H * 0.3);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
  };
  layer([[0, 74], [70, 30], [128, 68], [190, 22], [258, 70], [316, 40], [400, 84]], "rgba(99,152,169,0.45)");
  layer([[0, 92], [90, 52], [160, 88], [240, 46], [320, 90], [400, 62]], "rgba(84,128,143,0.7)");
  layer([[0, 104], [110, 74], [210, 102], [300, 72], [400, 100]], "#3D6170");
}

export async function shareVerseImage(
  text: string,
  reference: string,
  serifFamily: string,
): Promise<ShareResult> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { ok: false, method: "none" };

  drawScene(ctx, W, H);

  // Verse
  ctx.textAlign = "center";
  ctx.fillStyle = "#243F4B";
  ctx.shadowColor = "rgba(255,255,255,0.6)";
  ctx.shadowBlur = 22;
  let fontSize = 58;
  let lines: string[];
  do {
    ctx.font = `500 ${fontSize}px ${serifFamily}`;
    lines = wrapText(ctx, `“${text}”`, W - 200);
    if (lines.length <= 8) break;
    fontSize -= 4;
  } while (fontSize > 38);
  const lineHeight = fontSize * 1.45;
  const blockTop = H * 0.42 - (lines.length * lineHeight) / 2;
  lines.forEach((line, i) => ctx.fillText(line, W / 2, blockTop + i * lineHeight));
  ctx.shadowBlur = 0;

  // Reference chip
  ctx.font = `600 30px ${serifFamily}`;
  const refText = `${reference} · KJV`;
  const refWidth = ctx.measureText(refText).width + 64;
  const refY = blockTop + lines.length * lineHeight + 30;
  ctx.fillStyle = "rgba(44,74,86,0.9)";
  ctx.beginPath();
  ctx.roundRect(W / 2 - refWidth / 2, refY, refWidth, 58, 29);
  ctx.fill();
  ctx.fillStyle = "#FBF6EE";
  ctx.fillText(refText, W / 2, refY + 40);

  // Watermark — sits on the dark foot of the ridge, so it stays cream
  ctx.font = "500 26px system-ui, sans-serif";
  ctx.fillStyle = "rgba(251,246,238,0.8)";
  ctx.fillText("🕯 LightPath SDA", W / 2, H - 44);

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) return { ok: false, method: "none" };

  const file = new File([blob], "lightpath-verse.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: reference });
      return { ok: true, method: "share" };
    } catch {
      /* user cancelled — fall through to download */
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lightpath-verse.png";
  a.click();
  URL.revokeObjectURL(url);
  return { ok: true, method: "download" };
}
