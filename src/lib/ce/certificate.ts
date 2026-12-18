import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export interface CertificateInfo {
  courseName: string;
  provider: string;
  completedOn: string; // YYYY-MM-DD
  credits: number;
}

const PAGE_W = 612; // US Letter, in points
const PAGE_H = 792;
const MARGIN = 36;
const FOOTER_H = 54;
const MAX_PIXELS = 2400; // longest side; keeps a phone photo sharp but small

/**
 * Re-draws any image the browser can open (JPEG, PNG, WebP, and HEIC on Safari) onto a canvas, upright and
 * downscaled, and returns it as JPEG bytes.
 */
async function toJpeg(file: File): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_PIXELS / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't convert image"))), "image/jpeg", 0.88),
  );
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
}

// The built-in PDF font covers Latin-1 plus a few typographic marks; anything else is swapped out.
const WIN_ANSI_EXTRA = "–—‘’‚“”„•…€™·";
const safe = (text: string) =>
  [...text].map((c) => (c.charCodeAt(0) <= 255 || WIN_ANSI_EXTRA.includes(c) ? c : "?")).join("");

function footer(page: PDFPage, font: PDFFont, info: CertificateInfo, pw: number) {
  const chars = Math.floor((pw - MARGIN * 2) / 4.6);
  const details = `${info.provider} · Completed ${formatDate(info.completedOn)} · ${info.credits} CE credit${info.credits === 1 ? "" : "s"}`;
  page.drawLine({ start: { x: MARGIN, y: FOOTER_H }, end: { x: pw - MARGIN, y: FOOTER_H }, thickness: 0.5, color: rgb(0.8, 0.8, 0.8) });
  page.drawText(safe(info.courseName).slice(0, chars), { x: MARGIN, y: FOOTER_H - 18, size: 10, font, color: rgb(0.2, 0.2, 0.2) });
  page.drawText(safe(details).slice(0, chars), { x: MARGIN, y: FOOTER_H - 32, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Turns a photo or scan of a certificate into a one-page PDF, with the course details printed underneath. */
export async function imageToCertificatePdf(file: File, info: CertificateInfo): Promise<Uint8Array> {
  const { bytes, width, height } = await toJpeg(file);
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${info.courseName} certificate`);
  pdf.setSubject(`${info.provider}, ${info.credits} CE credits, completed ${info.completedOn}`);
  pdf.setProducer("Clinician Compass");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const image = await pdf.embedJpg(bytes);

  // Landscape certificates go on a landscape page so they fill it.
  const landscape = width > height;
  const pw = landscape ? PAGE_H : PAGE_W;
  const ph = landscape ? PAGE_W : PAGE_H;
  const page = pdf.addPage([pw, ph]);
  const boxW = pw - MARGIN * 2;
  const boxH = ph - MARGIN - FOOTER_H - 12;
  const scale = Math.min(boxW / width, boxH / height);
  const w = width * scale;
  const h = height * scale;
  page.drawImage(image, { x: (pw - w) / 2, y: FOOTER_H + 12 + (boxH - h) / 2, width: w, height: h });
  footer(page, font, info, pw);
  return pdf.save();
}

/** Keeps an uploaded PDF certificate as is, after checking that it opens. */
export async function checkPdf(file: File): Promise<Uint8Array> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  await PDFDocument.load(bytes, { ignoreEncryption: true });
  return bytes;
}

/** Joins every certificate into one PDF, for a license audit or renewal. */
export async function mergePdfs(files: Uint8Array[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  out.setTitle("CE certificates");
  for (const bytes of files) {
    const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return out.save();
}
