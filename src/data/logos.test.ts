import { describe, expect, it } from "vitest";
import { logoSources } from "./logos";

describe("logoSources", () => {
  it("falls back to a PNG next to the formats some clients do not display", () => {
    expect(logoSources("/img/sponsors/alma.2027.avif")).toEqual({
      source: { srcset: "/img/sponsors/alma.2027.avif", type: "image/avif" },
      src: "/img/sponsors/alma.2027.png",
    });
    expect(logoSources("/img/sponsors/zenika.2027.svg")).toEqual({
      source: {
        srcset: "/img/sponsors/zenika.2027.svg",
        type: "image/svg+xml",
      },
      src: "/img/sponsors/zenika.2027.png",
    });
    expect(logoSources("/img/sponsors/logo.WEBP")).toEqual({
      source: { srcset: "/img/sponsors/logo.WEBP", type: "image/webp" },
      src: "/img/sponsors/logo.png",
    });
  });

  it("serves the other formats as is", () => {
    expect(logoSources("/img/sponsors/cgi.2022.jpg")).toEqual({
      src: "/img/sponsors/cgi.2022.jpg",
    });
  });
});
