#!/usr/bin/env node
// Generates the sponsors slide of the SliDesk theme (slidesk/snowcamp) from
// the site data: writes sponsors.sdf and copies the logos it references into
// sponsors/. Run before publishing the theme (see slidesk/README.md).
//
// Usage: node scripts/build-slidesk-sponsors.mjs [--out <theme dir>]

import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parseArgs } from "node:util";
import {
  loadCurrentSponsors,
  PUBLIC_DIR,
  ROOT_DIR,
} from "./lib/current-sponsors.mjs";
import { toRows } from "./lib/rows.mjs";

// Where slidesk.link installs the theme in a talk: the slide references the
// logos from there.
const INSTALLED_THEME_DIR = "themes/@lgatellier__snowcamp";

const { values: args } = parseArgs({
  options: {
    out: { type: "string", default: join(ROOT_DIR, "slidesk", "snowcamp") },
  },
});

// Display order, heading and CSS class of each group (chamois is not shown).
// `maxPerRow` splits long groups into balanced rows.
const { byType, partners } = loadCurrentSponsors();
const GROUPS = [
  { title: "Étoile", css: "etoile", logos: byType.etoiles, maxPerRow: 4 },
  { title: "Flocon", css: "flocon", logos: byType.flocons, maxPerRow: 4 },
  { title: "Partenaires", css: "partenaires", logos: partners, maxPerRow: 6 },
];

const logosDir = join(args.out, "sponsors");
rmSync(logosDir, { recursive: true, force: true });
mkdirSync(logosDir, { recursive: true });

/** Copies the logo into the theme and returns its path in an installed theme. */
const copiedFiles = new Map();
const copyLogo = ({ name, logo }) => {
  const file = basename(logo);
  if (copiedFiles.has(file) && copiedFiles.get(file) !== logo) {
    throw new Error(
      `Two logos are named ${file}: ${copiedFiles.get(file)}, ${logo}`,
    );
  }
  copiedFiles.set(file, logo);
  copyFileSync(join(PUBLIC_DIR, logo), join(logosDir, file));
  if (name.includes(",") || name.includes(")")) {
    throw new Error(`Sponsor name breaks the !image syntax: ${name}`);
  }
  return `!image(${INSTALLED_THEME_DIR}/sponsors/${file}, ${name})`;
};

const sections = GROUPS.filter((group) => group.logos.length > 0).map((group) =>
  [
    `<h3>${group.title}</h3>`,
    ...toRows(group.logos, group.maxPerRow).rows.flatMap((row) => [
      `<div class="logos ${group.css}">`,
      ...row.map(copyLogo),
      "</div>",
    ]),
  ].join("\n"),
);

const slide = [
  "## Merci aux sponsors .[title-top sponsors]",
  '<div class="content">',
  sections.join("\n\n"),
  "</div>",
  "",
].join("\n");

writeFileSync(join(args.out, "sponsors.sdf"), slide);
console.log(`SliDesk sponsors slide written to ${args.out}`);
