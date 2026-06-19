import { mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const source = path.join(
  root,
  "assets",
  "source-icon.png",
);
const outDir = path.join(root, "public", "icons");
const background = "#fafafa";
const sizes = [192, 512];

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function writeSquareIcon(size, outputName, { maskable = false } = {}) {
  const outputPath = path.join(outDir, outputName);
  const contentSize = maskable ? Math.round(size * 0.72) : Math.round(size * 0.88);
  const padding = Math.round((size - contentSize) / 2);

  const resized = await sharp(source)
    .resize(contentSize, contentSize, {
      fit: "contain",
      background,
    })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background,
    },
  })
    .composite([{ input: resized, left: padding, top: padding }])
    .png()
    .toFile(outputPath);

  console.log(`wrote ${outputName}`);
}

async function main() {
  if (!(await fileExists(source))) {
    throw new Error(`Source icon not found: ${source}`);
  }

  await mkdir(outDir, { recursive: true });

  for (const size of sizes) {
    await writeSquareIcon(size, `icon-${size}.png`);
  }

  await writeSquareIcon(512, "icon-512-maskable.png", { maskable: true });

  for (const [size, output] of [
    [32, path.join(root, "src", "app", "icon.png")],
    [180, path.join(root, "src", "app", "apple-icon.png")],
  ]) {
    const contentSize = Math.round(size * 0.88);
    const padding = Math.round((size - contentSize) / 2);
    const resized = await sharp(source)
      .resize(contentSize, contentSize, { fit: "contain", background })
      .png()
      .toBuffer();
    await sharp({
      create: { width: size, height: size, channels: 4, background },
    })
      .composite([{ input: resized, left: padding, top: padding }])
      .png()
      .toFile(output);
    console.log(`wrote ${path.relative(root, output)}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
