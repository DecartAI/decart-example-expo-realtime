import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
// import { lucyRestyleSkinList as skinList } from "./lib/skins/lucy-restyle-skin-list";
import { lucySkinList as skinList } from "./lib/skins/lucy-skin-list";

const API_URL = "https://api.decart.ai/v1/generate/lucy-pro-t2i";
const OUTPUT_DIR = "./assets/skin-images";

async function generateImage(prompt: string, title: string): Promise<void> {
  console.log(`Generating image for: ${title}`);

  const filename = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;
  const filepath = path.join(OUTPUT_DIR, filename);

  if (fs.existsSync(filepath)) {
    console.log(`✓ Skipped: ${filename} (already exists)`);
    return;
  }

  const fullPrompt = `A visually striking, aesthetic thumbnail image of: ${prompt}`;

  const formData = new FormData();
  formData.append("prompt", fullPrompt);
  formData.append("resolution", "720p");

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "X-API-Key": process.env.EXPO_PUBLIC_DECART_API_KEY as string,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
    }

    const imageBlob = await response.blob();
    const arrayBuffer = await imageBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Resize image to 120×68 pixels before saving
    const resizedBuffer = await sharp(buffer)
      .resize(120, 68, {
        fit: "cover",
        position: "center",
      })
      .jpeg({ quality: 85 })
      .toBuffer();

    fs.writeFileSync(filepath, resizedBuffer);
    console.log(`✓ Saved: ${filename} (120x68)`);
  } catch (error) {
    console.error(`✗ Failed to generate image for ${title}:`, error);
  }
}

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`Starting image generation for ${skinList.length} skins...\n`);

  for (const skin of skinList) {
    await generateImage(skin.prompt, skin.title);
  }

  console.log("\n✓ All images generated!");
}

main().catch(console.error);
