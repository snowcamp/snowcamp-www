#!/usr/bin/env node
// Writes a PNG fallback next to every AVIF, SVG or WebP sponsor and partner
// logo in public/ (see src/data/logos.ts). Run at deploy, before the Astro
// build which publishes them.
//
// Usage: node scripts/build-png-logos.mjs

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { PUBLIC_DIR, ROOT_DIR } from "./lib/current-sponsors.mjs";
import { collectLogos, writePngLogos } from "./lib/png-logos.mjs";

const readYaml = (relativePath) =>
  parse(readFileSync(join(ROOT_DIR, relativePath), "utf8"));

const logos = collectLogos(
  readYaml("src/data/sponsors.yaml"),
  readYaml("src/data/current.yaml"),
);
const written = await writePngLogos(PUBLIC_DIR, logos);
console.log(`${written.length} PNG logo(s) written to public/.`);
