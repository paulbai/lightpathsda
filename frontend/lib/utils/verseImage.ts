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
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#131f38");
  sky.addColorStop(0.3, "#1B2A4A");
  sky.addColorStop(0.52, "#3d3f66");
  sky.addColorStop(0.7, "#8a6a5c");
  sky.addColorStop(0.84, "#c98d52");
  sky.addColorStop(1, "#e8b878");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars (deterministic)
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 42; i++) {
    const x = ((i * 173 + 41) % 100) / 100 * W;
    const y = ((i * 97 + 13) % 46) / 100 * H;
    const r = i % 4 === 0 ? 2.4 : 1.4;
    ctx.globalAlpha = 0.35 + ((i * 31) % 60) / 100;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Sun glow
  const gx = W / 2;
  const gy = H * 0.66;
  const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, W * 0.32);
  glow.addColorStop(0, "rgba(232,184,120,0.85)");
  glow.addColorStop(0.5, "rgba(201,168,76,0.32)");
  glow.addColorStop(1, "rgba(201,168,76,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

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
  layer([[0, 74], [70, 30], [128, 68], [190, 22], [258, 70], [316, 40], [400, 84]], "rgba(27,42,74,0.55)");
  layer([[0, 92], [90, 52], [160, 88], [240, 46], [320, 90], [400, 62]], "rgba(22,34,60,0.8)");
  layer([[0, 104], [110, 74], [210, 102], [300, 72], [400, 100]], "#111a2f");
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
  ctx.fillStyle = "#faf6ec";
  ctx.shadowColor = "rgba(10,16,32,0.5)";
  ctx.shadowBlur = 24;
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
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.roundRect(W / 2 - refWidth / 2, refY, refWidth, 58, 29);
  ctx.fill();
  ctx.fillStyle = "#e8c56d";
  ctx.fillText(refText, W / 2, refY + 40);

  // Watermark
  ctx.font = "500 26px system-ui, sans-serif";
  ctx.fillStyle = "rgba(250,246,236,0.55)";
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
