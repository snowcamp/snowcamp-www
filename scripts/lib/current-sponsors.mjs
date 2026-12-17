// Sponsors and partners of the current edition, read from the site data, for
// the scripts generating sponsor slides outside of Astro.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import {
  buildCatalog,
  groupByType,
  resolveSponsors,
} from "../../src/data/sponsors.ts";

export const ROOT_DIR = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const PUBLIC_DIR = join(ROOT_DIR, "public");

const readYaml = (relativePath) =>
  parse(readFileSync(join(ROOT_DIR, relativePath), "utf8"));

/**
 * Edition year, sponsors grouped by level (`chamois`, `etoiles`, `flocons`)
 * and partners. Logos are paths relative to `public/`.
 */
export const loadCurrentSponsors = () => {
  const current = readYaml("src/data/current.yaml");
  const catalog = buildCatalog(readYaml("src/data/sponsors.yaml").sponsors);
  const presence = readYaml("src/data/current-sponsors.yml").sponsors;
  return {
    year: String(current.start_date).slice(0, 4),
    byType: groupByType(resolveSponsors(presence, catalog, "fr")),
    partners: current.sponsorship.partners.map(({ name, logo }) => ({
      name,
      logo,
    })),
  };
};
