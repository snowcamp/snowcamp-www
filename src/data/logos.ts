/**
 * Logo formats not displayed everywhere (old browsers, mail clients...).
 * `npm run png-logos` publishes a PNG next to each of them, used as fallback.
 */
const FALLBACK_FORMATS: Record<string, string> = {
  avif: "image/avif",
  svg: "image/svg+xml",
  webp: "image/webp",
};

const EXTENSION = /\.([a-z0-9]+)$/i;

export type LogoSources = {
  /** Preferred version, for a `<source>` of a `<picture>`; absent when `src` is the logo itself. */
  source?: { srcset: string; type: string };
  /** Version every client displays. */
  src: string;
};

export const logoSources = (logo: string): LogoSources => {
  const extension = EXTENSION.exec(logo)?.[1]?.toLowerCase() ?? "";
  const type = FALLBACK_FORMATS[extension];
  if (type === undefined) return { src: logo };
  return {
    source: { srcset: logo, type },
    src: logo.replace(EXTENSION, ".png"),
  };
};
