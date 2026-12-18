interface FanCardImage {
  name: string;
  fanNumber: string;
  issuedAt: string;
  qrDataUrl: string;
  logoUrl: string;
  rtl: boolean;
  labels: { title: string; club: string; fanNumber: string; issuedAt: string };
  level?: { label: string; value: string };
  fileName: string;
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** Draws the fan card on a canvas and saves it as a PNG. */
export async function downloadFanCard(card: FanCardImage) {
  await document.fonts.ready;
  const [logo, qr] = await Promise.all([
    loadImage(card.logoUrl),
    loadImage(card.qrDataUrl),
  ]);

  const W = 1000;
  const H = 632;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);

  const font = getComputedStyle(document.body).fontFamily;
  const side = card.rtl ? 1 : -1; // text starts on the right in RTL
  const textX = card.rtl ? W - 64 : 64;
  ctx.direction = card.rtl ? "rtl" : "ltr";
  ctx.textAlign = card.rtl ? "right" : "left";

  // background
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 40);
  ctx.clip();
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, "#d40000");
  gradient.addColorStop(0.55, "#b50000");
  gradient.addColorStop(1, "#6d0000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // gold shape on the text side edge
  ctx.fillStyle = "#edcf00";
  const gx = card.rtl ? W : 0;
  const d = -side * 70;
  ctx.fillRect(gx + d - 30 * -side * 0, 100, 70 * -side, 70);
  ctx.fillRect(gx + d * 0.55, 170, 70 * -side * 0.55, 70);

  // logo on the opposite side
  const logoSize = 220;
  const logoX = card.rtl ? 64 : W - 64 - logoSize;
  ctx.save();
  ctx.beginPath();
  ctx.arc(
    logoX + logoSize / 2,
    64 + logoSize / 2,
    logoSize / 2,
    0,
    Math.PI * 2,
  );
  ctx.clip();
  ctx.drawImage(logo, logoX, 64, logoSize, logoSize);
  ctx.restore();

  // texts
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = `400 34px ${font}`;
  ctx.fillText(card.labels.title, textX, 120);
  ctx.fillStyle = "#fff";
  ctx.font = `800 64px ${font}`;
  ctx.fillText(card.labels.club, textX, 196);

  ctx.font = `800 58px ${font}`;
  ctx.fillText(card.name, textX, 400);

  // QR + details
  const qrSize = 170;
  const qrX = card.rtl ? 64 : W - 64 - qrSize;
  const qrY = H - 64 - qrSize - 40;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(qrX, qrY, qrSize, qrSize, 14);
  ctx.fill();
  ctx.drawImage(qr, qrX + 10, qrY + 10, qrSize - 20, qrSize - 20);

  ctx.font = `400 28px ${font}`;
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillText(card.labels.fanNumber, textX, qrY + 70);
  ctx.fillText(card.labels.issuedAt, textX, qrY + 130);
  if (card.level) ctx.fillText(card.level.label, textX, qrY + 190);
  ctx.fillStyle = "#fff";
  ctx.font = `700 28px ${font}`;
  const valueX = card.rtl ? textX - 250 : textX + 250;
  ctx.direction = "ltr";
  ctx.textAlign = card.rtl ? "right" : "left";
  ctx.fillText(card.fanNumber, valueX, qrY + 70);
  ctx.fillText(card.issuedAt, valueX, qrY + 130);
  if (card.level) {
    ctx.direction = card.rtl ? "rtl" : "ltr";
    ctx.fillText(card.level.value, valueX, qrY + 190);
    ctx.direction = "ltr";
  }

  // site name
  ctx.direction = "ltr";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = `400 22px ${font}`;
  ctx.letterSpacing = "8px";
  ctx.fillText("tractor-club.com", W / 2, H - 36);
  ctx.restore();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = card.fileName;
  link.click();
  URL.revokeObjectURL(url);
}
