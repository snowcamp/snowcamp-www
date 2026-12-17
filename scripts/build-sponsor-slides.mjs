#!/usr/bin/env node
// Generates the "thank you sponsors" slide of the current edition, in 4:3 and
// 16:9, as PPTX, then ODP, PDF and PNG preview through LibreOffice.
//
// Usage: node scripts/build-sponsor-slides.mjs [--pptx-only] [--out <dir>]
//   --pptx-only  skip the LibreOffice conversions (no soffice needed)
//   --out        output directory (default: public/slides/sponsors)

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import pptxgen from "pptxgenjs";
import sharp from "sharp";
import { parse } from "yaml";
import {
  buildCatalog,
  groupByType,
  resolveSponsors,
} from "../src/data/sponsors.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const tentLogo = "/img/alpes-snow-full-illustration-orig.png";

const { values: args } = parseArgs({
  options: {
    "pptx-only": { type: "boolean", default: false },
    out: { type: "string", default: join(publicDir, "slides", "sponsors") },
  },
});

const readYaml = (relativePath) =>
  parse(readFileSync(join(root, relativePath), "utf8"));

// Slide height is fixed, only the width changes between ratios (inches).
const SLIDE_HEIGHT = 7.5;
const FORMATS = [
  { name: "4-3", width: 10 },
  { name: "16-9", width: 40 / 3 },
];

// Display order, pictogram and layout of each level (chamois is not shown).
// `rowWeight` gives the relative height of one row of logos; `maxCols` is per
// 4:3 slide and scaled with the slide width.
const LEVELS = [
  { key: "etoiles", symbol: "★", rowWeight: 1.5, maxCols: 4 },
  { key: "flocons", symbol: "❄", rowWeight: 1, maxCols: 6 },
];

const HEADER_HEIGHT = 1.25;
const SYMBOL_COLUMN = 1.08;
const MARGIN = 0.1;
const CELL_PADDING = 0.08;
const LOGO_AREA_RATIO = 0.4;
const LINE = { color: "D9D9D9", width: 1 };
const FONT = "Arial";

/** Converts a logo of `public/` to a trimmed PNG, with its pixel size. */
const loadImage = async (publicPath) => {
  const input = join(publicDir, publicPath);
  const image = sharp(input).trim({ threshold: 10 }).resize({
    width: 1200,
    height: 1200,
    fit: "inside",
    withoutEnlargement: true,
  });
  const { data, info } = await image
    .png()
    .toBuffer({ resolveWithObject: true });
  return {
    data: `image/png;base64,${data.toString("base64")}`,
    width: info.width,
    height: info.height,
  };
};

/**
 * Size giving every logo the same visual area (a fraction of the cell), kept
 * within the cell and with the image aspect ratio, centered. Fitting to the
 * cell alone would make square logos look much bigger than wide ones.
 */
const fit = (image, x, y, w, h) => {
  const areaScale = Math.sqrt(
    (LOGO_AREA_RATIO * w * h) / (image.width * image.height),
  );
  const scale = Math.min(areaScale, w / image.width, h / image.height);
  const iw = image.width * scale;
  const ih = image.height * scale;
  return { x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih };
};

/** Splits `items` into balanced rows of at most `maxCols` items. */
const toRows = (items, maxCols) => {
  const rowCount = Math.ceil(items.length / maxCols);
  const cols = Math.ceil(items.length / rowCount);
  const rows = [];
  for (let i = 0; i < items.length; i += cols) {
    rows.push(items.slice(i, i + cols));
  }
  return { rows, cols };
};

const addSlide = (pptx, { width }, year, levels, tent) => {
  const slide = pptx.addSlide();
  slide.background = { color: "FFFFFF" };

  const tentSize = HEADER_HEIGHT - 0.1;
  slide.addImage({
    data: tent.data,
    x: 0.02,
    y: 0.03,
    w: tentSize,
    h: tentSize,
  });
  slide.addImage({
    data: tent.data,
    x: width - tentSize - 0.02,
    y: 0.03,
    w: tentSize,
    h: tentSize,
  });
  slide.addText(`Un Grand MERCI à nos sponsors ${year}`, {
    x: tentSize + 0.1,
    y: 0.05,
    w: width - 2 * (tentSize + 0.1),
    h: HEADER_HEIGHT - 0.1,
    align: "center",
    valign: "middle",
    fontFace: FONT,
    fontSize: 36,
    color: "000000",
    fit: "shrink",
  });

  const scaleCols = width / FORMATS[0].width;
  const bands = levels.map((level) => ({
    ...level,
    ...toRows(level.sponsors, Math.round(level.maxCols * scaleCols)),
  }));
  const totalWeight = bands.reduce(
    (sum, band) => sum + band.rows.length * band.rowWeight,
    0,
  );
  const areaHeight = SLIDE_HEIGHT - HEADER_HEIGHT - MARGIN;
  const logosX = SYMBOL_COLUMN + MARGIN;
  const logosWidth = width - logosX - MARGIN;

  slide.addShape(pptx.ShapeType.line, {
    x: SYMBOL_COLUMN,
    y: HEADER_HEIGHT,
    w: 0,
    h: areaHeight,
    line: LINE,
  });

  let y = HEADER_HEIGHT;
  bands.forEach((band, index) => {
    const rowHeight = (areaHeight * band.rowWeight) / totalWeight;
    const bandHeight = rowHeight * band.rows.length;
    if (index > 0) {
      slide.addShape(pptx.ShapeType.line, {
        x: 0,
        y,
        w: width,
        h: 0,
        line: LINE,
      });
    }
    slide.addText(band.symbol, {
      x: 0,
      y,
      w: SYMBOL_COLUMN,
      h: bandHeight,
      align: "center",
      valign: "middle",
      fontFace: FONT,
      fontSize: 32,
      color: "000000",
    });

    const cellWidth = logosWidth / band.cols;
    band.rows.forEach((row, rowIndex) => {
      // Rows with fewer logos are centered.
      const rowX = logosX + ((band.cols - row.length) * cellWidth) / 2;
      const rowY = y + rowIndex * rowHeight;
      row.forEach((sponsor, colIndex) => {
        const padX = cellWidth * CELL_PADDING;
        const padY = rowHeight * CELL_PADDING;
        slide.addImage({
          data: sponsor.image.data,
          altText: sponsor.name,
          ...fit(
            sponsor.image,
            rowX + colIndex * cellWidth + padX,
            rowY + padY,
            cellWidth - 2 * padX,
            rowHeight - 2 * padY,
          ),
        });
      });
    });
    y += bandHeight;
  });
};

const catalog = buildCatalog(readYaml("src/data/sponsors.yaml").sponsors);
const presence = readYaml("src/data/current-sponsors.yml").sponsors;
const year = String(readYaml("src/data/current.yaml").start_date).slice(0, 4);
const byType = groupByType(resolveSponsors(presence, catalog, "fr"));

const levels = [];
for (const level of LEVELS) {
  const sponsors = await Promise.all(
    byType[level.key].map(async (sponsor) => ({
      name: sponsor.name,
      image: await loadImage(sponsor.logo),
    })),
  );
  if (sponsors.length > 0) {
    levels.push({ ...level, sponsors });
  }
}
const tent = await loadImage(tentLogo);

rmSync(args.out, { recursive: true, force: true });
mkdirSync(args.out, { recursive: true });

const files = [];
for (const format of FORMATS) {
  const pptx = new pptxgen();
  pptx.defineLayout({
    name: format.name,
    width: format.width,
    height: SLIDE_HEIGHT,
  });
  pptx.layout = format.name;
  pptx.title = `SnowCamp ${year} - Sponsors`;
  addSlide(pptx, format, year, levels, tent);
  // No year in the name: the speakers guide links to stable URLs.
  const file = join(args.out, `sponsors-${format.name}.pptx`);
  await pptx.writeFile({ fileName: file });
  files.push(file);
}

if (!args["pptx-only"]) {
  for (const target of ["odp", "pdf", "png"]) {
    execFileSync(
      "soffice",
      ["--headless", "--convert-to", target, "--outdir", args.out, ...files],
      { stdio: "inherit" },
    );
  }
}

console.log(`Sponsor slides written to ${args.out}`);
