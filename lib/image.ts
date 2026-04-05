import sharp from "sharp";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");
const MAX_WIDTH = 960;
const JPEG_QUALITY = 85;

export async function processImage(
  buffer: Buffer,
  filename: string
): Promise<{ filename: string; url: string }> {
  if (!existsSync(UPLOAD_DIR)) {
    mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  // Generate unique filename
  const timestamp = Date.now();
  const ext = filename.toLowerCase().endsWith(".png") ? ".png" : ".jpg";
  const outputName = `${timestamp}_${filename.replace(/\.[^.]+$/, "")}${ext}`;
  const outputPath = join(UPLOAD_DIR, outputName);

  const image = sharp(buffer);
  const metadata = await image.metadata();

  let pipeline = image;

  // Auto-rotate based on EXIF
  pipeline = pipeline.rotate();

  // Resize if wider than MAX_WIDTH
  if (metadata.width && metadata.width > MAX_WIDTH) {
    pipeline = pipeline.resize(MAX_WIDTH, null, { withoutEnlargement: true });
  }

  // Convert to JPEG (unless PNG)
  if (ext === ".png") {
    await pipeline.png({ quality: JPEG_QUALITY }).toFile(outputPath);
  } else {
    await pipeline.jpeg({ quality: JPEG_QUALITY }).toFile(outputPath);
  }

  return {
    filename: outputName,
    url: `/uploads/${outputName}`,
  };
}

export function parsePhotoFilename(filename: string): {
  order: number;
  category: string;
} {
  // Pattern: 01_외관.jpg, 02_메뉴판.jpg, etc.
  const match = filename.match(/^(\d+)[_-](.+)\.[^.]+$/);
  if (match) {
    return {
      order: parseInt(match[1], 10),
      category: match[2],
    };
  }
  return { order: 0, category: "" };
}
