// PNG fallbacks of the sponsor and partner logos, for the clients displaying
// neither AVIF nor SVG (see src/data/logos.ts).
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { logoSources } from "../../src/data/logos.ts";

/**
 * Every sponsor and partner logo, without duplicates. Past editions are kept:
 * pages or messages published earlier still point to their logos.
 */
export const collectLogos = (sponsorsData, currentData) => {
  const entries = [
    ...(sponsorsData.sponsors ?? []),
    ...(currentData.sponsorship?.partners ?? []),
  ];
  return [
    ...new Set(
      entries
        .map(({ logo }) => logo)
        .filter((logo) => typeof logo === "string"),
    ),
  ];
};

/**
 * Writes the PNG fallback of each logo needing one, next to it in `publicDir`.
 * Returns the written paths; fails listing the logos missing from `publicDir`.
 */
export const writePngLogos = async (publicDir, logos) => {
  const conversions = logos
    .map((logo) => ({ logo, ...logoSources(logo) }))
    .filter(({ source }) => source !== undefined);
  const missing = conversions
    .map(({ logo }) => logo)
    .filter((logo) => !existsSync(join(publicDir, logo)));
  if (missing.length > 0) {
    throw new Error(`missing logos: ${missing.join(", ")}`);
  }
  await Promise.all(
    conversions.map(({ logo, src }) =>
      // high density rasterizes SVG sharply; the logos are already sized for the web
      sharp(join(publicDir, logo), { density: 300 })
        .png({ compressionLevel: 9 })
        .toFile(join(publicDir, src)),
    ),
  );
  return conversions.map(({ src }) => src);
};
