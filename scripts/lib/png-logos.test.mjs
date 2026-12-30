import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { collectLogos, writePngLogos } from "./png-logos.mjs";

describe("collectLogos", () => {
  it("lists every sponsor and partner logo once, past editions included", () => {
    const sponsors = {
      sponsors: [
        { id: "a2019", logo: "/img/sponsors/a.avif" },
        { id: "b2027", logo: "/img/sponsors/b.svg" },
        { id: "no-logo" },
      ],
    };
    const current = {
      sponsorship: {
        partners: [
          { id: "alpesjug", logo: "/img/partners/alpesjug.avif" },
          { id: "again", logo: "/img/sponsors/a.avif" },
        ],
      },
    };

    expect(collectLogos(sponsors, current)).toEqual([
      "/img/sponsors/a.avif",
      "/img/sponsors/b.svg",
      "/img/partners/alpesjug.avif",
    ]);
  });
});

describe("writePngLogos", () => {
  const givenPublicDir = () => {
    const dir = mkdtempSync(join(tmpdir(), "png-logos-"));
    mkdirSync(join(dir, "img/sponsors"), { recursive: true });
    return dir;
  };

  it("writes a PNG next to each logo needing a fallback", async () => {
    const publicDir = givenPublicDir();
    writeFileSync(
      join(publicDir, "img/sponsors/logo.svg"),
      '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><rect width="40" height="20" fill="red"/></svg>',
    );
    writeFileSync(
      join(publicDir, "img/sponsors/photo.jpg"),
      await sharp({
        create: { width: 4, height: 4, channels: 3, background: "blue" },
      })
        .jpeg()
        .toBuffer(),
    );

    const written = await writePngLogos(publicDir, [
      "/img/sponsors/logo.svg",
      "/img/sponsors/photo.jpg",
    ]);

    expect(written).toEqual(["/img/sponsors/logo.png"]);
    const metadata = await sharp(
      join(publicDir, "img/sponsors/logo.png"),
    ).metadata();
    expect(metadata.format).toBe("png");
    expect(metadata.height).toBeGreaterThan(0);
  });

  it("fails listing every logo missing from public/", async () => {
    const publicDir = givenPublicDir();

    await expect(
      writePngLogos(publicDir, [
        "/img/sponsors/missing.avif",
        "/img/sponsors/other.svg",
      ]),
    ).rejects.toThrow(
      "missing logos: /img/sponsors/missing.avif, /img/sponsors/other.svg",
    );
  });
});
